import { createFullMahjongPairs, createSeededRng, shuffleArray } from './generator.ts';
import { TileFace } from './types.ts';

export type MiniGameModeId =
  | 'PATTERN_MATRIX'
  | 'SLIDING_MOSAIC'
  | 'MEMORY_SANCTUARY'
  | 'TRIPLE_MATCH'
  | 'SEQUENCE_LINK'
  | 'QUICK_SORT';

export type MiniGameDifficulty = 'EXPLORE' | 'ADEPT' | 'MASTER';

export type MiniGamePrizeRarity = 'TREASURE' | 'ROYAL' | 'MYTHIC';

export interface MiniGamePrize {
  puzzleId: string;
  mode: MiniGameModeId;
  difficulty: MiniGameDifficulty;
  stars: 1 | 2 | 3;
  gems: number;
  xp: number;
  assistType?: 'HINT' | 'UNDO' | 'SHUFFLE';
  assistAmount?: number;
  rarity: MiniGamePrizeRarity;
  titleEn: string;
  titleAr: string;
}

export interface PatternMatrixPuzzle {
  puzzleId: string;
  mode: 'PATTERN_MATRIX';
  difficulty: MiniGameDifficulty;
  seed: number;
  grid: Array<TileFace | null>; // 9 cells (3x3), one missing cell === null
  missingIndex: number;
  answerFace: TileFace;
  options: TileFace[]; // 4 unique choices including answerFace
  ruleEn: string;
  ruleAr: string;
  solved: boolean;
  attempts: number;
  wrongChoiceIds: string[];
}

export interface SlidingMosaicPuzzle {
  puzzleId: string;
  mode: 'SLIDING_MOSAIC';
  difficulty: MiniGameDifficulty;
  seed: number;
  size: number; // Always 3 (3x3) for crisp clarity and effortless spatial readability
  targetOrder: TileFace[]; // length 8
  cells: Array<number | null>; // values 0..7, null === blank
  moves: number;
  parMoves: number;
  history: Array<Array<number | null>>; // stack for native Undo support
  solved: boolean;
}

export interface MemoryCard {
  cardId: string;
  face: TileFace;
  matched: boolean;
}

export interface MemorySanctuaryPuzzle {
  puzzleId: string;
  mode: 'MEMORY_SANCTUARY';
  difficulty: MiniGameDifficulty;
  seed: number;
  cols: number; // 4
  rows: number; // 3 or 4
  cards: MemoryCard[];
  openIndices: number[];
  mismatchPair: [number, number] | null;
  moves: number;
  mistakes: number;
  parMoves: number;
  solved: boolean;
}

export interface TripleTile {
  id: string;
  face: TileFace;
  removed: boolean;
  col: number; // grid column (0..4, supports half-step 0.5 overlays)
  row: number; // grid row (0..4, supports half-step 0.5 overlays)
  z: number; // 0 = base, 1 = raised top layer
}

export interface TripleMatchSnapshot {
  boardTiles: TripleTile[];
  tray: TripleTile[];
  clearedTriples: number;
}

export interface TripleMatchPuzzle {
  puzzleId: string;
  mode: 'TRIPLE_MATCH';
  difficulty: MiniGameDifficulty;
  seed: number;
  cols: number;
  rows: number;
  trayLimit: number; // 7 slots
  boardTiles: TripleTile[];
  tray: TripleTile[];
  clearedTriples: number;
  totalTriples: number;
  moves: number;
  parMoves: number;
  trayOverflow: boolean;
  history: TripleMatchSnapshot[];
  solved: boolean;
}

export interface SequenceRound {
  cards: TileFace[]; // 6 or 9 unique tiles arranged cleanly in a grid
  cols: number;
  sequenceIndices: number[]; // indices into cards to tap in exact order
}

export interface SequenceLinkPuzzle {
  puzzleId: string;
  mode: 'SEQUENCE_LINK';
  difficulty: MiniGameDifficulty;
  seed: number;
  rounds: SequenceRound[];
  currentRoundIndex: number;
  stepIndex: number; // how many items in currentRound.sequenceIndices matched so far
  moves: number;
  mistakes: number;
  history: number[];
  solved: boolean;
}

export interface QuickSortCategory {
  id: string; // matches TileFace.suit (e.g. FLOWER, BAMBOO, GEOMETRIC, AQUATIC)
  labelEn: string;
  labelAr: string;
  sampleFace: TileFace;
  accentHex: string;
}

export interface QuickSortItem {
  id: string;
  face: TileFace;
  categoryId: string;
}

export interface QuickSortPuzzle {
  puzzleId: string;
  mode: 'QUICK_SORT';
  difficulty: MiniGameDifficulty;
  seed: number;
  categories: QuickSortCategory[];
  queue: QuickSortItem[];
  currentIndex: number;
  sortedCounts: Record<string, number>;
  moves: number;
  mistakes: number;
  streak: number;
  bestStreak: number;
  history: Array<{ currentIndex: number; categoryId: string; prevStreak: number }>;
  solved: boolean;
}

export type AnyMiniGamePuzzle =
  | PatternMatrixPuzzle
  | SlidingMosaicPuzzle
  | MemorySanctuaryPuzzle
  | TripleMatchPuzzle
  | SequenceLinkPuzzle
  | QuickSortPuzzle;

export const MINI_GAME_MODES: MiniGameModeId[] = [
  'MEMORY_SANCTUARY',
  'SLIDING_MOSAIC',
  'PATTERN_MATRIX',
  'TRIPLE_MATCH',
  'SEQUENCE_LINK',
  'QUICK_SORT',
];

/**
 * Schedules the 6 puzzle modes naturally between standard Mahjong stages,
 * carefully avoiding every mechanic unlock level (1, 3, 5, 7, 9, 11, 15, 17, 19)
 * while preserving the existing core mini-game placements (4, 8, 12, 16, 22, 27).
 */
export function getMiniGameStageModeForLevel(
  levelNumber: number
): MiniGameModeId | null {
  if (levelNumber === 4) return 'MEMORY_SANCTUARY';
  if (levelNumber === 6) return 'TRIPLE_MATCH';
  if (levelNumber === 8) return 'SLIDING_MOSAIC';
  if (levelNumber === 10) return 'SEQUENCE_LINK';
  if (levelNumber === 12) return 'PATTERN_MATRIX';
  if (levelNumber === 14) return 'TRIPLE_MATCH';
  if (levelNumber === 16) return 'MEMORY_SANCTUARY';
  if (levelNumber === 18) return 'SEQUENCE_LINK';
  if (levelNumber === 20) return 'QUICK_SORT';
  if (levelNumber >= 22 && (levelNumber - 22) % 5 === 0) {
    const cycleIdx = Math.floor((levelNumber - 22) / 5);
    const rotation: MiniGameModeId[] = [
      'SLIDING_MOSAIC',
      'PATTERN_MATRIX',
      'MEMORY_SANCTUARY',
    ];
    return rotation[cycleIdx % rotation.length];
  }
  if (levelNumber >= 24 && (levelNumber - 24) % 5 === 0) {
    const cycleIdx = Math.floor((levelNumber - 24) / 5);
    const rotation: MiniGameModeId[] = [
      'TRIPLE_MATCH',
      'QUICK_SORT',
      'SEQUENCE_LINK',
    ];
    return rotation[cycleIdx % rotation.length];
  }
  return null;
}

export function getMiniGameDifficultyForLevel(
  levelNumber: number
): MiniGameDifficulty {
  if (levelNumber <= 12) return 'EXPLORE';
  if (levelNumber <= 32) return 'ADEPT';
  return 'MASTER';
}

export function getMiniGameStageMeta(mode: MiniGameModeId): {
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  tileCountForLevel: (difficulty: MiniGameDifficulty) => number;
} {
  switch (mode) {
    case 'MEMORY_SANCTUARY':
      return {
        nameEn: 'Pair Sanctuary',
        nameAr: 'ذاكرة الأزواج',
        descEn: 'Flip and match twin flower, fish, and geometric tiles.',
        descAr: 'اقلب وطابق أزواج الزهور والأسماك والأشكال الهندسية.',
        tileCountForLevel: (d) => (d === 'MASTER' ? 16 : 12),
      };
    case 'SLIDING_MOSAIC':
      return {
        nameEn: 'Sliding Mosaic',
        nameAr: 'الفسيفساء المنزلقة',
        descEn: 'Slide glowing tiles beside the empty slot to match numbers 1–8.',
        descAr: 'حرّك البلاطات المجاورة للفراغ لترتيبها من 1 إلى 8 حسب الدليل.',
        tileCountForLevel: () => 8,
      };
    case 'PATTERN_MATRIX':
      return {
        nameEn: 'Pattern Matrix',
        nameAr: 'مصفوفة الأنماط',
        descEn: 'Study the 3×3 harmony rule and place the missing tile.',
        descAr: 'تأمّل قاعدة التناظر في اللوحة 3×3 وضع البلاطة المفقودة.',
        tileCountForLevel: () => 9,
      };
    case 'TRIPLE_MATCH':
      return {
        nameEn: 'Triple Match',
        nameAr: 'التطابق الثلاثي',
        descEn: 'Collect 3 identical tiles in the tray to clear them together.',
        descAr: 'اجمع 3 بلاطات متطابقة في الصينية لإزالتها معاً.',
        tileCountForLevel: (d) => (d === 'MASTER' ? 30 : d === 'ADEPT' ? 24 : 18),
      };
    case 'SEQUENCE_LINK':
      return {
        nameEn: 'Harmony Sequence',
        nameAr: 'سلسلة التناغم',
        descEn: 'Watch the glowing order, then tap the tiles in exact sequence.',
        descAr: 'راقب ترتيب التوهج ثم اضغط البلاطات بنفس التسلسل.',
        tileCountForLevel: (d) => (d === 'MASTER' ? 9 : 6),
      };
    case 'QUICK_SORT':
      return {
        nameEn: 'Quick Sort',
        nameAr: 'الفرز السريع',
        descEn: 'Sort each incoming tile into its matching family basket quickly.',
        descAr: 'صنّف كل بلاطة بسرعة إلى سلة عائلتها الصحيحة (زهور، خيزران، أشكال).',
        tileCountForLevel: (d) => (d === 'MASTER' ? 20 : d === 'ADEPT' ? 16 : 12),
      };
  }
}

function buildShowcaseTilePools(): {
  allUnique: TileFace[];
  bySuit: Record<string, TileFace[]>;
} {
  const pairs = createFullMahjongPairs();
  const seen = new Set<string>();
  const allUnique: TileFace[] = [];
  const bySuit: Record<string, TileFace[]> = {};

  for (const [a] of pairs) {
    if (seen.has(a.id)) continue;
    seen.add(a.id);
    allUnique.push(a);
    if (!bySuit[a.suit]) bySuit[a.suit] = [];
    bySuit[a.suit].push(a);
  }
  return { allUnique, bySuit };
}

function pickDistinctFaces(
  pool: TileFace[],
  count: number,
  rand: () => number,
  excludeIds: Set<string> = new Set()
): TileFace[] {
  const available = pool.filter((f) => !excludeIds.has(f.id));
  const shuffled = shuffleArray(available, rand);
  return shuffled.slice(0, count);
}

function pickVibrantShowcaseFaces(count: number, rand: () => number): TileFace[] {
  const { allUnique, bySuit } = buildShowcaseTilePools();
  // Prioritize vibrant flowers, aquatic fish/sea life, and geometric shapes
  const priorityPool = [
    ...(bySuit.FLOWER ?? []),
    ...(bySuit.AQUATIC ?? []),
    ...(bySuit.GEOMETRIC ?? []),
    ...(bySuit.SEASON ?? []),
    ...(bySuit.DRAGON ?? []),
    ...(bySuit.CHARACTER ?? []),
  ];
  const chosen: TileFace[] = [];
  const used = new Set<string>();

  for (const face of shuffleArray(priorityPool, rand)) {
    if (chosen.length >= count) break;
    if (used.has(face.id)) continue;
    used.add(face.id);
    chosen.push(face);
  }
  if (chosen.length < count) {
    for (const face of shuffleArray(allUnique, rand)) {
      if (chosen.length >= count) break;
      if (used.has(face.id)) continue;
      used.add(face.id);
      chosen.push(face);
    }
  }
  return chosen;
}

/**
 * 1. PATTERN MATRIX: 3x3 Visual Rule Deduction
 */
export function createPatternMatrixPuzzle(
  difficulty: MiniGameDifficulty = 'EXPLORE',
  seed = Math.floor(Math.random() * 0x7fffffff)
): PatternMatrixPuzzle {
  const rand = createSeededRng(seed);
  const { allUnique, bySuit } = buildShowcaseTilePools();

  const richSuits = [
    'FLOWER',
    'AQUATIC',
    'GEOMETRIC',
    'CHARACTER',
    'CIRCLE',
    'BAMBOO',
    'SEASON',
  ].filter((s) => (bySuit[s]?.length ?? 0) >= 4);
  const pickedSuits = shuffleArray(richSuits, rand);
  const suitA = bySuit[pickedSuits[0]] ?? allUnique;
  const suitB = bySuit[pickedSuits[1]] ?? allUnique;
  const suitC = bySuit[pickedSuits[2]] ?? allUnique;

  let fullGrid: TileFace[] = [];
  let ruleEn = '';
  let ruleAr = '';

  const patternVariant =
    difficulty === 'EXPLORE'
      ? Math.floor(rand() * 2)
      : Math.floor(rand() * 3);

  if (patternVariant === 0) {
    const row0 = pickDistinctFaces(suitA, 3, rand);
    const row1 = pickDistinctFaces(suitB, 3, rand);
    const row2 = pickDistinctFaces(suitC, 3, rand);
    fullGrid = [...row0, ...row1, ...row2];
    ruleEn = 'Each row belongs to its own distinct tile family.';
    ruleAr = 'كل صف ينتمي إلى عائلة رموز واحدة متناغمة.';
  } else if (patternVariant === 1) {
    const center = pickVibrantShowcaseFaces(1, rand)[0];
    const [topCorner, sideEdge, altA, altB] = pickVibrantShowcaseFaces(4, rand);
    const cornerFace = topCorner ?? center;
    const edgeFace = sideEdge ?? center;
    const midEdge = altA ?? edgeFace;
    const oppCorner = altB ?? cornerFace;

    if (difficulty === 'MASTER') {
      fullGrid = [
        cornerFace,
        edgeFace,
        oppCorner,
        midEdge,
        center,
        midEdge,
        oppCorner,
        edgeFace,
        cornerFace,
      ];
      ruleEn = 'Opposite corners and opposite edges mirror each other diagonally.';
      ruleAr = 'الزوايا المتقابلة والحواف المتقابلة تنعكس قطريًا حول المركز.';
    } else {
      fullGrid = [
        cornerFace,
        edgeFace,
        cornerFace,
        midEdge,
        center,
        midEdge,
        cornerFace,
        edgeFace,
        cornerFace,
      ];
      ruleEn = 'Symmetry crest: left-right and top-bottom edges match evenly.';
      ruleAr = 'تماثل متوازن: الحواف المتقابلة والزوايا تتطابق بانتظام.';
    }
  } else {
    const trio = pickVibrantShowcaseFaces(3, rand);
    const shift = rand() > 0.5 ? 1 : 2;
    const rows = [0, 1, 2].map((r) => [
      trio[(r * shift) % 3],
      trio[(r * shift + 1) % 3],
      trio[(r * shift + 2) % 3],
    ]);
    fullGrid = rows.flat();
    ruleEn = 'Every row and every column contains all 3 symbols once.';
    ruleAr = 'كل صف وكل عمود يحتوي على الرموز الثلاثة دون تكرار.';
  }

  const candidateIndices =
    patternVariant === 1
      ? [0, 1, 2, 3, 5, 6, 7, 8]
      : [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const missingIndex =
    candidateIndices[Math.floor(rand() * candidateIndices.length)];
  const answerFace = fullGrid[missingIndex];

  const excludeIds = new Set<string>([answerFace.id]);
  const distractors: TileFace[] = [];
  const sameSuitChoices = (bySuit[answerFace.suit] ?? []).filter(
    (f) => !excludeIds.has(f.id)
  );
  for (const d of shuffleArray(sameSuitChoices, rand)) {
    if (distractors.length >= (difficulty === 'MASTER' ? 2 : 1)) break;
    if (excludeIds.has(d.id)) continue;
    excludeIds.add(d.id);
    distractors.push(d);
  }
  const boardNeighbors: TileFace[] = [];
  for (const f of fullGrid) {
    if (!excludeIds.has(f.id) && !boardNeighbors.some((n) => n.id === f.id)) {
      boardNeighbors.push(f);
    }
  }
  for (const d of shuffleArray(boardNeighbors, rand)) {
    if (distractors.length >= 3) break;
    if (excludeIds.has(d.id)) continue;
    excludeIds.add(d.id);
    distractors.push(d);
  }
  if (distractors.length < 3) {
    for (const d of pickDistinctFaces(allUnique, 3 - distractors.length, rand, excludeIds)) {
      if (excludeIds.has(d.id)) continue;
      excludeIds.add(d.id);
      distractors.push(d);
    }
  }

  const options = shuffleArray([answerFace, ...distractors.slice(0, 3)], rand);
  const grid = fullGrid.map((face, idx) => (idx === missingIndex ? null : face));

  return {
    puzzleId: `mg_pm_${seed}_${difficulty}`,
    mode: 'PATTERN_MATRIX',
    difficulty,
    seed,
    grid,
    missingIndex,
    answerFace,
    options,
    ruleEn,
    ruleAr,
    solved: false,
    attempts: 0,
    wrongChoiceIds: [],
  };
}

export function answerPatternMatrix(
  puzzle: PatternMatrixPuzzle,
  selectedFaceId: string
): {
  puzzle: PatternMatrixPuzzle;
  correct: boolean;
} {
  if (puzzle.solved) return { puzzle, correct: true };
  const nextAttempts = puzzle.attempts + 1;
  if (selectedFaceId === puzzle.answerFace.id) {
    const filledGrid = puzzle.grid.map((cell, idx) =>
      idx === puzzle.missingIndex ? puzzle.answerFace : cell
    );
    return {
      correct: true,
      puzzle: {
        ...puzzle,
        grid: filledGrid,
        attempts: nextAttempts,
        solved: true,
      },
    };
  }
  const wrongChoiceIds = puzzle.wrongChoiceIds.includes(selectedFaceId)
    ? puzzle.wrongChoiceIds
    : [...puzzle.wrongChoiceIds, selectedFaceId];
  return {
    correct: false,
    puzzle: {
      ...puzzle,
      attempts: nextAttempts,
      wrongChoiceIds,
    },
  };
}

/**
 * 2. SLIDING MOSAIC: Easy-to-read 3x3 Spatial Puzzle (Guaranteed Solvable)
 */
function isSlidingSolved(cells: Array<number | null>): boolean {
  const n = cells.length;
  for (let i = 0; i < n - 1; i++) {
    if (cells[i] !== i) return false;
  }
  return cells[n - 1] === null;
}

function getAdjacentIndices(index: number, size: number): number[] {
  const row = Math.floor(index / size);
  const col = index % size;
  const neighbors: number[] = [];
  if (row > 0) neighbors.push((row - 1) * size + col);
  if (row < size - 1) neighbors.push((row + 1) * size + col);
  if (col > 0) neighbors.push(row * size + (col - 1));
  if (col < size - 1) neighbors.push(row * size + (col + 1));
  return neighbors;
}

export function getSlidingDirectionToBlank(
  index: number,
  blankIndex: number,
  size: number
): 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | null {
  const r1 = Math.floor(index / size);
  const c1 = index % size;
  const r2 = Math.floor(blankIndex / size);
  const c2 = blankIndex % size;
  if (r2 === r1 - 1 && c2 === c1) return 'UP';
  if (r2 === r1 + 1 && c2 === c1) return 'DOWN';
  if (r2 === r1 && c2 === c1 - 1) return 'LEFT';
  if (r2 === r1 && c2 === c1 + 1) return 'RIGHT';
  return null;
}

export function createSlidingMosaicPuzzle(
  difficulty: MiniGameDifficulty = 'EXPLORE',
  seed = Math.floor(Math.random() * 0x7fffffff)
): SlidingMosaicPuzzle {
  const rand = createSeededRng(seed);
  // Keep 3x3 across all tiers so tiles remain large, clear, and fun to solve
  const size = 3;
  const tileCount = size * size - 1;
  const targetOrder = pickVibrantShowcaseFaces(tileCount, rand);

  const cells: Array<number | null> = [
    ...Array.from({ length: tileCount }, (_, i) => i),
    null,
  ];

  // Friendly, approachable scramble counts: EXPLORE=6, ADEPT=10, MASTER=16
  const scrambleSteps =
    difficulty === 'EXPLORE' ? 6 : difficulty === 'ADEPT' ? 10 : 16;
  let blankIdx = tileCount;
  let prevBlankIdx = -1;

  for (let step = 0; step < scrambleSteps; step++) {
    const neighbors = getAdjacentIndices(blankIdx, size).filter(
      (n) => n !== prevBlankIdx
    );
    const chosen = neighbors[Math.floor(rand() * neighbors.length)];
    cells[blankIdx] = cells[chosen];
    cells[chosen] = null;
    prevBlankIdx = blankIdx;
    blankIdx = chosen;
  }

  // Ensure it is never trivially already solved
  if (isSlidingSolved(cells)) {
    const neighbors = getAdjacentIndices(blankIdx, size);
    const chosen = neighbors[0];
    cells[blankIdx] = cells[chosen];
    cells[chosen] = null;
  }

  const parMoves =
    difficulty === 'EXPLORE' ? 10 : difficulty === 'ADEPT' ? 16 : 24;

  return {
    puzzleId: `mg_sm_${seed}_${difficulty}`,
    mode: 'SLIDING_MOSAIC',
    difficulty,
    seed,
    size,
    targetOrder,
    cells,
    moves: 0,
    parMoves,
    history: [],
    solved: false,
  };
}

export function canSlideTile(
  cells: Array<number | null>,
  size: number,
  index: number
): boolean {
  const blankIdx = cells.indexOf(null);
  if (blankIdx < 0 || index === blankIdx) return false;
  return getAdjacentIndices(blankIdx, size).includes(index);
}

export function moveSlidingTile(
  puzzle: SlidingMosaicPuzzle,
  tileIndex: number
): {
  puzzle: SlidingMosaicPuzzle;
  moved: boolean;
  landedInHome: boolean;
} {
  if (puzzle.solved) return { puzzle, moved: false, landedInHome: false };
  const blankIdx = puzzle.cells.indexOf(null);
  if (blankIdx < 0 || !getAdjacentIndices(blankIdx, puzzle.size).includes(tileIndex)) {
    return { puzzle, moved: false, landedInHome: false };
  }
  const movingVal = puzzle.cells[tileIndex];
  const nextCells = [...puzzle.cells];
  nextCells[blankIdx] = movingVal;
  nextCells[tileIndex] = null;
  const solved = isSlidingSolved(nextCells);
  const landedInHome = movingVal !== null && movingVal === blankIdx;
  return {
    moved: true,
    landedInHome,
    puzzle: {
      ...puzzle,
      cells: nextCells,
      moves: puzzle.moves + 1,
      history: [...puzzle.history, puzzle.cells].slice(-32),
      solved,
    },
  };
}

export function undoSlidingTile(
  puzzle: SlidingMosaicPuzzle
): { puzzle: SlidingMosaicPuzzle; undone: boolean } {
  if (puzzle.solved || puzzle.history.length === 0) {
    return { puzzle, undone: false };
  }
  const prevCells = puzzle.history[puzzle.history.length - 1];
  return {
    undone: true,
    puzzle: {
      ...puzzle,
      cells: prevCells,
      moves: Math.max(0, puzzle.moves - 1),
      history: puzzle.history.slice(0, -1),
      solved: isSlidingSolved(prevCells),
    },
  };
}

/**
 * Shortest-path BFS hint solver for 3x3 Sliding Mosaic so the lightbulb
 * always points to the single best next tile to tap.
 */
export function getSlidingMosaicHintIndex(
  puzzle: SlidingMosaicPuzzle
): number | null {
  if (puzzle.solved || puzzle.size !== 3) return null;
  const goalKey = '0,1,2,3,4,5,6,7,_';
  const serialize = (arr: Array<number | null>) =>
    arr.map((v) => (v === null ? '_' : String(v))).join(',');
  const startKey = serialize(puzzle.cells);
  if (startKey === goalKey) return null;

  // Compute Manhattan distance heuristic for A* search (instant on 3x3)
  const heuristic = (arr: Array<number | null>) => {
    let dist = 0;
    for (let i = 0; i < arr.length; i++) {
      const v = arr[i];
      if (v === null) continue;
      dist +=
        Math.abs(Math.floor(i / 3) - Math.floor(v / 3)) +
        Math.abs((i % 3) - (v % 3));
    }
    return dist;
  };

  interface Node {
    cells: Array<number | null>;
    firstMoveTileIdx: number;
    g: number;
    f: number;
  }

  const open: Node[] = [
    {
      cells: puzzle.cells,
      firstMoveTileIdx: -1,
      g: 0,
      f: heuristic(puzzle.cells),
    },
  ];
  const visited = new Map<string, number>([[startKey, 0]]);
  let iterations = 0;

  while (open.length > 0 && iterations < 4000) {
    iterations += 1;
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].f < open[bestIdx].f) bestIdx = i;
    }
    const current = open.splice(bestIdx, 1)[0];
    const blankIdx = current.cells.indexOf(null);
    const neighbors = getAdjacentIndices(blankIdx, 3);

    for (const tileIdx of neighbors) {
      const nextCells = [...current.cells];
      nextCells[blankIdx] = nextCells[tileIdx];
      nextCells[tileIdx] = null;
      const key = serialize(nextCells);
      const firstMove = current.firstMoveTileIdx === -1 ? tileIdx : current.firstMoveTileIdx;

      if (key === goalKey) return firstMove;

      const nextG = current.g + 1;
      const prevBestG = visited.get(key);
      if (prevBestG !== undefined && prevBestG <= nextG) continue;
      visited.set(key, nextG);
      open.push({
        cells: nextCells,
        firstMoveTileIdx: firstMove,
        g: nextG,
        f: nextG + heuristic(nextCells),
      });
    }
  }

  // Fallback: return any movable tile that reduces its Manhattan distance
  const blankIdx = puzzle.cells.indexOf(null);
  const neighbors = getAdjacentIndices(blankIdx, 3);
  for (const idx of neighbors) {
    const val = puzzle.cells[idx];
    if (val === null) continue;
    const before =
      Math.abs(Math.floor(idx / 3) - Math.floor(val / 3)) +
      Math.abs((idx % 3) - (val % 3));
    const after =
      Math.abs(Math.floor(blankIdx / 3) - Math.floor(val / 3)) +
      Math.abs((blankIdx % 3) - (val % 3));
    if (after < before) return idx;
  }
  return neighbors[0] ?? null;
}

/**
 * 3. MEMORY SANCTUARY: Face-Down Spatial Pair Recall
 */
export function createMemorySanctuaryPuzzle(
  difficulty: MiniGameDifficulty = 'EXPLORE',
  seed = Math.floor(Math.random() * 0x7fffffff)
): MemorySanctuaryPuzzle {
  const rand = createSeededRng(seed);
  const cols = 4;
  const rows = difficulty === 'MASTER' ? 4 : 3;
  const pairCount = (cols * rows) / 2;
  const faces = pickVibrantShowcaseFaces(pairCount, rand);

  const deck: MemoryCard[] = [];
  faces.forEach((face, idx) => {
    deck.push({ cardId: `mc_${idx}_a`, face, matched: false });
    deck.push({ cardId: `mc_${idx}_b`, face, matched: false });
  });

  const cards = shuffleArray(deck, rand);
  const parMoves =
    difficulty === 'EXPLORE' ? 9 : difficulty === 'ADEPT' ? 10 : 14;

  return {
    puzzleId: `mg_ms_${seed}_${difficulty}`,
    mode: 'MEMORY_SANCTUARY',
    difficulty,
    seed,
    cols,
    rows,
    cards,
    openIndices: [],
    mismatchPair: null,
    moves: 0,
    mistakes: 0,
    parMoves,
    solved: false,
  };
}

export function clearMemoryMismatch(
  puzzle: MemorySanctuaryPuzzle
): MemorySanctuaryPuzzle {
  if (!puzzle.mismatchPair && puzzle.openIndices.length < 2) return puzzle;
  return {
    ...puzzle,
    openIndices: [],
    mismatchPair: null,
  };
}

export function flipMemoryCard(
  puzzle: MemorySanctuaryPuzzle,
  cardIndex: number
): {
  puzzle: MemorySanctuaryPuzzle;
  outcome: 'IGNORED' | 'OPENED_FIRST' | 'MATCHED' | 'MISMATCH';
} {
  if (puzzle.solved || cardIndex < 0 || cardIndex >= puzzle.cards.length) {
    return { puzzle, outcome: 'IGNORED' };
  }

  let basePuzzle = puzzle;
  if (basePuzzle.mismatchPair) {
    basePuzzle = clearMemoryMismatch(basePuzzle);
  }

  if (
    basePuzzle.cards[cardIndex].matched ||
    basePuzzle.openIndices.includes(cardIndex) ||
    basePuzzle.openIndices.length >= 2
  ) {
    return { puzzle: basePuzzle, outcome: 'IGNORED' };
  }

  const nextOpen = [...basePuzzle.openIndices, cardIndex];
  if (nextOpen.length === 1) {
    return {
      outcome: 'OPENED_FIRST',
      puzzle: {
        ...basePuzzle,
        openIndices: nextOpen,
        mismatchPair: null,
      },
    };
  }

  const [firstIdx, secondIdx] = nextOpen;
  const firstCard = basePuzzle.cards[firstIdx];
  const secondCard = basePuzzle.cards[secondIdx];
  const nextMoves = basePuzzle.moves + 1;

  if (firstCard.face.matchGroup === secondCard.face.matchGroup) {
    const nextCards = basePuzzle.cards.map((c, idx) =>
      idx === firstIdx || idx === secondIdx ? { ...c, matched: true } : c
    );
    const solved = nextCards.every((c) => c.matched);
    return {
      outcome: 'MATCHED',
      puzzle: {
        ...basePuzzle,
        cards: nextCards,
        openIndices: [],
        mismatchPair: null,
        moves: nextMoves,
        solved,
      },
    };
  }

  return {
    outcome: 'MISMATCH',
    puzzle: {
      ...basePuzzle,
      openIndices: nextOpen,
      mismatchPair: [firstIdx, secondIdx],
      moves: nextMoves,
      mistakes: basePuzzle.mistakes + 1,
    },
  };
}

/**
 * 4. TRIPLE MATCH: Layered Zen Tile Match-3 with 7-slot collection tray
 */
export function isTripleTileFree(puzzle: TripleMatchPuzzle, tileId: string): boolean {
  const target = puzzle.boardTiles.find((t) => t.id === tileId && !t.removed);
  if (!target) return false;
  for (const other of puzzle.boardTiles) {
    if (other.removed || other.z <= target.z) continue;
    if (Math.abs(other.col - target.col) < 0.92 && Math.abs(other.row - target.row) < 0.92) {
      return false;
    }
  }
  return true;
}

export function createTripleMatchPuzzle(
  difficulty: MiniGameDifficulty = 'EXPLORE',
  seed = Math.floor(Math.random() * 0x7fffffff)
): TripleMatchPuzzle {
  const rand = createSeededRng(seed);
  const cols = 4;
  const rows = 4;
  const baseCoords: Array<{ col: number; row: number; z: number }> = [];

  if (difficulty === 'EXPLORE') {
    // 18 tiles = 6 triplets (4x4 base with 2 center top-layer blockers? Even cleaner: 12 base + 6 top!)
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        baseCoords.push({ col: c, row: r, z: 0 });
      }
    }
    const topPositions = [
      { col: 0.5, row: 0.5 },
      { col: 1.5, row: 0.5 },
      { col: 2.5, row: 0.5 },
      { col: 0.5, row: 1.5 },
      { col: 1.5, row: 1.5 },
      { col: 2.5, row: 1.5 },
    ];
    for (const p of topPositions) {
      baseCoords.push({ col: p.col, row: p.row, z: 1 });
    }
  } else if (difficulty === 'ADEPT') {
    // 24 tiles = 8 triplets (4x4 base + 8 raised tiles)
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        baseCoords.push({ col: c, row: r, z: 0 });
      }
    }
    for (const r of [0.5, 2.5]) {
      for (let c = 0; c < 4; c++) {
        baseCoords.push({ col: c, row: r, z: 1 });
      }
    }
  } else {
    // MASTER: 30 tiles = 10 triplets (4x4 base + 9 mid + 5 peak)
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        baseCoords.push({ col: c, row: r, z: 0 });
      }
    }
    for (let r = 0.5; r <= 2.5; r += 1) {
      for (let c = 0.5; c <= 2.5; c += 1) {
        baseCoords.push({ col: c, row: r, z: 1 });
      }
    }
    const peak = [
      { col: 1, row: 1 },
      { col: 2, row: 1 },
      { col: 1.5, row: 1.5 },
      { col: 1, row: 2 },
      { col: 2, row: 2 },
    ];
    for (const p of peak) {
      baseCoords.push({ col: p.col, row: p.row, z: 2 });
    }
  }

  const totalTriples = Math.floor(baseCoords.length / 3);
  const uniqueFaces = pickVibrantShowcaseFaces(totalTriples, rand);
  const deck: TileFace[] = [];
  for (const face of uniqueFaces) {
    deck.push(face, face, face);
  }
  const shuffledFaces = shuffleArray(deck, rand);

  const boardTiles: TripleTile[] = baseCoords.slice(0, totalTriples * 3).map((pos, idx) => ({
    id: `tm_${seed}_${idx}`,
    face: shuffledFaces[idx],
    removed: false,
    col: pos.col,
    row: pos.row,
    z: pos.z,
  }));

  return {
    puzzleId: `mg_tm_${seed}_${difficulty}`,
    mode: 'TRIPLE_MATCH',
    difficulty,
    seed,
    cols,
    rows: difficulty === 'EXPLORE' ? 3 : 4,
    trayLimit: 7,
    boardTiles,
    tray: [],
    clearedTriples: 0,
    totalTriples,
    moves: 0,
    parMoves: totalTriples * 3,
    trayOverflow: false,
    history: [],
    solved: false,
  };
}

export function pickTripleTile(
  puzzle: TripleMatchPuzzle,
  tileId: string
): {
  puzzle: TripleMatchPuzzle;
  outcome: 'IGNORED' | 'PLACED' | 'TRIPLE_CLEARED' | 'OVERFLOW';
  clearedFaceId?: string;
} {
  if (puzzle.solved || puzzle.trayOverflow) {
    return { puzzle, outcome: 'IGNORED' };
  }
  if (!isTripleTileFree(puzzle, tileId)) {
    return { puzzle, outcome: 'IGNORED' };
  }
  const tile = puzzle.boardTiles.find((t) => t.id === tileId && !t.removed);
  if (!tile) return { puzzle, outcome: 'IGNORED' };

  const snapshot: TripleMatchSnapshot = {
    boardTiles: puzzle.boardTiles.map((t) => ({ ...t })),
    tray: puzzle.tray.map((t) => ({ ...t })),
    clearedTriples: puzzle.clearedTriples,
  };

  const nextBoard = puzzle.boardTiles.map((t) =>
    t.id === tileId ? { ...t, removed: true } : t
  );

  // Insert adjacent to existing matching group in tray for crisp visual readability
  const nextTray = [...puzzle.tray];
  const lastMatchIdx = (() => {
    for (let i = nextTray.length - 1; i >= 0; i--) {
      if (nextTray[i].face.matchGroup === tile.face.matchGroup) return i;
    }
    return -1;
  })();
  const placedTile: TripleTile = { ...tile, removed: false };
  if (lastMatchIdx >= 0) {
    nextTray.splice(lastMatchIdx + 1, 0, placedTile);
  } else {
    nextTray.push(placedTile);
  }

  // Check if 3 identical tiles now sit in the tray
  const matchingCount = nextTray.filter(
    (t) => t.face.matchGroup === tile.face.matchGroup
  ).length;
  if (matchingCount >= 3) {
    let removedFromTray = 0;
    const clearedTray = nextTray.filter((t) => {
      if (removedFromTray < 3 && t.face.matchGroup === tile.face.matchGroup) {
        removedFromTray += 1;
        return false;
      }
      return true;
    });
    const nextCleared = puzzle.clearedTriples + 1;
    const solved =
      nextCleared >= puzzle.totalTriples &&
      nextBoard.every((t) => t.removed) &&
      clearedTray.length === 0;
    return {
      outcome: 'TRIPLE_CLEARED',
      clearedFaceId: tile.face.id,
      puzzle: {
        ...puzzle,
        boardTiles: nextBoard,
        tray: clearedTray,
        clearedTriples: nextCleared,
        moves: puzzle.moves + 1,
        trayOverflow: false,
        history: [...puzzle.history, snapshot].slice(-24),
        solved,
      },
    };
  }

  const overflow = nextTray.length >= puzzle.trayLimit;
  return {
    outcome: overflow ? 'OVERFLOW' : 'PLACED',
    puzzle: {
      ...puzzle,
      boardTiles: nextBoard,
      tray: nextTray,
      moves: puzzle.moves + 1,
      trayOverflow: overflow,
      history: [...puzzle.history, snapshot].slice(-24),
      solved: false,
    },
  };
}

export function undoTripleMove(puzzle: TripleMatchPuzzle): {
  puzzle: TripleMatchPuzzle;
  undone: boolean;
} {
  if (puzzle.solved || puzzle.history.length === 0) {
    return { puzzle, undone: false };
  }
  const prev = puzzle.history[puzzle.history.length - 1];
  return {
    undone: true,
    puzzle: {
      ...puzzle,
      boardTiles: prev.boardTiles,
      tray: prev.tray,
      clearedTriples: prev.clearedTriples,
      moves: Math.max(0, puzzle.moves - 1),
      trayOverflow: false,
      history: puzzle.history.slice(0, -1),
      solved: false,
    },
  };
}

export function shuffleTripleBoard(
  puzzle: TripleMatchPuzzle,
  seedOffset = 1
): TripleMatchPuzzle {
  const remaining = puzzle.boardTiles.filter((t) => !t.removed);
  if (remaining.length <= 1) return puzzle;
  const rand = createSeededRng((puzzle.seed + puzzle.moves * 97 + seedOffset) >>> 0);
  const faces = shuffleArray(
    remaining.map((t) => t.face),
    rand
  );
  let cursor = 0;
  const nextBoard = puzzle.boardTiles.map((t) => {
    if (t.removed) return t;
    return { ...t, face: faces[cursor++] };
  });
  return {
    ...puzzle,
    boardTiles: nextBoard,
  };
}

export function getTripleMatchHintTileId(puzzle: TripleMatchPuzzle): string | null {
  const freeTiles = puzzle.boardTiles.filter(
    (t) => !t.removed && isTripleTileFree(puzzle, t.id)
  );
  if (freeTiles.length === 0) return null;

  const trayCounts = new Map<string, number>();
  for (const t of puzzle.tray) {
    trayCounts.set(t.face.matchGroup, (trayCounts.get(t.face.matchGroup) ?? 0) + 1);
  }

  // 1st priority: completes a triple immediately!
  for (const t of freeTiles) {
    if ((trayCounts.get(t.face.matchGroup) ?? 0) >= 2) return t.id;
  }
  // 2nd priority: builds onto an existing tile in tray
  for (const t of freeTiles) {
    if ((trayCounts.get(t.face.matchGroup) ?? 0) >= 1) return t.id;
  }
  // 3rd priority: choose a free tile with most free copies available
  const freeCounts = new Map<string, number>();
  for (const t of freeTiles) {
    freeCounts.set(t.face.matchGroup, (freeCounts.get(t.face.matchGroup) ?? 0) + 1);
  }
  let best = freeTiles[0];
  let bestScore = freeCounts.get(best.face.matchGroup) ?? 0;
  for (const t of freeTiles) {
    const score = (freeCounts.get(t.face.matchGroup) ?? 0) + t.z * 0.25;
    if (score > bestScore) {
      bestScore = score;
      best = t;
    }
  }
  return best.id;
}

/**
 * 5. SEQUENCE LINK: Watch glowing tiles light up in order, then tap in exact sequence
 */
export function createSequenceLinkPuzzle(
  difficulty: MiniGameDifficulty = 'EXPLORE',
  seed = Math.floor(Math.random() * 0x7fffffff)
): SequenceLinkPuzzle {
  const rand = createSeededRng(seed);
  const lengths =
    difficulty === 'EXPLORE'
      ? [3, 4, 4]
      : difficulty === 'ADEPT'
        ? [3, 4, 5]
        : [4, 5, 6];
  const cardCount = difficulty === 'MASTER' ? 9 : 6;
  const cols = 3;

  const rounds: SequenceRound[] = lengths.map((seqLen) => {
    const cards = pickVibrantShowcaseFaces(cardCount, rand);
    const allIndices = shuffleArray(
      Array.from({ length: cardCount }, (_, i) => i),
      rand
    );
    return {
      cards,
      cols,
      sequenceIndices: allIndices.slice(0, Math.min(seqLen, cardCount)),
    };
  });

  return {
    puzzleId: `mg_sl_${seed}_${difficulty}`,
    mode: 'SEQUENCE_LINK',
    difficulty,
    seed,
    rounds,
    currentRoundIndex: 0,
    stepIndex: 0,
    moves: 0,
    mistakes: 0,
    history: [],
    solved: false,
  };
}

export function tapSequenceTile(
  puzzle: SequenceLinkPuzzle,
  tileIndex: number
): {
  puzzle: SequenceLinkPuzzle;
  outcome: 'IGNORED' | 'STEP_OK' | 'ROUND_CLEARED' | 'MISTAKE';
} {
  if (puzzle.solved) return { puzzle, outcome: 'IGNORED' };
  const round = puzzle.rounds[puzzle.currentRoundIndex];
  if (!round || tileIndex < 0 || tileIndex >= round.cards.length) {
    return { puzzle, outcome: 'IGNORED' };
  }
  const expected = round.sequenceIndices[puzzle.stepIndex];
  if (tileIndex === expected) {
    const nextStep = puzzle.stepIndex + 1;
    if (nextStep >= round.sequenceIndices.length) {
      const nextRound = puzzle.currentRoundIndex + 1;
      const solved = nextRound >= puzzle.rounds.length;
      return {
        outcome: 'ROUND_CLEARED',
        puzzle: {
          ...puzzle,
          currentRoundIndex: solved ? puzzle.currentRoundIndex : nextRound,
          stepIndex: solved ? nextStep : 0,
          moves: puzzle.moves + 1,
          history: [],
          solved,
        },
      };
    }
    return {
      outcome: 'STEP_OK',
      puzzle: {
        ...puzzle,
        stepIndex: nextStep,
        moves: puzzle.moves + 1,
        history: [...puzzle.history, tileIndex],
      },
    };
  }

  return {
    outcome: 'MISTAKE',
    puzzle: {
      ...puzzle,
      stepIndex: 0,
      moves: puzzle.moves + 1,
      mistakes: puzzle.mistakes + 1,
      history: [],
    },
  };
}

export function undoSequenceStep(puzzle: SequenceLinkPuzzle): {
  puzzle: SequenceLinkPuzzle;
  undone: boolean;
} {
  if (puzzle.solved || puzzle.stepIndex <= 0) {
    return { puzzle, undone: false };
  }
  return {
    undone: true,
    puzzle: {
      ...puzzle,
      stepIndex: puzzle.stepIndex - 1,
      history: puzzle.history.slice(0, -1),
    },
  };
}

export function getSequenceHintIndex(puzzle: SequenceLinkPuzzle): number | null {
  if (puzzle.solved) return null;
  const round = puzzle.rounds[puzzle.currentRoundIndex];
  if (!round) return null;
  return round.sequenceIndices[puzzle.stepIndex] ?? null;
}

/**
 * 6. QUICK SORT: Rapidly sort incoming tiles into their matching family basket
 */
const QUICK_SORT_FAMILY_CATALOG: Array<{
  suit: string;
  labelEn: string;
  labelAr: string;
  accentHex: string;
}> = [
  { suit: 'FLOWER', labelEn: 'Flowers', labelAr: 'زهور', accentHex: '#FB7185' },
  { suit: 'BAMBOO', labelEn: 'Bamboo', labelAr: 'خيزران', accentHex: '#34D399' },
  { suit: 'GEOMETRIC', labelEn: 'Shapes', labelAr: 'أشكال', accentHex: '#38BDF8' },
  { suit: 'AQUATIC', labelEn: 'Sea Life', labelAr: 'بحرية', accentHex: '#2DD4BF' },
  { suit: 'CIRCLE', labelEn: 'Circles', labelAr: 'دوائر', accentHex: '#F5C451' },
];

export function createQuickSortPuzzle(
  difficulty: MiniGameDifficulty = 'EXPLORE',
  seed = Math.floor(Math.random() * 0x7fffffff)
): QuickSortPuzzle {
  const rand = createSeededRng(seed);
  const { bySuit } = buildShowcaseTilePools();

  const availableFamilies = QUICK_SORT_FAMILY_CATALOG.filter(
    (fam) => (bySuit[fam.suit]?.length ?? 0) >= 2
  );
  const basketCount = difficulty === 'EXPLORE' ? 3 : 3;
  const chosenFamilies = shuffleArray(availableFamilies, rand).slice(0, basketCount);

  const categories: QuickSortCategory[] = chosenFamilies.map((fam) => {
    const pool = bySuit[fam.suit] ?? [];
    return {
      id: fam.suit,
      labelEn: fam.labelEn,
      labelAr: fam.labelAr,
      sampleFace: pool[0],
      accentHex: fam.accentHex,
    };
  });

  const totalItems = difficulty === 'MASTER' ? 20 : difficulty === 'ADEPT' ? 16 : 12;
  const queue: QuickSortItem[] = [];
  for (let i = 0; i < totalItems; i++) {
    const cat = categories[i % categories.length];
    const pool = bySuit[cat.id] ?? [cat.sampleFace];
    const face = pool[Math.floor(rand() * pool.length)] ?? cat.sampleFace;
    queue.push({
      id: `qs_${seed}_${i}`,
      face,
      categoryId: cat.id,
    });
  }
  const shuffledQueue = shuffleArray(queue, rand);
  const sortedCounts: Record<string, number> = {};
  for (const c of categories) {
    sortedCounts[c.id] = 0;
  }

  return {
    puzzleId: `mg_qs_${seed}_${difficulty}`,
    mode: 'QUICK_SORT',
    difficulty,
    seed,
    categories,
    queue: shuffledQueue,
    currentIndex: 0,
    sortedCounts,
    moves: 0,
    mistakes: 0,
    streak: 0,
    bestStreak: 0,
    history: [],
    solved: false,
  };
}

export function sortQuickTile(
  puzzle: QuickSortPuzzle,
  selectedCategoryId: string
): {
  puzzle: QuickSortPuzzle;
  outcome: 'IGNORED' | 'CORRECT' | 'WRONG';
} {
  if (puzzle.solved || puzzle.currentIndex >= puzzle.queue.length) {
    return { puzzle, outcome: 'IGNORED' };
  }
  const active = puzzle.queue[puzzle.currentIndex];
  if (!active) return { puzzle, outcome: 'IGNORED' };

  if (active.categoryId === selectedCategoryId) {
    const nextIndex = puzzle.currentIndex + 1;
    const nextStreak = puzzle.streak + 1;
    const solved = nextIndex >= puzzle.queue.length;
    return {
      outcome: 'CORRECT',
      puzzle: {
        ...puzzle,
        currentIndex: nextIndex,
        sortedCounts: {
          ...puzzle.sortedCounts,
          [selectedCategoryId]: (puzzle.sortedCounts[selectedCategoryId] ?? 0) + 1,
        },
        moves: puzzle.moves + 1,
        streak: nextStreak,
        bestStreak: Math.max(puzzle.bestStreak, nextStreak),
        history: [
          ...puzzle.history,
          { currentIndex: puzzle.currentIndex, categoryId: selectedCategoryId, prevStreak: puzzle.streak },
        ].slice(-24),
        solved,
      },
    };
  }

  return {
    outcome: 'WRONG',
    puzzle: {
      ...puzzle,
      moves: puzzle.moves + 1,
      mistakes: puzzle.mistakes + 1,
      streak: 0,
    },
  };
}

export function undoQuickSort(puzzle: QuickSortPuzzle): {
  puzzle: QuickSortPuzzle;
  undone: boolean;
} {
  if (puzzle.solved || puzzle.history.length === 0) {
    return { puzzle, undone: false };
  }
  const prev = puzzle.history[puzzle.history.length - 1];
  return {
    undone: true,
    puzzle: {
      ...puzzle,
      currentIndex: prev.currentIndex,
      sortedCounts: {
        ...puzzle.sortedCounts,
        [prev.categoryId]: Math.max(0, (puzzle.sortedCounts[prev.categoryId] ?? 1) - 1),
      },
      streak: prev.prevStreak,
      history: puzzle.history.slice(0, -1),
      solved: false,
    },
  };
}

export function getQuickSortHintCategoryId(puzzle: QuickSortPuzzle): string | null {
  if (puzzle.solved) return null;
  return puzzle.queue[puzzle.currentIndex]?.categoryId ?? null;
}

/**
 * Procedural Factory + Continuous Auto-Generation + Prize Chest Roller
 */
export function createAutoMiniGame(
  mode: MiniGameModeId,
  difficulty: MiniGameDifficulty = 'EXPLORE',
  seed = Math.floor(Math.random() * 0x7fffffff)
): AnyMiniGamePuzzle {
  switch (mode) {
    case 'PATTERN_MATRIX':
      return createPatternMatrixPuzzle(difficulty, seed);
    case 'SLIDING_MOSAIC':
      return createSlidingMosaicPuzzle(difficulty, seed);
    case 'MEMORY_SANCTUARY':
      return createMemorySanctuaryPuzzle(difficulty, seed);
    case 'TRIPLE_MATCH':
      return createTripleMatchPuzzle(difficulty, seed);
    case 'SEQUENCE_LINK':
      return createSequenceLinkPuzzle(difficulty, seed);
    case 'QUICK_SORT':
      return createQuickSortPuzzle(difficulty, seed);
  }
}

export function getNextAutoMiniGameSpec(
  currentMode: MiniGameModeId,
  streakCount: number
): { mode: MiniGameModeId; difficulty: MiniGameDifficulty } {
  const idx = MINI_GAME_MODES.indexOf(currentMode);
  const nextMode = MINI_GAME_MODES[(idx + 1) % MINI_GAME_MODES.length];
  const difficulty: MiniGameDifficulty =
    streakCount >= 5 ? 'MASTER' : streakCount >= 2 ? 'ADEPT' : 'EXPLORE';
  return { mode: nextMode, difficulty };
}

export function evaluateMiniGameStars(puzzle: AnyMiniGamePuzzle): 1 | 2 | 3 {
  switch (puzzle.mode) {
    case 'PATTERN_MATRIX':
      return puzzle.attempts <= 1 ? 3 : puzzle.attempts === 2 ? 2 : 1;
    case 'SLIDING_MOSAIC':
      return puzzle.moves <= puzzle.parMoves
        ? 3
        : puzzle.moves <= Math.round(puzzle.parMoves * 1.55)
          ? 2
          : 1;
    case 'MEMORY_SANCTUARY':
      return puzzle.moves <= puzzle.parMoves
        ? 3
        : puzzle.moves <= Math.round(puzzle.parMoves * 1.5)
          ? 2
          : 1;
    case 'TRIPLE_MATCH':
      return puzzle.moves <= puzzle.parMoves + 2
        ? 3
        : puzzle.moves <= puzzle.parMoves + 6
          ? 2
          : 1;
    case 'SEQUENCE_LINK':
      return puzzle.mistakes === 0 ? 3 : puzzle.mistakes <= 2 ? 2 : 1;
    case 'QUICK_SORT':
      return puzzle.mistakes === 0 ? 3 : puzzle.mistakes <= 2 ? 2 : 1;
  }
}

export function rollMiniGamePrize(
  puzzle: AnyMiniGamePuzzle,
  streakAfterWin: number
): MiniGamePrize {
  const rand = createSeededRng(puzzle.seed ^ 0x9e3779b9);
  const stars = evaluateMiniGameStars(puzzle);

  const baseGemsByDifficulty: Record<MiniGameDifficulty, number> = {
    EXPLORE: 5,
    ADEPT: 8,
    MASTER: 13,
  };
  const starBonus = stars === 3 ? 4 : stars === 2 ? 2 : 0;
  const streakBonus = Math.min(
    6,
    Math.floor(Math.max(0, streakAfterWin - 1) / 2) * 2
  );
  const gems = baseGemsByDifficulty[puzzle.difficulty] + starBonus + streakBonus;

  const xp =
    (puzzle.difficulty === 'MASTER'
      ? 90
      : puzzle.difficulty === 'ADEPT'
        ? 60
        : 40) +
    stars * 15;

  const assistRoll = rand();
  let assistType: 'HINT' | 'UNDO' | 'SHUFFLE' | undefined;
  let assistAmount: number | undefined;
  if (
    (puzzle.difficulty === 'MASTER' && stars === 3) ||
    (streakAfterWin > 0 && streakAfterWin % 3 === 0) ||
    assistRoll > 0.85
  ) {
    const assistKinds: Array<'HINT' | 'UNDO' | 'SHUFFLE'> = [
      'HINT',
      'UNDO',
      'SHUFFLE',
    ];
    assistType = assistKinds[Math.floor(rand() * assistKinds.length)];
    assistAmount = 1;
  }

  const rarity: MiniGamePrizeRarity =
    puzzle.difficulty === 'MASTER' && stars === 3
      ? 'MYTHIC'
      : stars === 3 || streakAfterWin >= 3
        ? 'ROYAL'
        : 'TREASURE';

  const titleEn =
    rarity === 'MYTHIC'
      ? 'Mythic Emerald Coffer'
      : rarity === 'ROYAL'
        ? 'Royal Sanctuary Chest'
        : 'Artisan Reward Pouch';
  const titleAr =
    rarity === 'MYTHIC'
      ? 'صندوق الزمرد الأسطوري'
      : rarity === 'ROYAL'
        ? 'صندوق الملاذ الملكي'
        : 'حقيبة جوائز الحرفي';

  return {
    puzzleId: puzzle.puzzleId,
    mode: puzzle.mode,
    difficulty: puzzle.difficulty,
    stars,
    gems,
    xp,
    assistType,
    assistAmount,
    rarity,
    titleEn,
    titleAr,
  };
}

import {
  CURATED_BLUEPRINTS,
  getStagePlanForLevel,
  synthesizeProceduralBlueprint,
  validateLayoutSlots,
} from './layouts.ts';
import {
  findLegalMoves,
  getMatchesCompleted,
  getSelectableTileIds,
  tilesOverlapXY,
} from './rules.ts';
import { solveBoard } from './solver.ts';
import {
  BoardTile,
  DEFAULT_SPECIAL_TILE_PROBABILITIES,
  GeneratedLevel,
  LayoutBlueprint,
  SpecialAssistRewardType,
  SpecialRewardKind,
  SpecialTileProbabilities,
  StagePlanId,
  TileFace,
  TileSlot,
} from './types.ts';

/**
 * Deterministic Mulberry32 PRNG.
 */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleArray<T>(items: T[], rand: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const WIND_NAMES = [
  { rank: 'E', en: 'Olive Branch', ar: 'غصن الزيتون', code: 'OL' },
  { rank: 'S', en: 'Cedar Tree', ar: 'شجرة الأرز', code: 'CD' },
  { rank: 'W', en: 'Ginkgo Leaf', ar: 'ورقة الجنكة', code: 'GK' },
  { rank: 'N', en: 'Oasis Palm', ar: 'نخلة الواحة', code: 'PM' },
];

const DRAGON_NAMES = [
  { rank: 'R', en: 'Crimson Phoenix', ar: 'طائر العنقاء', code: 'PX' },
  { rank: 'G', en: 'Emerald Heron', ar: 'مالك الحزين', code: 'HR' },
  { rank: 'W', en: 'Ivory Dove', ar: 'الحمامة البيضاء', code: 'DV' },
];

const SEASON_NAMES = [
  { rank: 1, en: 'Spring Sprout', ar: 'برعم الربيع', code: 'SP' },
  { rank: 2, en: 'Summer Sunflower', ar: 'دوار الشمس', code: 'SU' },
  { rank: 3, en: 'Autumn Acorn', ar: 'بلوط الخريف', code: 'AU' },
  { rank: 4, en: 'Winter Pine', ar: 'صنوبر الشتاء', code: 'WI' },
];

const FLOWER_NAMES = [
  { rank: 1, en: 'Water Lotus', ar: 'زهرة اللوتس', code: 'LT' },
  { rank: 2, en: 'Wild Orchid', ar: 'زهرة الأوركيد', code: 'OR' },
  { rank: 3, en: 'Desert Rose', ar: 'وردة الصحراء', code: 'RS' },
  { rank: 4, en: 'Royal Tulip', ar: 'زهرة التوليب', code: 'TL' },
  { rank: 5, en: 'Coral Hibiscus', ar: 'زهرة الكركديه', code: 'HB' },
  { rank: 6, en: 'Velvet Peony', ar: 'زهرة الفاوانيا', code: 'PN' },
  { rank: 7, en: 'Azure Bluebell', ar: 'جرسية زرقاء', code: 'BB' },
  { rank: 8, en: 'Spring Camellia', ar: 'زهرة الكاميليا', code: 'CM' },
];

const AQUATIC_NAMES = [
  { rank: 1, en: 'Coral Clownfish', ar: 'سمكة المهرج المرجانية', code: 'CF' },
  { rank: 2, en: 'Sapphire Angelfish', ar: 'سمكة الملاك الزرقاء', code: 'AF' },
  { rank: 3, en: 'Crimson Betta Fish', ar: 'سمكة البيتا القرمزية', code: 'BF' },
  { rank: 4, en: 'Twin Golden Koi', ar: 'توأم الكوي الذهبي', code: 'TK' },
  { rank: 5, en: 'Amber Seahorse', ar: 'فرس البحر العنبري', code: 'SH' },
  { rank: 6, en: 'Tropical Reef Tang', ar: 'سمكة الشعاب المدارية', code: 'RT' },
  { rank: 7, en: 'Emerald Nautilus', ar: 'صدفة النوتيلوس الزمردية', code: 'NT' },
  { rank: 8, en: 'Starlight Sea Star', ar: 'نجمة البحر المضيئة', code: 'SS' },
];

const GEOMETRIC_NAMES = [
  { rank: 1, en: 'Nested Emerald Squares', ar: 'مربعات متداخلة زمردية', code: 'SQ' },
  { rank: 2, en: 'Checkered Mosaic Square', ar: 'مربع الفسيفساء الملون', code: 'MS' },
  { rank: 3, en: 'Jade Hexagon Crest', ar: 'سداسي اليشم الهندسي', code: 'HX' },
  { rank: 4, en: 'Ruby Triangle Prism', ar: 'منشور المثلث الياقوتي', code: 'TR' },
  { rank: 5, en: 'Golden Diamond Rhombus', ar: 'معيّن الذهب المتوازن', code: 'DM' },
  { rank: 6, en: 'Eight-Point Octagram', ar: 'نجمة ثمانية إسلامية', code: 'OC' },
  { rank: 7, en: 'Spectrum Concentric Rings', ar: 'دوائر الطيف المتمركزة', code: 'RG' },
  { rank: 8, en: 'Isometric Cube Tile', ar: 'مكعب هندسي ثلاثي الأبعاد', code: 'CB' },
];

const ANIMAL_SUIT_NAMES: Array<{ en: string; ar: string }> = [
  { en: '', ar: '' },
  { en: 'Gazelle', ar: 'غزال' },
  { en: 'Red Fox', ar: 'ثعلب' },
  { en: 'Night Owl', ar: 'بومة' },
  { en: 'Forest Stag', ar: 'أيل' },
  { en: 'Golden Falcon', ar: 'صقر' },
  { en: 'Monarch Butterfly', ar: 'فراشة' },
  { en: 'Sea Turtle', ar: 'سلحفاة' },
  { en: 'River Koi', ar: 'سمكة' },
  { en: 'Atlas Lion', ar: 'أسد' },
];

export interface SpecialGenerationOptions {
  probabilities?: SpecialTileProbabilities;
  maxSpecialPairsPerLevel?: number;
  maxJackpotsPerLevel?: number;
  dailyRemainingByKind?: Partial<Record<SpecialRewardKind, number>>;
}

/**
 * Configurable rarity-probability roll for special reward tile pairs:
 * - JACKPOT: 0.05% (0.0005)
 * - RARE_TREASURE: 0.40% (0.004)
 * - ASSIST_REWARD: 1.50% (0.015)
 * - BONUS_POINTS: 3.00% (0.03)
 */
export function rollSpecialRewardKind(
  roll: number,
  probabilities: SpecialTileProbabilities = DEFAULT_SPECIAL_TILE_PROBABILITIES
): SpecialRewardKind | null {
  const pJackpot = Math.max(0, probabilities.JACKPOT);
  const pTreasure = pJackpot + Math.max(0, probabilities.RARE_TREASURE);
  const pAssist = pTreasure + Math.max(0, probabilities.ASSIST_REWARD);
  const pBonus = pAssist + Math.max(0, probabilities.BONUS_POINTS);

  if (roll < pJackpot) return 'JACKPOT';
  if (roll < pTreasure) return 'RARE_TREASURE';
  if (roll < pAssist) return 'ASSIST_REWARD';
  if (roll < pBonus) return 'BONUS_POINTS';
  return null;
}

export function createSpecialRewardPair(
  kind: SpecialRewardKind,
  levelSeed: number,
  pairSlotIndex: number,
  rand: () => number
): [TileFace, TileFace] {
  const pairSeedKey = `sp_${levelSeed}_${pairSlotIndex}_${kind}`;
  const assistOptions: SpecialAssistRewardType[] = ['HINT', 'UNDO', 'SHUFFLE'];
  const assistType =
    kind === 'ASSIST_REWARD'
      ? assistOptions[Math.floor(rand() * assistOptions.length)]
      : undefined;

  const metaByKind: Record<
    SpecialRewardKind,
    {
      suit: TileFace['suit'];
      en: string;
      ar: string;
      code: string;
      bonusGems?: number;
      bonusScore: number;
    }
  > = {
    BONUS_POINTS: {
      suit: 'CIRCLE',
      en: 'Golden Multiplier Seal',
      ar: 'ختم النقاط الذهبي',
      code: '★',
      bonusScore: 250,
    },
    ASSIST_REWARD: {
      suit: 'WIND',
      en: 'Artisan Aid Seal',
      ar: 'ختم المساعدة المجانية',
      code: '✦',
      bonusScore: 150,
    },
    RARE_TREASURE: {
      suit: 'SEASON',
      en: 'Imperial Gem Chest',
      ar: 'صندوق الجواهر النادر',
      code: '❖',
      bonusGems: 5,
      bonusScore: 500,
    },
    JACKPOT: {
      suit: 'DRAGON',
      en: 'Grand Imperial Jackpot',
      ar: 'الجائزة الكبرى الملكية',
      code: '♛',
      bonusGems: 12,
      bonusScore: 2500,
    },
  };

  const info = metaByKind[kind];
  const canonicalKey =
    kind === 'ASSIST_REWARD'
      ? `SPECIAL_ASSIST_${assistType ?? 'HINT'}`
      : `SPECIAL_${kind}`;
  const canonicalRank =
    kind === 'ASSIST_REWARD'
      ? assistType === 'UNDO'
        ? 2
        : assistType === 'SHUFFLE'
          ? 3
          : 1
      : 1;

  const face: TileFace = {
    id: canonicalKey,
    suit: info.suit,
    rank: canonicalRank,
    matchGroup: canonicalKey,
    labelEn: info.en,
    labelAr: info.ar,
    cornerCode: info.code,
    specialReward: {
      kind,
      pairSeedKey,
      assistType,
      bonusGems: info.bonusGems,
      bonusScore: info.bonusScore,
    },
  };

  return [face, face];
}

/**
 * Builds the authentic 144-tile Mahjong Solitaire deck as 72 matchable pairs
 * featuring strictly Animal & Botanical Plant symbols.
 */
export function createFullMahjongPairs(): Array<[TileFace, TileFace]> {
  const pairs: Array<[TileFace, TileFace]> = [];

  for (let r = 1; r <= 9; r++) {
    const bambooFace: TileFace = {
      id: `BAMBOO_${r}`,
      suit: 'BAMBOO',
      rank: r,
      matchGroup: `BAMBOO_${r}`,
      labelEn: r === 1 ? 'Sanctuary Songbird' : `${r} Bamboo Shoots`,
      labelAr: r === 1 ? 'عصفور المحمية' : `${r} براعم خيزران`,
      cornerCode: `${r}B`,
    };
    const animalMeta = ANIMAL_SUIT_NAMES[r] ?? { en: `${r} Fauna`, ar: `حيوان ${r}` };
    const charFace: TileFace = {
      id: `CHARACTER_${r}`,
      suit: 'CHARACTER',
      rank: r,
      matchGroup: `CHARACTER_${r}`,
      labelEn: animalMeta.en,
      labelAr: animalMeta.ar,
      cornerCode: `${r}A`,
    };
    const circleFace: TileFace = {
      id: `CIRCLE_${r}`,
      suit: 'CIRCLE',
      rank: r,
      matchGroup: `CIRCLE_${r}`,
      labelEn: r === 1 ? 'Royal Rosette Blossom' : `${r} Blossoms`,
      labelAr: r === 1 ? 'زهرة الوردية الملكية' : `${r} أزهار`,
      cornerCode: `${r}F`,
    };
    pairs.push([bambooFace, bambooFace], [bambooFace, bambooFace]);
    pairs.push([charFace, charFace], [charFace, charFace]);
    pairs.push([circleFace, circleFace], [circleFace, circleFace]);
  }

  for (const w of WIND_NAMES) {
    const face: TileFace = {
      id: `WIND_${w.rank}`,
      suit: 'WIND',
      rank: w.rank,
      matchGroup: `WIND_${w.rank}`,
      labelEn: w.en,
      labelAr: w.ar,
      cornerCode: w.code,
    };
    pairs.push([face, face], [face, face]);
  }

  for (const d of DRAGON_NAMES) {
    const face: TileFace = {
      id: `DRAGON_${d.rank}`,
      suit: 'DRAGON',
      rank: d.rank,
      matchGroup: `DRAGON_${d.rank}`,
      labelEn: d.en,
      labelAr: d.ar,
      cornerCode: d.code,
    };
    pairs.push([face, face], [face, face]);
  }

  for (const s of SEASON_NAMES) {
    const face: TileFace = {
      id: `SEASON_${s.rank}`,
      suit: 'SEASON',
      rank: s.rank,
      matchGroup: `SEASON_${s.rank}`,
      labelEn: s.en,
      labelAr: s.ar,
      cornerCode: s.code,
    };
    pairs.push([face, face]);
  }

  for (const f of FLOWER_NAMES) {
    const face: TileFace = {
      id: `FLOWER_${f.rank}`,
      suit: 'FLOWER',
      rank: f.rank,
      matchGroup: `FLOWER_${f.rank}`,
      labelEn: f.en,
      labelAr: f.ar,
      cornerCode: f.code,
    };
    pairs.push([face, face]);
  }

  for (const a of AQUATIC_NAMES) {
    const face: TileFace = {
      id: `AQUATIC_${a.rank}`,
      suit: 'AQUATIC',
      rank: a.rank,
      matchGroup: `AQUATIC_${a.rank}`,
      labelEn: a.en,
      labelAr: a.ar,
      cornerCode: a.code,
    };
    pairs.push([face, face]);
  }

  for (const g of GEOMETRIC_NAMES) {
    const face: TileFace = {
      id: `GEOMETRIC_${g.rank}`,
      suit: 'GEOMETRIC',
      rank: g.rank,
      matchGroup: `GEOMETRIC_${g.rank}`,
      labelEn: g.en,
      labelAr: g.ar,
      cornerCode: g.code,
    };
    pairs.push([face, face]);
  }

  return pairs; // 96 identical-shape pairs (animals, botanical, flowers, fish, and geometric shapes)
}

function injectSpecialPairsIntoSelection(
  selectedPairs: Array<[TileFace, TileFace]>,
  attemptSeed: number,
  rand: () => number,
  options?: SpecialGenerationOptions
): Array<[TileFace, TileFace]> {
  const probs = options?.probabilities ?? DEFAULT_SPECIAL_TILE_PROBABILITIES;
  const maxSpecialPairs = options?.maxSpecialPairsPerLevel ?? 3;
  const maxJackpots = options?.maxJackpotsPerLevel ?? 1;
  const dailyRemaining = options?.dailyRemainingByKind;

  const result = [...selectedPairs];
  let specialPlaced = 0;
  let jackpotsPlaced = 0;
  const usedThisLevel: Record<SpecialRewardKind, number> = {
    BONUS_POINTS: 0,
    ASSIST_REWARD: 0,
    RARE_TREASURE: 0,
    JACKPOT: 0,
  };

  for (let i = 0; i < result.length; i++) {
    if (specialPlaced >= maxSpecialPairs) break;
    const rolled = rollSpecialRewardKind(rand(), probs);
    if (!rolled) continue;

    if (rolled === 'JACKPOT' && jackpotsPlaced >= maxJackpots) {
      continue;
    }

    if (dailyRemaining) {
      const allowance = dailyRemaining[rolled] ?? Infinity;
      if (usedThisLevel[rolled] >= allowance) continue;
    }

    result[i] = createSpecialRewardPair(rolled, attemptSeed, i, rand);
    usedThisLevel[rolled] += 1;
    specialPlaced += 1;
    if (rolled === 'JACKPOT') jackpotsPlaced += 1;
  }

  return result;
}

/**
 * Assigns matching pairs to board slots using reverse-peeling so a valid removal order exists by construction.
 */
function assignPairsByReversePeel(
  slots: TileSlot[],
  pairPool: Array<[TileFace, TileFace]>,
  rand: () => number
): BoardTile[] | null {
  const placeholderFace: TileFace = {
    id: 'TEMP',
    suit: 'BAMBOO',
    rank: 1,
    matchGroup: 'TEMP',
    labelEn: 'Temp',
    labelAr: 'مؤقت',
    cornerCode: '1B',
  };

  const working: BoardTile[] = slots.map((s, idx) => ({
    id: `t_${idx}`,
    x: s.x,
    y: s.y,
    z: s.z,
    face: placeholderFace,
    removed: false,
  }));

  const peeledPairs: Array<[number, number]> = [];
  let remaining = working.length;

  while (remaining > 0) {
    const selectableIds = getSelectableTileIds(working);
    const selectableIndices: number[] = [];
    for (let i = 0; i < working.length; i++) {
      if (!working[i].removed && selectableIds.has(working[i].id)) {
        selectableIndices.push(i);
      }
    }

    if (selectableIndices.length < 2) {
      return null;
    }

    const shuffled = shuffleArray(selectableIndices, rand);
    shuffled.sort((ia, ib) => {
      const zDiff = working[ib].z - working[ia].z;
      if (zDiff !== 0 && rand() < 0.55) return zDiff;
      return 0;
    });

    const idxA = shuffled[0];
    const idxB = shuffled[1];
    working[idxA].removed = true;
    working[idxB].removed = true;
    peeledPairs.push([idxA, idxB]);
    remaining -= 2;
  }

  const shuffledPairs = shuffleArray(pairPool, rand);
  const finalTiles: BoardTile[] = slots.map((s, idx) => ({
    id: `t_${idx}`,
    x: s.x,
    y: s.y,
    z: s.z,
    face: placeholderFace,
    removed: false,
  }));

  for (let i = 0; i < peeledPairs.length; i++) {
    const [idxA, idxB] = peeledPairs[i];
    const [faceA, faceB] = shuffledPairs[i];
    finalTiles[idxA].face = faceA;
    finalTiles[idxB].face = faceB;
  }

  return finalTiles;
}

export function getBlueprintForLevel(levelNumber: number, seed: number): LayoutBlueprint {
  if (levelNumber >= 1 && levelNumber <= CURATED_BLUEPRINTS.length) {
    return CURATED_BLUEPRINTS[levelNumber - 1];
  }
  const rng = createSeededRng(seed ^ (levelNumber * 7919));
  return synthesizeProceduralBlueprint(levelNumber, rng);
}

function findTouchingOrCoveringNeighbors(
  tile: BoardTile,
  allTiles: BoardTile[]
): BoardTile[] {
  const neighbors: BoardTile[] = [];
  for (let i = 0; i < allTiles.length; i++) {
    const other = allTiles[i];
    if (other.id === tile.id) continue;
    const isCovering = other.z > tile.z && tilesOverlapXY(tile, other);
    const isHorizontalNeighbor =
      other.z === tile.z &&
      Math.abs(other.y - tile.y) < 2 &&
      Math.abs(other.x - tile.x) === 2;
    const isVerticalNeighbor =
      other.z === tile.z &&
      Math.abs(other.x - tile.x) < 2 &&
      Math.abs(other.y - tile.y) === 2;
    if (isCovering || isHorizontalNeighbor || isVerticalNeighbor) {
      neighbors.push(other);
    }
  }
  return neighbors;
}

/**
 * Applies progressive Stage Plan mechanics (`KEYSTONE_VAULT`, `VEILED_MYSTERY`,
 * `SOLAR_LUNAR`, `FROST_SHATTER`, `ROYAL_GAUNTLET`) along a solver-proven
 * solution path so the board remains 100% solvable by construction.
 */
export function applyStagePlanModifiers(
  tiles: BoardTile[],
  solutionPath: Array<[string, string]>,
  stagePlan: StagePlanId,
  levelNumber: number,
  rand: () => number
): BoardTile[] {
  const out: BoardTile[] = tiles.map((t) => ({ ...t }));
  if (stagePlan === 'CLASSIC_SANCTUARY' || stagePlan === 'VEILED_MYSTERY' || solutionPath.length < 4) {
    return out;
  }

  const indexById = new Map<string, number>();
  for (let i = 0; i < out.length; i++) {
    indexById.set(out[i].id, i);
  }

  const removalStep = new Map<string, number>();
  for (let step = 0; step < solutionPath.length; step++) {
    const [aId, bId] = solutionPath[step];
    removalStep.set(aId, step);
    removalStep.set(bId, step);
  }

  const totalPairs = solutionPath.length;
  const lockedModifiedIds = new Set<string>();

  const royalPairBucket = levelNumber % 3;
  const allowVault =
    stagePlan === 'KEYSTONE_VAULT' ||
    (stagePlan === 'ROYAL_GAUNTLET' && royalPairBucket === 0);
  const allowFrost =
    stagePlan === 'FROST_SHATTER' ||
    (stagePlan === 'ROYAL_GAUNTLET' && royalPairBucket === 0);
  const allowSolarLunar =
    stagePlan === 'SOLAR_LUNAR' ||
    (stagePlan === 'ROYAL_GAUNTLET' && royalPairBucket === 1);
  const allowCrownGuard =
    stagePlan === 'CROWN_GUARD' ||
    (stagePlan === 'ROYAL_GAUNTLET' && royalPairBucket === 1);
  const allowTwinChains =
    stagePlan === 'TWIN_CHAINS' ||
    (stagePlan === 'ROYAL_GAUNTLET' && royalPairBucket === 2);
  const allowEmber =
    stagePlan === 'EMBER_COUNTDOWN' ||
    (stagePlan === 'ROYAL_GAUNTLET' && royalPairBucket === 2);

  // 1. KEYSTONE_VAULT: wax-sealed pairs unlock after N matches
  if (allowVault) {
    const minStep = Math.max(3, Math.floor(totalPairs * 0.24));
    const maxStep = Math.max(minStep, Math.floor(totalPairs * 0.74));
    const desiredVaultPairs =
      stagePlan === 'ROYAL_GAUNTLET'
        ? 2
        : tiles.length >= 100
          ? 3
          : 2;

    const candidateSteps: number[] = [];
    for (let s = minStep; s <= maxStep; s++) {
      candidateSteps.push(s);
    }
    const pickedSteps = shuffleArray(candidateSteps, rand)
      .slice(0, desiredVaultPairs)
      .sort((a, b) => a - b);

    for (const step of pickedSteps) {
      const [aId, bId] = solutionPath[step];
      const idxA = indexById.get(aId);
      const idxB = indexById.get(bId);
      if (idxA === undefined || idxB === undefined) continue;
      // Guarantee threshold <= step so the pair is unlocked when its turn in solutionPath arrives
      const threshold = Math.max(2, Math.min(step, Math.round(step * 0.85)));
      out[idxA].sealUnlockAtMatches = threshold;
      out[idxB].sealUnlockAtMatches = threshold;
      lockedModifiedIds.add(aId);
      lockedModifiedIds.add(bId);
    }
  }

  // 2. FROST_SHATTER: frosted tiles thaw when an initial anchor neighbor is cleared
  if (allowFrost) {
    const desiredFrostTiles =
      stagePlan === 'ROYAL_GAUNTLET'
        ? 4
        : tiles.length >= 100
          ? 6
          : 4;
    const candidateIds: Array<{ id: string; anchors: string[] }> = [];

    for (let step = 2; step < totalPairs - 1; step++) {
      const pair = solutionPath[step];
      for (const tid of pair) {
        if (lockedModifiedIds.has(tid)) continue;
        const idx = indexById.get(tid);
        if (idx === undefined) continue;
        const tile = out[idx];
        const neighbors = findTouchingOrCoveringNeighbors(tile, out).filter(
          (n) => (removalStep.get(n.id) ?? Infinity) < step
        );
        if (neighbors.length === 0) continue;
        // Prefer neighbors removed soonest before `step` (but > 0 away) for satisfying chain reactions
        const anchors = shuffleArray(neighbors, rand)
          .slice(0, Math.min(2, neighbors.length))
          .map((n) => n.id);
        candidateIds.push({ id: tid, anchors });
      }
    }

    const chosenFrost = shuffleArray(candidateIds, rand).slice(0, desiredFrostTiles);
    for (const item of chosenFrost) {
      const idx = indexById.get(item.id);
      if (idx === undefined) continue;
      out[idx].frostAnchorNeighborIds = item.anchors;
      lockedModifiedIds.add(item.id);
    }
  }

  // 3. SOLAR_LUNAR: Sun (even match) & Moon (odd match) phase tiles
  if (allowSolarLunar) {
    const coverageRatio = stagePlan === 'ROYAL_GAUNTLET' ? 0.3 : 0.42;
    const openingLegal = findLegalMoves(out, { matchesCompleted: 0 });
    const keepNeutralPair = openingLegal.length > 1 ? openingLegal[1] : null;
    const neutralIds = new Set<string>(
      keepNeutralPair ? [keepNeutralPair[0].id, keepNeutralPair[1].id] : []
    );

    // Ensure step 0 (SUN) and step 2+ follow exact turn parity
    for (let step = 0; step < totalPairs - 2; step++) {
      if (step === 1) continue; // Keep step 1 neutral to avoid restricting opening moves at step 0
      const [aId, bId] = solutionPath[step];
      if (neutralIds.has(aId) || neutralIds.has(bId)) continue;
      if (lockedModifiedIds.has(aId) || lockedModifiedIds.has(bId)) continue;
      if (step > 0 && rand() > coverageRatio) continue;

      const idxA = indexById.get(aId);
      const idxB = indexById.get(bId);
      if (idxA === undefined || idxB === undefined) continue;

      const phase: 'SUN' | 'MOON' = step % 2 === 0 ? 'SUN' : 'MOON';
      out[idxA].celestialPhase = phase;
      out[idxB].celestialPhase = phase;
      lockedModifiedIds.add(aId);
      lockedModifiedIds.add(bId);
    }
  }

  // 4. CROWN_GUARD: top-layer Crown Keys shield base tiles until cleared
  if (allowCrownGuard) {
    const earliestCrownPool = out
      .filter(
        (t) =>
          t.z >= 2 &&
          !lockedModifiedIds.has(t.id) &&
          (removalStep.get(t.id) ?? Infinity) <= Math.floor(totalPairs * 0.65)
      )
      .sort((a, b) => (removalStep.get(a.id) ?? 0) - (removalStep.get(b.id) ?? 0));

    const desiredKeys =
      stagePlan === 'ROYAL_GAUNTLET'
        ? 3
        : tiles.length >= 100
          ? 5
          : 4;
    const pickedKeys = earliestCrownPool.slice(0, desiredKeys);
    if (pickedKeys.length >= 1) {
      let maxCrownStep = 0;
      for (const k of pickedKeys) {
        maxCrownStep = Math.max(maxCrownStep, removalStep.get(k.id) ?? 0);
      }
      const guardedCandidates = out.filter(
        (t) =>
          t.z === 0 &&
          !lockedModifiedIds.has(t.id) &&
          (removalStep.get(t.id) ?? -1) > maxCrownStep
      );
      const desiredGuarded =
        stagePlan === 'ROYAL_GAUNTLET'
          ? 4
          : tiles.length >= 100
            ? 8
            : 6;
      const pickedGuarded = shuffleArray(guardedCandidates, rand).slice(
        0,
        desiredGuarded
      );
      if (pickedGuarded.length >= 2) {
        for (const k of pickedKeys) {
          const idx = indexById.get(k.id);
          if (idx !== undefined) {
            out[idx].isCrownKey = true;
            lockedModifiedIds.add(k.id);
          }
        }
        for (const g of pickedGuarded) {
          const idx = indexById.get(g.id);
          if (idx !== undefined) {
            out[idx].crownGuarded = true;
            lockedModifiedIds.add(g.id);
          }
        }
      }
    }
  }

  // 5. TWIN_CHAINS: paired endpoints across wings open only when both are free
  if (allowTwinChains) {
    const simTiles: BoardTile[] = out.map((t) => ({ ...t }));
    const simById = new Map<string, BoardTile>();
    for (const t of simTiles) simById.set(t.id, t);

    const freeAtStep: Array<Set<string>> = [];
    for (let step = 0; step < totalPairs; step++) {
      freeAtStep.push(
        getSelectableTileIds(simTiles, {
          matchesCompleted: step,
          ignoreSpecialLocks: true,
        })
      );
      const [remA, remB] = solutionPath[step];
      const sA = simById.get(remA);
      const sB = simById.get(remB);
      if (sA) sA.removed = true;
      if (sB) sB.removed = true;
    }

    const desiredChains =
      stagePlan === 'ROYAL_GAUNTLET'
        ? 2
        : tiles.length >= 100
          ? 4
          : 3;
    const candidateLinks: Array<{ aId: string; bId: string; dist: number }> = [];

    for (let stepA = 1; stepA < totalPairs - 2; stepA++) {
      const pairA = solutionPath[stepA];
      for (const aId of pairA) {
        if (lockedModifiedIds.has(aId)) continue;
        const idxA = indexById.get(aId);
        if (idxA === undefined) continue;
        const tileA = out[idxA];

        const maxLook = Math.min(totalPairs - 1, stepA + 6);
        for (let stepB = stepA + 1; stepB <= maxLook; stepB++) {
          for (const bId of solutionPath[stepB]) {
            if (bId === aId || lockedModifiedIds.has(bId)) continue;
            if (!freeAtStep[stepA].has(bId)) continue;
            const idxB = indexById.get(bId);
            if (idxB === undefined) continue;
            const tileB = out[idxB];
            const dist = Math.hypot(tileA.x - tileB.x, tileA.y - tileB.y);
            if (dist >= 3) {
              candidateLinks.push({ aId, bId, dist });
            }
          }
        }
      }
    }

    const shuffledLinks = shuffleArray(candidateLinks, rand).sort(
      (l1, l2) => l2.dist - l1.dist
    );
    let groupNum = 1;
    for (const link of shuffledLinks) {
      if (groupNum > desiredChains) break;
      if (lockedModifiedIds.has(link.aId) || lockedModifiedIds.has(link.bId)) continue;
      const idxA = indexById.get(link.aId);
      const idxB = indexById.get(link.bId);
      if (idxA === undefined || idxB === undefined) continue;

      out[idxA].chainPartnerId = link.bId;
      out[idxA].chainGroupNumber = groupNum;
      out[idxB].chainPartnerId = link.aId;
      out[idxB].chainGroupNumber = groupNum;
      lockedModifiedIds.add(link.aId);
      lockedModifiedIds.add(link.bId);
      groupNum++;
    }
  }

  // 6. EMBER_COUNTDOWN: priority countdown tiles defused before cooldown
  if (allowEmber) {
    const desiredEmbers =
      stagePlan === 'ROYAL_GAUNTLET'
        ? 3
        : tiles.length >= 100
          ? 6
          : 4;
    const emberCandidates: Array<{ id: string; step: number }> = [];
    const maxStep = Math.min(totalPairs - 2, 12);

    for (let step = 1; step <= maxStep; step++) {
      const [aId, bId] = solutionPath[step];
      if (!lockedModifiedIds.has(aId)) {
        emberCandidates.push({ id: aId, step });
      } else if (!lockedModifiedIds.has(bId)) {
        emberCandidates.push({ id: bId, step });
      }
    }

    const pickedEmbers = shuffleArray(emberCandidates, rand).slice(0, desiredEmbers);
    for (const item of pickedEmbers) {
      const idx = indexById.get(item.id);
      if (idx === undefined) continue;
      out[idx].emberDeadlineMatches = Math.max(4, item.step + 3);
      lockedModifiedIds.add(item.id);
    }
  }

  // Preserve subtle level progression seed dependency
  if (levelNumber < 0) return out;
  return out;
}

/**
 * Deterministically turns a balanced subset of matching pairs face-down (upside down)
 * while preserving at least two open face-up pairs at stage start for smooth playability.
 */
export function assignFaceDownPairs(
  tiles: BoardTile[],
  levelNumber: number,
  rand: () => number,
  stagePlan: StagePlanId = 'CLASSIC_SANCTUARY'
): BoardTile[] {
  if (tiles.length < 8) return tiles;

  // Avoid mixing upside-down hidden tiles onto boards that already use active lock/turn symbols
  if (
    stagePlan !== 'VEILED_MYSTERY' &&
    stagePlan !== 'CLASSIC_SANCTUARY' &&
    stagePlan !== 'KEYSTONE_VAULT'
  ) {
    return tiles;
  }

  const targetPairs =
    stagePlan === 'VEILED_MYSTERY'
      ? Math.min(6, Math.max(4, Math.floor(tiles.length / 14)))
      : stagePlan === 'KEYSTONE_VAULT'
        ? 1
        : levelNumber <= 1
          ? 1
          : 2;
  const maxAllowedPairs = Math.max(1, Math.floor(tiles.length / 8));
  const desiredPairs = Math.min(targetPairs, maxAllowedPairs);

  const initialLegalMoves = findLegalMoves(tiles, { matchesCompleted: 0 });
  const protectedIds = new Set<string>();
  let protectedPairCount = 0;
  for (const [a, b] of initialLegalMoves) {
    if (protectedPairCount >= 2) break;
    if (!protectedIds.has(a.id) && !protectedIds.has(b.id)) {
      protectedIds.add(a.id);
      protectedIds.add(b.id);
      protectedPairCount += 1;
    }
  }

  const byShapeKey = new Map<string, number[]>();
  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i];
    if (protectedIds.has(t.id)) continue;
    // Keep mechanic-locked tiles face-up so seals/frost/sun-moon/crown/chain/ember badges stay clearly readable
    if (
      t.sealUnlockAtMatches !== undefined ||
      (t.frostAnchorNeighborIds && t.frostAnchorNeighborIds.length > 0) ||
      t.celestialPhase !== undefined ||
      t.isCrownKey ||
      t.crownGuarded ||
      t.chainPartnerId !== undefined ||
      t.emberDeadlineMatches !== undefined
    ) {
      continue;
    }
    const key = `${t.face.id}::${t.face.matchGroup}`;
    const arr = byShapeKey.get(key);
    if (arr) arr.push(i);
    else byShapeKey.set(key, [i]);
  }

  const candidatePairs: Array<[number, number]> = [];
  for (const indices of byShapeKey.values()) {
    const shuffledIdx = shuffleArray(indices, rand);
    for (let i = 0; i + 1 < shuffledIdx.length; i += 2) {
      candidatePairs.push([shuffledIdx[i], shuffledIdx[i + 1]]);
    }
  }

  const chosenPairs = shuffleArray(candidatePairs, rand).slice(0, desiredPairs);
  if (chosenPairs.length === 0) return tiles;

  const faceDownIdx = new Set<number>();
  for (const [iA, iB] of chosenPairs) {
    faceDownIdx.add(iA);
    faceDownIdx.add(iB);
  }

  return tiles.map((bt, idx) =>
    faceDownIdx.has(idx) ? { ...bt, faceDown: true } : bt
  );
}

/**
 * Generates and strictly validates a solvable level using an independent forward solver,
 * optionally injecting rare special reward tile pairs and progressive Stage Plan mechanics.
 */
export function generateValidatedLevel(
  levelNumber: number,
  seed: number,
  customBlueprint?: LayoutBlueprint,
  specialOptions?: SpecialGenerationOptions
): GeneratedLevel {
  const blueprint = customBlueprint ?? getBlueprintForLevel(levelNumber, seed);
  const validation = validateLayoutSlots(blueprint.slots);
  const activeBlueprint = validation.valid ? blueprint : CURATED_BLUEPRINTS[0];
  const stagePlan = getStagePlanForLevel(levelNumber, activeBlueprint.stagePlan);

  const pairCount = activeBlueprint.slots.length / 2;
  const fullPairs = createFullMahjongPairs();

  const maxAttempts = 18;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const attemptSeed = (seed + levelNumber * 104729 + attempt * 3571) >>> 0;
    const rng = createSeededRng(attemptSeed);
    const basePairs = shuffleArray(fullPairs, rng).slice(0, pairCount);
    const selectedPairs = injectSpecialPairsIntoSelection(
      basePairs,
      attemptSeed,
      rng,
      specialOptions
    );

    const candidateTiles = assignPairsByReversePeel(activeBlueprint.slots, selectedPairs, rng);
    if (!candidateTiles) continue;

    if (findLegalMoves(candidateTiles, { matchesCompleted: 0 }).length < 2) continue;

    const baseSolve = solveBoard(candidateTiles, { maxNodes: 18000, timeoutMs: 220 });
    if (!baseSolve.solvable) continue;

    const withMechanics = applyStagePlanModifiers(
      candidateTiles,
      baseSolve.solutionPath,
      stagePlan,
      levelNumber,
      rng
    );

    if (findLegalMoves(withMechanics, { matchesCompleted: 0 }).length < 2) continue;

    const verifiedSolve =
      stagePlan === 'CLASSIC_SANCTUARY' || stagePlan === 'VEILED_MYSTERY'
        ? baseSolve
        : solveBoard(withMechanics, {
            maxNodes: 24000,
            timeoutMs: 280,
            initialMatchesCompleted: 0,
          });

    if (verifiedSolve.solvable) {
      const withConcealed = assignFaceDownPairs(
        withMechanics,
        levelNumber,
        rng,
        stagePlan
      );
      return {
        levelNumber,
        seed: attemptSeed,
        blueprintId: activeBlueprint.id,
        nameEn: activeBlueprint.nameEn,
        nameAr: activeBlueprint.nameAr,
        stagePlan,
        tiles: withConcealed,
        solutionPreview: verifiedSolve.solutionPath,
        metrics: verifiedSolve.metrics,
      };
    }
  }

  const fallbackBlueprint = CURATED_BLUEPRINTS[0];
  const fallbackPlan = getStagePlanForLevel(levelNumber, activeBlueprint.stagePlan);
  const fallbackRng = createSeededRng(seed + 99991);
  const fallbackPairs = shuffleArray(fullPairs, fallbackRng).slice(
    0,
    fallbackBlueprint.slots.length / 2
  );
  const fallbackTiles =
    assignPairsByReversePeel(fallbackBlueprint.slots, fallbackPairs, fallbackRng) ?? [];
  const baseFallbackSolve = solveBoard(fallbackTiles, { maxNodes: 20000, timeoutMs: 300 });
  const fallbackWithMechanics = applyStagePlanModifiers(
    fallbackTiles,
    baseFallbackSolve.solutionPath,
    fallbackPlan,
    levelNumber,
    fallbackRng
  );
  const fallbackSolve = solveBoard(fallbackWithMechanics, {
    maxNodes: 22000,
    timeoutMs: 300,
  });
  const finalFallbackTiles = fallbackSolve.solvable ? fallbackWithMechanics : fallbackTiles;
  const finalFallbackSolve = fallbackSolve.solvable ? fallbackSolve : baseFallbackSolve;
  const fallbackWithConcealed = assignFaceDownPairs(
    finalFallbackTiles,
    levelNumber,
    fallbackRng,
    fallbackPlan
  );

  return {
    levelNumber,
    seed,
    blueprintId: fallbackBlueprint.id,
    nameEn: fallbackBlueprint.nameEn,
    nameAr: fallbackBlueprint.nameAr,
    stagePlan: fallbackSolve.solvable ? fallbackPlan : 'CLASSIC_SANCTUARY',
    tiles: fallbackWithConcealed,
    solutionPreview: finalFallbackSolve.solutionPath,
    metrics: finalFallbackSolve.metrics,
  };
}

/**
 * Safely shuffles remaining active tiles while preserving exact tile faces and special pairs,
 * guaranteeing the resulting board has legal moves AND passes the full solver.
 */
export function shuffleRemainingTiles(
  currentTiles: BoardTile[],
  seed: number,
  matchesCompleted?: number
): BoardTile[] | null {
  const activeTiles = currentTiles.filter((t) => !t.removed);
  if (activeTiles.length < 2 || activeTiles.length % 2 !== 0) {
    return null;
  }
  const effectiveMatchesCompleted =
    matchesCompleted ?? getMatchesCompleted(currentTiles, []);

  const byShapeKey = new Map<string, TileFace[]>();
  for (const t of activeTiles) {
    const key = `${t.face.id}::${t.face.matchGroup}`;
    const arr = byShapeKey.get(key);
    if (arr) arr.push(t.face);
    else byShapeKey.set(key, [t.face]);
  }

  const remainingPairs: Array<[TileFace, TileFace]> = [];
  for (const faces of byShapeKey.values()) {
    if (faces.length % 2 !== 0) return null;
    for (let i = 0; i < faces.length; i += 2) {
      remainingPairs.push([faces[i], faces[i + 1]]);
    }
  }

  const activeSlots: TileSlot[] = activeTiles.map((t) => ({
    x: t.x,
    y: t.y,
    z: t.z,
  }));

  // Pass 1: try preserving existing slot locks; Pass 2: clear special locks so shuffle never deadlocks
  for (let pass = 0; pass < 2; pass++) {
    const keepLocks = pass === 0;
    const attempts = keepLocks ? 8 : 16;

    for (let attempt = 0; attempt < attempts; attempt++) {
      const rng = createSeededRng((seed + pass * 17903 + attempt * 6133) >>> 0);
      const assigned = assignPairsByReversePeel(activeSlots, remainingPairs, rng);
      if (!assigned) continue;

      let activeCursor = 0;
      const merged: BoardTile[] = currentTiles.map((orig) => {
        if (orig.removed) return orig;
        const newFace = assigned[activeCursor++].face;
        if (keepLocks) {
          return {
            ...orig,
            face: newFace,
          };
        }
        return {
          ...orig,
          face: newFace,
          sealUnlockAtMatches: undefined,
          celestialPhase: undefined,
          frostAnchorNeighborIds: undefined,
          isCrownKey: undefined,
          crownGuarded: undefined,
          chainPartnerId: undefined,
          chainGroupNumber: undefined,
          emberDeadlineMatches: undefined,
        };
      });

      if (
        findLegalMoves(merged, { matchesCompleted: effectiveMatchesCompleted }).length === 0
      ) {
        continue;
      }

      const solved = solveBoard(merged, {
        maxNodes: 16000,
        timeoutMs: 200,
        initialMatchesCompleted: effectiveMatchesCompleted,
      });
      if (solved.solvable) {
        return merged;
      }
    }
  }

  return null;
}

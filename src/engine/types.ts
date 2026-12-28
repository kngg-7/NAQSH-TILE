export type TileSuit =
  | 'BAMBOO'
  | 'CHARACTER'
  | 'CIRCLE'
  | 'WIND'
  | 'DRAGON'
  | 'SEASON'
  | 'FLOWER'
  | 'AQUATIC'
  | 'GEOMETRIC';

export type SpecialRewardKind =
  | 'BONUS_POINTS'
  | 'ASSIST_REWARD'
  | 'RARE_TREASURE'
  | 'JACKPOT';

export type SpecialAssistRewardType = 'HINT' | 'UNDO' | 'SHUFFLE';

export interface SpecialRewardMeta {
  kind: SpecialRewardKind;
  pairSeedKey: string;
  assistType?: SpecialAssistRewardType;
  bonusGems?: number;
  bonusScore?: number;
}

export interface SpecialTileProbabilities {
  BONUS_POINTS: number;
  ASSIST_REWARD: number;
  RARE_TREASURE: number;
  JACKPOT: number;
}

export const DEFAULT_SPECIAL_TILE_PROBABILITIES: SpecialTileProbabilities = {
  BONUS_POINTS: 0.03, // 3.00%
  ASSIST_REWARD: 0.006, // 0.60%
  RARE_TREASURE: 0.004, // 0.40%
  JACKPOT: 0.0005, // 0.05%
};

export interface TileFace {
  id: string; // e.g. "BAMBOO_1", "WIND_EAST", "SEASON_SPRING", "SPECIAL_JACKPOT_0"
  suit: TileSuit;
  rank: number | string; // 1..9 or 'E','S','W','N' or 'R','G','W' or '1'..'4'
  matchGroup: string; // Strictly identical for matching shapes (every unique shape requires an exact match)
  labelEn: string;
  labelAr: string;
  cornerCode: string; // Accessible non-colorblind short glyph e.g. "1B", "5A", "OL", "PX", "SP"
  specialReward?: SpecialRewardMeta;
}

export interface TileSlot {
  x: number; // Half-tile units (standard tile spans [x, x+2))
  y: number; // Half-tile units (standard tile spans [y, y+2))
  z: number; // Layer index 0..N
}

export type StagePlanId =
  | 'CLASSIC_SANCTUARY'
  | 'KEYSTONE_VAULT'
  | 'VEILED_MYSTERY'
  | 'SOLAR_LUNAR'
  | 'FROST_SHATTER'
  | 'CROWN_GUARD'
  | 'TWIN_CHAINS'
  | 'EMBER_COUNTDOWN'
  | 'ROYAL_GAUNTLET';

export interface BoardMechanicContext {
  matchesCompleted?: number;
  ignoreSpecialLocks?: boolean;
}

export interface BoardTile extends TileSlot {
  id: string;
  face: TileFace;
  removed: boolean;
  faceDown?: boolean;
  sealUnlockAtMatches?: number;
  celestialPhase?: 'SUN' | 'MOON';
  frostAnchorNeighborIds?: string[];
  isCrownKey?: boolean;
  crownGuarded?: boolean;
  chainPartnerId?: string;
  chainGroupNumber?: number;
  emberDeadlineMatches?: number;
}

export type DifficultyTier = 'SERENE' | 'BALANCED' | 'STRATEGIC' | 'MASTER';

export interface LayoutBlueprint {
  id: string;
  nameEn: string;
  nameAr: string;
  subtitleEn: string;
  subtitleAr: string;
  targetDifficulty: DifficultyTier;
  stagePlan?: StagePlanId;
  slots: TileSlot[];
  isAiSuggested?: boolean;
}

export interface DifficultyMetrics {
  tileCount: number;
  layerCount: number;
  openingMoves: number;
  blockingRatio: number;
  backtracks: number;
  estimatedTier: DifficultyTier;
}

export interface SolverResult {
  solvable: boolean;
  solutionPath: Array<[string, string]>;
  nodesExplored: number;
  backtracks: number;
  timedOut: boolean;
  metrics: DifficultyMetrics;
}

export interface GeneratedLevel {
  levelNumber: number;
  seed: number;
  blueprintId: string;
  nameEn: string;
  nameAr: string;
  stagePlan: StagePlanId;
  tiles: BoardTile[];
  solutionPreview: Array<[string, string]>;
  metrics: DifficultyMetrics;
}

export interface ComboState {
  count: number;
  multiplier: number;
  lastMatchTimestampMs: number | null;
  windowMs: number;
  remainingWindowMs: number;
  maxComboAchieved: number;
}

export interface ScoreBreakdown {
  basePoints: number;
  comboBonus: number;
  specialBonus: number;
  totalPoints: number;
  isDoubleScoreActive: boolean;
}

export interface MoveRecord {
  kind?: 'TRAY_PICK' | 'TRAY_MATCH' | 'DIRECT_MATCH';
  tileAId: string;
  tileBId: string;
  matchedTrayTile?: BoardTile;
  pointsAwarded: number;
  scoreBreakdown?: ScoreBreakdown;
  comboCountAtMove: number;
  comboMultiplierAtMove: number;
  prevCombo?: ComboState;
  prevDoubleScoreUntilMs?: number | null;
  timestampMs: number;
  gemDropped: boolean;
  specialKindTriggered?: SpecialRewardKind;
}

export type GamePhase =
  | 'TITLE_MENU'
  | 'LEVEL_SELECT'
  | 'PLAYING'
  | 'PAUSED'
  | 'VICTORY'
  | 'DEAD_END';

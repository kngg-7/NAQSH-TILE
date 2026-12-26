import {
  BoardTile,
  ComboState,
  DifficultyTier,
  ScoreBreakdown,
  SpecialRewardKind,
  StagePlanId,
} from './types.ts';

export const DEFAULT_COMBO_WINDOW_MS = 7000;
export const FAST_COMBO_THRESHOLD_MS = 2400;
export const DOUBLE_SCORE_DURATION_MS = 14000;

export type ComboVisualTier = 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'MAX';

export interface ComboPraiseSpec {
  word: string;
  count: number;
  hitLabel: string;
  textColor: string;
  glowColor: string;
}

const HIGH_STREAK_PRAISE_ENTRIES: Array<{
  ar: string;
  en: string;
  tr: string;
  de: string;
  ku: string;
  textColor: string;
  glowColor: string;
}> = [
  { ar: 'مذهل', en: 'Amazing', tr: 'Harika', de: 'Fantastisch', ku: 'سەرسوڕهێنەر', textColor: '#FB7185', glowColor: 'rgba(251, 113, 133, 0.92)' },
  { ar: 'بارع', en: 'Brilliant', tr: 'Müthiş', de: 'Brillant', ku: 'زیرەک', textColor: '#FB923C', glowColor: 'rgba(251, 146, 60, 0.92)' },
  { ar: 'خارق', en: 'Unstoppable', tr: 'Durdurulamaz', de: 'Unaufhaltsam', ku: 'بێوێنە', textColor: '#2DD4BF', glowColor: 'rgba(45, 212, 191, 0.92)' },
  { ar: 'مبهر', en: 'Dazzling', tr: 'Göz Alıcı', de: 'Glänzend', ku: 'درەوشاوە', textColor: '#F472B6', glowColor: 'rgba(244, 114, 182, 0.92)' },
  { ar: 'أسطوري', en: 'Legendary', tr: 'Efsanevi', de: 'Legendär', ku: 'ئەفسانەیی', textColor: '#FEF08A', glowColor: 'rgba(254, 240, 138, 0.95)' },
  { ar: 'فائق', en: 'Sensational', tr: 'Olağanüstü', de: 'Sensationell', ku: 'نایاب', textColor: '#67E8F9', glowColor: 'rgba(103, 232, 249, 0.92)' },
  { ar: 'عبقري', en: 'Masterful', tr: 'Ustaca', de: 'Meisterhaft', ku: 'شارەزا', textColor: '#A78BFA', glowColor: 'rgba(167, 139, 250, 0.92)' },
  { ar: 'لا يُقهر', en: 'Invincible', tr: 'Yenilmez', de: 'Unbesiegbar', ku: 'نەبەزیو', textColor: '#FCA5A5', glowColor: 'rgba(252, 165, 165, 0.92)' },
  { ar: 'متألق', en: 'Radiant', tr: 'Parlak', de: 'Strahlend', ku: 'گەشاوە', textColor: '#FCD34D', glowColor: 'rgba(252, 211, 77, 0.92)' },
  { ar: 'بطولي', en: 'Heroic', tr: 'Kahramanca', de: 'Heroisch', ku: 'قارەمانانە', textColor: '#6EE7B7', glowColor: 'rgba(110, 231, 183, 0.92)' },
  { ar: 'ملكي', en: 'Majestic', tr: 'Görkemli', de: 'Majestätisch', ku: 'شاهانە', textColor: '#F9A8D4', glowColor: 'rgba(249, 168, 212, 0.92)' },
  { ar: 'إعجازي', en: 'Phenomenal', tr: 'Fenomenal', de: 'Phänomenal', ku: 'سەیر', textColor: '#93C5FD', glowColor: 'rgba(147, 197, 253, 0.92)' },
  { ar: 'ساحر', en: 'Enchanting', tr: 'Büyüleyici', de: 'Bezaubernd', ku: 'جادوویی', textColor: '#D8B4FE', glowColor: 'rgba(216, 180, 254, 0.92)' },
  { ar: 'خرافي', en: 'Mythic', tr: 'Mitsi', de: 'Mythisch', ku: 'ئەفسانی', textColor: '#FDBA74', glowColor: 'rgba(253, 186, 116, 0.92)' },
  { ar: 'مثالي', en: 'Flawless', tr: 'Kusursuz', de: 'Makellos', ku: 'بێخەوش', textColor: '#A5F3FC', glowColor: 'rgba(165, 243, 252, 0.95)' },
];

type SupportedLang = 'en' | 'ar' | 'tr' | 'de' | 'ku';

function pickComboWord(
  lang: SupportedLang,
  words: { en: string; ar: string; tr: string; de: string; ku: string }
): string {
  return words[lang] ?? words.en;
}

export function getComboPraiseSpec(
  comboCount: number,
  lang: SupportedLang = 'en'
): ComboPraiseSpec | null {
  if (comboCount < 2) return null;
  const hitLabel = lang === 'ar' || lang === 'ku' ? `×${comboCount}` : `x${comboCount}`;
  if (comboCount === 2) {
    return {
      word: pickComboWord(lang, {
        en: 'Combo',
        ar: 'تتابع',
        tr: 'Seri',
        de: 'Kombo',
        ku: 'زنجیرە',
      }),
      count: comboCount,
      hitLabel,
      textColor: '#FDE047',
      glowColor: 'rgba(253, 224, 71, 0.9)',
    };
  }
  if (comboCount === 3) {
    return {
      word: pickComboWord(lang, {
        en: 'Great',
        ar: 'عظيم',
        tr: 'Süper',
        de: 'Stark',
        ku: 'باش',
      }),
      count: comboCount,
      hitLabel,
      textColor: '#34D399',
      glowColor: 'rgba(52, 211, 153, 0.9)',
    };
  }
  if (comboCount === 4) {
    return {
      word: pickComboWord(lang, {
        en: 'Wonderful',
        ar: 'رائع',
        tr: 'Şahane',
        de: 'Wunderbar',
        ku: 'نایاب',
      }),
      count: comboCount,
      hitLabel,
      textColor: '#38BDF8',
      glowColor: 'rgba(56, 189, 248, 0.92)',
    };
  }
  if (comboCount === 5) {
    return {
      word: pickComboWord(lang, {
        en: 'Excellent',
        ar: 'ممتاز',
        tr: 'Mükemmel',
        de: 'Exzellent',
        ku: 'بەرز',
      }),
      count: comboCount,
      hitLabel,
      textColor: '#C084FC',
      glowColor: 'rgba(192, 132, 252, 0.92)',
    };
  }
  const highEntry =
    HIGH_STREAK_PRAISE_ENTRIES[(comboCount - 6) % HIGH_STREAK_PRAISE_ENTRIES.length];
  return {
    word: pickComboWord(lang, highEntry),
    count: comboCount,
    hitLabel,
    textColor: highEntry.textColor,
    glowColor: highEntry.glowColor,
  };
}

export function createInitialComboState(windowMs = DEFAULT_COMBO_WINDOW_MS): ComboState {
  return {
    count: 0,
    multiplier: 1.0,
    lastMatchTimestampMs: null,
    windowMs,
    remainingWindowMs: 0,
    maxComboAchieved: 0,
  };
}

export function getMultiplierForCombo(comboCount: number): number {
  if (comboCount <= 1) return 1.0;
  if (comboCount === 2) return 1.5;
  if (comboCount === 3) return 2.0;
  if (comboCount === 4) return 2.5;
  if (comboCount === 5) return 3.0;
  if (comboCount === 6) return 3.5;
  return 4.0;
}

export function getComboVisualTier(comboCount: number): ComboVisualTier {
  if (comboCount <= 1) return 'NONE';
  if (comboCount === 2) return 'LOW';
  if (comboCount <= 4) return 'MEDIUM';
  if (comboCount <= 6) return 'HIGH';
  return 'MAX';
}

export function getDifficultyScoreFactor(tier: DifficultyTier): number {
  switch (tier) {
    case 'SERENE':
      return 1.0;
    case 'BALANCED':
      return 1.15;
    case 'STRATEGIC':
      return 1.3;
    case 'MASTER':
      return 1.5;
  }
}

export function getStagePlanScoreFactor(stagePlan?: StagePlanId): number {
  switch (stagePlan) {
    case 'KEYSTONE_VAULT':
    case 'VEILED_MYSTERY':
      return 1.1;
    case 'SOLAR_LUNAR':
    case 'FROST_SHATTER':
      return 1.15;
    case 'CROWN_GUARD':
    case 'TWIN_CHAINS':
      return 1.2;
    case 'EMBER_COUNTDOWN':
    case 'ROYAL_GAUNTLET':
      return 1.25;
    default:
      return 1.0;
  }
}

export function isComboExpired(combo: ComboState, nowMs: number): boolean {
  if (combo.lastMatchTimestampMs === null || combo.count <= 0) return false;
  return nowMs - combo.lastMatchTimestampMs > combo.windowMs;
}

export function resetComboPreservingMax(combo: ComboState): ComboState {
  return {
    ...createInitialComboState(combo.windowMs),
    maxComboAchieved: combo.maxComboAchieved,
  };
}

/**
 * Evaluates next combo state on a valid match, respecting pause-adjusted elapsed time.
 * Fast consecutive matches (< 2.4s) accelerate combo buildup (+2 steps instead of +1).
 */
export function advanceComboOnMatch(
  prev: ComboState,
  nowMs: number
): ComboState {
  const deltaMs =
    prev.lastMatchTimestampMs !== null ? nowMs - prev.lastMatchTimestampMs : Infinity;
  const withinWindow = deltaMs <= prev.windowMs;

  let nextCount = 1;
  if (withinWindow) {
    const step = prev.count >= 1 && deltaMs <= FAST_COMBO_THRESHOLD_MS ? 2 : 1;
    nextCount = prev.count + step;
  }

  const nextMultiplier = getMultiplierForCombo(nextCount);

  return {
    count: nextCount,
    multiplier: nextMultiplier,
    lastMatchTimestampMs: nowMs,
    windowMs: prev.windowMs,
    remainingWindowMs: prev.windowMs,
    maxComboAchieved: Math.max(prev.maxComboAchieved, nextCount),
  };
}

/**
 * Shifts the lastMatchTimestampMs forward by pausedDurationMs when resuming
 * so players are never penalized for pausing the game.
 */
export function adjustComboForPauseResume(
  combo: ComboState,
  pausedDurationMs: number
): ComboState {
  if (combo.lastMatchTimestampMs === null || pausedDurationMs <= 0) {
    return combo;
  }
  return {
    ...combo,
    lastMatchTimestampMs: combo.lastMatchTimestampMs + pausedDurationMs,
  };
}

export function adjustDoubleScoreForPauseResume(
  doubleScoreUntilMs: number | null | undefined,
  pausedDurationMs: number
): number | null {
  if (!doubleScoreUntilMs) return null;
  if (pausedDurationMs <= 0) return doubleScoreUntilMs;
  return doubleScoreUntilMs + pausedDurationMs;
}

export function isDoubleScoreActive(
  doubleScoreUntilMs: number | null | undefined,
  nowMs: number
): boolean {
  return Boolean(doubleScoreUntilMs && nowMs < doubleScoreUntilMs);
}

export function getSpecialTileScoreBonus(kind?: SpecialRewardKind): number {
  switch (kind) {
    case 'BONUS_POINTS':
      return 250;
    case 'ASSIST_REWARD':
      return 150;
    case 'RARE_TREASURE':
      return 500;
    case 'JACKPOT':
      return 2500;
    default:
      return 0;
  }
}

/**
 * Exact mathematical score calculation with clean category separation:
 * basePoints + comboBonus + specialBonus === totalPoints.
 */
export function calculateMatchScoreBreakdown(
  tileA: BoardTile,
  tileB: BoardTile,
  tier: DifficultyTier,
  comboMultiplier: number,
  options?: {
    isDoubleScore?: boolean;
    specialKind?: SpecialRewardKind;
    alreadyClaimedSpecial?: boolean;
    stagePlan?: StagePlanId;
    emberDefusedCount?: number;
  }
): ScoreBreakdown {
  const basePairPoints = 100;
  const layerBonus = Math.max(tileA.z, tileB.z) * 25;
  const tierFactor = getDifficultyScoreFactor(tier);
  const planFactor = getStagePlanScoreFactor(options?.stagePlan);

  const basePoints = Math.round((basePairPoints + layerBonus) * tierFactor * planFactor);
  const withCombo = Math.round(basePoints * comboMultiplier);
  const comboBonus = Math.max(0, withCombo - basePoints);

  const doubleActive = Boolean(options?.isDoubleScore);
  const doubleDelta = doubleActive ? basePoints + comboBonus : 0;
  const specialTileBonus = options?.alreadyClaimedSpecial
    ? 0
    : getSpecialTileScoreBonus(options?.specialKind);
  const emberDefusalBonus = Math.max(0, options?.emberDefusedCount ?? 0) * 120;
  const specialBonus = doubleDelta + specialTileBonus + emberDefusalBonus;

  return {
    basePoints,
    comboBonus,
    specialBonus,
    totalPoints: basePoints + comboBonus + specialBonus,
    isDoubleScoreActive: doubleActive,
  };
}

export function calculateMatchScore(
  tileA: BoardTile,
  tileB: BoardTile,
  tier: DifficultyTier,
  comboMultiplier: number
): number {
  return calculateMatchScoreBreakdown(tileA, tileB, tier, comboMultiplier).totalPoints;
}

/**
 * Balanced, anti-inflation rare Gem drop evaluator.
 * Deterministic hash of levelSeed + moveIndex ensures a match cannot be replayed for extra drops.
 */
export function evaluateRareGemDrop(params: {
  levelSeed: number;
  moveIndex: number;
  gemsAlreadyDroppedInLevel: number;
  maxGemsPerLevel?: number;
  dropProbability?: number;
}): { dropped: boolean; amount: number; idempotencyKey: string } {
  const maxPerLevel = params.maxGemsPerLevel ?? 3;
  const prob = params.dropProbability ?? 0.08;
  const idempotencyKey = `drop_${params.levelSeed}_m${params.moveIndex}`;

  if (params.gemsAlreadyDroppedInLevel >= maxPerLevel) {
    return { dropped: false, amount: 0, idempotencyKey };
  }

  // Deterministic 32-bit mix
  let h = (params.levelSeed ^ ((params.moveIndex + 1) * 0x9e3779b9)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  const roll = ((h ^ (h >>> 16)) >>> 0) / 4294967296;

  if (roll < prob) {
    return { dropped: true, amount: 2, idempotencyKey };
  }

  return { dropped: false, amount: 0, idempotencyKey };
}

export interface StageStarEvaluation {
  stars: 1 | 2 | 3;
  threeStarTimeLimitSec: number;
  twoStarTimeLimitSec: number;
  durationMet3Star: boolean;
  durationMet2Star: boolean;
  recordComboTarget: number;
  recordMatchesTarget: number;
  matchesRecordMet: boolean;
  comboRecordMet: boolean;
  beatPreviousRecord: boolean;
}

/**
 * Evaluates a stage's 1-to-3 star rating from completion duration and match/combo records.
 */
export function calculateStageStarRating(params: {
  tileCount: number;
  elapsedSeconds: number;
  maxCombo: number;
  matchesMade: number;
  assistsUsed: number;
  score: number;
  previousBestScore?: number;
  previousBestMatches?: number;
  previousBestTime?: number | null;
}): StageStarEvaluation {
  const safeTiles = Math.max(8, params.tileCount);
  const threeStarTimeLimitSec = Math.max(45, Math.round(safeTiles * 2.25));
  const twoStarTimeLimitSec = Math.max(75, Math.round(safeTiles * 3.4));
  const recordMatchesTarget = Math.max(4, Math.floor(safeTiles / 2));
  const recordComboTarget = safeTiles >= 48 ? 3 : 2;

  const durationMet3Star = params.elapsedSeconds <= threeStarTimeLimitSec;
  const durationMet2Star = params.elapsedSeconds <= twoStarTimeLimitSec;
  const matchesRecordMet =
    params.matchesMade >= recordMatchesTarget ||
    (params.previousBestMatches !== undefined &&
      params.matchesMade > params.previousBestMatches);
  const comboRecordMet = params.maxCombo >= recordComboTarget;

  const beatPreviousRecord =
    (params.previousBestScore === undefined && params.score > 0) ||
    (params.previousBestScore !== undefined &&
      params.score > params.previousBestScore) ||
    (params.previousBestTime !== undefined &&
      params.previousBestTime !== null &&
      params.elapsedSeconds > 0 &&
      params.elapsedSeconds < params.previousBestTime);

  const qualifiedThreeStars =
    (durationMet3Star &&
      (comboRecordMet ||
        (matchesRecordMet && params.assistsUsed <= 1) ||
        beatPreviousRecord)) ||
    (durationMet2Star &&
      comboRecordMet &&
      matchesRecordMet &&
      params.assistsUsed === 0);

  const qualifiedTwoStars =
    qualifiedThreeStars ||
    durationMet2Star ||
    comboRecordMet ||
    matchesRecordMet;

  const stars: 1 | 2 | 3 = qualifiedThreeStars ? 3 : qualifiedTwoStars ? 2 : 1;

  return {
    stars,
    threeStarTimeLimitSec,
    twoStarTimeLimitSec,
    durationMet3Star,
    durationMet2Star,
    recordComboTarget,
    recordMatchesTarget,
    matchesRecordMet,
    comboRecordMet,
    beatPreviousRecord,
  };
}


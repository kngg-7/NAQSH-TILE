import { Language } from '../data/i18n.ts';
import {
  AchievementDefinition,
  getRotatingTimedMissions,
  getTwoHourSlotIndex,
  getTwoHourSlotKey,
  getUtcDayKey,
  getUtcIsoWeekKey,
  MissionDefinition,
  parseTwoHourSlotIndex,
  TASK_ROTATION_INTERVAL_MS,
} from '../data/missions.ts';
import {
  BoardTile,
  ComboState,
  DifficultyMetrics,
  DifficultyTier,
  MoveRecord,
  StagePlanId,
} from '../engine/types.ts';
import { doFacesMatch } from '../engine/rules.ts';
import {
  calculateMatchScoreBreakdown,
  createInitialComboState,
} from '../engine/scoring.ts';
import {
  createInitialEconomyState,
  EconomyState,
  getStreakRepairGemCost,
  refreshTrustedDailyAllowance,
  repairLostStreakWithGems,
} from './economy.ts';

export type TouchSfxPackId =
  | 'wood'
  | 'stone'
  | 'bamboo'
  | 'ceramic'
  | 'jade'
  | 'crystal'
  | 'metallic'
  | 'water_drop'
  | 'silk_brush'
  | 'sand_pebble'
  | 'temple_bell'
  | 'obsidian'
  | 'lotus_chime'
  | 'amber_resin'
  | 'sandalwood'
  | 'celestial_ice';

export type CrushSfxPackId =
  | 'wood_collision'
  | 'stone_collision'
  | 'bamboo_snap'
  | 'porcelain_shatter'
  | 'jade_fracture'
  | 'crystal_break'
  | 'metal_clang'
  | 'water_splash'
  | 'silk_flutter'
  | 'sand_avalanche'
  | 'temple_gong'
  | 'obsidian_shatter'
  | 'lotus_bloom'
  | 'amber_crack'
  | 'sandalwood_clack'
  | 'glacial_shatter';

export type HapticProfileId =
  | 'balanced'
  | 'gentle_zen'
  | 'crisp_click'
  | 'rhythmic_pulse'
  | 'deep_impact';

export const VALID_HAPTIC_PROFILE_IDS: HapticProfileId[] = [
  'balanced',
  'gentle_zen',
  'crisp_click',
  'rhythmic_pulse',
  'deep_impact',
];

export type GraphicsQuality = 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA';

export const VALID_GRAPHICS_QUALITIES: GraphicsQuality[] = [
  'LOW',
  'MEDIUM',
  'HIGH',
  'ULTRA',
];

export type TargetFps = 30 | 45 | 60 | 90 | 120;

export const VALID_TARGET_FPS: TargetFps[] = [30, 45, 60, 90, 120];

export const VALID_TOUCH_SFX_PACK_IDS: TouchSfxPackId[] = [
  'wood',
  'stone',
  'bamboo',
  'ceramic',
  'jade',
  'crystal',
  'metallic',
  'water_drop',
  'silk_brush',
  'sand_pebble',
  'temple_bell',
  'obsidian',
  'lotus_chime',
  'amber_resin',
  'sandalwood',
  'celestial_ice',
];

export const VALID_CRUSH_SFX_PACK_IDS: CrushSfxPackId[] = [
  'wood_collision',
  'stone_collision',
  'bamboo_snap',
  'porcelain_shatter',
  'jade_fracture',
  'crystal_break',
  'metal_clang',
  'water_splash',
  'silk_flutter',
  'sand_avalanche',
  'temple_gong',
  'obsidian_shatter',
  'lotus_bloom',
  'amber_crack',
  'sandalwood_clack',
  'glacial_shatter',
];

export interface ActiveBoardSnapshot {
  levelNumber: number;
  seed: number;
  blueprintId: string;
  nameEn: string;
  nameAr: string;
  stagePlan?: StagePlanId;
  tiles: BoardTile[];
  initialTiles?: BoardTile[];
  trayTiles?: BoardTile[];
  moveHistory: MoveRecord[];
  score: number;
  baseScoreTotal?: number;
  comboBonusTotal?: number;
  specialBonusTotal?: number;
  doubleScoreUntilMs?: number | null;
  claimedSpecialKeys?: string[];
  shufflesUsedThisLevel?: number;
  combo: ComboState;
  elapsedActiveSeconds: number;
  gemsDroppedThisLevel: number;
  assistsUsedThisLevel: number;
  metrics: DifficultyMetrics;
  isDailyChallenge?: boolean;
  dailyChallengeDateKey?: string;
}

export interface MissionProgressBucket {
  periodKey: string;
  matches: number;
  tilesMatched?: number;
  levelsCleared: number;
  bestComboReached: number;
  noAssistClears: number;
  pointsEarned?: number;
  hintsUsed?: number;
  noShuffleClears?: number;
  specialTilesCollected?: number;
  fastClears?: number;
  taskBaselines?: Record<string, number>;
  claimedIds: string[];
}

export interface PlayerStats {
  xp: number;
  cumulativeScore: number;
  levelsAttempted: number;
  levelsCleared: number;
  totalMatchesMade: number;
  bestComboEver: number;
  perfectClears: number;
  bestClearSeconds: number | null;
  dailyChallengesDone: number;
  discoveredSymbols: string[];
  personalBestByLevel: Record<number, number>;
  bestStarsByLevel?: Record<number, number>;
  bestTimeByLevel?: Record<number, number>;
  bestComboByLevel?: Record<number, number>;
  bestMatchesByLevel?: Record<number, number>;
  completedLevels: number[];
  streakDays: number;
  lastActiveDayKey: string;
  lostStreakDays?: number | null;
  lostStreakDayKey?: string | null;
  miniGamesPlayed?: number;
  miniGamesWon?: number;
  miniGameStreak?: number;
  winStreakCount?: number;
  bestWinStreak?: number;
  lastLostWinStreak?: number | null;
  pendingWinChests?: number;
  lastDailyChallengeDate?: string | null;
  dailyChallengeBestScoreByDate?: Record<string, number>;
  claimedSanctuaryRelics?: string[];
}

export interface UserPreferences {
  language: Language;
  soundEnabled: boolean;
  musicEnabled: boolean;
  musicTrackId: string;
  menuTrackId: string;
  musicShuffle: boolean;
  musicRepeat: boolean;
  musicVolume: number;
  sfxVolume: number;
  touchSfxPack: TouchSfxPackId;
  crushSfxPack: CrushSfxPackId;
  hapticsEnabled: boolean;
  hapticProfile?: HapticProfileId;
  reducedMotion: boolean;
  graphicsQuality?: GraphicsQuality;
  targetFps?: TargetFps;
  highlightFreeTiles: boolean;
  highFocusMode?: boolean;
  largeHighContrastTiles?: boolean;
  activeTilePackId?: string | null;
  customTileColor?: string | null;
  showTileCodes: boolean;
  onboardingCompleted: boolean;
  natureMusicMigrated?: boolean;
  noRepeatMusicMigrated?: boolean;
  seenStagePlans?: StagePlanId[];
  seenDifficulties?: DifficultyTier[];
  hideWhatsNewModal?: boolean;
}

export interface PlayerState {
  version: number;
  currentLevelNumber: number;
  activeBoard: ActiveBoardSnapshot | null;
  economy: EconomyState;
  dailyProgress: MissionProgressBucket;
  timedTasks?: MissionProgressBucket;
  weeklyProgress: MissionProgressBucket;
  claimedAchievements: string[];
  stats: PlayerStats;
  preferences: UserPreferences;
  updatedAtMs: number;
}

const STORAGE_KEY = 'naqsh_tile_state_v1';

function createEmptyBucket(periodKey: string): MissionProgressBucket {
  return {
    periodKey,
    matches: 0,
    tilesMatched: 0,
    levelsCleared: 0,
    bestComboReached: 0,
    noAssistClears: 0,
    pointsEarned: 0,
    hintsUsed: 0,
    noShuffleClears: 0,
    specialTilesCollected: 0,
    fastClears: 0,
    claimedIds: [],
  };
}

function getRawMissionMetricValue(
  mission: MissionDefinition,
  bucket: MissionProgressBucket
): number {
  switch (mission.metric) {
    case 'MATCHES':
      return bucket.matches;
    case 'TILES_MATCHED':
      return bucket.tilesMatched ?? bucket.matches * 2;
    case 'LEVELS_CLEARED':
      return bucket.levelsCleared;
    case 'COMBO_REACHED':
      return bucket.bestComboReached;
    case 'NO_ASSIST_CLEAR':
      return bucket.noAssistClears;
    case 'POINTS_EARNED':
      return bucket.pointsEarned ?? 0;
    case 'HINTS_USED':
      return bucket.hintsUsed ?? 0;
    case 'NO_SHUFFLE_CLEARS':
      return bucket.noShuffleClears ?? 0;
    case 'SPECIAL_TILES_COLLECTED':
      return bucket.specialTilesCollected ?? 0;
    case 'FAST_CLEARS':
      return bucket.fastClears ?? 0;
  }
}

export function getMissionMetricValue(
  mission: MissionDefinition,
  bucket: MissionProgressBucket
): number {
  const raw = getRawMissionMetricValue(mission, bucket);
  const baseline = bucket.taskBaselines?.[mission.id] ?? 0;
  return Math.max(0, raw - baseline);
}

export function createInitialPlayerState(nowMs = Date.now()): PlayerState {
  const dayKey = getUtcDayKey(nowMs);
  const weekKey = getUtcIsoWeekKey(nowMs);
  const slotKey = getTwoHourSlotKey(nowMs);

  return {
    version: 1,
    currentLevelNumber: 1,
    activeBoard: null,
    economy: createInitialEconomyState(nowMs),
    dailyProgress: createEmptyBucket(dayKey),
    timedTasks: createEmptyBucket(slotKey),
    weeklyProgress: createEmptyBucket(weekKey),
    claimedAchievements: [],
    stats: {
      xp: 0,
      cumulativeScore: 0,
      levelsAttempted: 0,
      levelsCleared: 0,
      totalMatchesMade: 0,
      bestComboEver: 0,
      perfectClears: 0,
      bestClearSeconds: null,
      dailyChallengesDone: 0,
      discoveredSymbols: [],
      personalBestByLevel: {},
      bestStarsByLevel: {},
      bestTimeByLevel: {},
      bestComboByLevel: {},
      bestMatchesByLevel: {},
      completedLevels: [],
      streakDays: 1,
      lastActiveDayKey: dayKey,
      lostStreakDays: null,
      lostStreakDayKey: null,
      miniGamesPlayed: 0,
      miniGamesWon: 0,
      miniGameStreak: 0,
      winStreakCount: 0,
      bestWinStreak: 0,
      lastLostWinStreak: null,
      pendingWinChests: 0,
      lastDailyChallengeDate: null,
      dailyChallengeBestScoreByDate: {},
    },
    preferences: {
      language: 'en',
      soundEnabled: true,
      musicEnabled: true,
      musicTrackId: 'forest_stream',
      menuTrackId: 'peaceful_nature',
      musicShuffle: false,
      musicRepeat: false,
      musicVolume: 0.65,
      sfxVolume: 0.9,
      touchSfxPack: 'wood',
      crushSfxPack: 'porcelain_shatter',
      hapticsEnabled: true,
      hapticProfile: 'balanced',
      reducedMotion: false,
      graphicsQuality: 'HIGH',
      targetFps: 60,
      highlightFreeTiles: false,
      highFocusMode: false,
      largeHighContrastTiles: false,
      activeTilePackId: 'pack_ivory',
      customTileColor: null,
      showTileCodes: false,
      onboardingCompleted: false,
      natureMusicMigrated: true,
      noRepeatMusicMigrated: true,
      seenStagePlans: [],
      seenDifficulties: [],
      hideWhatsNewModal: false,
    },
    updatedAtMs: nowMs,
  };
}

/**
 * Ensures daily/weekly mission buckets rotate cleanly when UTC day/week advances
 * without trusting backward device clock jumps.
 */
export function reconcilePeriods(state: PlayerState, nowMs = Date.now()): PlayerState {
  const nextEconomy = refreshTrustedDailyAllowance(state.economy, nowMs);
  if (nextEconomy.clockTamperDetected) {
    return { ...state, economy: nextEconomy };
  }

  const currentDay = getUtcDayKey(nowMs);
  const currentWeek = getUtcIsoWeekKey(nowMs);

  let dailyProgress = state.dailyProgress;
  if (currentDay > dailyProgress.periodKey) {
    dailyProgress = createEmptyBucket(currentDay);
  }

  let weeklyProgress = state.weeklyProgress;
  if (currentWeek > weeklyProgress.periodKey) {
    weeklyProgress = createEmptyBucket(currentWeek);
  }

  const currentSlotIndex = getTwoHourSlotIndex(nowMs);
  const currentSlotKey = getTwoHourSlotKey(nowMs);
  let timedTasks: MissionProgressBucket = state.timedTasks ?? {
    ...dailyProgress,
    periodKey: currentSlotKey,
  };
  const prevSlotIndex = parseTwoHourSlotIndex(timedTasks.periodKey);

  if (currentSlotIndex > prevSlotIndex) {
    const prevMissions =
      prevSlotIndex >= 0
        ? getRotatingTimedMissions(prevSlotIndex * TASK_ROTATION_INTERVAL_MS, 4)
        : [];
    const prevIds = new Set(prevMissions.map((m) => m.id));
    const nextMissions = getRotatingTimedMissions(nowMs, 4);
    const nextIds = new Set(nextMissions.map((m) => m.id));

    const nextBaselines: Record<string, number> = {
      ...(timedTasks.taskBaselines ?? {}),
    };
    for (const mission of nextMissions) {
      if (!prevIds.has(mission.id) && prevSlotIndex >= 0) {
        if (mission.metric === 'COMBO_REACHED') {
          // Combo is a peak metric; reset peak tracking on newly rotated combo tasks
          nextBaselines[mission.id] = 0;
        } else {
          nextBaselines[mission.id] = getRawMissionMetricValue(mission, timedTasks);
        }
      }
    }
    // Prune baselines for tasks that already rotated out
    for (const key of Object.keys(nextBaselines)) {
      if (!nextIds.has(key)) {
        delete nextBaselines[key];
      }
    }

    const retainedClaims = (timedTasks.claimedIds ?? []).filter((id) =>
      prevIds.has(id) && nextIds.has(id)
    );
    const hasNewComboTask = nextMissions.some(
      (m) => m.metric === 'COMBO_REACHED' && !prevIds.has(m.id)
    );

    timedTasks = {
      ...timedTasks,
      periodKey: currentSlotKey,
      bestComboReached: hasNewComboTask && prevSlotIndex >= 0 ? 0 : timedTasks.bestComboReached,
      taskBaselines: nextBaselines,
      claimedIds: retainedClaims,
    };
  }

  let streakDays = state.stats.streakDays;
  let lastActiveDayKey = state.stats.lastActiveDayKey;
  let lostStreakDays: number | null =
    typeof state.stats.lostStreakDays === 'number' && state.stats.lostStreakDays > 1
      ? state.stats.lostStreakDays
      : null;
  let lostStreakDayKey: string | null =
    lostStreakDays !== null && state.stats.lostStreakDayKey
      ? state.stats.lostStreakDayKey
      : null;

  if (currentDay > lastActiveDayKey) {
    const prevDate = new Date(`${lastActiveDayKey}T00:00:00Z`).getTime();
    const currDate = new Date(`${currentDay}T00:00:00Z`).getTime();
    const diffDays = Math.round((currDate - prevDate) / 86400000);
    if (diffDays === 1) {
      streakDays += 1;
      if (lostStreakDays !== null && streakDays >= lostStreakDays) {
        lostStreakDays = null;
        lostStreakDayKey = null;
      }
    } else if (diffDays > 1) {
      if (streakDays > 1) {
        lostStreakDays = streakDays;
        lostStreakDayKey = currentDay;
      }
      streakDays = 1;
    }
    lastActiveDayKey = currentDay;
  }

  return {
    ...state,
    economy: nextEconomy,
    dailyProgress,
    timedTasks,
    weeklyProgress,
    stats: {
      ...state.stats,
      streakDays,
      lastActiveDayKey,
      lostStreakDays,
      lostStreakDayKey,
    },
  };
}

/**
 * Restores a lost daily login sequence by spending the tiered Gem cost
 * (1 gem per 10 days, max 15 gems) and clearing the lost-streak alert.
 */
export function restoreLostStreak(
  state: PlayerState,
  nowMs = Date.now()
): {
  state: PlayerState;
  applied: boolean;
  cost: number;
  restoredDays: number;
  reason?: string;
} {
  const lostDays = Math.floor(state.stats.lostStreakDays ?? 0);
  if (lostDays <= 1) {
    return {
      state,
      applied: false,
      cost: 0,
      restoredDays: state.stats.streakDays,
      reason: 'No lost sequence available to restore.',
    };
  }

  const lossDayKey =
    state.stats.lostStreakDayKey ||
    state.stats.lastActiveDayKey ||
    getUtcDayKey(nowMs);
  const repairRes = repairLostStreakWithGems(
    state.economy,
    lostDays,
    lossDayKey,
    nowMs
  );
  if (!repairRes.applied) {
    return {
      state,
      applied: false,
      cost: getStreakRepairGemCost(lostDays),
      restoredDays: state.stats.streakDays,
      reason: repairRes.reason,
    };
  }

  const restoredDays = Math.max(state.stats.streakDays, lostDays);
  const currentDay = getUtcDayKey(nowMs);

  return {
    applied: true,
    cost: repairRes.cost,
    restoredDays,
    state: {
      ...state,
      economy: repairRes.state,
      stats: {
        ...state.stats,
        streakDays: restoredDays,
        lastActiveDayKey:
          currentDay > state.stats.lastActiveDayKey
            ? currentDay
            : state.stats.lastActiveDayKey,
        lostStreakDays: null,
        lostStreakDayKey: null,
      },
    },
  };
}

/**
 * Restores a lost daily login sequence after a verified rewarded ad completion
 * without charging Gems.
 */
export function restoreLostStreakByAd(
  state: PlayerState,
  nowMs = Date.now()
): {
  state: PlayerState;
  applied: boolean;
  restoredDays: number;
} {
  const lostDays = Math.floor(state.stats.lostStreakDays ?? 0);
  if (lostDays <= 1) {
    return {
      state,
      applied: false,
      restoredDays: state.stats.streakDays,
    };
  }
  const restoredDays = Math.max(state.stats.streakDays, lostDays);
  const currentDay = getUtcDayKey(nowMs);
  return {
    applied: true,
    restoredDays,
    state: {
      ...state,
      stats: {
        ...state.stats,
        streakDays: restoredDays,
        lastActiveDayKey:
          currentDay > state.stats.lastActiveDayKey
            ? currentDay
            : state.stats.lastActiveDayKey,
        lostStreakDays: null,
        lostStreakDayKey: null,
      },
    },
  };
}

/**
 * Permanently resets the daily login sequence to 0 and clears any pending
 * lost-streak restore notice when the player explicitly confirms discarding it.
 */
export function confirmResetLostStreak(
  state: PlayerState,
  nowMs = Date.now()
): PlayerState {
  const currentDay = getUtcDayKey(nowMs);
  return {
    ...state,
    economy: {
      ...state.economy,
      claimedStreakMilestones: [],
    },
    stats: {
      ...state.stats,
      streakDays: 0,
      lastActiveDayKey: currentDay,
      lostStreakDays: null,
      lostStreakDayKey: null,
    },
  };
}

/**
 * Restores a recently broken consecutive win streak after a verified rewarded ad.
 */
export function restoreLostWinStreak(state: PlayerState): {
  state: PlayerState;
  applied: boolean;
  restoredWins: number;
} {
  const lostWins = Math.floor(state.stats.lastLostWinStreak ?? 0);
  if (lostWins <= 0) {
    return {
      state,
      applied: false,
      restoredWins: state.stats.winStreakCount ?? 0,
    };
  }
  const restoredWins = Math.max(state.stats.winStreakCount ?? 0, lostWins);
  return {
    applied: true,
    restoredWins,
    state: {
      ...state,
      stats: {
        ...state.stats,
        winStreakCount: restoredWins,
        bestWinStreak: Math.max(state.stats.bestWinStreak ?? 0, restoredWins),
        lastLostWinStreak: null,
      },
    },
  };
}

/**
 * Deterministic positive integer seed derived from a UTC YYYY-MM-DD day key
 * so every player receives the exact same Daily Fixed Challenge board for 24h.
 */
export function getDailyChallengeSeed(dayKey: string): number {
  let hash = 2166136261;
  const input = `naqsh_daily_${dayKey}`;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash % 900000) + 100000;
}

/**
 * Milliseconds remaining until the next UTC midnight reset for the Daily Challenge.
 */
export function getNextUtcMidnightMs(nowMs = Date.now()): number {
  const d = new Date(nowMs);
  const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0, 0);
  return Math.max(0, next - nowMs);
}

function canonicalizeTileFace(face: BoardTile['face']): BoardTile['face'] {
  if (face.specialReward) {
    const { kind, assistType } = face.specialReward;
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
    if (
      face.id === canonicalKey &&
      face.matchGroup === canonicalKey &&
      face.rank === canonicalRank
    ) {
      return face;
    }
    return {
      ...face,
      id: canonicalKey,
      rank: canonicalRank,
      matchGroup: canonicalKey,
    };
  }
  return face;
}

export function normalizeLegacyBoardTiles(
  tiles: BoardTile[],
  trayTiles: BoardTile[] = []
): { tiles: BoardTile[]; trayTiles: BoardTile[] } {
  const hasLegacyWildcard = [...tiles, ...trayTiles].some(
    (t) => t.face.matchGroup === 'SEASON' || t.face.matchGroup === 'FLOWER'
  );
  const seasonFirst = hasLegacyWildcard
    ? [...trayTiles, ...tiles].find(
        (t) => !t.removed && t.face.matchGroup === 'SEASON'
      )?.face
    : undefined;
  const flowerFirst = hasLegacyWildcard
    ? [...trayTiles, ...tiles].find(
        (t) => !t.removed && t.face.matchGroup === 'FLOWER'
      )?.face
    : undefined;

  const mapTile = (t: BoardTile): BoardTile => {
    if (t.face.matchGroup === 'SEASON') {
      const base = seasonFirst ?? t.face;
      return { ...t, face: { ...base, matchGroup: base.id } };
    }
    if (t.face.matchGroup === 'FLOWER') {
      const base = flowerFirst ?? t.face;
      return { ...t, face: { ...base, matchGroup: base.id } };
    }
    const nextFace = canonicalizeTileFace(t.face);
    return nextFace === t.face ? t : { ...t, face: nextFace };
  };

  return {
    tiles: tiles.map(mapTile),
    trayTiles: trayTiles.map(mapTile),
  };
}

/**
 * Normalizes tile identities on load and auto-merges any matching pairs left stuck
 * inside the 4-slot tray by an earlier build bug (e.g. two identical Special Seals).
 */
export function healLegacyActiveBoard(
  board: ActiveBoardSnapshot
): ActiveBoardSnapshot {
  const migratedBoard = normalizeLegacyBoardTiles(
    board.tiles ?? [],
    board.trayTiles ?? []
  );
  const migratedInitial = board.initialTiles
    ? normalizeLegacyBoardTiles(board.initialTiles, []).tiles
    : undefined;

  let healedTray = [...migratedBoard.trayTiles];
  let addedScore = 0;
  let addedBase = 0;
  let addedSpecial = 0;
  const claimedKeys = [...(board.claimedSpecialKeys ?? [])];

  let mergedPairFound = true;
  while (mergedPairFound) {
    mergedPairFound = false;
    outer: for (let i = 0; i < healedTray.length; i++) {
      for (let j = i + 1; j < healedTray.length; j++) {
        if (doFacesMatch(healedTray[i], healedTray[j])) {
          const tileA = healedTray[i];
          const tileB = healedTray[j];
          const candidates = [
            tileA.face.specialReward,
            tileB.face.specialReward,
          ].filter((sr): sr is NonNullable<typeof sr> => Boolean(sr));
          const sr =
            candidates.find((c) => !claimedKeys.includes(c.pairSeedKey)) ??
            candidates[0];
          const alreadyClaimed = Boolean(
            sr && claimedKeys.includes(sr.pairSeedKey)
          );
          const breakdown = calculateMatchScoreBreakdown(
            tileA,
            tileB,
            board.metrics?.estimatedTier ?? 'BALANCED',
            Math.max(1, board.combo?.multiplier ?? 1),
            {
              specialKind: sr?.kind,
              alreadyClaimedSpecial: alreadyClaimed,
            }
          );
          addedScore += breakdown.totalPoints;
          addedBase += breakdown.basePoints;
          addedSpecial += breakdown.specialBonus;
          if (sr && !alreadyClaimed) {
            claimedKeys.push(sr.pairSeedKey);
          }
          healedTray = healedTray.filter((_, idx) => idx !== i && idx !== j);
          mergedPairFound = true;
          break outer;
        }
      }
    }
  }

  return {
    ...board,
    tiles: migratedBoard.tiles,
    trayTiles: healedTray,
    initialTiles: migratedInitial ?? board.initialTiles,
    combo: board.combo ?? createInitialComboState(),
    score: (board.score ?? 0) + addedScore,
    baseScoreTotal: (board.baseScoreTotal ?? board.score ?? 0) + addedBase,
    comboBonusTotal: board.comboBonusTotal ?? 0,
    specialBonusTotal: (board.specialBonusTotal ?? 0) + addedSpecial,
    claimedSpecialKeys: claimedKeys,
    shufflesUsedThisLevel: board.shufflesUsedThisLevel ?? 0,
  };
}

export function loadPlayerState(): PlayerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialPlayerState();
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    const base = createInitialPlayerState();

    const merged: PlayerState = {
      ...base,
      ...parsed,
      economy: {
        ...base.economy,
        ...(parsed.economy ?? {}),
        assistance: {
          ...base.economy.assistance,
          ...(parsed.economy?.assistance ?? {}),
        },
      },
      dailyProgress: {
        ...base.dailyProgress,
        ...(parsed.dailyProgress ?? {}),
      },
      timedTasks: parsed.timedTasks
        ? {
            ...base.timedTasks!,
            ...parsed.timedTasks,
          }
        : {
            ...base.dailyProgress,
            ...(parsed.dailyProgress ?? {}),
            periodKey: base.timedTasks!.periodKey,
          },
      weeklyProgress: {
        ...base.weeklyProgress,
        ...(parsed.weeklyProgress ?? {}),
      },
      stats: {
        ...base.stats,
        ...(parsed.stats ?? {}),
        bestStarsByLevel: parsed.stats?.bestStarsByLevel ?? {},
        bestTimeByLevel: parsed.stats?.bestTimeByLevel ?? {},
        bestComboByLevel: parsed.stats?.bestComboByLevel ?? {},
        bestMatchesByLevel: parsed.stats?.bestMatchesByLevel ?? {},
        miniGamesPlayed: parsed.stats?.miniGamesPlayed ?? 0,
        miniGamesWon: parsed.stats?.miniGamesWon ?? 0,
        miniGameStreak: parsed.stats?.miniGameStreak ?? 0,
        winStreakCount: parsed.stats?.winStreakCount ?? 0,
        bestWinStreak: parsed.stats?.bestWinStreak ?? 0,
        lastLostWinStreak: parsed.stats?.lastLostWinStreak ?? null,
        pendingWinChests: parsed.stats?.pendingWinChests ?? 0,
        lastDailyChallengeDate: parsed.stats?.lastDailyChallengeDate ?? null,
        dailyChallengeBestScoreByDate:
          parsed.stats?.dailyChallengeBestScoreByDate ?? {},
        claimedSanctuaryRelics: Array.isArray(parsed.stats?.claimedSanctuaryRelics)
          ? parsed.stats.claimedSanctuaryRelics.filter((id): id is string => typeof id === 'string')
          : [],
      },
      preferences: {
        ...base.preferences,
        ...(parsed.preferences ?? {}),
        highFocusMode: Boolean(parsed.preferences?.highFocusMode),
        largeHighContrastTiles: Boolean(parsed.preferences?.largeHighContrastTiles),
        activeTilePackId: parsed.preferences?.activeTilePackId ?? null,
        customTileColor: parsed.preferences?.customTileColor ?? null,
        hideWhatsNewModal: Boolean(parsed.preferences?.hideWhatsNewModal),
      },
      activeBoard: parsed.activeBoard
        ? healLegacyActiveBoard(parsed.activeBoard)
        : null,
    };
    const migratedOwned = Array.from(
      new Set([
        ...(merged.economy.ownedCosmetics ?? []),
        'board_emerald_botanical',
        'home_bg_bamboo_habitat',
        'bg_emerald_canopy',
        'tile_warm_ivory',
        'tile_neon_cyber',
        'effect_gold_ember',
        'particle_golden_spark',
      ])
    );
    const migratedEquippedBoard =
      merged.economy.equippedBoardId === 'board_imperial_ebony' ||
      !merged.economy.equippedBoardId
        ? 'board_emerald_botanical'
        : merged.economy.equippedBoardId;

    const isUntouchedLegacyDefaults =
      !parsed.preferences?.natureMusicMigrated &&
      (!parsed.preferences?.musicTrackId ||
        parsed.preferences.musicTrackId === 'emerald_bamboo') &&
      (!parsed.preferences?.menuTrackId ||
        parsed.preferences.menuTrackId === 'sanctuary_overture');

    const safeTouchPack: TouchSfxPackId = VALID_TOUCH_SFX_PACK_IDS.includes(
      merged.preferences.touchSfxPack
    )
      ? merged.preferences.touchSfxPack
      : 'wood';
    const safeCrushPack: CrushSfxPackId = VALID_CRUSH_SFX_PACK_IDS.includes(
      merged.preferences.crushSfxPack
    )
      ? merged.preferences.crushSfxPack
      : 'porcelain_shatter';
    const safeHapticProfile: HapticProfileId = VALID_HAPTIC_PROFILE_IDS.includes(
      merged.preferences.hapticProfile ?? 'balanced'
    )
      ? (merged.preferences.hapticProfile ?? 'balanced')
      : 'balanced';

    const safeGraphicsQuality: GraphicsQuality = VALID_GRAPHICS_QUALITIES.includes(
      merged.preferences.graphicsQuality ?? 'HIGH'
    )
      ? (merged.preferences.graphicsQuality ?? 'HIGH')
      : 'HIGH';
    const safeTargetFps: TargetFps = VALID_TARGET_FPS.includes(
      (merged.preferences.targetFps ?? 60) as TargetFps
    )
      ? ((merged.preferences.targetFps ?? 60) as TargetFps)
      : 60;

    const migratedPreferences: UserPreferences = {
      ...merged.preferences,
      touchSfxPack: safeTouchPack,
      crushSfxPack: safeCrushPack,
      hapticProfile: safeHapticProfile,
      graphicsQuality: safeGraphicsQuality,
      targetFps: safeTargetFps,
      musicTrackId: isUntouchedLegacyDefaults
        ? 'forest_stream'
        : merged.preferences.musicTrackId,
      menuTrackId: isUntouchedLegacyDefaults
        ? 'peaceful_nature'
        : merged.preferences.menuTrackId,
      sfxVolume:
        !parsed.preferences?.natureMusicMigrated &&
        merged.preferences.sfxVolume === 0.8
          ? 0.9
          : merged.preferences.sfxVolume,
      musicRepeat: !parsed.preferences?.noRepeatMusicMigrated
        ? false
        : merged.preferences.musicRepeat,
      natureMusicMigrated: true,
      noRepeatMusicMigrated: true,
      seenStagePlans: Array.isArray(merged.preferences.seenStagePlans)
        ? merged.preferences.seenStagePlans
        : [],
      seenDifficulties: Array.isArray(merged.preferences.seenDifficulties)
        ? merged.preferences.seenDifficulties
        : [],
    };

    const maxCompleted =
      merged.stats.completedLevels.length > 0
        ? Math.max(...merged.stats.completedLevels)
        : 0;
    const normalizedLevelNumber = Math.max(
      1,
      merged.currentLevelNumber || 1,
      maxCompleted + 1
    );
    const loadedBoard = merged.activeBoard;
    const keepLoadedBoard = Boolean(
      loadedBoard &&
        loadedBoard.tiles.some((bt) => !bt.removed) &&
        (loadedBoard.trayTiles?.length ?? 0) < 4 &&
        !(
          loadedBoard.levelNumber < normalizedLevelNumber &&
          loadedBoard.moveHistory.length === 0 &&
          (loadedBoard.trayTiles?.length ?? 0) === 0
        )
    );

    return reconcilePeriods({
      ...merged,
      currentLevelNumber: normalizedLevelNumber,
      activeBoard: keepLoadedBoard ? loadedBoard : null,
      preferences: migratedPreferences,
      economy: {
        ...merged.economy,
        claimedStreakMilestones: merged.economy.claimedStreakMilestones ?? [],
        cosmeticAdProgress: merged.economy.cosmeticAdProgress ?? {},
        dailyGift: merged.economy.dailyGift ?? {
          lastClaimedMs: null,
          lastReward: null,
        },
        ownedCosmetics: migratedOwned,
        equippedBoardId: migratedEquippedBoard,
        equippedHomeBackgroundId:
          merged.economy.equippedHomeBackgroundId || 'home_bg_bamboo_habitat',
        equippedBackgroundId:
          merged.economy.equippedBackgroundId || 'bg_emerald_canopy',
        equippedTileId: merged.economy.equippedTileId || 'tile_warm_ivory',
        equippedEffectId: merged.economy.equippedEffectId || 'effect_gold_ember',
        equippedParticleId:
          merged.economy.equippedParticleId || 'particle_golden_spark',
      },
    });
  } catch {
    return createInitialPlayerState();
  }
}

export function savePlayerState(state: PlayerState): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...state, updatedAtMs: Date.now() })
    );
  } catch {
    // Ignore quota errors gracefully
  }
}

export function clearPlayerState(): PlayerState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return createInitialPlayerState();
}

export function getCraftRankTitle(xp: number): {
  level: number;
  titleEn: string;
  titleAr: string;
  nextXpThreshold: number;
} {
  if (xp < 300) {
    return { level: 1, titleEn: 'Novice Carver', titleAr: 'نحّات مبتدئ', nextXpThreshold: 300 };
  }
  if (xp < 900) {
    return { level: 2, titleEn: 'Lacquer Apprentice', titleAr: 'متدرب الزخرفة', nextXpThreshold: 900 };
  }
  if (xp < 2000) {
    return { level: 3, titleEn: 'Pattern Journeyman', titleAr: 'صانع الأنماط', nextXpThreshold: 2000 };
  }
  if (xp < 4000) {
    return { level: 4, titleEn: 'Master Artisansmith', titleAr: 'معلم الحِرفة', nextXpThreshold: 4000 };
  }
  return { level: 5, titleEn: 'Grand MarMar Sage', titleAr: 'حكيم المرمر الأعظم', nextXpThreshold: 10000 };
}

export function getStreakMilestoneInfo(streakDays: number): {
  currentDays: number;
  nextMilestone: number;
  progressPct: number;
  tierEn: string;
  tierAr: string;
} {
  const days = Math.max(1, Math.floor(streakDays));
  const milestones = [3, 7, 14, 30, 60, 100];
  const nextMilestone = milestones.find((m) => days < m) ?? Math.ceil((days + 1) / 30) * 30;
  const progressPct = Math.min(100, Math.max(8, Math.round((days / nextMilestone) * 100)));

  if (days >= 100) {
    return { currentDays: days, nextMilestone, progressPct, tierEn: 'Grandmaster Century', tierAr: 'مئوية الأستاذ الأعظم' };
  }
  if (days >= 60) {
    return { currentDays: days, nextMilestone, progressPct, tierEn: 'Sanctuary Legend', tierAr: 'أسطورة الملاذ' };
  }
  if (days >= 30) {
    return { currentDays: days, nextMilestone, progressPct, tierEn: 'Eternal Flame', tierAr: 'شعلة الخلود' };
  }
  if (days >= 14) {
    return { currentDays: days, nextMilestone, progressPct, tierEn: 'Golden Ember', tierAr: 'جمر الذهب' };
  }
  if (days >= 7) {
    return { currentDays: days, nextMilestone, progressPct, tierEn: 'Radiant Hearth', tierAr: 'وهج الإتقان' };
  }
  if (days >= 3) {
    return { currentDays: days, nextMilestone, progressPct, tierEn: 'Kindled Spark', tierAr: 'شرارة المثابرة' };
  }
  return { currentDays: days, nextMilestone, progressPct, tierEn: 'First Spark', tierAr: 'بداية السلسلة' };
}

export function evaluateAchievementProgress(
  ach: AchievementDefinition,
  player: PlayerState
): {
  raw: number;
  displayCurr: number;
  done: boolean;
  isTimeLte: boolean;
  hasBest: boolean;
} {
  switch (ach.metric) {
    case 'TOTAL_LEVELS': {
      const val = player.stats.levelsCleared;
      return {
        raw: val,
        displayCurr: Math.min(ach.target, val),
        done: val >= ach.target,
        isTimeLte: false,
        hasBest: val > 0,
      };
    }
    case 'TOTAL_MATCHES': {
      const val = player.stats.totalMatchesMade;
      return {
        raw: val,
        displayCurr: Math.min(ach.target, val),
        done: val >= ach.target,
        isTimeLte: false,
        hasBest: val > 0,
      };
    }
    case 'BEST_COMBO': {
      const val = player.stats.bestComboEver;
      return {
        raw: val,
        displayCurr: Math.min(ach.target, val),
        done: val >= ach.target,
        isTimeLte: false,
        hasBest: val > 0,
      };
    }
    case 'STREAK_DAYS': {
      const val = player.stats.streakDays;
      return {
        raw: val,
        displayCurr: Math.min(ach.target, val),
        done: val >= ach.target,
        isTimeLte: false,
        hasBest: val > 0,
      };
    }
    case 'THEMES_OWNED': {
      const val = player.economy.ownedCosmetics.length;
      return {
        raw: val,
        displayCurr: Math.min(ach.target, val),
        done: val >= ach.target,
        isTimeLte: false,
        hasBest: val > 0,
      };
    }
    case 'PERFECT_CLEARS': {
      const val = player.stats.perfectClears ?? 0;
      return {
        raw: val,
        displayCurr: Math.min(ach.target, val),
        done: val >= ach.target,
        isTimeLte: false,
        hasBest: val > 0,
      };
    }
    case 'FAST_CLEAR_SECONDS': {
      const best = player.stats.bestClearSeconds ?? null;
      const done = best !== null && best > 0 && best <= ach.target;
      return {
        raw: best ?? 0,
        displayCurr: best ?? 0,
        done,
        isTimeLte: true,
        hasBest: best !== null && best > 0,
      };
    }
    case 'DAILY_CHALLENGES_DONE': {
      const val = player.stats.dailyChallengesDone ?? 0;
      return {
        raw: val,
        displayCurr: Math.min(ach.target, val),
        done: val >= ach.target,
        isTimeLte: false,
        hasBest: val > 0,
      };
    }
    case 'SYMBOLS_DISCOVERED': {
      const val = player.stats.discoveredSymbols?.length ?? 0;
      return {
        raw: val,
        displayCurr: Math.min(ach.target, val),
        done: val >= ach.target,
        isTimeLte: false,
        hasBest: val > 0,
      };
    }
  }
}

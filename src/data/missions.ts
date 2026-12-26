export type MissionMetric =
  | 'MATCHES'
  | 'TILES_MATCHED'
  | 'LEVELS_CLEARED'
  | 'COMBO_REACHED'
  | 'NO_ASSIST_CLEAR'
  | 'POINTS_EARNED'
  | 'HINTS_USED'
  | 'NO_SHUFFLE_CLEARS'
  | 'SPECIAL_TILES_COLLECTED'
  | 'FAST_CLEARS';

export type MissionIconKey =
  | 'trophy'
  | 'layers'
  | 'flame'
  | 'coins'
  | 'lightbulb'
  | 'shield'
  | 'gem'
  | 'timer';

export interface MissionDefinition {
  id: string;
  scope: 'DAILY' | 'WEEKLY';
  metric: MissionMetric;
  target: number;
  rewardGems: number;
  rewardXp: number;
  rewardAssist?: { type: 'HINT' | 'UNDO' | 'SHUFFLE'; amount: number };
  iconKey?: MissionIconKey;
  titleEn: string;
  titleAr: string;
  descEn?: string;
  descAr?: string;
}

export interface AchievementDefinition {
  id: string;
  metric:
    | 'TOTAL_LEVELS'
    | 'TOTAL_MATCHES'
    | 'BEST_COMBO'
    | 'STREAK_DAYS'
    | 'THEMES_OWNED'
    | 'PERFECT_CLEARS'
    | 'FAST_CLEAR_SECONDS'
    | 'DAILY_CHALLENGES_DONE'
    | 'SYMBOLS_DISCOVERED';
  target: number;
  comparator?: 'GTE' | 'LTE';
  rewardGems: number;
  rewardXp: number;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
}

/**
 * Full rotating Daily Mission pool covering all core & special gameplay activities.
 * A deterministic subset of 4 varied non-repeating missions is drawn for each UTC day.
 */
export const DAILY_MISSION_POOL: MissionDefinition[] = [
  {
    id: 'daily_clear_3',
    scope: 'DAILY',
    metric: 'LEVELS_CLEARED',
    target: 3,
    rewardGems: 18,
    rewardXp: 240,
    iconKey: 'trophy',
    titleEn: 'Complete 3 levels',
    titleAr: 'أكمل 3 مراحل',
    descEn: 'Clear any 3 boards today.',
    descAr: 'أنهِ 3 ألواح بنجاح خلال اليوم.',
  },
  {
    id: 'daily_tiles_50',
    scope: 'DAILY',
    metric: 'TILES_MATCHED',
    target: 50,
    rewardGems: 10,
    rewardXp: 150,
    iconKey: 'layers',
    titleEn: 'Match 50 tiles',
    titleAr: 'طابق 50 بلاطة',
    descEn: 'Clear 25 pairs (50 tiles) across your games today.',
    descAr: 'طابق 25 زوجًا (50 بلاطة) اليوم.',
  },
  {
    id: 'daily_combo_5',
    scope: 'DAILY',
    metric: 'COMBO_REACHED',
    target: 5,
    rewardGems: 12,
    rewardXp: 180,
    iconKey: 'flame',
    titleEn: 'Achieve a x5 Combo',
    titleAr: 'حقق تتابع 5×',
    descEn: 'Chain consecutive matches rapidly to reach Combo x5.',
    descAr: 'واصل المطابقة السريعة للوصول إلى مضاعف 5×.',
  },
  {
    id: 'daily_points_1000',
    scope: 'DAILY',
    metric: 'POINTS_EARNED',
    target: 1000,
    rewardGems: 10,
    rewardXp: 140,
    iconKey: 'coins',
    titleEn: 'Earn 1,000 points',
    titleAr: 'اجمع 1,000 نقطة',
    descEn: 'Accumulate 1,000 points today.',
    descAr: 'حقق مجموع 1,000 نقطة اليوم.',
  },
  {
    id: 'daily_hints_2',
    scope: 'DAILY',
    metric: 'HINTS_USED',
    target: 2,
    rewardGems: 8,
    rewardXp: 120,
    rewardAssist: { type: 'HINT', amount: 1 },
    iconKey: 'lightbulb',
    titleEn: 'Use Hint 2 times',
    titleAr: 'استخدم التلميح مرتين',
    descEn: 'Activate Hint twice to earn Gems and +1 Hint back.',
    descAr: 'استخدم التلميح مرتين لاسترداد تلميح مجاني وجواهر.',
  },
  {
    id: 'daily_no_shuffle_clear',
    scope: 'DAILY',
    metric: 'NO_SHUFFLE_CLEARS',
    target: 1,
    rewardGems: 15,
    rewardXp: 210,
    rewardAssist: { type: 'SHUFFLE', amount: 1 },
    iconKey: 'shield',
    titleEn: 'Clear without Shuffle',
    titleAr: 'فُز بدون استخدام الخلط',
    descEn: 'Complete a level without using the Shuffle assist.',
    descAr: 'أكمل مرحلة كاملة دون استخدام أداة الخلط.',
  },
  {
    id: 'daily_special_tile_1',
    scope: 'DAILY',
    metric: 'SPECIAL_TILES_COLLECTED',
    target: 1,
    rewardGems: 14,
    rewardXp: 200,
    iconKey: 'gem',
    titleEn: 'Collect a Special Tile',
    titleAr: 'اجمع بلاطة مكافأة خاصة',
    descEn: 'Match any rare Special Reward pair on the board.',
    descAr: 'طابق أي زوج من البلاطات النادرة ذات الجوائز.',
  },
  {
    id: 'daily_fast_clear_1',
    scope: 'DAILY',
    metric: 'FAST_CLEARS',
    target: 1,
    rewardGems: 14,
    rewardXp: 200,
    iconKey: 'timer',
    titleEn: 'Swift Stage Clear',
    titleAr: 'إتمام مرحلة بسرعة',
    descEn: 'Complete a level within 120 seconds.',
    descAr: 'أكمل مرحلة خلال أقل من 120 ثانية.',
  },
];

// Backward-compatible default view
export const DAILY_MISSIONS: MissionDefinition[] = DAILY_MISSION_POOL.slice(0, 4);

function hashDayString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Selects 4 varied Daily Missions for the given UTC dayKey without repeating
 * the exact same combination on consecutive days.
 */
export function getActiveDailyMissions(
  dayKey = getUtcDayKey(),
  count = 4
): MissionDefinition[] {
  const pool = DAILY_MISSION_POOL;
  const n = pool.length;
  const pickCount = Math.min(count, n);

  const dayDate = new Date(`${dayKey}T00:00:00Z`);
  const dayOrdinal = Math.floor(dayDate.getTime() / 86400000);
  const startIdx = ((dayOrdinal % n) + n) % n;
  const strideSeed = (hashDayString(dayKey) % (n - 1)) + 1;
  // Ensure step is coprime to pool length (8 -> valid odd steps: 1, 3, 5, 7)
  const step = strideSeed % 2 === 0 ? (strideSeed + 1) % n || 1 : strideSeed;

  const picked: MissionDefinition[] = [];
  const used = new Set<number>();
  let cursor = startIdx;
  while (picked.length < pickCount) {
    if (!used.has(cursor)) {
      used.add(cursor);
      picked.push(pool[cursor]);
    }
    cursor = (cursor + step) % n;
  }
  return picked;
}

export const TASK_ROTATION_INTERVAL_MS = 2 * 60 * 60 * 1000;

const TIMED_ROTATION_ORDER = [0, 3, 6, 1, 4, 7, 2, 5] as const;

export function getTwoHourSlotIndex(epochMs = Date.now()): number {
  return Math.max(0, Math.floor(epochMs / TASK_ROTATION_INTERVAL_MS));
}

export function getTwoHourSlotKey(epochMs = Date.now()): string {
  return `2H_${getTwoHourSlotIndex(epochMs)}`;
}

export function parseTwoHourSlotIndex(slotKey: string): number {
  const match = /^2H_(\d+)$/.exec(slotKey);
  return match ? Number(match[1]) : -1;
}

export function getNextTaskReplacementMs(epochMs = Date.now()): number {
  const remainder = ((epochMs % TASK_ROTATION_INTERVAL_MS) + TASK_ROTATION_INTERVAL_MS) % TASK_ROTATION_INTERVAL_MS;
  return remainder === 0 ? TASK_ROTATION_INTERVAL_MS : TASK_ROTATION_INTERVAL_MS - remainder;
}

/**
 * Returns `count` active tasks for the current 2-hour window.
 * Every 2 hours, 1 newest task rotates into index 0 while the oldest task rotates out.
 */
export function getRotatingTimedMissions(
  epochMs = Date.now(),
  count = 4
): MissionDefinition[] {
  const pool = DAILY_MISSION_POOL;
  const orderLen = TIMED_ROTATION_ORDER.length;
  const pickCount = Math.min(count, pool.length);
  const slot = getTwoHourSlotIndex(epochMs);

  const picked: MissionDefinition[] = [];
  for (let offset = 0; offset < pickCount; offset++) {
    const seqIdx = (((slot - offset) % orderLen) + orderLen) % orderLen;
    picked.push(pool[TIMED_ROTATION_ORDER[seqIdx]]);
  }
  return picked;
}

export const WEEKLY_MISSIONS: MissionDefinition[] = [
  {
    id: 'weekly_clear_5',
    scope: 'WEEKLY',
    metric: 'LEVELS_CLEARED',
    target: 5,
    rewardGems: 30,
    rewardXp: 500,
    iconKey: 'trophy',
    titleEn: 'Clear 5 boards this week',
    titleAr: 'أكمل 5 ألواح هذا الأسبوع',
  },
  {
    id: 'weekly_matches_140',
    scope: 'WEEKLY',
    metric: 'MATCHES',
    target: 140,
    rewardGems: 25,
    rewardXp: 420,
    iconKey: 'layers',
    titleEn: 'Match 140 tile pairs',
    titleAr: 'طابق 140 زوجًا من البلاطات',
  },
  {
    id: 'weekly_pure_2',
    scope: 'WEEKLY',
    metric: 'NO_ASSIST_CLEAR',
    target: 2,
    rewardGems: 35,
    rewardXp: 600,
    iconKey: 'shield',
    titleEn: 'Clear 2 boards without assistance',
    titleAr: 'أكمل لوحين دون استخدام مساعدات',
  },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'ach_first_clear',
    metric: 'TOTAL_LEVELS',
    target: 1,
    rewardGems: 15,
    rewardXp: 200,
    titleEn: 'First Harmony',
    titleAr: 'الانسجام الأول',
    descEn: 'Complete your first Mahjong Solitaire board.',
    descAr: 'أكمل أول لوح ماهجونغ بنجاح.',
  },
  {
    id: 'ach_ten_clears',
    metric: 'TOTAL_LEVELS',
    target: 10,
    rewardGems: 30,
    rewardXp: 550,
    titleEn: 'Tenfold Artisan',
    titleAr: 'حِرفي العشر مراحل',
    descEn: 'Clear 10 validated boards.',
    descAr: 'أكمل 10 ألواح متحقق من حلها.',
  },
  {
    id: 'ach_hundred_clears',
    metric: 'TOTAL_LEVELS',
    target: 100,
    rewardGems: 120,
    rewardXp: 2500,
    titleEn: 'Grand Century Master',
    titleAr: 'سيد المئة لوح',
    descEn: 'Clear 100 boards across your journey.',
    descAr: 'أكمل 100 لوح في مسيرتك.',
  },
  {
    id: 'ach_perfect_clear',
    metric: 'PERFECT_CLEARS',
    target: 1,
    rewardGems: 20,
    rewardXp: 350,
    titleEn: 'Pure Sight',
    titleAr: 'البصيرة الصافية',
    descEn: 'Complete a board with zero hints, undos, or shuffles.',
    descAr: 'أكمل لوحًا دون تلميحات أو تراجع أو خلط.',
  },
  {
    id: 'ach_fast_clear',
    metric: 'FAST_CLEAR_SECONDS',
    target: 90,
    comparator: 'LTE',
    rewardGems: 25,
    rewardXp: 400,
    titleEn: 'Swift Wind',
    titleAr: 'الريح السريعة',
    descEn: 'Complete a board in under 90 seconds.',
    descAr: 'أكمل لوحًا في أقل من 90 ثانية.',
  },
  {
    id: 'ach_combo_6',
    metric: 'BEST_COMBO',
    target: 6,
    rewardGems: 25,
    rewardXp: 400,
    titleEn: 'Flow Virtuoso',
    titleAr: 'مايسترو الإيقاع',
    descEn: 'Reach a 6-chain combo (3.5×+ multiplier).',
    descAr: 'صل إلى سلسلة من 6 مطابقات.',
  },
  {
    id: 'ach_daily_champ',
    metric: 'DAILY_CHALLENGES_DONE',
    target: 1,
    rewardGems: 20,
    rewardXp: 350,
    titleEn: 'Daily Ritualist',
    titleAr: 'بطل المهام اليومية',
    descEn: 'Complete any rotating Daily Task.',
    descAr: 'أكمل إحدى المهام اليومية المتجددة بنجاح.',
  },
  {
    id: 'ach_album_24',
    metric: 'SYMBOLS_DISCOVERED',
    target: 24,
    rewardGems: 25,
    rewardXp: 450,
    titleEn: 'Curator of Symbols',
    titleAr: 'أمين سجل الرموز',
    descEn: 'Discover 24 distinct symbols in the Collection Book.',
    descAr: 'اكتشف 24 رمزًا مميزًا في كتاب المجموعات.',
  },
  {
    id: 'ach_streak_7',
    metric: 'STREAK_DAYS',
    target: 7,
    rewardGems: 45,
    rewardXp: 700,
    titleEn: 'Seven-Day Devotion',
    titleAr: 'سلسلة السبعة أيام',
    descEn: 'Play across 7 consecutive calendar days.',
    descAr: 'العب لسبعة أيام متتالية.',
  },
];

export function getUtcDayKey(epochMs = Date.now()): string {
  return new Date(epochMs).toISOString().slice(0, 10);
}

export function getUtcIsoWeekKey(epochMs = Date.now()): string {
  const date = new Date(epochMs);
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((utc.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getDailyChallengeSeed(dayKey = getUtcDayKey()): number {
  let hash = 2166136261;
  for (let i = 0; i < dayKey.length; i++) {
    hash ^= dayKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

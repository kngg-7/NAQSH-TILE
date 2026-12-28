import { COSMETICS_CATALOG, CosmeticCategory, CosmeticItem, ItemRarity } from '../data/themes.ts';
import { getUtcDayKey, getUtcIsoWeekKey } from '../data/missions.ts';
import { SpecialAssistRewardType, SpecialRewardKind } from '../engine/types.ts';

export type TransactionType =
  | 'RARE_DROP'
  | 'SPECIAL_TILE_REWARD'
  | 'DAILY_GIFT'
  | 'STREAK_MILESTONE'
  | 'STREAK_REPAIR'
  | 'MISSION_REWARD'
  | 'ACHIEVEMENT_REWARD'
  | 'LEVEL_MILESTONE'
  | 'REWARDED_AD'
  | 'COSMETIC_PURCHASE'
  | 'SHOP_PURCHASE'
  | 'IAP_PURCHASE'
  | 'STARTER_GRANT'
  | 'MINI_GAME_REWARD';

export interface GemTransaction {
  id: string; // Idempotency key
  type: TransactionType;
  amount: number; // Positive for credit, negative for debit
  balanceAfter: number;
  labelEn: string;
  labelAr: string;
  timestampMs: number;
  synced: boolean;
}

export interface AssistanceQuota {
  hintsRemaining: number;
  undosRemaining: number;
  shufflesRemaining: number;
  lastResetDayKey: string;
}

export const DAILY_ASSIST_ALLOWANCE = {
  hints: 1,
  undos: 1,
  shuffles: 1,
};

export const COSMETIC_AD_UNLOCK_TARGET = 3;
export const COSMETIC_AD_DISCOUNT_PER_AD = 100;

export const DAILY_SPECIAL_TILE_CAPS: Record<SpecialRewardKind, number> = {
  BONUS_POINTS: 6,
  ASSIST_REWARD: 1,
  RARE_TREASURE: 2,
  JACKPOT: 1,
};

export interface DailySpecialGrantState {
  dayKey: string;
  counts: Record<SpecialRewardKind, number>;
}

export const DAILY_GIFT_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export interface DailyGiftReward {
  id: string;
  kind: 'GEMS' | 'ASSIST_BUNDLE' | 'MIXED_TREASURE';
  gems: number;
  assistType?: SpecialAssistRewardType;
  assistAmount?: number;
  titleEn: string;
  titleAr: string;
}

export interface DailyGiftState {
  lastClaimedMs: number | null;
  lastReward: DailyGiftReward | null;
}

export interface EconomyState {
  gems: number;
  transactions: GemTransaction[];
  processedTxIds: string[];
  ownedCosmetics: string[];
  cosmeticAdProgress: Record<string, number>;
  equippedBoardId: string;
  equippedHomeBackgroundId: string;
  equippedBackgroundId: string;
  equippedTileId: string;
  equippedEffectId: string;
  equippedParticleId: string;
  assistance: AssistanceQuota;
  claimedMilestoneLevels: number[];
  claimedStreakMilestones?: number[];
  dailySpecialGrants?: DailySpecialGrantState;
  dailyGift?: DailyGiftState;
  lastTrustedEpochMs: number;
  clockTamperDetected: boolean;
}

export function createEmptyDailySpecialGrants(dayKey: string): DailySpecialGrantState {
  return {
    dayKey,
    counts: {
      BONUS_POINTS: 0,
      ASSIST_REWARD: 0,
      RARE_TREASURE: 0,
      JACKPOT: 0,
    },
  };
}

export function createInitialEconomyState(nowMs = Date.now()): EconomyState {
  const dayKey = getUtcDayKey(nowMs);
  return {
    gems: 25,
    transactions: [
      {
        id: 'starter_grant_v1',
        type: 'STARTER_GRANT',
        amount: 25,
        balanceAfter: 25,
        labelEn: 'Artisan Welcome Grant',
        labelAr: 'منحة الترحيب الحِرفية',
        timestampMs: nowMs,
        synced: true,
      },
    ],
    processedTxIds: ['starter_grant_v1'],
    ownedCosmetics: [
      'board_emerald_botanical',
      'home_bg_bamboo_habitat',
      'bg_emerald_canopy',
      'tile_warm_ivory',
      'tile_neon_cyber',
      'effect_gold_ember',
      'particle_golden_spark',
    ],
    cosmeticAdProgress: {},
    equippedBoardId: 'board_emerald_botanical',
    equippedHomeBackgroundId: 'home_bg_bamboo_habitat',
    equippedBackgroundId: 'bg_emerald_canopy',
    equippedTileId: 'tile_warm_ivory',
    equippedEffectId: 'effect_gold_ember',
    equippedParticleId: 'particle_golden_spark',
    assistance: {
      hintsRemaining: DAILY_ASSIST_ALLOWANCE.hints,
      undosRemaining: DAILY_ASSIST_ALLOWANCE.undos,
      shufflesRemaining: DAILY_ASSIST_ALLOWANCE.shuffles,
      lastResetDayKey: dayKey,
    },
    claimedMilestoneLevels: [],
    claimedStreakMilestones: [],
    dailySpecialGrants: createEmptyDailySpecialGrants(dayKey),
    dailyGift: {
      lastClaimedMs: null,
      lastReward: null,
    },
    lastTrustedEpochMs: nowMs,
    clockTamperDetected: false,
  };
}

export interface CosmeticPricingBreakdown {
  originalPrice: number;
  adsWatched: number;
  adsRequired: number;
  discountGems: number;
  remainingPrice: number;
  isFreeWithDiscount: boolean;
}

/**
 * Computes exact price & ad-discount progress for any cosmetic:
 * Remaining Price = max(0, Original Price - (Verified Ads Watched * 100)).
 */
export function getCosmeticUnlockPricing(
  item: CosmeticItem,
  state: EconomyState
): CosmeticPricingBreakdown {
  const adsWatched = Math.max(
    0,
    Math.min(
      COSMETIC_AD_UNLOCK_TARGET,
      Math.floor(state.cosmeticAdProgress?.[item.id] ?? 0)
    )
  );
  const originalPrice = Math.max(0, item.priceGems);
  const discountGems = adsWatched * COSMETIC_AD_DISCOUNT_PER_AD;
  const remainingPrice = Math.max(0, originalPrice - discountGems);
  return {
    originalPrice,
    adsWatched,
    adsRequired: COSMETIC_AD_UNLOCK_TARGET,
    discountGems,
    remainingPrice,
    isFreeWithDiscount: !state.ownedCosmetics.includes(item.id) && remainingPrice === 0,
  };
}

/**
 * Returns remaining daily allowance per special reward tile kind.
 */
export function getRemainingDailySpecialAllowance(
  state: EconomyState,
  nowMs = Date.now()
): Record<SpecialRewardKind, number> {
  const dayKey = getUtcDayKey(nowMs);
  const currentCounts =
    state.dailySpecialGrants?.dayKey === dayKey
      ? state.dailySpecialGrants.counts
      : createEmptyDailySpecialGrants(dayKey).counts;

  return {
    BONUS_POINTS: Math.max(0, DAILY_SPECIAL_TILE_CAPS.BONUS_POINTS - (currentCounts.BONUS_POINTS ?? 0)),
    ASSIST_REWARD: Math.max(0, DAILY_SPECIAL_TILE_CAPS.ASSIST_REWARD - (currentCounts.ASSIST_REWARD ?? 0)),
    RARE_TREASURE: Math.max(0, DAILY_SPECIAL_TILE_CAPS.RARE_TREASURE - (currentCounts.RARE_TREASURE ?? 0)),
    JACKPOT: Math.max(0, DAILY_SPECIAL_TILE_CAPS.JACKPOT - (currentCounts.JACKPOT ?? 0)),
  };
}

/**
 * Claims a Special Reward Tile prize idempotently (protected against Undo/Restart/Reload exploits).
 */
export function claimSpecialTileReward(
  state: EconomyState,
  params: {
    pairSeedKey: string;
    kind: SpecialRewardKind;
    assistType?: SpecialAssistRewardType;
    nowMs?: number;
    honorSpawnedTile?: boolean;
  }
): { state: EconomyState; applied: boolean; gemsGranted: number; assistGranted?: SpecialAssistRewardType } {
  const nowMs = params.nowMs ?? Date.now();
  const txKey = `special_${params.pairSeedKey}`;
  if (state.processedTxIds.includes(txKey)) {
    return { state, applied: false, gemsGranted: 0 };
  }

  const dayKey = getUtcDayKey(nowMs);
  const prevGrants =
    state.dailySpecialGrants?.dayKey === dayKey
      ? state.dailySpecialGrants
      : createEmptyDailySpecialGrants(dayKey);

  const usedToday = prevGrants.counts[params.kind] ?? 0;
  const bypassCap =
    Boolean(params.honorSpawnedTile) && params.kind === 'ASSIST_REWARD';
  if (!bypassCap && usedToday >= DAILY_SPECIAL_TILE_CAPS[params.kind]) {
    return { state, applied: false, gemsGranted: 0 };
  }

  let nextState: EconomyState = {
    ...state,
    processedTxIds: [...state.processedTxIds.slice(-499), txKey],
    dailySpecialGrants: {
      dayKey,
      counts: {
        ...prevGrants.counts,
        [params.kind]: usedToday + 1,
      },
    },
  };

  let gemsGranted = 0;
  let assistGranted: SpecialAssistRewardType | undefined;

  if (params.kind === 'ASSIST_REWARD') {
    const assist = params.assistType ?? 'HINT';
    assistGranted = assist;
    nextState = grantAssistByAd(nextState, assist, 1);
  } else if (params.kind === 'RARE_TREASURE') {
    const res = creditGems(nextState, {
      idempotencyKey: `${txKey}_gems`,
      type: 'SPECIAL_TILE_REWARD',
      amount: 5,
      labelEn: 'Imperial Treasure Pair',
      labelAr: 'كنز البلاطة النادرة',
      nowMs,
    });
    nextState = res.state;
    if (res.applied) gemsGranted = 5;
  } else if (params.kind === 'JACKPOT') {
    const res = creditGems(nextState, {
      idempotencyKey: `${txKey}_gems`,
      type: 'SPECIAL_TILE_REWARD',
      amount: 12,
      labelEn: 'Grand Imperial Jackpot Pair',
      labelAr: 'الجائزة الكبرى الملكية',
      nowMs,
    });
    nextState = res.state;
    if (res.applied) gemsGranted = 12;
  }

  return { state: nextState, applied: true, gemsGranted, assistGranted };
}

/**
 * Credits Gems with strict idempotency protection and non-negative validation.
 */
export function creditGems(
  state: EconomyState,
  params: {
    idempotencyKey: string;
    type: TransactionType;
    amount: number;
    labelEn: string;
    labelAr: string;
    nowMs?: number;
  }
): { state: EconomyState; applied: boolean; reason?: string } {
  if (params.amount <= 0 || !Number.isFinite(params.amount)) {
    return { state, applied: false, reason: 'Credit amount must be positive.' };
  }
  if (state.processedTxIds.includes(params.idempotencyKey)) {
    return { state, applied: false, reason: 'Duplicate transaction rejected.' };
  }

  const nextBalance = state.gems + Math.floor(params.amount);
  const tx: GemTransaction = {
    id: params.idempotencyKey,
    type: params.type,
    amount: Math.floor(params.amount),
    balanceAfter: nextBalance,
    labelEn: params.labelEn,
    labelAr: params.labelAr,
    timestampMs: params.nowMs ?? Date.now(),
    synced: false,
  };

  return {
    applied: true,
    state: {
      ...state,
      gems: nextBalance,
      processedTxIds: [...state.processedTxIds.slice(-499), params.idempotencyKey],
      transactions: [tx, ...state.transactions].slice(0, 120),
    },
  };
}

/**
 * Records ONE verified AdMob `onUserEarnedReward` completion for a specific cosmetic.
 * - Independent progress (0/3..3/3) tracked per `cosmeticId`.
 * - Deduplicated by unique `adNonce` to prevent duplicate callbacks or rapid-tap exploits.
 * - Automatically unlocks & equips the cosmetic once progress reaches 3/3.
 */
export function recordVerifiedCosmeticAdReward(
  state: EconomyState,
  itemId: string,
  adNonce: string,
  nowMs = Date.now()
): {
  state: EconomyState;
  applied: boolean;
  adsWatched: number;
  autoUnlocked: boolean;
  reason?: string;
} {
  const item = COSMETICS_CATALOG.find((c) => c.id === itemId);
  if (!item || !item.adUnlockable) {
    return {
      state,
      applied: false,
      adsWatched: state.cosmeticAdProgress?.[itemId] ?? 0,
      autoUnlocked: false,
      reason: 'Cosmetic is not eligible for ad progress.',
    };
  }
  if (state.ownedCosmetics.includes(itemId)) {
    return {
      state,
      applied: false,
      adsWatched: COSMETIC_AD_UNLOCK_TARGET,
      autoUnlocked: false,
      reason: 'Cosmetic is already owned.',
    };
  }
  const nonceKey = `cosmetic_ad_${adNonce}`;
  if (!adNonce || state.processedTxIds.includes(nonceKey)) {
    return {
      state,
      applied: false,
      adsWatched: state.cosmeticAdProgress?.[itemId] ?? 0,
      autoUnlocked: false,
      reason: 'Duplicate ad reward nonce rejected.',
    };
  }

  const prevCount = Math.max(0, Math.floor(state.cosmeticAdProgress?.[itemId] ?? 0));
  const nextCount = Math.min(COSMETIC_AD_UNLOCK_TARGET, prevCount + 1);
  const autoUnlocked = nextCount >= COSMETIC_AD_UNLOCK_TARGET;

  const tx: GemTransaction = {
    id: nonceKey,
    type: 'REWARDED_AD',
    amount: 0,
    balanceAfter: state.gems,
    labelEn: autoUnlocked
      ? `3/3 Ad Unlocked: ${item.nameEn}`
      : `Ad Progress (${nextCount}/3): ${item.nameEn}`,
    labelAr: autoUnlocked
      ? `تم الفتح بالإعلانات (3/3): ${item.nameAr}`
      : `تقدم الإعلانات (${nextCount}/3): ${item.nameAr}`,
    timestampMs: nowMs,
    synced: false,
  };

  let nextState: EconomyState = {
    ...state,
    cosmeticAdProgress: {
      ...(state.cosmeticAdProgress ?? {}),
      [itemId]: nextCount,
    },
    ownedCosmetics: autoUnlocked
      ? [...state.ownedCosmetics, itemId]
      : state.ownedCosmetics,
    processedTxIds: [...state.processedTxIds.slice(-499), nonceKey],
    transactions: [tx, ...state.transactions].slice(0, 120),
  };

  if (autoUnlocked) {
    nextState = equipCosmetic(nextState, itemId);
  }

  return {
    state: nextState,
    applied: true,
    adsWatched: nextCount,
    autoUnlocked,
  };
}

/**
 * Purchases or free-unlocks (at 0 discounted Gems) a cosmetic item safely:
 * prevents double purchase, negative balance, and unknown items.
 */
export function purchaseCosmetic(
  state: EconomyState,
  itemId: string,
  nowMs = Date.now()
): { state: EconomyState; success: boolean; chargedGems: number; reason?: string } {
  const item = COSMETICS_CATALOG.find((c) => c.id === itemId);
  if (!item) {
    return { state, success: false, chargedGems: 0, reason: 'Unknown cosmetic item.' };
  }
  if (state.ownedCosmetics.includes(itemId)) {
    return { state, success: false, chargedGems: 0, reason: 'Item already owned.' };
  }
  const txKey = `purchase_${itemId}`;
  if (state.processedTxIds.includes(txKey)) {
    return { state, success: false, chargedGems: 0, reason: 'Duplicate purchase prevented.' };
  }

  const pricing = getCosmeticUnlockPricing(item, state);
  const priceToCharge = pricing.remainingPrice;

  if (state.gems < priceToCharge) {
    return { state, success: false, chargedGems: 0, reason: 'Insufficient Gems.' };
  }

  const nextBalance = state.gems - priceToCharge;
  const tx: GemTransaction = {
    id: txKey,
    type: 'COSMETIC_PURCHASE',
    amount: -priceToCharge,
    balanceAfter: nextBalance,
    labelEn:
      priceToCharge === 0
        ? `Free Ad-Discount Unlock: ${item.nameEn}`
        : `Unlocked ${item.nameEn}`,
    labelAr:
      priceToCharge === 0
        ? `فتح مجاني بخصم الإعلان: ${item.nameAr}`
        : `فتح ${item.nameAr}`,
    timestampMs: nowMs,
    synced: false,
  };

  const nextState: EconomyState = {
    ...state,
    gems: nextBalance,
    ownedCosmetics: [...state.ownedCosmetics, itemId],
    processedTxIds: [...state.processedTxIds.slice(-499), txKey],
    transactions: [tx, ...state.transactions].slice(0, 120),
  };

  return {
    state: equipCosmetic(nextState, itemId),
    success: true,
    chargedGems: priceToCharge,
  };
}

export function equipCosmetic(state: EconomyState, itemId: string): EconomyState {
  if (!state.ownedCosmetics.includes(itemId)) return state;
  const item = COSMETICS_CATALOG.find((c) => c.id === itemId);
  if (!item) return state;

  switch (item.category) {
    case 'BOARD':
      return { ...state, equippedBoardId: item.id };
    case 'HOME_WALLPAPER':
      return { ...state, equippedHomeBackgroundId: item.id };
    case 'BACKGROUND':
      return { ...state, equippedBackgroundId: item.id };
    case 'TILE':
      return { ...state, equippedTileId: item.id };
    case 'MATCH_EFFECT':
      return { ...state, equippedEffectId: item.id };
    case 'PARTICLE_EFFECT':
      return { ...state, equippedParticleId: item.id };
  }
}

export function unlockCosmeticByAd(
  state: EconomyState,
  itemId: string,
  nowMs = Date.now(),
  adNonce = `direct_${nowMs}`
): { state: EconomyState; unlocked: boolean; adsWatched: number } {
  const res = recordVerifiedCosmeticAdReward(state, itemId, adNonce, nowMs);
  return {
    state: res.state,
    unlocked: res.autoUnlocked,
    adsWatched: res.adsWatched,
  };
}

export function grantAssistByAd(
  state: EconomyState,
  assistType: 'SHUFFLE' | 'HINT' | 'UNDO' | 'RESCUE_BUNDLE',
  amount = 1
): EconomyState {
  const safeAmount = Math.max(1, Math.min(5, Math.floor(amount)));
  if (assistType === 'RESCUE_BUNDLE') {
    return {
      ...state,
      assistance: {
        ...state.assistance,
        undosRemaining: state.assistance.undosRemaining + 1,
        shufflesRemaining: state.assistance.shufflesRemaining + 1,
      },
    };
  }
  return {
    ...state,
    assistance: {
      ...state.assistance,
      hintsRemaining:
        assistType === 'HINT'
          ? state.assistance.hintsRemaining + safeAmount
          : state.assistance.hintsRemaining,
      undosRemaining:
        assistType === 'UNDO'
          ? state.assistance.undosRemaining + safeAmount
          : state.assistance.undosRemaining,
      shufflesRemaining:
        assistType === 'SHUFFLE'
          ? state.assistance.shufflesRemaining + safeAmount
          : state.assistance.shufflesRemaining,
    },
  };
}

export function grantVerifiedAdAssist(
  state: EconomyState,
  assistType: 'SHUFFLE' | 'HINT' | 'UNDO' | 'RESCUE_BUNDLE',
  adNonce: string,
  amount = 1
): { state: EconomyState; applied: boolean } {
  const nonceKey = `assist_ad_${adNonce}`;
  if (!adNonce || state.processedTxIds.includes(nonceKey)) {
    return { state, applied: false };
  }
  const granted = grantAssistByAd(state, assistType, amount);
  return {
    applied: true,
    state: {
      ...granted,
      processedTxIds: [...granted.processedTxIds.slice(-499), nonceKey],
    },
  };
}

/**
 * Evaluates trusted daily allowance refresh and detects manual device clock rollbacks.
 */
export function refreshTrustedDailyAllowance(
  state: EconomyState,
  nowMs = Date.now()
): EconomyState {
  if (nowMs + 600_000 < state.lastTrustedEpochMs) {
    return {
      ...state,
      clockTamperDetected: true,
    };
  }

  const currentDayKey = getUtcDayKey(nowMs);
  const trustedEpoch = Math.max(state.lastTrustedEpochMs, nowMs);

  if (currentDayKey > state.assistance.lastResetDayKey) {
    return {
      ...state,
      lastTrustedEpochMs: trustedEpoch,
      clockTamperDetected: false,
      dailySpecialGrants: createEmptyDailySpecialGrants(currentDayKey),
      assistance: {
        hintsRemaining: Math.max(
          state.assistance.hintsRemaining,
          DAILY_ASSIST_ALLOWANCE.hints
        ),
        undosRemaining: Math.max(
          state.assistance.undosRemaining,
          DAILY_ASSIST_ALLOWANCE.undos
        ),
        shufflesRemaining: Math.max(
          state.assistance.shufflesRemaining,
          DAILY_ASSIST_ALLOWANCE.shuffles
        ),
        lastResetDayKey: currentDayKey,
      },
    };
  }

  return {
    ...state,
    lastTrustedEpochMs: trustedEpoch,
    clockTamperDetected: false,
    dailySpecialGrants:
      state.dailySpecialGrants?.dayKey === currentDayKey
        ? state.dailySpecialGrants
        : createEmptyDailySpecialGrants(currentDayKey),
  };
}

export function grantMilestoneRewardIfEligible(
  state: EconomyState,
  clearedLevel: number,
  nowMs = Date.now()
): { state: EconomyState; unlockedCosmeticIds: string[]; bonusGems: number } {
  const unlockedCosmetics: string[] = [];
  let nextState = state;
  let bonusGems = 0;

  for (const item of COSMETICS_CATALOG) {
    if (
      item.milestoneLevel &&
      clearedLevel >= item.milestoneLevel &&
      !nextState.ownedCosmetics.includes(item.id)
    ) {
      nextState = {
        ...nextState,
        ownedCosmetics: [...nextState.ownedCosmetics, item.id],
      };
      unlockedCosmetics.push(item.id);
    }
  }

  if (
    clearedLevel % 3 === 0 &&
    !nextState.claimedMilestoneLevels.includes(clearedLevel)
  ) {
    const res = creditGems(nextState, {
      idempotencyKey: `milestone_lv_${clearedLevel}`,
      type: 'LEVEL_MILESTONE',
      amount: 10,
      labelEn: `Level ${clearedLevel} Milestone Bonus`,
      labelAr: `مكافأة إنجاز المرحلة ${clearedLevel}`,
      nowMs,
    });
    nextState = {
      ...res.state,
      claimedMilestoneLevels: [...nextState.claimedMilestoneLevels, clearedLevel],
    };
    if (res.applied) bonusGems = 10;
  }

  return { state: nextState, unlockedCosmeticIds: unlockedCosmetics, bonusGems };
}

const DAILY_GIFT_POOL: DailyGiftReward[] = [
  {
    id: 'gift_gems_12',
    kind: 'GEMS',
    gems: 12,
    titleEn: '+12 Bamboo Gems',
    titleAr: '+12 جوهرة خيزران',
  },
  {
    id: 'gift_gems_18',
    kind: 'GEMS',
    gems: 18,
    titleEn: '+18 Emerald Gems',
    titleAr: '+18 جوهرة زمردية',
  },
  {
    id: 'gift_hint_bundle',
    kind: 'MIXED_TREASURE',
    gems: 5,
    assistType: 'HINT',
    assistAmount: 1,
    titleEn: '+1 Hint & +5 Gems',
    titleAr: '+1 تلميح و+5 جواهر',
  },
  {
    id: 'gift_undo_bundle',
    kind: 'MIXED_TREASURE',
    gems: 5,
    assistType: 'UNDO',
    assistAmount: 1,
    titleEn: '+1 Undo & +5 Gems',
    titleAr: '+1 تراجع و+5 جواهر',
  },
  {
    id: 'gift_shuffle_bundle',
    kind: 'MIXED_TREASURE',
    gems: 6,
    assistType: 'SHUFFLE',
    assistAmount: 1,
    titleEn: '+1 Shuffle & +6 Gems',
    titleAr: '+1 خلط و+6 جواهر',
  },
  {
    id: 'gift_hints_1',
    kind: 'ASSIST_BUNDLE',
    gems: 0,
    assistType: 'HINT',
    assistAmount: 1,
    titleEn: '+1 Free Hint',
    titleAr: '+1 تلميح مجاني',
  },
];

export function isDailyGiftAvailable(
  state: EconomyState,
  nowMs = Date.now()
): boolean {
  if (state.clockTamperDetected) return false;
  const lastClaimed = state.dailyGift?.lastClaimedMs ?? null;
  if (lastClaimed === null) return true;
  return nowMs - lastClaimed >= DAILY_GIFT_COOLDOWN_MS;
}

export function getNextDailyGiftRemainingMs(
  state: EconomyState,
  nowMs = Date.now()
): number {
  const lastClaimed = state.dailyGift?.lastClaimedMs ?? null;
  if (lastClaimed === null) return 0;
  return Math.max(0, DAILY_GIFT_COOLDOWN_MS - Math.max(0, nowMs - lastClaimed));
}

export function rollRandomDailyGift(rng: () => number = Math.random): DailyGiftReward {
  const idx = Math.min(
    DAILY_GIFT_POOL.length - 1,
    Math.max(0, Math.floor(rng() * DAILY_GIFT_POOL.length))
  );
  return DAILY_GIFT_POOL[idx];
}

export function claimDailyGift(
  state: EconomyState,
  nowMs = Date.now(),
  rng: () => number = Math.random
): { state: EconomyState; applied: boolean; reward: DailyGiftReward | null } {
  if (!isDailyGiftAvailable(state, nowMs)) {
    return { state, applied: false, reward: state.dailyGift?.lastReward ?? null };
  }

  const reward = rollRandomDailyGift(rng);
  const windowBucket = Math.floor(nowMs / DAILY_GIFT_COOLDOWN_MS);
  const txKey = `daily_gift_24h_${windowBucket}`;

  let nextState: EconomyState = state;
  if (reward.gems > 0) {
    const res = creditGems(nextState, {
      idempotencyKey: txKey,
      type: 'DAILY_GIFT',
      amount: reward.gems,
      labelEn: reward.titleEn,
      labelAr: reward.titleAr,
      nowMs,
    });
    if (!res.applied) {
      return { state, applied: false, reward: state.dailyGift?.lastReward ?? null };
    }
    nextState = res.state;
  } else {
    if (nextState.processedTxIds.includes(txKey)) {
      return { state, applied: false, reward: state.dailyGift?.lastReward ?? null };
    }
    nextState = {
      ...nextState,
      processedTxIds: [...nextState.processedTxIds.slice(-499), txKey],
    };
  }

  if (reward.assistType && reward.assistAmount && reward.assistAmount > 0) {
    nextState = grantAssistByAd(nextState, reward.assistType, reward.assistAmount);
  }

  nextState = {
    ...nextState,
    lastTrustedEpochMs: Math.max(nextState.lastTrustedEpochMs, nowMs),
    dailyGift: {
      lastClaimedMs: nowMs,
      lastReward: reward,
    },
  };

  return { state: nextState, applied: true, reward };
}

/* ============================================================================
 * STORE: DAILY AIDS, GIFTS & REAL-MONEY GEM PACKS ($0.99 – $9.99)
 * ============================================================================ */

export type ShopSurfaceKind = 'linen' | 'travertine' | 'walnut' | 'slate';
export type GemClusterFormation = 'pouch_3' | 'tray_5' | 'rosette_7' | 'mandala_9' | 'gift_box';

export interface DailyAidShopItem {
  id: string;
  assistType: 'HINT' | 'UNDO' | 'SHUFFLE' | 'TRIO';
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  priceGems: number;
  hints: number;
  undos: number;
  shuffles: number;
}

export const ASSIST_REFILL_GEM_COST: Record<'HINT' | 'UNDO' | 'SHUFFLE', number> = {
  HINT: 20,
  UNDO: 20,
  SHUFFLE: 25,
};

export const DAILY_AID_SHOP_ITEMS: DailyAidShopItem[] = [
  {
    id: 'aid_hints_2',
    assistType: 'HINT',
    titleEn: '+2 Match Hints',
    titleAr: '+2 تلميح للمطابقة',
    descEn: 'Highlights an open matching pair immediately, including concealed tiles.',
    descAr: 'يُظهر زوجًا متاحًا للمطابقة فورًا حتى لو كان مقلوبًا.',
    priceGems: 20,
    hints: 2,
    undos: 0,
    shuffles: 0,
  },
  {
    id: 'aid_undos_2',
    assistType: 'UNDO',
    titleEn: '+2 Safe Undos',
    titleAr: '+2 تراجع آمن',
    descEn: 'Step back cleanly and reclaim any tray tile without penalty.',
    descAr: 'تراجع بسلاسة واستعد البلاطات إلى موضعها على اللوح.',
    priceGems: 20,
    hints: 0,
    undos: 2,
    shuffles: 0,
  },
  {
    id: 'aid_shuffles_2',
    assistType: 'SHUFFLE',
    titleEn: '+2 Verified Shuffles',
    titleAr: '+2 خلط مُتحقّق منه',
    descEn: 'Rearranges all remaining tiles into a solver-verified winnable board.',
    descAr: 'يعيد ترتيب البلاطات المتبقية في تشكيل مضمون الحل.',
    priceGems: 25,
    hints: 0,
    undos: 0,
    shuffles: 2,
  },
  {
    id: 'aid_trio_bundle',
    assistType: 'TRIO',
    titleEn: 'Complete Aid Trio (+2 Each)',
    titleAr: 'حزمة المساعدات الكاملة (+2 لكل أداة)',
    descEn: 'Stock up with +2 Hints, +2 Undos, and +2 Shuffles at a 10-Gem savings.',
    descAr: 'احصل على +2 تلميح و+2 تراجع و+2 خلط بتوفير 10 جواهر.',
    priceGems: 55,
    hints: 2,
    undos: 2,
    shuffles: 2,
  },
];

export interface ShopGiftBoxItem {
  id: string;
  currency: 'GEMS' | 'USD';
  priceGems?: number;
  priceUsd?: string;
  productId?: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  gemsGranted: number;
  isMysteryGemRoll?: boolean;
  hints: number;
  undos: number;
  shuffles: number;
  surface: ShopSurfaceKind;
  cluster: GemClusterFormation;
}

export const SHOP_GIFT_BOXES: ShopGiftBoxItem[] = [
  {
    id: 'gift_artisan_box',
    currency: 'GEMS',
    priceGems: 30,
    titleEn: 'Artisan Aid Gift Box',
    titleAr: 'صندوق هدايا الحِرفي',
    descEn: 'Immediate aid parcel with +2 Hints, +2 Undos, and +1 Shuffle.',
    descAr: 'هدية فورية تمنحك +2 تلميح و+2 تراجع و+1 خلط.',
    gemsGranted: 0,
    hints: 2,
    undos: 2,
    shuffles: 1,
    surface: 'linen',
    cluster: 'gift_box',
  },
  {
    id: 'gift_surprise_chest',
    currency: 'GEMS',
    priceGems: 50,
    titleEn: 'Emerald Fortune Chest',
    titleAr: 'صندوق الحظ الزمردي',
    descEn: 'Opens a surprise bundle: +35 to +75 Gems plus +2 Hints & +1 Shuffle.',
    descAr: 'يفتح مفاجأة عشوائية: +35 إلى +75 جوهرة مع +2 تلميح و+1 خلط.',
    gemsGranted: 45,
    isMysteryGemRoll: true,
    hints: 2,
    undos: 0,
    shuffles: 1,
    surface: 'travertine',
    cluster: 'gift_box',
  },
  {
    id: 'gift_bamboo_bundle_099',
    currency: 'USD',
    priceUsd: '$0.99',
    productId: 'naqsh_gift_bamboo_099',
    titleEn: 'Bamboo Welcome Gift',
    titleAr: 'هدية الخيزران الترحيبية',
    descEn: 'Curated starter gift: +75 Gems alongside +2 Hints, +2 Undos & +1 Shuffle.',
    descAr: 'هدية متكاملة: +75 جوهرة مع +2 تلميح و+2 تراجع و+1 خلط.',
    gemsGranted: 75,
    hints: 2,
    undos: 2,
    shuffles: 1,
    surface: 'travertine',
    cluster: 'gift_box',
  },
  {
    id: 'gift_sanctuary_chest_299',
    currency: 'USD',
    priceUsd: '$2.99',
    productId: 'naqsh_gift_sanctuary_299',
    titleEn: 'Imperial Sanctuary Gift',
    titleAr: 'هدية المحمية الملكية',
    descEn: 'Generous collector gift: +240 Gems with +4 Hints, +4 Undos & +3 Shuffles.',
    descAr: 'صندوق فاخر: +240 جوهرة مع +4 تلميح و+4 تراجع و+3 خلط.',
    gemsGranted: 240,
    hints: 4,
    undos: 4,
    shuffles: 3,
    surface: 'walnut',
    cluster: 'gift_box',
  },
];

export interface RealMoneyGemPack {
  id: string;
  productId: string;
  priceUsd: string;
  priceCents: number;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  gems: number;
  bonusHints: number;
  bonusUndos: number;
  bonusShuffles: number;
  cluster: GemClusterFormation;
  surface: ShopSurfaceKind;
}

export const REAL_MONEY_GEM_PACKS: RealMoneyGemPack[] = [
  {
    id: 'pack_gem_pouch_099',
    productId: 'naqsh_gems_099',
    priceUsd: '$0.99',
    priceCents: 99,
    titleEn: 'Round & Pear Trio',
    titleAr: 'باقة الأحجار المصقولة',
    descEn: '60 faceted Gems arranged on soft studio linen.',
    descAr: '60 جوهرة مصقولة بأشكال دائرية وكمثرية على كتان هادئ.',
    gems: 60,
    bonusHints: 0,
    bonusUndos: 0,
    bonusShuffles: 0,
    cluster: 'pouch_3',
    surface: 'linen',
  },
  {
    id: 'pack_gem_tray_199',
    productId: 'naqsh_gems_199',
    priceUsd: '$1.99',
    priceCents: 199,
    titleEn: 'Artisan Cut Quintet',
    titleAr: 'مجموعة الخمس قَطْعات',
    descEn: '150 faceted Gems + 1 Hint presented on honed travertine.',
    descAr: '150 جوهرة مصقولة + 1 تلميح على لوح ترافرتين طبيعي.',
    gems: 150,
    bonusHints: 1,
    bonusUndos: 0,
    bonusShuffles: 0,
    cluster: 'tray_5',
    surface: 'travertine',
  },
  {
    id: 'pack_gem_rosette_499',
    productId: 'naqsh_gems_499',
    priceUsd: '$4.99',
    priceCents: 499,
    titleEn: 'Emerald Rosette Set',
    titleAr: 'تشكيلة الوردة الزمردية',
    descEn: '420 faceted Gems + 2 Hints + 2 Undos on oiled walnut.',
    descAr: '420 جوهرة مصقولة + 2 تلميح + 2 تراجع على خشب الجوز.',
    gems: 420,
    bonusHints: 2,
    bonusUndos: 2,
    bonusShuffles: 0,
    cluster: 'rosette_7',
    surface: 'walnut',
  },
  {
    id: 'pack_gem_mandala_999',
    productId: 'naqsh_gems_999',
    priceUsd: '$9.99',
    priceCents: 999,
    titleEn: 'Grand Collector Mandala',
    titleAr: 'ماندالا المقتني الكبرى',
    descEn: '950 faceted Gems + 3 Hints + 3 Undos + 2 Shuffles on matte slate.',
    descAr: '950 جوهرة + 3 تلميح + 3 تراجع + 2 خلط على حجر الإردواز.',
    gems: 950,
    bonusHints: 3,
    bonusUndos: 3,
    bonusShuffles: 2,
    cluster: 'mandala_9',
    surface: 'slate',
  },
];

export function purchaseDailyAid(
  state: EconomyState,
  skuId: string,
  nowMs = Date.now()
): { state: EconomyState; success: boolean; item?: DailyAidShopItem; reason?: string } {
  const item = DAILY_AID_SHOP_ITEMS.find((entry) => entry.id === skuId);
  if (!item) {
    return { state, success: false, reason: 'Unknown aid package.' };
  }
  if (state.gems < item.priceGems) {
    return { state, success: false, reason: 'Insufficient Gems.' };
  }

  const txId = `aid_${item.id}_${nowMs}_${Math.random().toString(36).slice(2, 6)}`;
  const nextBalance = state.gems - item.priceGems;
  const tx: GemTransaction = {
    id: txId,
    type: 'SHOP_PURCHASE',
    amount: -item.priceGems,
    balanceAfter: nextBalance,
    labelEn: item.titleEn,
    labelAr: item.titleAr,
    timestampMs: nowMs,
    synced: false,
  };

  return {
    success: true,
    item,
    state: {
      ...state,
      gems: nextBalance,
      processedTxIds: [...state.processedTxIds.slice(-499), txId],
      transactions: [tx, ...state.transactions].slice(0, 120),
      assistance: {
        ...state.assistance,
        hintsRemaining: state.assistance.hintsRemaining + item.hints,
        undosRemaining: state.assistance.undosRemaining + item.undos,
        shufflesRemaining: state.assistance.shufflesRemaining + item.shuffles,
      },
    },
  };
}

export function purchaseGemGiftBox(
  state: EconomyState,
  giftId: string,
  nowMs = Date.now(),
  rng: () => number = Math.random
): {
  state: EconomyState;
  success: boolean;
  gemsWon: number;
  item?: ShopGiftBoxItem;
  reason?: string;
} {
  const item = SHOP_GIFT_BOXES.find(
    (entry) => entry.id === giftId && entry.currency === 'GEMS'
  );
  if (!item || typeof item.priceGems !== 'number') {
    return { state, success: false, gemsWon: 0, reason: 'Unknown Gem gift item.' };
  }
  if (state.gems < item.priceGems) {
    return { state, success: false, gemsWon: 0, reason: 'Insufficient Gems.' };
  }

  const mysteryPool = [35, 45, 55, 65, 75];
  const gemsWon = item.isMysteryGemRoll
    ? mysteryPool[Math.min(mysteryPool.length - 1, Math.max(0, Math.floor(rng() * mysteryPool.length)))]
    : item.gemsGranted;

  const netDelta = gemsWon - item.priceGems;
  const nextBalance = state.gems + netDelta;
  const txId = `gift_${item.id}_${nowMs}_${Math.random().toString(36).slice(2, 6)}`;
  const tx: GemTransaction = {
    id: txId,
    type: 'SHOP_PURCHASE',
    amount: netDelta,
    balanceAfter: nextBalance,
    labelEn:
      gemsWon > 0
        ? `${item.titleEn} (+${gemsWon} Gems)`
        : item.titleEn,
    labelAr:
      gemsWon > 0
        ? `${item.titleAr} (+${gemsWon} جوهرة)`
        : item.titleAr,
    timestampMs: nowMs,
    synced: false,
  };

  return {
    success: true,
    gemsWon,
    item,
    state: {
      ...state,
      gems: nextBalance,
      processedTxIds: [...state.processedTxIds.slice(-499), txId],
      transactions: [tx, ...state.transactions].slice(0, 120),
      assistance: {
        ...state.assistance,
        hintsRemaining: state.assistance.hintsRemaining + item.hints,
        undosRemaining: state.assistance.undosRemaining + item.undos,
        shufflesRemaining: state.assistance.shufflesRemaining + item.shuffles,
      },
    },
  };
}

export function grantVerifiedBillingBundle(
  state: EconomyState,
  productId: string,
  txId: string,
  nowMs = Date.now()
): { state: EconomyState; applied: boolean; gemsAdded: number; reason?: string } {
  const idempKey = `iap_${txId}`;
  if (!txId || state.processedTxIds.includes(idempKey)) {
    return { state, applied: false, gemsAdded: 0, reason: 'Duplicate billing transaction.' };
  }

  const pack = REAL_MONEY_GEM_PACKS.find((p) => p.productId === productId);
  const gift = SHOP_GIFT_BOXES.find(
    (g) => g.currency === 'USD' && g.productId === productId
  );
  if (!pack && !gift) {
    return { state, applied: false, gemsAdded: 0, reason: 'Unknown store SKU.' };
  }

  const gemsAdded = pack ? pack.gems : gift!.gemsGranted;
  const addHints = pack ? pack.bonusHints : gift!.hints;
  const addUndos = pack ? pack.bonusUndos : gift!.undos;
  const addShuffles = pack ? pack.bonusShuffles : gift!.shuffles;
  const labelEn = pack ? `${pack.titleEn} (${pack.priceUsd})` : `${gift!.titleEn} (${gift!.priceUsd})`;
  const labelAr = pack ? `${pack.titleAr} (${pack.priceUsd})` : `${gift!.titleAr} (${gift!.priceUsd})`;

  const creditRes = creditGems(state, {
    idempotencyKey: idempKey,
    type: 'IAP_PURCHASE',
    amount: gemsAdded,
    labelEn,
    labelAr,
    nowMs,
  });
  if (!creditRes.applied) {
    return { state, applied: false, gemsAdded: 0, reason: creditRes.reason };
  }

  return {
    applied: true,
    gemsAdded,
    state: {
      ...creditRes.state,
      assistance: {
        ...creditRes.state.assistance,
        hintsRemaining: creditRes.state.assistance.hintsRemaining + addHints,
        undosRemaining: creditRes.state.assistance.undosRemaining + addUndos,
        shufflesRemaining: creditRes.state.assistance.shufflesRemaining + addShuffles,
      },
    },
  };
}

export interface StreakMilestonePrize {
  targetDays: number;
  titleEn: string;
  titleAr: string;
  gems: number;
  hints: number;
  undos: number;
  shuffles: number;
}

export const STREAK_MILESTONE_PRIZES: StreakMilestonePrize[] = [
  {
    targetDays: 3,
    titleEn: 'Kindled Spark',
    titleAr: 'شرارة المثابرة',
    gems: 25,
    hints: 2,
    undos: 0,
    shuffles: 0,
  },
  {
    targetDays: 7,
    titleEn: 'Radiant Hearth',
    titleAr: 'وهج الإتقان',
    gems: 60,
    hints: 2,
    undos: 2,
    shuffles: 0,
  },
  {
    targetDays: 14,
    titleEn: 'Golden Ember',
    titleAr: 'جمر الذهب',
    gems: 120,
    hints: 3,
    undos: 2,
    shuffles: 2,
  },
  {
    targetDays: 30,
    titleEn: 'Eternal Flame',
    titleAr: 'شعلة الخلود',
    gems: 250,
    hints: 4,
    undos: 4,
    shuffles: 3,
  },
  {
    targetDays: 60,
    titleEn: 'Sanctuary Legend',
    titleAr: 'أسطورة الملاذ',
    gems: 500,
    hints: 6,
    undos: 6,
    shuffles: 4,
  },
  {
    targetDays: 100,
    titleEn: 'Grandmaster Century',
    titleAr: 'مئوية الأستاذ الأعظم',
    gems: 1000,
    hints: 10,
    undos: 10,
    shuffles: 6,
  },
];

export function getClaimableStreakMilestones(
  streakDays: number,
  state: EconomyState
): StreakMilestonePrize[] {
  const safeDays = Math.max(0, Math.floor(streakDays));
  const claimed = new Set(state.claimedStreakMilestones ?? []);
  return STREAK_MILESTONE_PRIZES.filter(
    (p) => safeDays >= p.targetDays && !claimed.has(p.targetDays)
  );
}

export function claimStreakMilestonePrize(
  state: EconomyState,
  streakDays: number,
  targetDays: number,
  nowMs = Date.now()
): {
  state: EconomyState;
  applied: boolean;
  prize?: StreakMilestonePrize;
  reason?: string;
} {
  const prize = STREAK_MILESTONE_PRIZES.find((p) => p.targetDays === targetDays);
  if (!prize) {
    return { state, applied: false, reason: 'Unknown streak milestone.' };
  }
  const safeDays = Math.max(0, Math.floor(streakDays));
  if (safeDays < prize.targetDays) {
    return { state, applied: false, reason: 'Streak target not yet reached.' };
  }
  const claimed = state.claimedStreakMilestones ?? [];
  const txKey = `streak_milestone_${prize.targetDays}`;
  if (claimed.includes(prize.targetDays) || state.processedTxIds.includes(txKey)) {
    return { state, applied: false, reason: 'Streak milestone already claimed.' };
  }

  const creditRes = creditGems(state, {
    idempotencyKey: txKey,
    type: 'STREAK_MILESTONE',
    amount: prize.gems,
    labelEn: `Daily Streak Prize: ${prize.titleEn} (Day ${prize.targetDays})`,
    labelAr: `جائزة السلسلة اليومية: ${prize.titleAr} (اليوم ${prize.targetDays})`,
    nowMs,
  });

  if (!creditRes.applied) {
    return { state, applied: false, reason: creditRes.reason };
  }

  return {
    applied: true,
    prize,
    state: {
      ...creditRes.state,
      claimedStreakMilestones: [...claimed, prize.targetDays],
      assistance: {
        ...creditRes.state.assistance,
        hintsRemaining: creditRes.state.assistance.hintsRemaining + prize.hints,
        undosRemaining: creditRes.state.assistance.undosRemaining + prize.undos,
        shufflesRemaining:
          creditRes.state.assistance.shufflesRemaining + prize.shuffles,
      },
    },
  };
}

/**
 * Computes the gem cost to repair a lost daily login sequence:
 * 1 gem per 10 days of lost streak, increasing by 1 every 10 days, capped at 15 gems max.
 */
export function getStreakRepairGemCost(lostStreakDays: number): number {
  const safeDays = Math.max(1, Math.floor(lostStreakDays));
  return Math.min(15, Math.max(1, Math.ceil(safeDays / 10)));
}

export function repairLostStreakWithGems(
  state: EconomyState,
  lostStreakDays: number,
  lostStreakDayKey: string,
  nowMs = Date.now()
): {
  state: EconomyState;
  applied: boolean;
  cost: number;
  reason?: string;
} {
  const safeLostDays = Math.floor(lostStreakDays);
  if (!Number.isFinite(safeLostDays) || safeLostDays <= 1) {
    return {
      state,
      applied: false,
      cost: 0,
      reason: 'No multi-day streak loss to restore.',
    };
  }

  const cost = getStreakRepairGemCost(safeLostDays);
  const txKey = `streak_repair_${lostStreakDayKey || getUtcDayKey(nowMs)}_${safeLostDays}`;
  if (state.processedTxIds.includes(txKey)) {
    return {
      state,
      applied: false,
      cost,
      reason: 'Streak repair already processed.',
    };
  }

  if (state.gems < cost) {
    return {
      state,
      applied: false,
      cost,
      reason: 'Insufficient Gems.',
    };
  }

  const nextBalance = state.gems - cost;
  const tx: GemTransaction = {
    id: txKey,
    type: 'STREAK_REPAIR',
    amount: -cost,
    balanceAfter: nextBalance,
    labelEn: `Restored ${safeLostDays}-Day Sequence`,
    labelAr: `استعادة سلسلة ${safeLostDays} يوم`,
    timestampMs: nowMs,
    synced: false,
  };

  return {
    applied: true,
    cost,
    state: {
      ...state,
      gems: nextBalance,
      processedTxIds: [...state.processedTxIds.slice(-499), txKey],
      transactions: [tx, ...state.transactions].slice(0, 120),
    },
  };
}

export function claimMiniGameReward(
  state: EconomyState,
  params: {
    puzzleId: string;
    gems: number;
    assistType?: 'HINT' | 'UNDO' | 'SHUFFLE';
    assistAmount?: number;
    labelEn: string;
    labelAr: string;
    nowMs?: number;
  }
): {
  state: EconomyState;
  applied: boolean;
  reason?: string;
} {
  const nowMs = params.nowMs ?? Date.now();
  const txKey = `minigame_${params.puzzleId}`;
  if (state.processedTxIds.includes(txKey)) {
    return { state, applied: false, reason: 'Mini-game prize already claimed.' };
  }

  const creditRes = creditGems(state, {
    idempotencyKey: txKey,
    type: 'MINI_GAME_REWARD',
    amount: Math.max(1, Math.floor(params.gems)),
    labelEn: params.labelEn,
    labelAr: params.labelAr,
    nowMs,
  });

  if (!creditRes.applied) {
    return { state, applied: false, reason: creditRes.reason };
  }

  let nextState = creditRes.state;
  const assistQty = Math.max(0, Math.floor(params.assistAmount ?? 0));
  if (params.assistType && assistQty > 0) {
    nextState = {
      ...nextState,
      assistance: {
        ...nextState.assistance,
        hintsRemaining:
          nextState.assistance.hintsRemaining +
          (params.assistType === 'HINT' ? assistQty : 0),
        undosRemaining:
          nextState.assistance.undosRemaining +
          (params.assistType === 'UNDO' ? assistQty : 0),
        shufflesRemaining:
          nextState.assistance.shufflesRemaining +
          (params.assistType === 'SHUFFLE' ? assistQty : 0),
      },
    };
  }

  return {
    state: nextState,
    applied: true,
  };
}

export type WinStreakChestTier = 'RARE' | 'EPIC' | 'LEGENDARY';
export type WinStreakChestKind =
  | 'COSMETIC'
  | 'GEMS_JACKPOT'
  | 'ASSIST_BUNDLE'
  | 'COMBO_PACK';

export interface WinStreakChestReward {
  id: string;
  tier: WinStreakChestTier;
  kind: WinStreakChestKind;
  gems: number;
  hints: number;
  undos: number;
  shuffles: number;
  unlockedCosmeticId?: string;
  unlockedCosmeticNameEn?: string;
  unlockedCosmeticNameAr?: string;
  unlockedCosmeticCategory?: CosmeticCategory;
  unlockedCosmeticRarity?: ItemRarity;
  unlockedCosmeticAccent?: string;
  unlockedCosmeticBg?: string;
  bonusConvertedFromOwned?: boolean;
}

export function rollAndGrantWinStreakChest(
  state: EconomyState,
  options?: { nowMs?: number; rng?: () => number }
): { state: EconomyState; reward: WinStreakChestReward } {
  const nowMs = options?.nowMs ?? Date.now();
  const rng = options?.rng ?? Math.random;
  const roll = rng();
  const chestId = `win_chest_${nowMs}_${Math.floor(rng() * 1_000_000)}`;

  let tier: WinStreakChestTier = 'RARE';
  let kind: WinStreakChestKind = 'GEMS_JACKPOT';
  let gems = 65;
  let hints = 0;
  let undos = 0;
  let shuffles = 0;
  let unlockedCosmetic: CosmeticItem | undefined;
  let bonusConvertedFromOwned = false;

  if (roll < 0.32) {
    // Reward an unowned cosmetic skin, board, match effect, particle effect, or background
    const ownedSet = new Set(state.ownedCosmetics ?? []);
    const candidates = COSMETICS_CATALOG.filter(
      (item) =>
        item.priceGems > 0 &&
        !item.motionEffect &&
        !ownedSet.has(item.id)
    );
    if (candidates.length > 0) {
      unlockedCosmetic = candidates[Math.floor(rng() * candidates.length)];
      kind = 'COSMETIC';
      tier =
        unlockedCosmetic.rarity === 'LEGENDARY'
          ? 'LEGENDARY'
          : unlockedCosmetic.rarity === 'EPIC'
            ? 'EPIC'
            : 'RARE';
      gems = 25;
      shuffles = rng() < 0.5 ? 1 : 0;
      hints = shuffles === 0 ? 1 : 0;
    } else {
      // Every eligible cosmetic is owned -> grant a Legendary gem vault instead
      kind = 'GEMS_JACKPOT';
      tier = 'LEGENDARY';
      gems = 120;
      shuffles = 1;
      hints = 1;
      bonusConvertedFromOwned = true;
    }
  } else if (roll < 0.58) {
    // Generous Emerald Gem Vault
    kind = 'GEMS_JACKPOT';
    const steps = [65, 75, 85, 95];
    gems = steps[Math.floor(rng() * steps.length)];
    tier = gems >= 85 ? 'EPIC' : 'RARE';
    if (rng() < 0.5) {
      shuffles = 1;
    } else {
      hints = 1;
    }
  } else if (roll < 0.8) {
    // Master Assist Trio + Gems
    kind = 'ASSIST_BUNDLE';
    tier = 'RARE';
    gems = 35;
    hints = 1;
    undos = 1;
    shuffles = 1;
  } else {
    // Royal Combo Pack (focused assist x2 + Gems)
    kind = 'COMBO_PACK';
    tier = 'EPIC';
    gems = 55;
    const focusPick = rng();
    if (focusPick < 0.34) {
      hints = 2;
    } else if (focusPick < 0.67) {
      undos = 2;
    } else {
      shuffles = 2;
    }
  }

  const labelEn = unlockedCosmetic
    ? `5-Win Chest: ${unlockedCosmetic.nameEn}`
    : kind === 'GEMS_JACKPOT'
      ? '5-Win Chest: Gem Vault'
      : kind === 'ASSIST_BUNDLE'
        ? '5-Win Chest: Assist Trio'
        : '5-Win Chest: Royal Pack';
  const labelAr = unlockedCosmetic
    ? `صندوق 5 انتصارات: ${unlockedCosmetic.nameAr}`
    : kind === 'GEMS_JACKPOT'
      ? 'صندوق 5 انتصارات: خزنة الجواهر'
      : kind === 'ASSIST_BUNDLE'
        ? 'صندوق 5 انتصارات: حزمة المساعدات'
        : 'صندوق 5 انتصارات: الحزمة الملكية';

  const credit = creditGems(state, {
    idempotencyKey: chestId,
    type: 'STREAK_MILESTONE',
    amount: gems,
    labelEn,
    labelAr,
    nowMs,
  });

  const nextOwned = unlockedCosmetic
    ? Array.from(new Set([...(credit.state.ownedCosmetics ?? []), unlockedCosmetic.id]))
    : credit.state.ownedCosmetics;

  const nextState: EconomyState = {
    ...credit.state,
    ownedCosmetics: nextOwned,
    assistance: {
      ...credit.state.assistance,
      hintsRemaining: credit.state.assistance.hintsRemaining + hints,
      undosRemaining: credit.state.assistance.undosRemaining + undos,
      shufflesRemaining: credit.state.assistance.shufflesRemaining + shuffles,
    },
  };

  return {
    state: nextState,
    reward: {
      id: chestId,
      tier,
      kind,
      gems,
      hints,
      undos,
      shuffles,
      ...(unlockedCosmetic
        ? {
            unlockedCosmeticId: unlockedCosmetic.id,
            unlockedCosmeticNameEn: unlockedCosmetic.nameEn,
            unlockedCosmeticNameAr: unlockedCosmetic.nameAr,
            unlockedCosmeticCategory: unlockedCosmetic.category,
            unlockedCosmeticRarity: unlockedCosmetic.rarity,
            unlockedCosmeticAccent: unlockedCosmetic.previewAccent,
            unlockedCosmeticBg:
              unlockedCosmetic.tileFaceBg || unlockedCosmetic.boardGradient,
          }
        : {}),
      ...(bonusConvertedFromOwned ? { bonusConvertedFromOwned: true } : {}),
    },
  };
}

export { getUtcDayKey, getUtcIsoWeekKey };

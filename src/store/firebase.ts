import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { getUtcDayKey } from '../data/missions.ts';
import { COSMETICS_CATALOG } from '../data/themes.ts';
import { PlayerState, reconcilePeriods } from './persistence.ts';

const app = initializeApp(firebaseConfig);
function createFirestoreInstance() {
  if (typeof window !== 'undefined') {
    try {
      return initializeFirestore(
        app,
        {
          experimentalForceLongPolling: true,
          experimentalLongPollingOptions: { timeoutSeconds: 15 },
          ignoreUndefinedProperties: true,
        },
        firebaseConfig.firestoreDatabaseId
      );
    } catch {
      return getFirestore(app, firebaseConfig.firestoreDatabaseId);
    }
  }
  return getFirestore(app, firebaseConfig.firestoreDatabaseId);
}
export const db = createFirestoreInstance();
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function isFirestoreOfflineError(error: unknown): boolean {
  if (!error) return false;
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '').toLowerCase()
      : '';
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    code === 'unavailable' ||
    msg.includes('the client is offline') ||
    msg.includes('could not reach cloud firestore') ||
    msg.includes('network-request-failed') ||
    msg.includes('failed to fetch')
  );
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  if (isFirestoreOfflineError(error)) {
    throw new Error('FIRESTORE_OFFLINE');
  }
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      console.warn('Firestore is temporarily unreachable; operating with local save.');
    }
  }
}

if (typeof window !== 'undefined') {
  void testConnection();
}

export interface CloudPlayerRecord {
  ownerId: string;
  displayName: string;
  currentLevelNumber: number;
  xp: number;
  cumulativeScore: number;
  levelsAttempted: number;
  levelsCleared: number;
  totalMatchesMade: number;
  bestComboEver: number;
  streakDays: number;
  lastActiveDayKey: string;
  lostStreakDays?: number;
  lostStreakDayKey?: string;
  gems: number;
  hintsRemaining: number;
  undosRemaining: number;
  shufflesRemaining: number;
  ownedCosmetics: string[];
  cosmeticAdProgress?: Record<string, number>;
  completedLevels: number[];
  equippedBoardId: string;
  equippedBackgroundId?: string;
  equippedTileId: string;
  equippedEffectId: string;
  equippedParticleId?: string;
  language: 'en' | 'ar' | 'tr' | 'de' | 'ku';
  musicTrackId: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

function sanitizeSafeId(value: string, fallback: string): string {
  const cleaned = value.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogleAccount(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutGoogleAccount(): Promise<void> {
  await signOut(auth);
}

export async function saveProgressToCloud(
  user: User,
  player: PlayerState
): Promise<void> {
  const path = `players/${user.uid}`;
  const docRef = doc(db, 'players', user.uid);

  const safeOwned = Array.from(
    new Set([
      'board_emerald_botanical',
      'home_bg_bamboo_habitat',
      'bg_emerald_canopy',
      'tile_warm_ivory',
      'effect_gold_ember',
      'particle_golden_spark',
      ...player.economy.ownedCosmetics,
    ])
  )
    .map((id) => sanitizeSafeId(id, 'board_emerald_botanical'))
    .slice(0, 50);

  const safeCosmeticAdProgress: Record<string, number> = {};
  for (const [rawId, rawCount] of Object.entries(
    player.economy.cosmeticAdProgress ?? {}
  ).slice(0, 40)) {
    const safeKey = sanitizeSafeId(rawId, '');
    if (!safeKey) continue;
    safeCosmeticAdProgress[safeKey] = Math.max(
      0,
      Math.min(3, Math.floor(Number(rawCount) || 0))
    );
  }

  const safeCompleted = Array.from(new Set(player.stats.completedLevels))
    .filter((lv) => Number.isInteger(lv) && lv >= 1 && lv <= 10000)
    .slice(0, 500);

  const safeDisplayName =
    (user.displayName || user.email?.split('@')[0] || 'Player')
      .trim()
      .slice(0, 100) || 'Player';

  const safeDayKey = /^\d{4}-\d{2}-\d{2}$/.test(player.stats.lastActiveDayKey)
    ? player.stats.lastActiveDayKey
    : new Date().toISOString().slice(0, 10);

  try {
    const existingSnap = await getDoc(docRef);
    const basePayload = {
      ownerId: user.uid,
      displayName: safeDisplayName,
      currentLevelNumber: Math.max(1, Math.min(10000, Math.floor(player.currentLevelNumber))),
      xp: Math.max(0, Math.min(10000000, Math.floor(player.stats.xp))),
      cumulativeScore: Math.max(0, Math.min(1000000000, Math.floor(player.stats.cumulativeScore))),
      levelsAttempted: Math.max(0, Math.min(1000000, Math.floor(player.stats.levelsAttempted))),
      levelsCleared: Math.max(0, Math.min(1000000, Math.floor(player.stats.levelsCleared))),
      totalMatchesMade: Math.max(0, Math.min(100000000, Math.floor(player.stats.totalMatchesMade))),
      bestComboEver: Math.max(0, Math.min(1000, Math.floor(player.stats.bestComboEver))),
      streakDays: Math.max(0, Math.min(10000, Math.floor(player.stats.streakDays))),
      lastActiveDayKey: safeDayKey,
      lostStreakDays:
        typeof player.stats.lostStreakDays === 'number' &&
        player.stats.lostStreakDays > 1
          ? Math.min(10000, Math.floor(player.stats.lostStreakDays))
          : 0,
      lostStreakDayKey:
        typeof player.stats.lostStreakDays === 'number' &&
        player.stats.lostStreakDays > 1 &&
        player.stats.lostStreakDayKey &&
        /^\d{4}-\d{2}-\d{2}$/.test(player.stats.lostStreakDayKey)
          ? player.stats.lostStreakDayKey
          : '',
      gems: Math.max(0, Math.min(10000000, Math.floor(player.economy.gems))),
      hintsRemaining: Math.max(0, Math.min(999, Math.floor(player.economy.assistance.hintsRemaining))),
      undosRemaining: Math.max(0, Math.min(999, Math.floor(player.economy.assistance.undosRemaining))),
      shufflesRemaining: Math.max(0, Math.min(999, Math.floor(player.economy.assistance.shufflesRemaining))),
      ownedCosmetics: safeOwned,
      cosmeticAdProgress: safeCosmeticAdProgress,
      completedLevels: safeCompleted,
      equippedBoardId: sanitizeSafeId(player.economy.equippedBoardId, 'board_emerald_botanical'),
      equippedBackgroundId: sanitizeSafeId(player.economy.equippedBackgroundId, 'bg_emerald_canopy'),
      equippedTileId: sanitizeSafeId(player.economy.equippedTileId, 'tile_warm_ivory'),
      equippedEffectId: sanitizeSafeId(player.economy.equippedEffectId, 'effect_gold_ember'),
      equippedParticleId: sanitizeSafeId(player.economy.equippedParticleId, 'particle_golden_spark'),
      language: (['en', 'ar', 'tr', 'de', 'ku'].includes(player.preferences.language)
        ? player.preferences.language
        : 'en') as 'en' | 'ar' | 'tr' | 'de' | 'ku',
      musicTrackId: sanitizeSafeId(player.preferences.musicTrackId, 'emerald_bamboo'),
      updatedAt: serverTimestamp(),
    };

    if (existingSnap.exists()) {
      const existingData = existingSnap.data() as CloudPlayerRecord;
      await setDoc(docRef, {
        ...basePayload,
        createdAt: existingData.createdAt ?? serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadProgressFromCloud(
  user: User
): Promise<CloudPlayerRecord | null> {
  const path = `players/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'players', user.uid));
    if (!snap.exists()) return null;
    return snap.data() as CloudPlayerRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function mergeCloudProgress(
  local: PlayerState,
  cloud: CloudPlayerRecord,
  nowMs = Date.now()
): PlayerState {
  const mergedOwned = Array.from(
    new Set([
      ...local.economy.ownedCosmetics,
      ...(cloud.ownedCosmetics ?? []),
      'board_emerald_botanical',
      'home_bg_bamboo_habitat',
      'bg_emerald_canopy',
      'tile_warm_ivory',
      'effect_gold_ember',
      'particle_golden_spark',
    ])
  );
  const mergedCompleted = Array.from(
    new Set([...local.stats.completedLevels, ...(cloud.completedLevels ?? [])])
  ).sort((a, b) => a - b);

  const mergedAdProgress: Record<string, number> = {
    ...(local.economy.cosmeticAdProgress ?? {}),
  };
  for (const [k, v] of Object.entries(cloud.cosmeticAdProgress ?? {})) {
    mergedAdProgress[k] = Math.min(
      3,
      Math.max(mergedAdProgress[k] ?? 0, Math.floor(Number(v) || 0))
    );
  }

  const resolveEquippedCosmetic = (
    cloudId: string | undefined,
    localId: string,
    category: 'BOARD' | 'BACKGROUND' | 'TILE' | 'MATCH_EFFECT' | 'PARTICLE_EFFECT',
    fallbackId: string
  ): string => {
    const normalizedCloud =
      cloudId === 'board_imperial_ebony' ? 'board_emerald_botanical' : cloudId;
    for (const candidate of [normalizedCloud, localId, fallbackId]) {
      if (
        candidate &&
        mergedOwned.includes(candidate) &&
        COSMETICS_CATALOG.some((c) => c.id === candidate && c.category === category)
      ) {
        return candidate;
      }
    }
    return fallbackId;
  };

  const maxCompleted =
    mergedCompleted.length > 0 ? Math.max(...mergedCompleted) : 0;
  const mergedHighestLevel = Math.max(
    1,
    local.currentLevelNumber,
    cloud.currentLevelNumber ?? 1,
    maxCompleted + 1
  );

  const localBoard = local.activeBoard;
  const keepLocalBoard = Boolean(
    localBoard &&
      localBoard.tiles.some((bt) => !bt.removed) &&
      (localBoard.trayTiles?.length ?? 0) < 4 &&
      localBoard.levelNumber >= mergedHighestLevel &&
      !mergedCompleted.includes(localBoard.levelNumber)
  );

  const localDay = local.stats.lastActiveDayKey || getUtcDayKey(nowMs);
  const cloudDay = /^\d{4}-\d{2}-\d{2}$/.test(cloud.lastActiveDayKey ?? '')
    ? cloud.lastActiveDayKey
    : '';
  const cloudLostDays =
    typeof cloud.lostStreakDays === 'number' && cloud.lostStreakDays > 1
      ? Math.floor(cloud.lostStreakDays)
      : null;
  const cloudLostDayKey =
    cloudLostDays !== null &&
    cloud.lostStreakDayKey &&
    /^\d{4}-\d{2}-\d{2}$/.test(cloud.lostStreakDayKey)
      ? cloud.lostStreakDayKey
      : null;
  const localLostDays =
    typeof local.stats.lostStreakDays === 'number' &&
    local.stats.lostStreakDays > 1
      ? Math.floor(local.stats.lostStreakDays)
      : null;
  const localLostDayKey =
    localLostDays !== null && local.stats.lostStreakDayKey
      ? local.stats.lostStreakDayKey
      : null;

  const isFreshUntouchedLocal =
    local.stats.levelsAttempted === 0 &&
    local.stats.completedLevels.length === 0 &&
    local.stats.xp === 0 &&
    local.stats.streakDays <= 1 &&
    localLostDays === null;

  let resolvedStreakDays = Math.max(1, local.stats.streakDays);
  let resolvedActiveDayKey = localDay;
  let resolvedLostDays: number | null = localLostDays;
  let resolvedLostDayKey: string | null = localLostDayKey;

  if (cloudDay && (cloudDay > localDay || isFreshUntouchedLocal)) {
    resolvedStreakDays = Math.max(1, cloud.streakDays ?? 1);
    resolvedActiveDayKey = cloudDay;
    resolvedLostDays = cloudLostDays;
    resolvedLostDayKey = cloudLostDayKey;
  } else if (cloudDay && cloudDay === localDay) {
    resolvedStreakDays = Math.max(local.stats.streakDays, cloud.streakDays ?? 1);
    const localRepaired = local.stats.streakDays > 1 && localLostDays === null;
    const cloudRepaired = (cloud.streakDays ?? 1) > 1 && cloudLostDays === null;
    if (localRepaired || cloudRepaired) {
      resolvedLostDays = null;
      resolvedLostDayKey = null;
    } else if (localLostDays !== null && cloudLostDays !== null) {
      resolvedLostDays = Math.max(localLostDays, cloudLostDays);
      resolvedLostDayKey = localLostDayKey || cloudLostDayKey || localDay;
    } else {
      resolvedLostDays = localLostDays ?? cloudLostDays;
      resolvedLostDayKey = localLostDayKey ?? cloudLostDayKey;
    }
  }

  const preReconcileMerged: PlayerState = {
    ...local,
    currentLevelNumber: mergedHighestLevel,
    activeBoard: keepLocalBoard ? localBoard : null,
    economy: {
      ...local.economy,
      gems: Math.max(local.economy.gems, cloud.gems ?? 0),
      ownedCosmetics: mergedOwned,
      cosmeticAdProgress: mergedAdProgress,
      equippedBoardId: resolveEquippedCosmetic(
        cloud.equippedBoardId,
        local.economy.equippedBoardId,
        'BOARD',
        'board_emerald_botanical'
      ),
      equippedBackgroundId: resolveEquippedCosmetic(
        cloud.equippedBackgroundId,
        local.economy.equippedBackgroundId,
        'BACKGROUND',
        'bg_emerald_canopy'
      ),
      equippedTileId: resolveEquippedCosmetic(
        cloud.equippedTileId,
        local.economy.equippedTileId,
        'TILE',
        'tile_warm_ivory'
      ),
      equippedEffectId: resolveEquippedCosmetic(
        cloud.equippedEffectId,
        local.economy.equippedEffectId,
        'MATCH_EFFECT',
        'effect_gold_ember'
      ),
      equippedParticleId: resolveEquippedCosmetic(
        cloud.equippedParticleId,
        local.economy.equippedParticleId,
        'PARTICLE_EFFECT',
        'particle_golden_spark'
      ),
      assistance: {
        ...local.economy.assistance,
        hintsRemaining: Math.max(
          local.economy.assistance.hintsRemaining,
          cloud.hintsRemaining ?? 0
        ),
        undosRemaining: Math.max(
          local.economy.assistance.undosRemaining,
          cloud.undosRemaining ?? 0
        ),
        shufflesRemaining: Math.max(
          local.economy.assistance.shufflesRemaining,
          cloud.shufflesRemaining ?? 0
        ),
      },
    },
    stats: {
      ...local.stats,
      xp: Math.max(local.stats.xp, cloud.xp ?? 0),
      cumulativeScore: Math.max(local.stats.cumulativeScore, cloud.cumulativeScore ?? 0),
      levelsAttempted: Math.max(local.stats.levelsAttempted, cloud.levelsAttempted ?? 0),
      levelsCleared: Math.max(local.stats.levelsCleared, cloud.levelsCleared ?? 0),
      totalMatchesMade: Math.max(local.stats.totalMatchesMade, cloud.totalMatchesMade ?? 0),
      bestComboEver: Math.max(local.stats.bestComboEver, cloud.bestComboEver ?? 0),
      streakDays: resolvedStreakDays,
      lastActiveDayKey: resolvedActiveDayKey,
      lostStreakDays: resolvedLostDays,
      lostStreakDayKey: resolvedLostDayKey,
      completedLevels: mergedCompleted,
    },
    preferences: {
      ...local.preferences,
      musicTrackId: cloud.musicTrackId || local.preferences.musicTrackId,
    },
  };

  return reconcilePeriods(preReconcileMerged, nowMs);
}

export type RankMedalTier = 'GOLD' | 'SILVER' | 'BRONZE' | 'NONE';

export interface GlobalLeaderboardEntry {
  ownerId: string;
  displayName: string;
  cumulativeScore: number;
  totalStars: number;
  levelsCleared: number;
  highestLevel: number;
  bestComboEver: number;
  isCurrentUser?: boolean;
}

export interface StageLeaderboardEntry {
  ownerId: string;
  displayName: string;
  levelNumber: number;
  score: number;
  stars: number;
  durationSeconds: number;
  matchesMade: number;
  maxCombo: number;
  isCurrentUser?: boolean;
}

export function getRankMedalTier(zeroBasedRank: number): RankMedalTier {
  if (zeroBasedRank === 0) return 'GOLD';
  if (zeroBasedRank === 1) return 'SILVER';
  if (zeroBasedRank === 2) return 'BRONZE';
  return 'NONE';
}

export function sanitizePublicNickname(
  displayName?: string | null,
  email?: string | null
): string {
  const base = (displayName || email?.split('@')[0] || 'Artisan')
    .replace(/@.*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
  return base.length > 0 ? base : 'Artisan';
}

export function computeTotalPlayerStars(player: PlayerState): number {
  const starMap = player.stats.bestStarsByLevel ?? {};
  const completed = new Set(player.stats.completedLevels);
  let total = 0;
  for (const lv of completed) {
    total += Math.max(1, Math.min(3, Math.floor(starMap[lv] ?? 1)));
  }
  for (const [lvKey, stars] of Object.entries(starMap)) {
    const lvNum = Number(lvKey);
    if (!completed.has(lvNum) && Number.isFinite(stars) && stars > 0) {
      total += Math.max(1, Math.min(3, Math.floor(stars)));
    }
  }
  return total;
}

export function sortGlobalLeaderboardEntries(
  entries: GlobalLeaderboardEntry[]
): GlobalLeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.cumulativeScore !== a.cumulativeScore) {
      return b.cumulativeScore - a.cumulativeScore;
    }
    if (b.totalStars !== a.totalStars) {
      return b.totalStars - a.totalStars;
    }
    if (b.levelsCleared !== a.levelsCleared) {
      return b.levelsCleared - a.levelsCleared;
    }
    return a.displayName.localeCompare(b.displayName);
  });
}

export function sortStageLeaderboardEntries(
  entries: StageLeaderboardEntry[]
): StageLeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    if (b.stars !== a.stars) {
      return b.stars - a.stars;
    }
    if (a.durationSeconds !== b.durationSeconds) {
      return a.durationSeconds - b.durationSeconds;
    }
    return b.matchesMade - a.matchesMade;
  });
}

export function mergeGlobalLeaderboardEntries(
  cloudEntries: GlobalLeaderboardEntry[],
  localPlayer: PlayerState,
  cloudUser: User | null
): GlobalLeaderboardEntry[] {
  const currentUid = cloudUser?.uid ?? 'local_player';
  const currentName = sanitizePublicNickname(
    cloudUser?.displayName,
    cloudUser?.email
  );
  const byId = new Map<string, GlobalLeaderboardEntry>();

  for (const entry of cloudEntries) {
    byId.set(entry.ownerId, {
      ...entry,
      isCurrentUser: entry.ownerId === currentUid,
    });
  }

  const localTotalStars = computeTotalPlayerStars(localPlayer);
  const localScore = Math.max(0, Math.floor(localPlayer.stats.cumulativeScore));
  const localHighest = Math.max(
    1,
    localPlayer.currentLevelNumber,
    localPlayer.stats.completedLevels.length > 0
      ? Math.max(...localPlayer.stats.completedLevels) + 1
      : 1
  );

  if (localScore > 0 || localPlayer.stats.levelsCleared > 0 || cloudUser) {
    const existing = byId.get(currentUid);
    if (!existing || localScore >= existing.cumulativeScore) {
      byId.set(currentUid, {
        ownerId: currentUid,
        displayName: existing?.displayName || currentName,
        cumulativeScore: Math.max(existing?.cumulativeScore ?? 0, localScore),
        totalStars: Math.max(existing?.totalStars ?? 0, localTotalStars),
        levelsCleared: Math.max(
          existing?.levelsCleared ?? 0,
          localPlayer.stats.levelsCleared
        ),
        highestLevel: Math.max(existing?.highestLevel ?? 1, localHighest),
        bestComboEver: Math.max(
          existing?.bestComboEver ?? 0,
          localPlayer.stats.bestComboEver
        ),
        isCurrentUser: true,
      });
    }
  }

  return sortGlobalLeaderboardEntries(Array.from(byId.values()));
}

export function mergeStageLeaderboardEntries(
  levelNumber: number,
  cloudEntries: StageLeaderboardEntry[],
  localPlayer: PlayerState,
  cloudUser: User | null
): StageLeaderboardEntry[] {
  const currentUid = cloudUser?.uid ?? 'local_player';
  const currentName = sanitizePublicNickname(
    cloudUser?.displayName,
    cloudUser?.email
  );
  const byId = new Map<string, StageLeaderboardEntry>();

  for (const entry of cloudEntries) {
    if (entry.levelNumber !== levelNumber) continue;
    byId.set(entry.ownerId, {
      ...entry,
      isCurrentUser: entry.ownerId === currentUid,
    });
  }

  const localBestScore = localPlayer.stats.personalBestByLevel[levelNumber] ?? 0;
  if (localBestScore > 0) {
    const localStars = Math.max(
      1,
      Math.min(3, localPlayer.stats.bestStarsByLevel?.[levelNumber] ?? 1)
    );
    const localTime = Math.max(
      1,
      localPlayer.stats.bestTimeByLevel?.[levelNumber] ?? 60
    );
    const localMatches = Math.max(
      1,
      localPlayer.stats.bestMatchesByLevel?.[levelNumber] ?? 12
    );
    const localCombo = Math.max(
      1,
      localPlayer.stats.bestComboByLevel?.[levelNumber] ?? 1
    );
    const existing = byId.get(currentUid);

    if (!existing || localBestScore >= existing.score) {
      byId.set(currentUid, {
        ownerId: currentUid,
        displayName: existing?.displayName || currentName,
        levelNumber,
        score: Math.max(existing?.score ?? 0, localBestScore),
        stars: Math.max(existing?.stars ?? 1, localStars),
        durationSeconds:
          existing && existing.score > localBestScore
            ? existing.durationSeconds
            : localTime,
        matchesMade: Math.max(existing?.matchesMade ?? 1, localMatches),
        maxCombo: Math.max(existing?.maxCombo ?? 0, localCombo),
        isCurrentUser: true,
      });
    }
  }

  return sortStageLeaderboardEntries(Array.from(byId.values()));
}

export function groupStageChampionsSummary(
  records: StageLeaderboardEntry[],
  localPlayer: PlayerState,
  cloudUser: User | null
): Record<number, StageLeaderboardEntry[]> {
  const byLevel = new Map<number, StageLeaderboardEntry[]>();
  for (const rec of records) {
    const arr = byLevel.get(rec.levelNumber) ?? [];
    arr.push(rec);
    byLevel.set(rec.levelNumber, arr);
  }

  for (const lvKey of Object.keys(localPlayer.stats.personalBestByLevel)) {
    const lvNum = Number(lvKey);
    if (Number.isInteger(lvNum) && lvNum >= 1 && !byLevel.has(lvNum)) {
      byLevel.set(lvNum, []);
    }
  }

  const result: Record<number, StageLeaderboardEntry[]> = {};
  for (const [lvNum, entries] of byLevel.entries()) {
    const merged = mergeStageLeaderboardEntries(
      lvNum,
      entries,
      localPlayer,
      cloudUser
    );
    if (merged.length > 0) {
      result[lvNum] = merged.slice(0, 3);
    }
  }
  return result;
}

export async function publishGlobalLeaderboardEntry(
  user: User,
  player: PlayerState
): Promise<void> {
  if (!user.emailVerified) return;
  const path = `globalLeaderboard/${user.uid}`;
  const docRef = doc(db, 'globalLeaderboard', user.uid);
  const safeName = sanitizePublicNickname(user.displayName, user.email);
  const localScore = Math.max(
    0,
    Math.min(1000000000, Math.floor(Number(player.stats.cumulativeScore) || 0))
  );
  const localStars = Math.max(
    0,
    Math.min(50000, Math.floor(Number(computeTotalPlayerStars(player)) || 0))
  );
  const localCleared = Math.max(
    0,
    Math.min(1000000, Math.floor(Number(player.stats.levelsCleared) || 0))
  );
  const localHighest = Math.max(
    1,
    Math.min(10000, Math.floor(Number(player.currentLevelNumber) || 1))
  );
  const localBestCombo = Math.max(
    0,
    Math.min(1000, Math.floor(Number(player.stats.bestComboEver) || 0))
  );

  let existingSnap;
  try {
    existingSnap = await getDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  try {
    if (existingSnap.exists()) {
      const existingData = existingSnap.data() as {
        cumulativeScore?: number;
        totalStars?: number;
        levelsCleared?: number;
        highestLevel?: number;
        bestComboEver?: number;
        createdAt?: Timestamp;
      };
      await setDoc(docRef, {
        ownerId: user.uid,
        displayName: safeName,
        cumulativeScore: Math.max(
          Math.floor(Number(existingData.cumulativeScore) || 0),
          localScore
        ),
        totalStars: Math.max(
          Math.floor(Number(existingData.totalStars) || 0),
          localStars
        ),
        levelsCleared: Math.max(
          Math.floor(Number(existingData.levelsCleared) || 0),
          localCleared
        ),
        highestLevel: Math.max(
          Math.floor(Number(existingData.highestLevel) || 1),
          localHighest
        ),
        bestComboEver: Math.max(
          Math.floor(Number(existingData.bestComboEver) || 0),
          localBestCombo
        ),
        createdAt: existingData.createdAt ?? serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ownerId: user.uid,
        displayName: safeName,
        cumulativeScore: localScore,
        totalStars: localStars,
        levelsCleared: localCleared,
        highestLevel: localHighest,
        bestComboEver: localBestCombo,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function publishStageRecord(
  user: User,
  params: {
    levelNumber: number;
    score: number;
    stars: 1 | 2 | 3;
    durationSeconds: number;
    matchesMade: number;
    maxCombo: number;
  }
): Promise<void> {
  if (!user.emailVerified) return;
  const lv = Math.max(1, Math.min(10000, Math.floor(Number(params.levelNumber) || 1)));
  const safeName = sanitizePublicNickname(user.displayName, user.email);
  const cleanScore = Math.max(
    0,
    Math.min(1000000000, Math.floor(Number(params.score) || 0))
  );
  const cleanStars = Math.max(1, Math.min(3, Math.floor(Number(params.stars) || 1)));
  const cleanDuration = Math.max(
    1,
    Math.min(86400, Math.floor(Number(params.durationSeconds) || 1))
  );
  const cleanMatches = Math.max(
    1,
    Math.min(1000, Math.floor(Number(params.matchesMade) || 1))
  );
  const cleanCombo = Math.max(
    0,
    Math.min(1000, Math.floor(Number(params.maxCombo) || 0))
  );

  const recordId = `${lv}_${user.uid}`;
  const summaryRef = doc(db, 'stageRecords', recordId);
  const boardRef = doc(db, 'stageBoards', `lv_${lv}`, 'records', user.uid);
  const summaryPath = `stageRecords/${recordId}`;

  let existingSummarySnap;
  let existingBoardSnap;
  try {
    [existingSummarySnap, existingBoardSnap] = await Promise.all([
      getDoc(summaryRef),
      getDoc(boardRef),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, summaryPath);
  }

  try {
    const writeDoc = async (
      targetRef: typeof summaryRef,
      snap: typeof existingSummarySnap
    ) => {
      if (snap.exists()) {
        const prev = snap.data() as {
          score?: number;
          stars?: number;
          durationSeconds?: number;
          matchesMade?: number;
          maxCombo?: number;
          createdAt?: Timestamp;
        };
        const prevScore = Math.floor(Number(prev.score) || 0);
        const beatScore = cleanScore >= prevScore;
        await setDoc(targetRef, {
          ownerId: user.uid,
          displayName: safeName,
          levelNumber: lv,
          score: Math.max(prevScore, cleanScore),
          stars: Math.max(Math.floor(Number(prev.stars) || 1), cleanStars),
          durationSeconds: beatScore
            ? cleanDuration
            : Math.max(1, Math.floor(Number(prev.durationSeconds) || cleanDuration)),
          matchesMade: Math.max(
            Math.floor(Number(prev.matchesMade) || 1),
            cleanMatches
          ),
          maxCombo: Math.max(Math.floor(Number(prev.maxCombo) || 0), cleanCombo),
          createdAt: prev.createdAt ?? serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(targetRef, {
          ownerId: user.uid,
          displayName: safeName,
          levelNumber: lv,
          score: cleanScore,
          stars: cleanStars,
          durationSeconds: cleanDuration,
          matchesMade: cleanMatches,
          maxCombo: cleanCombo,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    };

    await Promise.all([
      writeDoc(summaryRef, existingSummarySnap),
      writeDoc(boardRef, existingBoardSnap),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, summaryPath);
  }
}

export async function fetchGlobalLeaderboard(
  maxEntries = 50
): Promise<GlobalLeaderboardEntry[]> {
  const path = 'globalLeaderboard';
  try {
    const q = query(
      collection(db, 'globalLeaderboard'),
      where('cumulativeScore', '>=', 0),
      orderBy('cumulativeScore', 'desc'),
      limit(maxEntries)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as GlobalLeaderboardEntry;
      return {
        ownerId: data.ownerId,
        displayName: data.displayName,
        cumulativeScore: data.cumulativeScore,
        totalStars: data.totalStars ?? 0,
        levelsCleared: data.levelsCleared ?? 0,
        highestLevel: data.highestLevel ?? 1,
        bestComboEver: data.bestComboEver ?? 0,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchStageLeaderboard(
  levelNumber: number,
  maxEntries = 30
): Promise<StageLeaderboardEntry[]> {
  const lv = Math.max(1, Math.floor(levelNumber));
  const path = `stageBoards/lv_${lv}/records`;
  try {
    const q = query(
      collection(db, 'stageBoards', `lv_${lv}`, 'records'),
      where('score', '>=', 0),
      orderBy('score', 'desc'),
      limit(maxEntries)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as StageLeaderboardEntry;
      return {
        ownerId: data.ownerId,
        displayName: data.displayName,
        levelNumber: data.levelNumber ?? lv,
        score: data.score,
        stars: data.stars ?? 1,
        durationSeconds: data.durationSeconds ?? 60,
        matchesMade: data.matchesMade ?? 1,
        maxCombo: data.maxCombo ?? 0,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchStageChampionsSummary(
  maxDocs = 250
): Promise<StageLeaderboardEntry[]> {
  const path = 'stageRecords';
  try {
    const q = query(
      collection(db, 'stageRecords'),
      where('score', '>=', 0),
      orderBy('score', 'desc'),
      limit(maxDocs)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as StageLeaderboardEntry;
      return {
        ownerId: data.ownerId,
        displayName: data.displayName,
        levelNumber: data.levelNumber,
        score: data.score,
        stars: data.stars ?? 1,
        durationSeconds: data.durationSeconds ?? 60,
        matchesMade: data.matchesMade ?? 1,
        maxCombo: data.maxCombo ?? 0,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}


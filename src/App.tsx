/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { CheckCircle2, Gem, Sparkles, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  DailyGiftModal,
  DeadEndModal,
  PauseModal,
  RewardedAssistModal,
  VictoryModal,
} from './components/GameModals.tsx';
import { WinStreakChestModal } from './components/WinStreakChestModal.tsx';
import { AmbientParticles } from './components/AmbientParticles.tsx';
import {
  BottomCircularControls,
  GameplayHud,
} from './components/GameplayHud.tsx';
import {
  DailyStreakModal,
  FirstTimeStageGuideModal,
  LevelMapModal,
  MissionsModal,
  ProfileStatsModal,
  SettingsModal,
  StoreModal,
  StoreSectionTab,
} from './components/HubModals.tsx';
import { LeaderboardModal } from './components/LeaderboardModal.tsx';
import { LevelSelectScreen } from './components/LevelSelectScreen.tsx';
import {
  FloatingPopup,
  LockedTileFeedback,
  MahjongBoard,
} from './components/MahjongBoard.tsx';
import {
  ComboPraiseParticle,
  MatchCollisionEffect,
  MatchCollisionOverlay,
  ScoreFlightParticle,
  TileScreenRect,
} from './components/MatchCollisionOverlay.tsx';
import { SplashIntro } from './components/SplashIntro.tsx';
import {
  HighlightsTipsModal,
  TipActionTarget,
} from './components/HighlightsTipsModal.tsx';
import { MiniGameStageBoard } from './components/MiniGameStageBoard.tsx';
import { OfflineIndicator } from './components/PWAInstallBanner.tsx';
import { SanctuaryAlbumModal } from './components/SanctuaryAlbumModal.tsx';
import { TitleScreen } from './components/TitleScreen.tsx';
import { VisualTutorialOverlay } from './components/VisualTutorialOverlay.tsx';
import {
  formatLocalizedNumber,
  getNextLanguage,
  getStagePlanMeta,
  getTranslations,
  isRtlLanguage,
} from './data/i18n.ts';
import {
  ACHIEVEMENTS,
  getNextTaskReplacementMs,
  getRotatingTimedMissions,
  getUtcDayKey,
  MissionDefinition,
  WEEKLY_MISSIONS,
} from './data/missions.ts';
import {
  countClaimableSanctuaryRelics,
  SanctuaryRelicDef,
} from './data/sanctuary.ts';
import { EMERALD_BACKDROP_IMAGE, getCosmeticById } from './data/themes.ts';
import { TileMaterialPack } from './data/tilePacks.ts';
import {
  generateValidatedLevel,
  shuffleRemainingTiles,
} from './engine/generator.ts';
import {
  getStagePlanForLevel,
  getStagePlanUnlockLevel,
} from './engine/layouts.ts';
import {
  answerPatternMatrix,
  AnyMiniGamePuzzle,
  clearMemoryMismatch,
  createAutoMiniGame,
  evaluateMiniGameStars,
  flipMemoryCard,
  getMiniGameDifficultyForLevel,
  getMiniGameStageMeta,
  getMiniGameStageModeForLevel,
  getQuickSortHintCategoryId,
  getSequenceHintIndex,
  getSlidingMosaicHintIndex,
  getTripleMatchHintTileId,
  moveSlidingTile,
  pickTripleTile,
  rollMiniGamePrize,
  shuffleTripleBoard,
  sortQuickTile,
  tapSequenceTile,
  undoQuickSort,
  undoSequenceStep,
  undoSlidingTile,
  undoTripleMove,
} from './engine/minigames.ts';
import {
  doFacesMatch,
  explainStrategicMove,
  findLegalMoves,
  findMatchingRevealedFaceDownTile,
  getActiveCrownKeyCount,
  getEmberCoolRemaining,
  getFrostLayersRemaining,
  getMatchesCompleted,
  getSelectableTileIds,
  getTileLockReason,
  HintReasonInfo,
  isBoardWon,
  isTileFrostLocked,
  isTileSelectable,
  scoreStrategicMove,
} from './engine/rules.ts';
import {
  adjustComboForPauseResume,
  adjustDoubleScoreForPauseResume,
  advanceComboOnMatch,
  calculateMatchScoreBreakdown,
  calculateStageStarRating,
  createInitialComboState,
  DOUBLE_SCORE_DURATION_MS,
  evaluateRareGemDrop,
  getComboPraiseSpec,
  isComboExpired,
  isDoubleScoreActive,
  resetComboPreservingMax,
  StageStarEvaluation,
} from './engine/scoring.ts';
import {
  BoardTile,
  DEFAULT_SPECIAL_TILE_PROBABILITIES,
  DifficultyTier,
  GamePhase,
  LayoutBlueprint,
  StagePlanId,
} from './engine/types.ts';
import {
  HapticProfileId,
  MusicTrackId,
  resolveMatchHapticPattern,
  soundEngine,
  SpecialTriggerSoundKind,
  TouchSfxPackId,
  triggerSelectionHaptic,
  triggerSpecialEventHaptic,
} from './store/audio.ts';
import { admobService } from './store/admob.ts';
import {
  clearCustomMusicFile,
  loadCustomMusicFile,
  saveCustomMusicFile,
} from './store/customMusicStorage.ts';
import {
  ASSIST_REFILL_GEM_COST,
  claimDailyGift,
  claimMiniGameReward,
  claimSpecialTileReward,
  claimStreakMilestonePrize,
  creditGems,
  DailyGiftReward,
  equipCosmetic,
  getClaimableStreakMilestones,
  getRemainingDailySpecialAllowance,
  grantAssistByAd,
  grantMilestoneRewardIfEligible,
  grantVerifiedAdAssist,
  grantVerifiedBillingBundle,
  isDailyGiftAvailable,
  purchaseCosmetic,
  purchaseDailyAid,
  purchaseGemGiftBox,
  recordVerifiedCosmeticAdReward,
  rollAndGrantWinStreakChest,
  WinStreakChestReward,
} from './store/economy.ts';
import {
  fetchGlobalLeaderboard,
  fetchStageChampionsSummary,
  fetchStageLeaderboard,
  GlobalLeaderboardEntry,
  groupStageChampionsSummary,
  loadProgressFromCloud,
  mergeCloudProgress,
  mergeGlobalLeaderboardEntries,
  publishGlobalLeaderboardEntry,
  publishStageRecord,
  saveProgressToCloud,
  signInWithGoogleAccount,
  signOutGoogleAccount,
  StageLeaderboardEntry,
  subscribeAuthState,
} from './store/firebase.ts';
import {
  ActiveBoardSnapshot,
  clearPlayerState,
  confirmResetLostStreak,
  CrushSfxPackId,
  evaluateAchievementProgress,
  getDailyChallengeSeed,
  getMissionMetricValue,
  loadPlayerState,
  PlayerState,
  reconcilePeriods,
  restoreLostStreak,
  restoreLostStreakByAd,
  restoreLostWinStreak,
  savePlayerState,
} from './store/persistence.ts';

export function triggerMatchHaptic(
  hapticsEnabled: boolean,
  comboCount: number,
  specialKind?: string,
  profile: HapticProfileId = 'balanced'
): void {
  if (
    !hapticsEnabled ||
    typeof navigator === 'undefined' ||
    typeof navigator.vibrate !== 'function'
  ) {
    return;
  }
  const pattern = resolveMatchHapticPattern(comboCount, specialKind, profile);
  navigator.vibrate(pattern);
}

type ActiveHubModal =
  | null
  | 'LEVELS'
  | 'LEADERBOARD'
  | 'STORE'
  | 'STREAK'
  | 'MISSIONS'
  | 'PROFILE'
  | 'SETTINGS'
  | 'TILE_PACKS'
  | 'SANCTUARY'
  | 'ONBOARDING';

export default function App() {
  const [player, setPlayer] = useState<PlayerState>(() => loadPlayerState());
  const [showLaunchSplash, setShowLaunchSplash] = useState<boolean>(() => {
    try {
      const now = Date.now();
      const raw = window.sessionStorage.getItem('marmar_last_splash_ms');
      const last = raw ? Number(raw) : 0;
      if (last > 0 && now - last < 15_000) {
        return false;
      }
      window.sessionStorage.setItem('marmar_last_splash_ms', String(now));
      return true;
    } catch {
      return true;
    }
  });
  const [bootReady, setBootReady] = useState<boolean>(false);
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [hubModal, setHubModal] = useState<ActiveHubModal>(null);
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [hintPairIds, setHintPairIds] = useState<[string, string] | null>(null);
  const [shakeTileId, setShakeTileId] = useState<string | null>(null);
  const [lockedFeedback, setLockedFeedback] =
    useState<LockedTileFeedback | null>(null);
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [collisions, setCollisions] = useState<MatchCollisionEffect[]>([]);
  const [scoreFlights, setScoreFlights] = useState<ScoreFlightParticle[]>([]);
  const [comboPraises, setComboPraises] = useState<ComboPraiseParticle[]>([]);
  const [jackpotWaveOrigin, setJackpotWaveOrigin] = useState<{ x: number; y: number } | null>(null);
  const [boardShaking, setBoardShaking] = useState<boolean>(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [previewItemId, setPreviewItemId] = useState<string | null>(null);
  const [storeInitialTab, setStoreInitialTab] =
    useState<StoreSectionTab>('TILE_PACKS');
  const [missionsInitialTab, setMissionsInitialTab] =
    useState<'DAILY' | 'WEEKLY' | 'ACHIEVEMENTS'>('DAILY');
  const [pendingStartLevelAfterTutorial, setPendingStartLevelAfterTutorial] =
    useState<number | null>(null);
  const [revealedFaceDownUntil, setRevealedFaceDownUntil] = useState<
    Record<string, number>
  >({});
  const [boardNowMs, setBoardNowMs] = useState<number>(() => Date.now());
  const [shufflePulse, setShufflePulse] = useState<number>(0);
  const [restartCount, setRestartCount] = useState<number>(0);
  const [comboFraction, setComboFraction] = useState<number>(0);
  const [doubleScoreSecondsLeft, setDoubleScoreSecondsLeft] = useState<number>(0);
  const [victoryInfo, setVictoryInfo] = useState<{
    levelNumber: number;
    score: number;
    previousBestScore: number;
    baseScoreTotal: number;
    comboBonusTotal: number;
    specialBonusTotal: number;
    elapsedSeconds: number;
    maxCombo: number;
    matchesMade: number;
    starEvaluation: StageStarEvaluation;
    xpEarned: number;
    gemsEarned: number;
    completedMissionCount: number;
    isJackpotWin: boolean;
    isDailyChallenge?: boolean;
    isNewBest: boolean;
    isNewWorldRecord: boolean;
    replaySnapshot?: ActiveBoardSnapshot;
  } | null>(null);
  const [activeMiniGame, setActiveMiniGame] = useState<{
    levelNumber: number;
    puzzle: AnyMiniGamePuzzle;
    score: number;
    startedAtMs: number;
    assistsUsed: number;
  } | null>(null);
  const activeMiniGameRef = useRef(activeMiniGame);
  activeMiniGameRef.current = activeMiniGame;
  const [mgHintActive, setMgHintActive] = useState<boolean>(false);
  const [mgHintSlideIndex, setMgHintSlideIndex] = useState<number | null>(null);
  const [mgHintMemoryIndices, setMgHintMemoryIndices] = useState<[number, number] | null>(null);
  const [mgHintTripleTileId, setMgHintTripleTileId] = useState<string | null>(null);
  const [mgHintSequenceIndex, setMgHintSequenceIndex] = useState<number | null>(null);
  const [mgHintQuickSortCategoryId, setMgHintQuickSortCategoryId] = useState<string | null>(null);
  const [mgLastLandedHomeVal, setMgLastLandedHomeVal] = useState<number | null>(null);
  const [mgLastWrongChoiceId, setMgLastWrongChoiceId] = useState<string | null>(null);
  const [mgLastMatchedMemoryIndices, setMgLastMatchedMemoryIndices] = useState<[number, number] | null>(null);
  const [mgLastClearedTripleFaceId, setMgLastClearedTripleFaceId] = useState<string | null>(null);
  const [mgLastSequenceOutcome, setMgLastSequenceOutcome] = useState<'STEP_OK' | 'ROUND_CLEARED' | 'MISTAKE' | null>(null);
  const [mgLastSequenceTapIdx, setMgLastSequenceTapIdx] = useState<number | null>(null);
  const [mgLastQuickSortWrongCatId, setMgLastQuickSortWrongCatId] = useState<string | null>(null);
  const mgMismatchTimerRef = useRef<number | null>(null);
  const mgSolveTimerRef = useRef<number | null>(null);
  const [lossReason, setLossReason] = useState<'TRAY_FULL' | 'NO_MOVES'>('NO_MOVES');
  const [customTrackName, setCustomTrackName] = useState<string | null>(null);
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [cloudSyncing, setCloudSyncing] = useState<boolean>(false);
  const [cloudStatusMessage, setCloudStatusMessage] = useState<string | null>(null);
  const [leaderboardTab, setLeaderboardTab] = useState<'GLOBAL' | 'STAGE'>('GLOBAL');
  const [leaderboardStage, setLeaderboardStage] = useState<number>(1);
  const [globalLeaderboardRaw, setGlobalLeaderboardRaw] = useState<GlobalLeaderboardEntry[]>([]);
  const [stageChampionsRaw, setStageChampionsRaw] = useState<StageLeaderboardEntry[]>([]);
  const [stageDetailsByLevel, setStageDetailsByLevel] = useState<Record<number, StageLeaderboardEntry[]>>({});
  const [loadingGlobalBoard, setLoadingGlobalBoard] = useState<boolean>(false);
  const [loadingStageBoard, setLoadingStageBoard] = useState<boolean>(false);
  const [rewardedAssistTarget, setRewardedAssistTarget] = useState<
    'SHUFFLE' | 'HINT' | 'UNDO' | null
  >(null);
  const [stageTransitionBanner, setStageTransitionBanner] = useState<{
    levelNumber: number;
    label: string;
    tileCount: number;
    stagePlan: StagePlanId;
  } | null>(null);
  const [stageOutroBanner, setStageOutroBanner] = useState<{
    levelNumber: number;
    isJackpot: boolean;
    score: number;
    stars: 1 | 2 | 3;
    elapsedSeconds: number;
  } | null>(null);
  const [dailyGiftModal, setDailyGiftModal] = useState<{
    open: boolean;
    claimedReward: DailyGiftReward | null;
  }>({ open: false, claimedReward: null });
  const [firstTimeGuide, setFirstTimeGuide] = useState<{
    levelNumber: number;
    stagePlan: StagePlanId | null;
    difficulty: DifficultyTier | null;
    isReview?: boolean;
  } | null>(null);
  const [lostStreakBannerDismissed, setLostStreakBannerDismissed] =
    useState<boolean>(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState<
    'GENERAL' | 'AUDIO' | 'TILE_SFX' | 'MUSIC'
  >('GENERAL');
  const [winChestModal, setWinChestModal] = useState<{
    open: boolean;
    reward: WinStreakChestReward | null;
  }>({ open: false, reward: null });
  const [taskToastQueue, setTaskToastQueue] = useState<MissionDefinition[]>([]);
  const [highlightsTipsOpen, setHighlightsTipsOpen] = useState<boolean>(false);

  const pausedAtRef = useRef<number | null>(null);
  const modalPausedAtRef = useRef<number | null>(null);
  const notifiedTaskKeysRef = useRef<Set<string>>(new Set());
  const taskNotifsInitializedRef = useRef<boolean>(false);
  const dailyGiftAutoShownRef = useRef<boolean>(false);
  const highlightsAutoShownRef = useRef<boolean>(false);
  const feedbackTimerRef = useRef<number | null>(null);
  const lockedTimerRef = useRef<number | null>(null);
  const boardShakeTimerRef = useRef<number | null>(null);
  const stageBannerTimerRef = useRef<number | null>(null);
  const stageOutroTimerRef = useRef<number | null>(null);
  const deadEndTimerRef = useRef<number | null>(null);
  const autoMatchTimersRef = useRef<Set<number>>(new Set());
  const pendingAutoMatchIdsRef = useRef<Set<string>>(new Set());
  const pendingEndTransitionRef = useRef<boolean>(false);
  const queuedTileTapIdsRef = useRef<Set<string>>(new Set());
  const lastComboPraisePosRef = useRef<{ x: number; y: number } | null>(null);
  const playerRef = useRef<PlayerState>(player);
  const phaseRef = useRef<GamePhase>(phase);
  phaseRef.current = phase;
  const previewItemIdRef = useRef<string | null>(previewItemId);
  previewItemIdRef.current = previewItemId;
  const prevClearedCountRef = useRef<number>(player.stats.levelsCleared);
  const revealedFaceDownRef = useRef<Record<string, number>>(revealedFaceDownUntil);
  revealedFaceDownRef.current = revealedFaceDownUntil;
  const lastComboFractionRef = useRef<number>(comboFraction);
  const lastDblLeftRef = useRef<number>(doubleScoreSecondsLeft);
  const saveTimerRef = useRef<number | null>(null);
  const lastSavedAtRef = useRef<number>(0);
  const activeElapsedSecondsRef = useRef<number>(player.activeBoard?.elapsedActiveSeconds ?? 0);
  const activeElapsedBoardKeyRef = useRef<string>(
    player.activeBoard ? `${player.activeBoard.levelNumber}_${player.activeBoard.seed}` : ''
  );

  const lang = player.preferences.language;
  const t = useMemo(() => getTranslations(lang), [lang]);

  const clearPendingBoardTimers = useCallback(() => {
    if (deadEndTimerRef.current !== null) {
      window.clearTimeout(deadEndTimerRef.current);
      deadEndTimerRef.current = null;
    }
    if (stageOutroTimerRef.current !== null) {
      window.clearTimeout(stageOutroTimerRef.current);
      stageOutroTimerRef.current = null;
    }
    if (stageBannerTimerRef.current !== null) {
      window.clearTimeout(stageBannerTimerRef.current);
      stageBannerTimerRef.current = null;
    }
    for (const timerId of autoMatchTimersRef.current) {
      window.clearTimeout(timerId);
    }
    autoMatchTimersRef.current.clear();
    pendingAutoMatchIdsRef.current.clear();
    pendingEndTransitionRef.current = false;
    queuedTileTapIdsRef.current.clear();
  }, []);

  useEffect(() => {
    const handleMaintenancePause = () => {
      clearPendingBoardTimers();
      setPhase((cur) => (cur === 'PLAYING' ? 'PAUSED' : cur));
    };
    window.addEventListener('marmar:maintenance-pause', handleMaintenancePause);
    return () => {
      window.removeEventListener('marmar:maintenance-pause', handleMaintenancePause);
      clearPendingBoardTimers();
      if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
      if (lockedTimerRef.current !== null) window.clearTimeout(lockedTimerRef.current);
      if (boardShakeTimerRef.current !== null) window.clearTimeout(boardShakeTimerRef.current);
      if (mgMismatchTimerRef.current !== null) window.clearTimeout(mgMismatchTimerRef.current);
      if (mgSolveTimerRef.current !== null) window.clearTimeout(mgSolveTimerRef.current);
    };
  }, [clearPendingBoardTimers]);

  // Persist player state atomically (throttled during gameplay ticks to avoid 1s disk-write stutter)
  useEffect(() => {
    playerRef.current = player;
    const boardKey = player.activeBoard
      ? `${player.activeBoard.levelNumber}_${player.activeBoard.seed}`
      : '';
    if (boardKey !== activeElapsedBoardKeyRef.current) {
      activeElapsedBoardKeyRef.current = boardKey;
      activeElapsedSecondsRef.current = player.activeBoard?.elapsedActiveSeconds ?? 0;
    } else if (
      player.activeBoard &&
      player.activeBoard.elapsedActiveSeconds > activeElapsedSecondsRef.current
    ) {
      activeElapsedSecondsRef.current = player.activeBoard.elapsedActiveSeconds;
    }
    queuedTileTapIdsRef.current.clear();

    const now = Date.now();
    const isPlayingTickWindow = phaseRef.current === 'PLAYING' && now - lastSavedAtRef.current < 4000;

    if (!isPlayingTickWindow) {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      lastSavedAtRef.current = now;
      const snapshotToSave =
        player.activeBoard && activeElapsedSecondsRef.current > player.activeBoard.elapsedActiveSeconds
          ? {
              ...player,
              activeBoard: {
                ...player.activeBoard,
                elapsedActiveSeconds: activeElapsedSecondsRef.current,
              },
            }
          : player;
      savePlayerState(snapshotToSave);
      return;
    }

    if (saveTimerRef.current === null) {
      saveTimerRef.current = window.setTimeout(() => {
        saveTimerRef.current = null;
        lastSavedAtRef.current = Date.now();
        const cur = playerRef.current;
        const snapshotToSave =
          cur.activeBoard && activeElapsedSecondsRef.current > cur.activeBoard.elapsedActiveSeconds
            ? {
                ...cur,
                activeBoard: {
                  ...cur.activeBoard,
                  elapsedActiveSeconds: activeElapsedSecondsRef.current,
                },
              }
            : cur;
        savePlayerState(snapshotToSave);
      }, 1500);
    }
  }, [player]);

  // Flush any pending throttled save immediately on hide, pagehide, or phase exit
  useEffect(() => {
    const flushNow = () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      lastSavedAtRef.current = Date.now();
      const cur = playerRef.current;
      const snapshotToSave =
        cur.activeBoard && activeElapsedSecondsRef.current > cur.activeBoard.elapsedActiveSeconds
          ? {
              ...cur,
              activeBoard: {
                ...cur.activeBoard,
                elapsedActiveSeconds: activeElapsedSecondsRef.current,
              },
            }
          : cur;
      savePlayerState(snapshotToSave);
    };
    if (phase !== 'PLAYING' && saveTimerRef.current !== null) {
      flushNow();
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushNow();
    };
    window.addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flushNow);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [phase]);

  // Sync HTML dir/lang for RTL (ar/ku) & LTR (en/tr/de) support
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtlLanguage(lang) ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('translate', 'no');
    document.documentElement.classList.add('notranslate');
  }, [lang]);

  // Initialize AdMob controller, hydrate custom audio track, fonts & initial data for launch readiness
  useEffect(() => {
    admobService.initialize();
    let active = true;

    const customAudioReady = loadCustomMusicFile().then((stored) => {
      if (!active || !stored) return;
      soundEngine.setCustomTrack(stored.blob, stored.name);
      setCustomTrackName(stored.name);
    }).catch(() => {});

    const fontsReady =
      typeof document !== 'undefined' && 'fonts' in document
        ? document.fonts.ready.catch(() => {})
        : Promise.resolve();

    const maxWaitTimer = window.setTimeout(() => {
      if (active) setBootReady(true);
    }, 1100);

    void Promise.allSettled([customAudioReady, fontsReady]).then(() => {
      if (active) {
        window.clearTimeout(maxWaitTimer);
        setBootReady(true);
      }
    });

    return () => {
      active = false;
      window.clearTimeout(maxWaitTimer);
    };
  }, []);

  // Reset warning banner dismissal whenever a new multi-day lost streak is recorded
  useEffect(() => {
    setLostStreakBannerDismissed(false);
  }, [player.stats.lostStreakDays, player.stats.lostStreakDayKey]);

  // Automatically roll over 2-hour rotating tasks, daily/weekly buckets, & streak check on boundary, focus, visibility, or 60s tick
  const activeTimedPeriodKey = player.timedTasks?.periodKey ?? '';
  useEffect(() => {
    const syncPeriodsNow = () => {
      const now = Date.now();
      setPlayer((prev) => {
        const next = reconcilePeriods(prev, now);
        const unchanged =
          next.dailyProgress.periodKey === prev.dailyProgress.periodKey &&
          next.weeklyProgress.periodKey === prev.weeklyProgress.periodKey &&
          next.timedTasks?.periodKey === prev.timedTasks?.periodKey &&
          next.stats.lastActiveDayKey === prev.stats.lastActiveDayKey &&
          next.stats.streakDays === prev.stats.streakDays &&
          next.stats.lostStreakDays === prev.stats.lostStreakDays &&
          next.economy.assistance.lastResetDayKey ===
            prev.economy.assistance.lastResetDayKey &&
          next.economy.clockTamperDetected === prev.economy.clockTamperDetected;
        return unchanged ? prev : next;
      });
    };

    const delayMs = getNextTaskReplacementMs(Date.now()) + 150;
    const boundaryTimer = window.setTimeout(syncPeriodsNow, delayMs);
    const intervalId = window.setInterval(syncPeriodsNow, 60_000);
    const handleVisibility = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        syncPeriodsNow();
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('focus', syncPeriodsNow);
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibility);
    }

    return () => {
      window.clearTimeout(boundaryTimer);
      window.clearInterval(intervalId);
      if (typeof window !== 'undefined') {
        window.removeEventListener('focus', syncPeriodsNow);
      }
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibility);
      }
    };
  }, [activeTimedPeriodKey]);

  // Sync Web Audio & custom background music configuration (separating Home Screen vs In-Game music)
  useEffect(() => {
    soundEngine.configure({
      soundEnabled: player.preferences.soundEnabled,
      musicEnabled: !showLaunchSplash && player.preferences.musicEnabled,
      musicVolume: player.preferences.musicVolume,
      sfxVolume: player.preferences.sfxVolume,
      trackId: player.preferences.musicTrackId as MusicTrackId,
      menuTrackId: (player.preferences.menuTrackId ?? 'peaceful_nature') as MusicTrackId,
      musicContext:
        phase === 'TITLE_MENU' || phase === 'LEVEL_SELECT' ? 'MENU' : 'GAME',
      touchSfxPack: (player.preferences.touchSfxPack ?? 'wood') as TouchSfxPackId,
      crushSfxPack: (player.preferences.crushSfxPack ?? 'porcelain_shatter') as CrushSfxPackId,
      shuffle: player.preferences.musicShuffle,
      repeat: player.preferences.musicRepeat ?? false,
    });
  }, [
    showLaunchSplash,
    phase,
    player.preferences.soundEnabled,
    player.preferences.musicEnabled,
    player.preferences.musicVolume,
    player.preferences.sfxVolume,
    player.preferences.musicTrackId,
    player.preferences.menuTrackId,
    player.preferences.touchSfxPack,
    player.preferences.crushSfxPack,
    player.preferences.musicShuffle,
    player.preferences.musicRepeat,
  ]);

  // Sync Graphics Quality & Target FPS Cap to root dataset for lightweight CSS pacing
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const q = (player.preferences.graphicsQuality ?? 'HIGH').toLowerCase();
    const fps = String(player.preferences.targetFps ?? 60);
    document.documentElement.dataset.graphicsQuality = q;
    document.documentElement.dataset.targetFps = fps;
  }, [player.preferences.graphicsQuality, player.preferences.targetFps]);

  // Pause heavy background CSS animations while an opaque modal covers the viewport
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const anyModalOpen =
      hubModal !== null ||
      winChestModal.open ||
      dailyGiftModal.open ||
      highlightsTipsOpen;
    document.documentElement.dataset.modalOpen = anyModalOpen ? 'true' : 'false';
  }, [hubModal, winChestModal.open, dailyGiftModal.open, highlightsTipsOpen]);

  useEffect(() => {
    soundEngine.setTrackChangeListener((context, nextId) => {
      setPlayer((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          ...(context === 'MENU' ? { menuTrackId: nextId } : { musicTrackId: nextId }),
        },
        updatedAtMs: Date.now(),
      }));
    });
    return () => {
      soundEngine.setTrackChangeListener(null);
    };
  }, []);

  const refreshLeaderboards = useCallback(async (focusStage?: number) => {
    setLoadingGlobalBoard(true);
    try {
      const [globalEntries, stageSummary] = await Promise.all([
        fetchGlobalLeaderboard(50),
        fetchStageChampionsSummary(250),
      ]);
      setGlobalLeaderboardRaw(globalEntries);
      setStageChampionsRaw(stageSummary);
    } catch {
      // Offline / rules fallback silently retains local records
    } finally {
      setLoadingGlobalBoard(false);
    }
    if (focusStage && focusStage >= 1) {
      setLoadingStageBoard(true);
      try {
        const entries = await fetchStageLeaderboard(focusStage, 30);
        setStageDetailsByLevel((prev) => ({ ...prev, [focusStage]: entries }));
      } catch {
        // Offline fallback gracefully uses merged local records
      } finally {
        setLoadingStageBoard(false);
      }
    }
  }, []);

  const requestStageBoard = useCallback(async (levelNumber: number) => {
    const lv = Math.max(1, Math.floor(levelNumber));
    setLoadingStageBoard(true);
    try {
      const entries = await fetchStageLeaderboard(lv, 30);
      setStageDetailsByLevel((prev) => ({ ...prev, [lv]: entries }));
    } catch {
      // Offline fallback gracefully uses local records
    } finally {
      setLoadingStageBoard(false);
    }
  }, []);

  const openLeaderboard = useCallback(
    (tab: 'GLOBAL' | 'STAGE' = 'GLOBAL', stageNumber?: number) => {
      const targetStage = Math.max(1, stageNumber ?? playerRef.current.currentLevelNumber);
      setLeaderboardTab(tab);
      setLeaderboardStage(targetStage);
      setHubModal('LEADERBOARD');
      void refreshLeaderboards(tab === 'STAGE' ? targetStage : undefined);
    },
    [refreshLeaderboards]
  );

  // Fetch global & per-stage champions on mount
  useEffect(() => {
    void refreshLeaderboards();
  }, [refreshLeaderboards]);

  // Subscribe to Firebase Google Auth state & automatically merge cloud progress
  useEffect(() => {
    const unsubscribe = subscribeAuthState((user) => {
      setCloudUser(user);
      if (!user) {
        setCloudStatusMessage(null);
        return;
      }

      setCloudSyncing(true);
      void loadProgressFromCloud(user)
        .then(async (cloudRecord) => {
          const currentLocal = playerRef.current;
          const finalState = cloudRecord
            ? mergeCloudProgress(currentLocal, cloudRecord)
            : currentLocal;
          if (cloudRecord) {
            setPlayer(finalState);
          }
          await saveProgressToCloud(user, finalState);
          await publishGlobalLeaderboardEntry(user, finalState).catch(() => {});
          await refreshLeaderboards();
          setCloudStatusMessage(t.cloudSyncedSuccess);
        })
        .catch(() => {
          setCloudStatusMessage(t.cloudSyncError);
        })
        .finally(() => {
          setCloudSyncing(false);
        });
    });

    return () => unsubscribe();
  }, [refreshLeaderboards, t.cloudSyncError, t.cloudSyncedSuccess]);

  // Auto-sync to Cloud Firestore whenever a level is cleared while signed in
  useEffect(() => {
    if (player.stats.levelsCleared > prevClearedCountRef.current) {
      prevClearedCountRef.current = player.stats.levelsCleared;
      if (cloudUser) {
        setCloudSyncing(true);
        void Promise.all([
          saveProgressToCloud(cloudUser, playerRef.current),
          publishGlobalLeaderboardEntry(cloudUser, playerRef.current).catch(() => {}),
        ])
          .then(() => {
            setCloudStatusMessage(t.cloudSyncedSuccess);
            void refreshLeaderboards();
          })
          .catch(() => setCloudStatusMessage(t.cloudSyncError))
          .finally(() => setCloudSyncing(false));
      }
    } else {
      prevClearedCountRef.current = player.stats.levelsCleared;
    }
  }, [
    cloudUser,
    player.stats.levelsCleared,
    refreshLeaderboards,
    t.cloudSyncError,
    t.cloudSyncedSuccess,
  ]);

  const showBanner = useCallback((msg: string) => {
    setFeedbackBanner(msg);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackBanner(null);
    }, 2200);
  }, []);

  const spawnPopup = useCallback(
    (xPx: number, yPx: number, text: string, isGem = false) => {
      const id = `pop_${Date.now()}_${Math.random()}`;
      setPopups((prev) => [...prev, { id, xPx, yPx, text, isGem }]);
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 900);
    },
    []
  );

  // Active gameplay timer, inactivity combo reset, & double-score window countdown
  useEffect(() => {
    if (phase !== 'PLAYING' || firstTimeGuide || hubModal !== null) {
      if (lastComboFractionRef.current !== 0) {
        lastComboFractionRef.current = 0;
        setComboFraction(0);
      }
      if (lastDblLeftRef.current !== 0) {
        lastDblLeftRef.current = 0;
        setDoubleScoreSecondsLeft(0);
      }
      return;
    }

    const secondInterval = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }
      if (playerRef.current.activeBoard) {
        activeElapsedSecondsRef.current += 1;
      }
    }, 1000);

    const meterInterval = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }
      const board = playerRef.current.activeBoard;
      if (!board) {
        if (lastComboFractionRef.current !== 0) {
          lastComboFractionRef.current = 0;
          setComboFraction(0);
        }
        if (lastDblLeftRef.current !== 0) {
          lastDblLeftRef.current = 0;
          setDoubleScoreSecondsLeft(0);
        }
        return;
      }

      const now = Date.now();
      // Only tick boardNowMs when a face-down tile is actually revealed (avoids 100% board re-renders!)
      if (Object.keys(revealedFaceDownRef.current).length > 0) {
        setBoardNowMs(now);
        setRevealedFaceDownUntil((prev) => {
          let hasExpired = false;
          for (const exp of Object.values(prev)) {
            if (exp <= now) {
              hasExpired = true;
              break;
            }
          }
          if (!hasExpired) return prev;
          const next: Record<string, number> = {};
          for (const [k, exp] of Object.entries(prev)) {
            if (exp > now) next[k] = exp;
          }
          return next;
        });
      }

      const dblLeft = board.doubleScoreUntilMs
        ? Math.max(0, Math.ceil((board.doubleScoreUntilMs - now) / 1000))
        : 0;
      if (dblLeft !== lastDblLeftRef.current) {
        lastDblLeftRef.current = dblLeft;
        setDoubleScoreSecondsLeft(dblLeft);
      }

      const combo = board.combo;
      if (!combo || combo.lastMatchTimestampMs === null || combo.count <= 0) {
        if (lastComboFractionRef.current !== 0) {
          lastComboFractionRef.current = 0;
          setComboFraction(0);
        }
        return;
      }

      if (isComboExpired(combo, now)) {
        if (lastComboFractionRef.current !== 0) {
          lastComboFractionRef.current = 0;
          setComboFraction(0);
        }
        setPlayer((prev) => {
          if (!prev.activeBoard || !isComboExpired(prev.activeBoard.combo, now)) {
            return prev;
          }
          return {
            ...prev,
            activeBoard: {
              ...prev.activeBoard,
              combo: resetComboPreservingMax(prev.activeBoard.combo),
            },
          };
        });
        return;
      }

      const elapsed = now - combo.lastMatchTimestampMs;
      const frac = Math.max(0, 1 - elapsed / combo.windowMs);
      if (Math.abs(frac - lastComboFractionRef.current) >= 0.015 || frac === 0) {
        lastComboFractionRef.current = frac;
        setComboFraction(frac);
      }
    }, 200);

    return () => {
      window.clearInterval(secondInterval);
      window.clearInterval(meterInterval);
    };
  }, [phase, firstTimeGuide, hubModal]);

  // Preserve combo / double-score / reveal timers while an overlay modal (e.g., Tasks) is open mid-stage
  useEffect(() => {
    if (phase !== 'PLAYING') {
      modalPausedAtRef.current = null;
      return;
    }
    if (hubModal !== null) {
      if (modalPausedAtRef.current === null) {
        modalPausedAtRef.current = Date.now();
      }
      return;
    }
    if (modalPausedAtRef.current !== null) {
      const pausedDuration = Date.now() - modalPausedAtRef.current;
      modalPausedAtRef.current = null;
      if (pausedDuration > 0) {
        setRevealedFaceDownUntil((prev) => {
          const entries = Object.entries(prev);
          if (entries.length === 0) return prev;
          const shifted: Record<string, number> = {};
          for (const [id, exp] of entries) {
            shifted[id] = exp + pausedDuration;
          }
          return shifted;
        });
        setPlayer((prev) => {
          if (!prev.activeBoard) return prev;
          return {
            ...prev,
            activeBoard: {
              ...prev.activeBoard,
              combo: adjustComboForPauseResume(prev.activeBoard.combo, pausedDuration),
              doubleScoreUntilMs: adjustDoubleScoreForPauseResume(
                prev.activeBoard.doubleScoreUntilMs,
                pausedDuration
              ),
            },
          };
        });
      }
    }
  }, [phase, hubModal]);

  // Detect newly completed tasks and trigger a small top notification banner
  useEffect(() => {
    const timedBucket = player.timedTasks ?? player.dailyProgress;
    const weeklyBucket = player.weeklyProgress;
    const candidates: Array<{ mission: MissionDefinition; bucket: typeof timedBucket }> = [
      ...getRotatingTimedMissions(Date.now(), 4).map((mission) => ({
        mission,
        bucket: timedBucket,
      })),
      ...WEEKLY_MISSIONS.map((mission) => ({
        mission,
        bucket: weeklyBucket,
      })),
    ];

    if (!taskNotifsInitializedRef.current) {
      for (const { mission, bucket } of candidates) {
        const key = `${bucket.periodKey}:${mission.id}`;
        const done =
          bucket.claimedIds.includes(mission.id) ||
          getMissionMetricValue(mission, bucket) >= mission.target;
        if (done) {
          notifiedTaskKeysRef.current.add(key);
        }
      }
      taskNotifsInitializedRef.current = true;
      return;
    }

    const newlyCompleted: MissionDefinition[] = [];
    for (const { mission, bucket } of candidates) {
      const key = `${bucket.periodKey}:${mission.id}`;
      if (notifiedTaskKeysRef.current.has(key)) continue;
      if (bucket.claimedIds.includes(mission.id)) {
        notifiedTaskKeysRef.current.add(key);
        continue;
      }
      if (getMissionMetricValue(mission, bucket) >= mission.target) {
        notifiedTaskKeysRef.current.add(key);
        newlyCompleted.push(mission);
      }
    }

    if (
      newlyCompleted.length > 0 &&
      (phase === 'PLAYING' || phase === 'VICTORY' || phase === 'PAUSED')
    ) {
      setTaskToastQueue((prev) => [...prev, ...newlyCompleted]);
    }
  }, [player.timedTasks, player.dailyProgress, player.weeklyProgress, phase]);

  useEffect(() => {
    if (taskToastQueue.length === 0) return;
    const timer = window.setTimeout(() => {
      setTaskToastQueue((prev) => prev.slice(1));
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [taskToastQueue]);

  const triggerStageBanner = useCallback(
    (
      levelNumber: number,
      levelLabel: string,
      tileCount = 0,
      stagePlan: StagePlanId = 'CLASSIC_SANCTUARY'
    ) => {
      if (stageBannerTimerRef.current !== null) {
        window.clearTimeout(stageBannerTimerRef.current);
      }
      if (playerRef.current.preferences.reducedMotion) {
        setStageTransitionBanner(null);
        return;
      }
      setStageTransitionBanner({
        levelNumber,
        label: levelLabel,
        tileCount,
        stagePlan,
      });
      stageBannerTimerRef.current = window.setTimeout(() => {
        setStageTransitionBanner(null);
      }, 2000);
    },
    []
  );

  const clearMiniGameTransientTimers = useCallback(() => {
    if (mgMismatchTimerRef.current !== null) {
      window.clearTimeout(mgMismatchTimerRef.current);
      mgMismatchTimerRef.current = null;
    }
    if (mgSolveTimerRef.current !== null) {
      window.clearTimeout(mgSolveTimerRef.current);
      mgSolveTimerRef.current = null;
    }
    setMgHintActive(false);
    setMgHintSlideIndex(null);
    setMgHintMemoryIndices(null);
    setMgHintTripleTileId(null);
    setMgHintSequenceIndex(null);
    setMgHintQuickSortCategoryId(null);
    setMgLastLandedHomeVal(null);
    setMgLastWrongChoiceId(null);
    setMgLastMatchedMemoryIndices(null);
    setMgLastClearedTripleFaceId(null);
    setMgLastSequenceOutcome(null);
    setMgLastSequenceTapIdx(null);
    setMgLastQuickSortWrongCatId(null);
  }, []);

  const startLevel = useCallback(
    (levelNumber: number, customBlueprint?: LayoutBlueprint, forceNewSeed = false) => {
      const seed = forceNewSeed
        ? (Date.now() ^ (levelNumber * 7919)) >>> 0
        : (levelNumber * 2654435761) >>> 0;

      // Seamlessly launch scheduled puzzle bonus stages as regular campaign levels
      const scheduledMgMode = !customBlueprint
        ? getMiniGameStageModeForLevel(levelNumber)
        : null;
      if (scheduledMgMode) {
        const mgDiff = getMiniGameDifficultyForLevel(levelNumber);
        const mgMeta = getMiniGameStageMeta(scheduledMgMode);
        const puzzle = createAutoMiniGame(scheduledMgMode, mgDiff, seed);
        clearPendingBoardTimers();
        clearMiniGameTransientTimers();
        setStageOutroBanner(null);
        setStageTransitionBanner(null);
        setFirstTimeGuide(null);
        setSelectedTileId(null);
        setHintPairIds(null);
        setLockedFeedback(null);
        setVictoryInfo(null);
        setHubModal(null);
        pausedAtRef.current = null;

        setActiveMiniGame({
          levelNumber,
          puzzle,
          score: 0,
          startedAtMs: Date.now(),
          assistsUsed: 0,
        });
        setPlayer((prev) => {
          const reconciled = reconcilePeriods(prev);
          return {
            ...reconciled,
            currentLevelNumber: Math.max(reconciled.currentLevelNumber, levelNumber),
            activeBoard: null,
            stats: {
              ...reconciled.stats,
              levelsAttempted: reconciled.stats.levelsAttempted + 1,
            },
          };
        });
        setPhase('PLAYING');
        triggerStageBanner(
          levelNumber,
          lang === 'ar' ? mgMeta.nameAr : mgMeta.nameEn,
          mgMeta.tileCountForLevel(mgDiff),
          'CLASSIC_SANCTUARY'
        );
        return;
      }

      clearMiniGameTransientTimers();
      setActiveMiniGame(null);

      const dailyRemainingByKind = getRemainingDailySpecialAllowance(
        playerRef.current.economy
      );
      const generated = generateValidatedLevel(levelNumber, seed, customBlueprint, {
        probabilities: DEFAULT_SPECIAL_TILE_PROBABILITIES,
        dailyRemainingByKind,
      });

      const initialTiles = generated.tiles.map((bt) => ({ ...bt, removed: false }));
      const snapshot: ActiveBoardSnapshot = {
        levelNumber,
        seed: generated.seed,
        blueprintId: generated.blueprintId,
        stagePlan: generated.stagePlan,
        nameEn: generated.nameEn,
        nameAr: generated.nameAr,
        tiles: generated.tiles,
        initialTiles,
        trayTiles: [],
        moveHistory: [],
        score: 0,
        baseScoreTotal: 0,
        comboBonusTotal: 0,
        specialBonusTotal: 0,
        doubleScoreUntilMs: null,
        claimedSpecialKeys: [],
        shufflesUsedThisLevel: 0,
        combo: createInitialComboState(),
        elapsedActiveSeconds: 0,
        gemsDroppedThisLevel: 0,
        assistsUsedThisLevel: 0,
        metrics: generated.metrics,
      };

      clearPendingBoardTimers();
      setStageOutroBanner(null);
      setStageTransitionBanner(null);
      setFirstTimeGuide(null);
      setSelectedTileId(null);
      setHintPairIds(null);
      setLockedFeedback(null);
      setRevealedFaceDownUntil({});
      setRemovingIds(new Set());
      setCollisions([]);
      setScoreFlights([]);
      setJackpotWaveOrigin(null);
      setPopups([]);
      setVictoryInfo(null);
      setLossReason('NO_MOVES');
      setHubModal(null);
      pausedAtRef.current = null;

      const seenPlans = playerRef.current.preferences.seenStagePlans ?? [];
      const seenDiffs = playerRef.current.preferences.seenDifficulties ?? [];
      const unseenPlan = !seenPlans.includes(generated.stagePlan)
        ? generated.stagePlan
        : null;
      const unseenDifficulty = !seenDiffs.includes(generated.metrics.estimatedTier)
        ? generated.metrics.estimatedTier
        : null;

      setPlayer((prev) => {
        const reconciled = reconcilePeriods(prev);
        return {
          ...reconciled,
          currentLevelNumber: Math.max(reconciled.currentLevelNumber, levelNumber),
          activeBoard: snapshot,
          stats: {
            ...reconciled.stats,
            levelsAttempted: reconciled.stats.levelsAttempted + 1,
          },
        };
      });
      setPhase('PLAYING');
      if (unseenPlan || unseenDifficulty) {
        setFirstTimeGuide({
          levelNumber,
          stagePlan: unseenPlan,
          difficulty: unseenDifficulty,
        });
      } else {
        triggerStageBanner(
          levelNumber,
          lang === 'ar' ? generated.nameAr : generated.nameEn,
          initialTiles.length,
          generated.stagePlan
        );
      }
    },
    [clearMiniGameTransientTimers, clearPendingBoardTimers, lang, triggerStageBanner]
  );

  const restartCurrentLevel = useCallback(() => {
    if (activeMiniGame) {
      setRestartCount((n) => n + 1);
      startLevel(activeMiniGame.levelNumber, undefined, true);
      return;
    }
    const board = playerRef.current.activeBoard;
    if (!board) return;

    if (board.initialTiles && board.initialTiles.length > 0) {
      const freshTiles = board.initialTiles.map((bt) => ({ ...bt, removed: false }));
      clearPendingBoardTimers();
      setStageOutroBanner(null);
      setStageTransitionBanner(null);
      setSelectedTileId(null);
      setHintPairIds(null);
      setLockedFeedback(null);
      setRevealedFaceDownUntil({});
      setRemovingIds(new Set());
      setCollisions([]);
      setScoreFlights([]);
      setJackpotWaveOrigin(null);
      setPopups([]);
      setVictoryInfo(null);
      setLossReason('NO_MOVES');
      setHubModal(null);
      setRestartCount((n) => n + 1);
      pausedAtRef.current = null;

      setPlayer((prev) => {
        const active = prev.activeBoard;
        if (!active) return prev;
        const reconciled = reconcilePeriods(prev);
        return {
          ...reconciled,
          currentLevelNumber: Math.max(reconciled.currentLevelNumber, active.levelNumber),
          activeBoard: {
            ...active,
            tiles: freshTiles,
            trayTiles: [],
            moveHistory: [],
            score: 0,
            baseScoreTotal: 0,
            comboBonusTotal: 0,
            specialBonusTotal: 0,
            doubleScoreUntilMs: null,
            shufflesUsedThisLevel: 0,
            combo: createInitialComboState(),
            elapsedActiveSeconds: 0,
            gemsDroppedThisLevel: 0,
            assistsUsedThisLevel: 0,
          },
          stats: {
            ...reconciled.stats,
            levelsAttempted: reconciled.stats.levelsAttempted + 1,
          },
        };
      });
      setPhase('PLAYING');
      triggerStageBanner(
        board.levelNumber,
        lang === 'ar' ? board.nameAr : board.nameEn,
        freshTiles.length,
        getStagePlanForLevel(board.levelNumber, board.stagePlan)
      );
      return;
    }

    setRestartCount((n) => n + 1);
    startLevel(board.levelNumber, undefined, false);
  }, [activeMiniGame, clearPendingBoardTimers, lang, startLevel, triggerStageBanner]);

  const handleStartOrContinue = useCallback(() => {
    soundEngine.unlock();
    setHubModal(null);
    setPhase('LEVEL_SELECT');
  }, []);

  const handlePlaySelectedLevel = useCallback(
    (levelNumber: number) => {
      soundEngine.unlock();
      if (!player.preferences.onboardingCompleted) {
        setPendingStartLevelAfterTutorial(levelNumber);
        setHubModal('ONBOARDING');
        return;
      }
      if (
        player.activeBoard &&
        player.activeBoard.levelNumber === levelNumber &&
        player.activeBoard.tiles.some((t) => !t.removed)
      ) {
        if ((player.activeBoard.trayTiles?.length ?? 0) >= 4) {
          restartCurrentLevel();
          return;
        }
        setHubModal(null);
        setLossReason('NO_MOVES');
        pausedAtRef.current = null;
        setPhase('PLAYING');
        return;
      }
      startLevel(levelNumber);
    },
    [
      player.activeBoard,
      player.preferences.onboardingCompleted,
      restartCurrentLevel,
      startLevel,
    ]
  );

  const handlePause = useCallback(() => {
    if (phase !== 'PLAYING') return;
    for (const timerId of autoMatchTimersRef.current) {
      window.clearTimeout(timerId);
    }
    autoMatchTimersRef.current.clear();
    pendingAutoMatchIdsRef.current.clear();
    pausedAtRef.current = Date.now();
    setPhase('PAUSED');
  }, [phase]);

  const handleResume = useCallback(() => {
    if (phase !== 'PAUSED') return;
    const pausedDuration = pausedAtRef.current ? Date.now() - pausedAtRef.current : 0;
    pausedAtRef.current = null;
    if (pausedDuration > 0) {
      setRevealedFaceDownUntil((prev) => {
        const entries = Object.entries(prev);
        if (entries.length === 0) return prev;
        const shifted: Record<string, number> = {};
        for (const [id, exp] of entries) {
          shifted[id] = exp + pausedDuration;
        }
        return shifted;
      });
      setPlayer((prev) => {
        if (!prev.activeBoard) return prev;
        return {
          ...prev,
          activeBoard: {
            ...prev.activeBoard,
            combo: adjustComboForPauseResume(prev.activeBoard.combo, pausedDuration),
            doubleScoreUntilMs: adjustDoubleScoreForPauseResume(
              prev.activeBoard.doubleScoreUntilMs,
              pausedDuration
            ),
          },
        };
      });
    }
    setPhase('PLAYING');
  }, [phase]);

  const showLockedOverlay = useCallback(
    (tile: BoardTile, tiles: BoardTile[], matchesCompleted = 0) => {
      const reason = getTileLockReason(tile, tiles, { matchesCompleted }) ?? 'SIDE';
      let message = t.blockedFeedback;
      if (reason === 'TOP') {
        message = t.coveredFeedback;
      } else if (reason === 'SEALED') {
        const remainingMatches = Math.max(
          1,
          (tile.sealUnlockAtMatches ?? 0) - matchesCompleted
        );
        message = t.lockedSealedFeedback.replace(
          '{n}',
          formatLocalizedNumber(remainingMatches, lang)
        );
      } else if (reason === 'FROST') {
        const remainingLayers = Math.max(1, getFrostLayersRemaining(tile, tiles));
        message = t.lockedFrostFeedback.replace(
          '{n}',
          formatLocalizedNumber(remainingLayers, lang)
        );
      } else if (reason === 'CROWN_GUARD') {
        const remainingKeys = Math.max(1, getActiveCrownKeyCount(tiles));
        message = t.lockedCrownGuardFeedback.replace(
          '{n}',
          formatLocalizedNumber(remainingKeys, lang)
        );
      } else if (reason === 'CHAIN_LINK') {
        const groupNum = tile.chainGroupNumber ?? 1;
        message = t.lockedChainLinkFeedback.replace(
          '{n}',
          formatLocalizedNumber(groupNum, lang)
        );
      } else if (reason === 'EMBER_COOLED') {
        const remainingCool = Math.max(
          1,
          getEmberCoolRemaining(tile, tiles, matchesCompleted)
        );
        message = t.lockedEmberCooledFeedback.replace(
          '{n}',
          formatLocalizedNumber(remainingCool, lang)
        );
      } else if (reason === 'SUN_PHASE') {
        message = t.lockedSunPhaseFeedback;
      } else if (reason === 'MOON_PHASE') {
        message = t.lockedMoonPhaseFeedback;
      }
      setLockedFeedback({
        tileId: tile.id,
        reason,
        message,
      });
      if (lockedTimerRef.current !== null) {
        window.clearTimeout(lockedTimerRef.current);
      }
      lockedTimerRef.current = window.setTimeout(() => {
        setLockedFeedback(null);
      }, 1600);
    },
    [
      lang,
      t.blockedFeedback,
      t.coveredFeedback,
      t.lockedChainLinkFeedback,
      t.lockedCrownGuardFeedback,
      t.lockedEmberCooledFeedback,
      t.lockedFrostFeedback,
      t.lockedMoonPhaseFeedback,
      t.lockedSealedFeedback,
      t.lockedSunPhaseFeedback,
    ]
  );

  const executeMatchPair = useCallback(
    (
      tile: BoardTile,
      partner: BoardTile,
      tileRect: TileScreenRect,
      partnerSource: 'TRAY' | 'BOARD'
    ) => {
      const livePlayer = playerRef.current;
      const board = livePlayer.activeBoard;
      if (!board) return;
      const isTrayMatch = partnerSource === 'TRAY';

      queuedTileTapIdsRef.current.add(tile.id);
      if (!isTrayMatch) {
        queuedTileTapIdsRef.current.add(partner.id);
      }
      setLockedFeedback(null);
      setHintPairIds(null);
      setRevealedFaceDownUntil((prev) => {
        if (!prev[tile.id] && (isTrayMatch || !prev[partner.id])) return prev;
        const next = { ...prev };
        delete next[tile.id];
        if (!isTrayMatch) delete next[partner.id];
        return next;
      });

      const nowMs = Date.now();
      const nextCombo = advanceComboOnMatch(board.combo, nowMs);
      const claimedKeys = board.claimedSpecialKeys ?? [];
      const candidateSpecials = [
        tile.face.specialReward,
        partner.face.specialReward,
      ].filter((sr): sr is NonNullable<typeof sr> => Boolean(sr));
      const specialReward =
        candidateSpecials.find((sr) => !claimedKeys.includes(sr.pairSeedKey)) ??
        candidateSpecials[0];
      const alreadyClaimedSpecial = Boolean(
        specialReward && claimedKeys.includes(specialReward.pairSeedKey)
      );
      const wasDoubleActive = isDoubleScoreActive(board.doubleScoreUntilMs, nowMs);
      const triggersDoubleWindow =
        (!wasDoubleActive && nextCombo.count >= 4 && board.combo.count < 4) ||
        (!alreadyClaimedSpecial &&
          (specialReward?.kind === 'BONUS_POINTS' ||
            specialReward?.kind === 'RARE_TREASURE'));
      const nextDoubleScoreUntilMs = triggersDoubleWindow
        ? nowMs + DOUBLE_SCORE_DURATION_MS
        : wasDoubleActive
          ? board.doubleScoreUntilMs ?? null
          : null;
      const applyDoubleForMatch =
        wasDoubleActive ||
        (!alreadyClaimedSpecial && specialReward?.kind === 'BONUS_POINTS');

      const activeStagePlan = getStagePlanForLevel(
        board.levelNumber,
        board.stagePlan
      );
      const matchesBeforeMove = getMatchesCompleted(
        board.tiles,
        board.trayTiles ?? []
      );
      const emberDefusedCount = [tile, partner].filter(
        (cand) =>
          typeof cand.emberDeadlineMatches === 'number' &&
          matchesBeforeMove < cand.emberDeadlineMatches
      ).length;
      const hadCrownKeys = getActiveCrownKeyCount(board.tiles) > 0;
      const remainingAfterMatch = board.tiles.filter(
        (bt) => !bt.removed && bt.id !== tile.id && (isTrayMatch || bt.id !== partner.id)
      );
      const crownClearedNow =
        hadCrownKeys && getActiveCrownKeyCount(remainingAfterMatch) === 0;
      const chainSnappedNow = [tile, ...(isTrayMatch ? [] : [partner])].some((cand) =>
        Boolean(
          cand.chainPartnerId &&
            remainingAfterMatch.some((bt) => bt.id === cand.chainPartnerId)
        )
      );
      const frostThawedNow = remainingAfterMatch.some((bt) => {
        const beforeLayers = getFrostLayersRemaining(bt, board.tiles);
        const afterLayers = getFrostLayersRemaining(bt, remainingAfterMatch);
        return (
          beforeLayers > afterLayers ||
          (isTileFrostLocked(bt, board.tiles, { matchesCompleted: matchesBeforeMove }) &&
            !isTileFrostLocked(bt, remainingAfterMatch, {
              matchesCompleted: matchesBeforeMove + 1,
            }))
        );
      });
      const vaultOpenedNow = remainingAfterMatch.some(
        (bt) => bt.sealUnlockAtMatches === matchesBeforeMove + 1
      );
      const celestialShiftedNow =
        (activeStagePlan === 'SOLAR_LUNAR' ||
          activeStagePlan === 'ROYAL_GAUNTLET') &&
        remainingAfterMatch.some((bt) => Boolean(bt.celestialPhase));
      const hapticProfile = (livePlayer.preferences.hapticProfile ??
        'balanced') as HapticProfileId;
      const specialTriggerEvent: SpecialTriggerSoundKind | null = crownClearedNow
        ? 'CROWN_SHIELD_DROP'
        : emberDefusedCount > 0
          ? 'EMBER_DEFUSE'
          : chainSnappedNow
            ? 'CHAIN_SNAP'
            : frostThawedNow
              ? 'FROST_MELT'
              : vaultOpenedNow
                ? 'VAULT_OPEN'
                : celestialShiftedNow
                  ? 'CELESTIAL_SHIFT'
                  : null;

      const breakdown = calculateMatchScoreBreakdown(
        partner,
        tile,
        board.metrics.estimatedTier,
        nextCombo.multiplier,
        {
          isDoubleScore: applyDoubleForMatch,
          specialKind: specialReward?.kind,
          alreadyClaimedSpecial,
          stagePlan: activeStagePlan,
          emberDefusedCount,
        }
      );
      const pointsAwarded = breakdown.totalPoints;

      const moveIndex = board.moveHistory.length;
      const gemDrop = evaluateRareGemDrop({
        levelSeed: board.seed,
        moveIndex,
        gemsAlreadyDroppedInLevel: board.gemsDroppedThisLevel,
      });

      soundEngine.playMatch(
        nextCombo.count,
        specialReward?.kind,
        livePlayer.preferences.reducedMotion
      );
      if (triggersDoubleWindow) {
        soundEngine.playDoubleScoreActivate();
      }
      if (specialTriggerEvent) {
        soundEngine.playSpecialTrigger(
          specialTriggerEvent,
          livePlayer.preferences.reducedMotion ? 0.04 : 0.34
        );
      }
      triggerMatchHaptic(
        livePlayer.preferences.hapticsEnabled,
        nextCombo.count,
        specialReward?.kind,
        hapticProfile
      );

      const partnerEl =
        typeof document !== 'undefined'
          ? document.querySelector(
              isTrayMatch
                ? `[data-tray-tile-id="${partner.id}"]`
                : `[data-tile-id="${partner.id}"]`
            )
          : null;
      const partnerDomRect = partnerEl?.getBoundingClientRect();
      const rectA: TileScreenRect = partnerDomRect
        ? {
            left: partnerDomRect.left,
            top: partnerDomRect.top,
            width: partnerDomRect.width,
            height: partnerDomRect.height,
          }
        : {
            left: tileRect.left,
            top: Math.max(56, tileRect.top - 140),
            width: Math.max(44, Math.round(tileRect.width * 0.85)),
            height: Math.max(54, Math.round(tileRect.height * 0.85)),
          };

      const impactX =
        (rectA.left + rectA.width / 2 + tileRect.left + tileRect.width / 2) / 2;
      const impactY =
        (rectA.top + rectA.height / 2 + tileRect.top + tileRect.height / 2) / 2;

      const isJackpotMatch =
        specialReward?.kind === 'JACKPOT' && !alreadyClaimedSpecial;

      if (!livePlayer.preferences.reducedMotion) {
        const livePreview = previewItemIdRef.current
          ? getCosmeticById(previewItemIdRef.current)
          : null;
        const activeTileMeta =
          livePreview?.category === 'TILE'
            ? livePreview
            : getCosmeticById(livePlayer.economy.equippedTileId);
        const activeEffectMeta =
          livePreview?.category === 'MATCH_EFFECT'
            ? livePreview
            : getCosmeticById(livePlayer.economy.equippedEffectId);
        const activeParticleMeta =
          livePreview?.category === 'PARTICLE_EFFECT'
            ? livePreview
            : getCosmeticById(livePlayer.economy.equippedParticleId);
        const collisionId = `col_${nowMs}_${Math.random().toString(36).slice(2, 7)}`;

        setCollisions((prev) => [
          ...prev,
          {
            id: collisionId,
            tileA: partner,
            tileB: tile,
            rectA,
            rectB: tileRect,
            effectColor: activeEffectMeta.effectColor ?? '#F5C451',
            particleColor: activeParticleMeta.effectColor ?? '#FDE047',
            particleShape: activeParticleMeta.particleShape ?? 'SPARK',
            tileFaceBg: activeTileMeta.tileFaceBg ?? '#FFFFFF',
            tileSideBg: activeTileMeta.tileSideBg ?? '#BAC8D0',
            tileBorderColor: activeTileMeta.tileBorderColor ?? '#E2EAEB',
            tileInkPrimary: activeTileMeta.tileInkPrimary ?? '#111827',
            isDefaultIvory: activeTileMeta.id === 'tile_warm_ivory',
            comboCount: nextCombo.count,
            specialKind: specialReward?.kind,
          },
        ]);

        window.setTimeout(() => {
          setCollisions((prev) => prev.filter((item) => item.id !== collisionId));
        }, 2050);

        if (isJackpotMatch) {
          setJackpotWaveOrigin({ x: impactX, y: impactY });
          window.setTimeout(() => setJackpotWaveOrigin(null), 2000);
        }

        window.setTimeout(() => {
          setBoardShaking(true);
          if (boardShakeTimerRef.current !== null) {
            window.clearTimeout(boardShakeTimerRef.current);
          }
          boardShakeTimerRef.current = window.setTimeout(() => {
            setBoardShaking(false);
          }, 280);
        }, 330);

        // Spawn flying score number tracking toward #hud-score-counter
        const hudCounterEl =
          typeof document !== 'undefined'
            ? document.getElementById('hud-score-counter')
            : null;
        const hudRect = hudCounterEl?.getBoundingClientRect();
        const targetX = hudRect
          ? hudRect.left + hudRect.width / 2
          : window.innerWidth * 0.56;
        const targetY = hudRect ? hudRect.top + hudRect.height / 2 : 26;

        const badgeLabel =
          specialReward?.kind === 'JACKPOT'
            ? lang === 'ar'
              ? 'الجائزة الكبرى!'
              : 'JACKPOT!'
            : applyDoubleForMatch
              ? lang === 'ar'
                ? '2× نقاط'
                : 'x2 SCORE'
              : undefined;

        const flightId = `sf_${nowMs}_${Math.random().toString(36).slice(2, 7)}`;
        setScoreFlights((prev) => [
          ...prev,
          {
            id: flightId,
            startX: impactX,
            startY: impactY,
            dx: Math.round(targetX - impactX),
            dy: Math.round(targetY - impactY),
            pointsLabel: `+${formatLocalizedNumber(pointsAwarded, lang)}`,
            badgeLabel,
            isDouble: applyDoubleForMatch,
            isLarge: pointsAwarded >= 280,
            specialKind: specialReward?.kind,
          },
        ]);
        window.setTimeout(() => {
          setScoreFlights((prev) => prev.filter((sf) => sf.id !== flightId));
        }, 1460);
      }

      const praiseSpec = getComboPraiseSpec(nextCombo.count, lang);
      const popupDelay = livePlayer.preferences.reducedMotion ? 0 : 330;
      window.setTimeout(() => {
        if (praiseSpec && typeof window !== 'undefined') {
          const vw = Math.max(320, window.innerWidth);
          const vh = Math.max(480, window.innerHeight);
          const minX = vw * 0.22;
          const maxX = vw * 0.78;
          const minY = Math.max(112, vh * 0.17);
          const maxY = Math.max(minY + 60, vh * 0.46);
          const prevPos = lastComboPraisePosRef.current;

          let chosenX = minX + Math.random() * Math.max(20, maxX - minX);
          let chosenY = minY + Math.random() * Math.max(20, maxY - minY);
          for (let attempt = 0; attempt < 6; attempt++) {
            const candX = minX + Math.random() * Math.max(20, maxX - minX);
            const candY = minY + Math.random() * Math.max(20, maxY - minY);
            if (!prevPos || Math.hypot(candX - prevPos.x, candY - prevPos.y) >= 95) {
              chosenX = candX;
              chosenY = candY;
              break;
            }
          }
          lastComboPraisePosRef.current = { x: chosenX, y: chosenY };

          const praiseId = `cp_${nowMs}_${Math.random().toString(36).slice(2, 7)}`;
          const rotateDeg = Math.round((Math.random() - 0.5) * 14);
          setComboPraises((prev) => [
            ...prev,
            {
              id: praiseId,
              xPx: Math.round(chosenX),
              yPx: Math.round(chosenY),
              rotateDeg,
              word: praiseSpec.word,
              hitLabel: praiseSpec.hitLabel,
              textColor: praiseSpec.textColor,
              glowColor: praiseSpec.glowColor,
            },
          ]);
          window.setTimeout(() => {
            setComboPraises((prev) => prev.filter((item) => item.id !== praiseId));
          }, 1320);
        }

        if (gemDrop.dropped) {
          soundEngine.playGemDrop();
          spawnPopup(impactX, impactY - 30, `${t.rareDropBanner}`, true);
        }
        if (
          specialTriggerEvent &&
          specialTriggerEvent !== 'CELESTIAL_SHIFT'
        ) {
          triggerSpecialEventHaptic(
            livePlayer.preferences.hapticsEnabled,
            hapticProfile,
            specialTriggerEvent
          );
        } else if (gemDrop.dropped) {
          triggerSpecialEventHaptic(
            livePlayer.preferences.hapticsEnabled,
            hapticProfile,
            'VAULT_OPEN'
          );
        }
        if (specialReward && !alreadyClaimedSpecial) {
          const specialTxKey = `special_${specialReward.pairSeedKey}`;
          const alreadyProcessedGlobal =
            livePlayer.economy.processedTxIds.includes(specialTxKey);
          if (!alreadyProcessedGlobal) {
            if (specialReward.kind === 'JACKPOT') {
              showBanner(t.specialJackpotBanner);
            } else if (specialReward.kind === 'RARE_TREASURE') {
              showBanner(t.specialTreasureBanner);
            } else if (specialReward.kind === 'ASSIST_REWARD') {
              const assistName =
                specialReward.assistType === 'UNDO'
                  ? t.undo
                  : specialReward.assistType === 'SHUFFLE'
                    ? t.shuffle
                    : t.hint;
              showBanner(`${t.specialAssistBanner} (+1 ${assistName})`);
            } else {
              showBanner(t.specialBonusBanner);
            }
          }
        } else if (triggersDoubleWindow) {
          showBanner(t.doublePointsActivated);
        } else if (crownClearedNow) {
          showBanner(t.crownShieldsDroppedBanner);
        } else if (emberDefusedCount > 0) {
          showBanner(t.emberDefusedBanner);
        } else if (chainSnappedNow) {
          showBanner(t.chainSnappedBanner);
        } else if (livePlayer.preferences.reducedMotion) {
          spawnPopup(
            impactX,
            impactY,
            `+${formatLocalizedNumber(pointsAwarded, lang)}`
          );
        }
      }, popupDelay);

      setPlayer((prev) => {
        const active = prev.activeBoard;
        if (!active) return prev;
        const liveTile = active.tiles.find((bt) => bt.id === tile.id);
        const currentTray = active.trayTiles ?? [];
        const liveTrayMatch = isTrayMatch
          ? currentTray.find((tr) => tr.id === partner.id)
          : undefined;
        const liveBoardMatch = !isTrayMatch
          ? active.tiles.find((bt) => bt.id === partner.id)
          : undefined;

        if (!liveTile || liveTile.removed) return prev;
        if (isTrayMatch && !liveTrayMatch) return prev;
        if (!isTrayMatch && (!liveBoardMatch || liveBoardMatch.removed)) return prev;

        const livePartner = (isTrayMatch ? liveTrayMatch : liveBoardMatch)!;

        const claimedInsideKeys = active.claimedSpecialKeys ?? [];
        const insideCandidates = [
          liveTile.face.specialReward,
          livePartner.face.specialReward,
        ].filter((sr): sr is NonNullable<typeof sr> => Boolean(sr));
        const activeSpecialReward =
          insideCandidates.find(
            (sr) => !claimedInsideKeys.includes(sr.pairSeedKey)
          ) ?? insideCandidates[0];
        const alreadyClaimedInside = Boolean(
          activeSpecialReward &&
            claimedInsideKeys.includes(activeSpecialReward.pairSeedKey)
        );
        const triggerJackpotClear =
          activeSpecialReward?.kind === 'JACKPOT' && !alreadyClaimedInside;

        const updatedTiles = triggerJackpotClear
          ? active.tiles.map((bt) => ({ ...bt, removed: true }))
          : active.tiles.map((bt) =>
              bt.id === liveTile.id || (!isTrayMatch && bt.id === livePartner.id)
                ? { ...bt, removed: true }
                : bt
            );
        const updatedTray = triggerJackpotClear
          ? []
          : isTrayMatch
            ? currentTray.filter((tr) => tr.id !== livePartner.id)
            : currentTray;

        const nextBaseTotal = (active.baseScoreTotal ?? 0) + breakdown.basePoints;
        const nextComboTotal = (active.comboBonusTotal ?? 0) + breakdown.comboBonus;
        const nextSpecialTotal =
          (active.specialBonusTotal ?? 0) + breakdown.specialBonus;
        const nextScore = active.score + pointsAwarded;

        let nextEconomy = prev.economy;
        let specialGemsAwarded = 0;
        let nextClaimedSpecialKeys = active.claimedSpecialKeys ?? [];

        if (activeSpecialReward && !alreadyClaimedInside) {
          const specialClaim = claimSpecialTileReward(nextEconomy, {
            pairSeedKey: activeSpecialReward.pairSeedKey,
            kind: activeSpecialReward.kind,
            assistType: activeSpecialReward.assistType,
            nowMs,
            honorSpawnedTile: activeSpecialReward.kind === 'ASSIST_REWARD',
          });
          nextEconomy = specialClaim.state;
          specialGemsAwarded = specialClaim.gemsGranted;
          nextClaimedSpecialKeys = [
            ...nextClaimedSpecialKeys,
            activeSpecialReward.pairSeedKey,
          ];
        }

        const nextGemsDropped =
          active.gemsDroppedThisLevel +
          (gemDrop.dropped ? gemDrop.amount : 0) +
          specialGemsAwarded;

        if (gemDrop.dropped) {
          nextEconomy = creditGems(nextEconomy, {
            idempotencyKey: gemDrop.idempotencyKey,
            type: 'RARE_DROP',
            amount: gemDrop.amount,
            labelEn: `Rare match drop · Level ${active.levelNumber}`,
            labelAr: `جوهرة نادرة · المرحلة ${active.levelNumber}`,
            nowMs,
          }).state;
        }

        const won =
          triggerJackpotClear ||
          (isBoardWon(updatedTiles) && updatedTray.length === 0);

        // Only trigger loss if the 4-slot tray overflows without a match
        const updatedMatchesCompleted = getMatchesCompleted(updatedTiles, updatedTray);
        const selectable = getSelectableTileIds(updatedTiles, {
          matchesCompleted: updatedMatchesCompleted,
        });
        const freeBoardTiles = updatedTiles.filter(
          (bt) => !bt.removed && selectable.has(bt.id)
        );
        const hasTrayMatch = freeBoardTiles.some((fb) =>
          updatedTray.some((tr) => doFacesMatch(tr, fb))
        );
        const deadEnd = !won && updatedTray.length >= 4 && !hasTrayMatch;

        const discoveredSet = new Set(prev.stats.discoveredSymbols ?? []);
        discoveredSet.add(liveTile.face.id);
        discoveredSet.add(livePartner.face.id);
        const nextDiscoveredSymbols = Array.from(discoveredSet);

        const noShuffleWon = won && (active.shufflesUsedThisLevel ?? 0) === 0;
        const activeElapsedSec = Math.max(
          active.elapsedActiveSeconds,
          activeElapsedSecondsRef.current
        );
        const fastClearWon = won && activeElapsedSec <= 120;
        const collectedSpecialDelta =
          specialReward && !alreadyClaimedInside ? 1 : 0;

        const updatedDaily = {
          ...prev.dailyProgress,
          matches: prev.dailyProgress.matches + 1,
          tilesMatched:
            (prev.dailyProgress.tilesMatched ?? prev.dailyProgress.matches * 2) + 2,
          bestComboReached: Math.max(
            prev.dailyProgress.bestComboReached,
            nextCombo.count
          ),
          levelsCleared: won
            ? prev.dailyProgress.levelsCleared + 1
            : prev.dailyProgress.levelsCleared,
          noAssistClears:
            won && active.assistsUsedThisLevel === 0
              ? prev.dailyProgress.noAssistClears + 1
              : prev.dailyProgress.noAssistClears,
          pointsEarned: (prev.dailyProgress.pointsEarned ?? 0) + pointsAwarded,
          noShuffleClears:
            (prev.dailyProgress.noShuffleClears ?? 0) + (noShuffleWon ? 1 : 0),
          specialTilesCollected:
            (prev.dailyProgress.specialTilesCollected ?? 0) +
            collectedSpecialDelta,
          fastClears:
            (prev.dailyProgress.fastClears ?? 0) + (fastClearWon ? 1 : 0),
        };

        const updatedWeekly = {
          ...prev.weeklyProgress,
          matches: prev.weeklyProgress.matches + 1,
          tilesMatched:
            (prev.weeklyProgress.tilesMatched ?? prev.weeklyProgress.matches * 2) +
            2,
          bestComboReached: Math.max(
            prev.weeklyProgress.bestComboReached,
            nextCombo.count
          ),
          levelsCleared: won
            ? prev.weeklyProgress.levelsCleared + 1
            : prev.weeklyProgress.levelsCleared,
          noAssistClears:
            won && active.assistsUsedThisLevel === 0
              ? prev.weeklyProgress.noAssistClears + 1
              : prev.weeklyProgress.noAssistClears,
          pointsEarned: (prev.weeklyProgress.pointsEarned ?? 0) + pointsAwarded,
          noShuffleClears:
            (prev.weeklyProgress.noShuffleClears ?? 0) + (noShuffleWon ? 1 : 0),
          specialTilesCollected:
            (prev.weeklyProgress.specialTilesCollected ?? 0) +
            collectedSpecialDelta,
          fastClears:
            (prev.weeklyProgress.fastClears ?? 0) + (fastClearWon ? 1 : 0),
        };

        const prevTimed = prev.timedTasks ?? {
          ...prev.dailyProgress,
        };
        const updatedTimed = {
          ...prevTimed,
          matches: prevTimed.matches + 1,
          tilesMatched:
            (prevTimed.tilesMatched ?? prevTimed.matches * 2) + 2,
          bestComboReached: Math.max(
            prevTimed.bestComboReached,
            nextCombo.count
          ),
          levelsCleared: won
            ? prevTimed.levelsCleared + 1
            : prevTimed.levelsCleared,
          noAssistClears:
            won && active.assistsUsedThisLevel === 0
              ? prevTimed.noAssistClears + 1
              : prevTimed.noAssistClears,
          pointsEarned: (prevTimed.pointsEarned ?? 0) + pointsAwarded,
          noShuffleClears:
            (prevTimed.noShuffleClears ?? 0) + (noShuffleWon ? 1 : 0),
          specialTilesCollected:
            (prevTimed.specialTilesCollected ?? 0) + collectedSpecialDelta,
          fastClears: (prevTimed.fastClears ?? 0) + (fastClearWon ? 1 : 0),
        };

        if (won) {
          pendingEndTransitionRef.current = true;
          soundEngine.playVictory();
          const assistBonus = active.assistsUsedThisLevel === 0 ? 350 : 0;
          const finalSpecialBonus = nextSpecialTotal + assistBonus;
          const finalScore = nextBaseTotal + nextComboTotal + finalSpecialBonus;
          const xpEarned =
            100 + active.tiles.length * 2 + (assistBonus > 0 ? 60 : 0);
          const prevBest = prev.stats.personalBestByLevel[active.levelNumber] ?? 0;
          const isNewBest = finalScore > prevBest;
          const stagePool =
            stageDetailsByLevel[active.levelNumber] ??
            stageChampionsRaw.filter((r) => r.levelNumber === active.levelNumber);
          const currentUid = cloudUser?.uid ?? null;
          const otherStageScores = stagePool
            .filter((entry) => !currentUid || entry.ownerId !== currentUid)
            .map((entry) => entry.score);
          const highestOtherStageScore =
            otherStageScores.length > 0 ? Math.max(...otherStageScores) : 0;
          const topKnownStageScore =
            stagePool.length > 0
              ? Math.max(...stagePool.map((entry) => entry.score))
              : 0;
          const isNewWorldRecord =
            (otherStageScores.length > 0 &&
              finalScore > highestOtherStageScore &&
              finalScore > prevBest) ||
            (topKnownStageScore > 0 &&
              finalScore > topKnownStageScore &&
              finalScore > prevBest);
          const clearSeconds = Math.max(1, activeElapsedSec);
          const prevBestClear = prev.stats.bestClearSeconds ?? null;
          const stageTileCount = active.initialTiles?.length ?? active.tiles.length;
          const matchesMadeThisLevel = Math.max(1, Math.floor(stageTileCount / 2));

          const prevStageStars = prev.stats.bestStarsByLevel?.[active.levelNumber] ?? 0;
          const prevStageTime = prev.stats.bestTimeByLevel?.[active.levelNumber] ?? null;
          const prevStageCombo = prev.stats.bestComboByLevel?.[active.levelNumber] ?? 0;
          const prevStageMatches = prev.stats.bestMatchesByLevel?.[active.levelNumber];

          const starEval = calculateStageStarRating({
            tileCount: stageTileCount,
            elapsedSeconds: clearSeconds,
            maxCombo: nextCombo.maxComboAchieved,
            matchesMade: matchesMadeThisLevel,
            assistsUsed: active.assistsUsedThisLevel,
            score: finalScore,
            previousBestScore: prevBest > 0 ? prevBest : undefined,
            previousBestMatches: prevStageMatches,
            previousBestTime: prevStageTime,
          });

          if (cloudUser) {
            void publishStageRecord(cloudUser, {
              levelNumber: active.levelNumber,
              score: finalScore,
              stars: starEval.stars,
              durationSeconds: clearSeconds,
              matchesMade: matchesMadeThisLevel,
              maxCombo: nextCombo.maxComboAchieved,
            })
              .then(() => refreshLeaderboards(active.levelNumber))
              .catch(() => {});
          }

          const milestoneRes = grantMilestoneRewardIfEligible(
            nextEconomy,
            active.levelNumber,
            nowMs
          );
          nextEconomy = milestoneRes.state;

          const firstClearRes = creditGems(nextEconomy, {
            idempotencyKey: `clear_lv_${active.levelNumber}`,
            type: 'LEVEL_MILESTONE',
            amount: 5,
            labelEn: `Cleared Level ${active.levelNumber}`,
            labelAr: `إتمام المرحلة ${active.levelNumber}`,
            nowMs,
          });
          nextEconomy = firstClearRes.state;

          const totalGemsFound =
            nextGemsDropped +
            milestoneRes.bonusGems +
            (firstClearRes.applied ? 5 : 0);

          const completedMissionCount = getRotatingTimedMissions(
            nowMs,
            4
          ).filter(
            (m) => getMissionMetricValue(m, updatedTimed) >= m.target
          ).length;

          const replayTiles = (
            active.initialTiles && active.initialTiles.length > 0
              ? active.initialTiles
              : active.tiles
          ).map((bt) => ({ ...bt, removed: false }));

          const replaySnapshot: ActiveBoardSnapshot = {
            levelNumber: active.levelNumber,
            seed: active.seed,
            blueprintId: active.blueprintId,
            stagePlan: getStagePlanForLevel(active.levelNumber, active.stagePlan),
            nameEn: active.nameEn,
            nameAr: active.nameAr,
            tiles: replayTiles,
            initialTiles: replayTiles,
            trayTiles: [],
            moveHistory: [],
            score: 0,
            baseScoreTotal: 0,
            comboBonusTotal: 0,
            specialBonusTotal: 0,
            doubleScoreUntilMs: null,
            claimedSpecialKeys: nextClaimedSpecialKeys,
            shufflesUsedThisLevel: 0,
            combo: createInitialComboState(),
            elapsedActiveSeconds: 0,
            gemsDroppedThisLevel: 0,
            assistsUsedThisLevel: 0,
            metrics: active.metrics,
          };

          const victoryDelay = prev.preferences.reducedMotion ? 40 : 280;
          const isDaily = Boolean(active.isDailyChallenge);
          const todayKey = active.dailyChallengeDateKey ?? getUtcDayKey();
          const prevWinStreak = prev.stats.winStreakCount ?? 0;
          const nextWinStreak = prevWinStreak + 1;
          const earnedChestNow = nextWinStreak > 0 && nextWinStreak % 5 === 0;

          if (stageOutroTimerRef.current !== null) {
            window.clearTimeout(stageOutroTimerRef.current);
          }
          stageOutroTimerRef.current = window.setTimeout(() => {
            pendingEndTransitionRef.current = false;
            setStageOutroBanner(null);
            setVictoryInfo({
              levelNumber: active.levelNumber,
              score: finalScore,
              previousBestScore: prevBest,
              baseScoreTotal: nextBaseTotal,
              comboBonusTotal: nextComboTotal,
              specialBonusTotal: finalSpecialBonus,
              elapsedSeconds: activeElapsedSec,
              maxCombo: nextCombo.maxComboAchieved,
              matchesMade: matchesMadeThisLevel,
              starEvaluation: starEval,
              xpEarned,
              gemsEarned: totalGemsFound + (isDaily ? 120 : 0),
              completedMissionCount,
              isJackpotWin: triggerJackpotClear,
              isDailyChallenge: isDaily,
              isNewBest,
              isNewWorldRecord,
              replaySnapshot,
            });
            setPhase('VICTORY');
            if (earnedChestNow) {
              setWinChestModal({ open: true, reward: null });
            }
          }, victoryDelay);

          let finalEconomy = nextEconomy;
          if (isDaily) {
            const dailyBonus = creditGems(finalEconomy, {
              idempotencyKey: `daily_challenge_${todayKey}`,
              type: 'LEVEL_MILESTONE',
              amount: 120,
              labelEn: `Daily Challenge Reward (${todayKey})`,
              labelAr: `مكافأة تحدّي اليوم (${todayKey})`,
            });
            finalEconomy = dailyBonus.state;
          }

          const completedSet = new Set(prev.stats.completedLevels);
          if (!isDaily) {
            completedSet.add(active.levelNumber);
          }
          const highestCompletedNext =
            completedSet.size > 0 ? Math.max(...completedSet) + 1 : 1;
          const prevDailyBest =
            prev.stats.dailyChallengeBestScoreByDate?.[todayKey] ?? 0;

          return {
            ...prev,
            currentLevelNumber: isDaily
              ? prev.currentLevelNumber
              : Math.max(
                  prev.currentLevelNumber,
                  active.levelNumber + 1,
                  highestCompletedNext
                ),
            activeBoard: null,
            economy: finalEconomy,
            dailyProgress: updatedDaily,
            timedTasks: updatedTimed,
            weeklyProgress: updatedWeekly,
            stats: {
              ...prev.stats,
              xp: prev.stats.xp + xpEarned,
              cumulativeScore: prev.stats.cumulativeScore + finalScore,
              levelsCleared: prev.stats.levelsCleared + 1,
              dailyChallengesDone:
                (prev.stats.dailyChallengesDone ?? 0) +
                (isDaily && prev.stats.lastDailyChallengeDate !== todayKey ? 1 : 0),
              lastDailyChallengeDate: isDaily
                ? todayKey
                : (prev.stats.lastDailyChallengeDate ?? null),
              dailyChallengeBestScoreByDate: isDaily
                ? {
                    ...(prev.stats.dailyChallengeBestScoreByDate ?? {}),
                    [todayKey]: Math.max(prevDailyBest, finalScore),
                  }
                : (prev.stats.dailyChallengeBestScoreByDate ?? {}),
              winStreakCount: nextWinStreak,
              bestWinStreak: Math.max(prev.stats.bestWinStreak ?? 0, nextWinStreak),
              lastLostWinStreak: null,
              pendingWinChests:
                (prev.stats.pendingWinChests ?? 0) + (earnedChestNow ? 1 : 0),
              totalMatchesMade: prev.stats.totalMatchesMade + 1,
              bestComboEver: Math.max(
                prev.stats.bestComboEver,
                nextCombo.maxComboAchieved
              ),
              perfectClears:
                (prev.stats.perfectClears ?? 0) +
                (active.assistsUsedThisLevel === 0 ? 1 : 0),
              bestClearSeconds:
                prevBestClear === null
                  ? clearSeconds
                  : Math.min(prevBestClear, clearSeconds),
              discoveredSymbols: nextDiscoveredSymbols,
              personalBestByLevel: isDaily
                ? prev.stats.personalBestByLevel
                : {
                    ...prev.stats.personalBestByLevel,
                    [active.levelNumber]: Math.max(prevBest, finalScore),
                  },
              bestStarsByLevel: isDaily
                ? (prev.stats.bestStarsByLevel ?? {})
                : {
                    ...(prev.stats.bestStarsByLevel ?? {}),
                    [active.levelNumber]: Math.max(prevStageStars, starEval.stars),
                  },
              bestTimeByLevel: isDaily
                ? (prev.stats.bestTimeByLevel ?? {})
                : {
                    ...(prev.stats.bestTimeByLevel ?? {}),
                    [active.levelNumber]:
                      prevStageTime === null
                        ? clearSeconds
                        : Math.min(prevStageTime, clearSeconds),
                  },
              bestComboByLevel: isDaily
                ? (prev.stats.bestComboByLevel ?? {})
                : {
                    ...(prev.stats.bestComboByLevel ?? {}),
                    [active.levelNumber]: Math.max(
                      prevStageCombo,
                      nextCombo.maxComboAchieved
                    ),
                  },
              bestMatchesByLevel: isDaily
                ? (prev.stats.bestMatchesByLevel ?? {})
                : {
                    ...(prev.stats.bestMatchesByLevel ?? {}),
                    [active.levelNumber]: Math.max(
                      prevStageMatches ?? 0,
                      matchesMadeThisLevel
                    ),
                  },
              completedLevels: Array.from(completedSet),
            },
          };
        }

        if (deadEnd) {
          pendingEndTransitionRef.current = true;
          setLossReason('TRAY_FULL');
          soundEngine.playDefeat();
          if (deadEndTimerRef.current !== null) {
            window.clearTimeout(deadEndTimerRef.current);
          }
          deadEndTimerRef.current = window.setTimeout(
            () => {
              deadEndTimerRef.current = null;
              pendingEndTransitionRef.current = false;
              setPhase('DEAD_END');
            },
            prev.preferences.reducedMotion ? 40 : 380
          );
          const prevStreak = prev.stats.winStreakCount ?? 0;
          return {
            ...prev,
            economy: nextEconomy,
            dailyProgress: updatedDaily,
            timedTasks: updatedTimed,
            weeklyProgress: updatedWeekly,
            stats: {
              ...prev.stats,
              winStreakCount: 0,
              lastLostWinStreak:
                prevStreak > 0 ? prevStreak : (prev.stats.lastLostWinStreak ?? null),
            },
          };
        }

        return {
          ...prev,
          economy: nextEconomy,
          dailyProgress: updatedDaily,
          timedTasks: updatedTimed,
          weeklyProgress: updatedWeekly,
          stats: {
            ...prev.stats,
            totalMatchesMade: prev.stats.totalMatchesMade + 1,
            bestComboEver: Math.max(
              prev.stats.bestComboEver,
              nextCombo.maxComboAchieved
            ),
            discoveredSymbols: nextDiscoveredSymbols,
          },
          activeBoard: {
            ...active,
            tiles: updatedTiles,
            trayTiles: updatedTray,
            score: nextScore,
            baseScoreTotal: nextBaseTotal,
            comboBonusTotal: nextComboTotal,
            specialBonusTotal: nextSpecialTotal,
            doubleScoreUntilMs: nextDoubleScoreUntilMs,
            claimedSpecialKeys: nextClaimedSpecialKeys,
            combo: nextCombo,
            gemsDroppedThisLevel: nextGemsDropped,
            moveHistory: [
              ...active.moveHistory,
              {
                kind: isTrayMatch ? 'TRAY_MATCH' : 'DIRECT_MATCH',
                tileAId: partner.id,
                tileBId: tile.id,
                ...(isTrayMatch ? { matchedTrayTile: partner } : {}),
                pointsAwarded,
                scoreBreakdown: breakdown,
                comboCountAtMove: nextCombo.count,
                comboMultiplierAtMove: nextCombo.multiplier,
                prevCombo: active.combo,
                prevDoubleScoreUntilMs: active.doubleScoreUntilMs ?? null,
                timestampMs: nowMs,
                gemDropped: gemDrop.dropped,
                specialKindTriggered: activeSpecialReward?.kind,
              },
            ],
          },
        };
      });
    },
    [
      lang,
      showBanner,
      spawnPopup,
      t.chainSnappedBanner,
      t.combo,
      t.crownShieldsDroppedBanner,
      t.doublePointsActivated,
      t.emberDefusedBanner,
      t.hint,
      t.rareDropBanner,
      t.shuffle,
      t.specialAssistBanner,
      t.specialBonusBanner,
      t.specialJackpotBanner,
      t.specialTreasureBanner,
      t.undo,
    ]
  );

  const handleTileClick = useCallback(
    (
      tile: BoardTile,
      _screenCoords: { x: number; y: number },
      tileRect: TileScreenRect
    ) => {
      if (phase !== 'PLAYING' || pendingEndTransitionRef.current) return;
      const board = player.activeBoard;
      if (!board) return;
      if (
        tile.removed ||
        removingIds.has(tile.id) ||
        queuedTileTapIdsRef.current.has(tile.id) ||
        pendingAutoMatchIdsRef.current.has(tile.id)
      ) {
        return;
      }

      const tray = board.trayTiles ?? [];
      const matchesCompleted = getMatchesCompleted(board.tiles, tray);
      const hapticProfile = (player.preferences.hapticProfile ??
        'balanced') as HapticProfileId;

      // 1. Verify selectability — show specific lock reason overlay
      if (!isTileSelectable(tile, board.tiles, { matchesCompleted })) {
        const lockReason = getTileLockReason(tile, board.tiles, {
          matchesCompleted,
        });
        soundEngine.playBlocked(lockReason ?? undefined);
        triggerSelectionHaptic(
          player.preferences.hapticsEnabled,
          hapticProfile,
          'BLOCKED'
        );
        setShakeTileId(tile.id);
        window.setTimeout(() => setShakeTileId(null), 200);
        showLockedOverlay(tile, board.tiles, matchesCompleted);
        return;
      }

      const nowClickMs = Date.now();
      const unavailablePartnerIds = new Set<string>([
        ...removingIds,
        ...queuedTileTapIdsRef.current,
        ...pendingAutoMatchIdsRef.current,
      ]);

      // 1b. Upside-down tiles reveal for 2 seconds before reverting if unmatched.
      // If flipping reveals an instant match with a tray tile or an already-revealed tile,
      // let the flip finish cleanly and match directly without needing a second tap.
      const isFaceDownConcealed = Boolean(
        tile.faceDown &&
          !(
            revealedFaceDownUntil[tile.id] &&
            revealedFaceDownUntil[tile.id] > nowClickMs
          )
      );
      if (isFaceDownConcealed) {
        soundEngine.playTileFlip();
        triggerSelectionHaptic(
          player.preferences.hapticsEnabled,
          hapticProfile,
          'FLIP'
        );
        setBoardNowMs(nowClickMs);

        const autoTrayPartner =
          tray.length < 4
            ? tray.find((tr) => doFacesMatch(tr, tile))
            : undefined;
        const autoBoardPartner =
          !autoTrayPartner && tray.length < 4
            ? findMatchingRevealedFaceDownTile(
                tile,
                board.tiles,
                revealedFaceDownUntil,
                nowClickMs,
                unavailablePartnerIds,
                { matchesCompleted }
              )
            : undefined;
        const autoPartner = autoTrayPartner ?? autoBoardPartner;

        setRevealedFaceDownUntil((prev) => ({
          ...prev,
          [tile.id]: nowClickMs + 2000,
          ...(autoBoardPartner
            ? {
                [autoBoardPartner.id]: Math.max(
                  prev[autoBoardPartner.id] ?? 0,
                  nowClickMs + 2000
                ),
              }
            : {}),
        }));
        setLockedFeedback(null);

        if (autoPartner) {
          const partnerKind: 'TRAY' | 'BOARD' = autoTrayPartner ? 'TRAY' : 'BOARD';
          pendingAutoMatchIdsRef.current.add(tile.id);
          if (partnerKind === 'BOARD') {
            pendingAutoMatchIdsRef.current.add(autoPartner.id);
          }
          const delayMs = player.preferences.reducedMotion ? 0 : 240;
          const timerId = window.setTimeout(() => {
            autoMatchTimersRef.current.delete(timerId);
            pendingAutoMatchIdsRef.current.delete(tile.id);
            if (partnerKind === 'BOARD') {
              pendingAutoMatchIdsRef.current.delete(autoPartner.id);
            }
            if (
              phaseRef.current !== 'PLAYING' ||
              pendingEndTransitionRef.current
            ) {
              return;
            }
            const liveBoard = playerRef.current.activeBoard;
            if (!liveBoard) return;
            const liveMatchesCompleted = getMatchesCompleted(
              liveBoard.tiles,
              liveBoard.trayTiles ?? []
            );
            const liveTile = liveBoard.tiles.find((bt) => bt.id === tile.id);
            if (
              !liveTile ||
              liveTile.removed ||
              !isTileSelectable(liveTile, liveBoard.tiles, {
                matchesCompleted: liveMatchesCompleted,
              })
            ) {
              return;
            }
            const livePartner =
              partnerKind === 'TRAY'
                ? (liveBoard.trayTiles ?? []).find((tr) => tr.id === autoPartner.id)
                : liveBoard.tiles.find((bt) => bt.id === autoPartner.id);
            if (
              !livePartner ||
              (partnerKind === 'BOARD' &&
                (livePartner.removed ||
                  !isTileSelectable(livePartner, liveBoard.tiles, {
                    matchesCompleted: liveMatchesCompleted,
                  })))
            ) {
              return;
            }

            const freshEl =
              typeof document !== 'undefined'
                ? document.querySelector(`[data-tile-id="${liveTile.id}"]`)
                : null;
            const freshRect = freshEl?.getBoundingClientRect();
            const resolvedRect: TileScreenRect = freshRect
              ? {
                  left: freshRect.left,
                  top: freshRect.top,
                  width: freshRect.width,
                  height: freshRect.height,
                }
              : tileRect;

            executeMatchPair(liveTile, livePartner, resolvedRect, partnerKind);
          }, delayMs);
          autoMatchTimersRef.current.add(timerId);
        }
        return;
      }

      if (tray.length >= 4) {
        return;
      }

      const matchingTrayTile = tray.find((tr) => doFacesMatch(tr, tile));
      const matchingRevealedHiddenTile = !matchingTrayTile
        ? findMatchingRevealedFaceDownTile(
            tile,
            board.tiles,
            revealedFaceDownUntil,
            nowClickMs,
            unavailablePartnerIds,
            { matchesCompleted }
          )
        : undefined;

      const selectionAudioCtx = {
        trayCount: tray.length,
        isCrownKey: tile.isCrownKey,
        isEmber: typeof tile.emberDeadlineMatches === 'number',
        isChain: Boolean(tile.chainPartnerId),
        isCelestial: tile.celestialPhase,
      };

      // 2. If tile matches a tile already in the 4-slot tray OR a currently flipped hidden tile -> press-down click + match collision!
      if (matchingTrayTile) {
        soundEngine.playSelect(selectionAudioCtx);
        triggerSelectionHaptic(
          player.preferences.hapticsEnabled,
          hapticProfile,
          'SELECT'
        );
        executeMatchPair(tile, matchingTrayTile, tileRect, 'TRAY');
        return;
      }
      if (matchingRevealedHiddenTile) {
        soundEngine.playSelect(selectionAudioCtx);
        triggerSelectionHaptic(
          player.preferences.hapticsEnabled,
          hapticProfile,
          'SELECT'
        );
        executeMatchPair(tile, matchingRevealedHiddenTile, tileRect, 'BOARD');
        return;
      }

      if (tile.faceDown) {
        setRevealedFaceDownUntil((prev) => {
          if (!prev[tile.id]) return prev;
          const next = { ...prev };
          delete next[tile.id];
          return next;
        });
      }

      queuedTileTapIdsRef.current.add(tile.id);
      setLockedFeedback(null);
      setHintPairIds(null);

      // 3. No match in tray or flipped hidden tiles: move free tile into tray; if 4th slot fills without match -> lose!
      const willFillTray = tray.length + 1 >= 4;
      soundEngine.playSelect(selectionAudioCtx);
      triggerSelectionHaptic(
        player.preferences.hapticsEnabled,
        hapticProfile,
        tray.length === 2 ? 'TRAY_WARN' : 'SELECT'
      );
      if (!willFillTray) {
        const crownClearedOnPick =
          Boolean(tile.isCrownKey) && getActiveCrownKeyCount(board.tiles) === 1;
        const chainSnappedOnPick = Boolean(
          tile.chainPartnerId &&
            board.tiles.some((bt) => !bt.removed && bt.id === tile.chainPartnerId)
        );
        if (tray.length === 2) {
          soundEngine.playSpecialTrigger('TRAY_WARNING', 0.06);
        }
        if (crownClearedOnPick) {
          soundEngine.playSpecialTrigger('CROWN_SHIELD_DROP', 0.05);
          triggerSpecialEventHaptic(
            player.preferences.hapticsEnabled,
            hapticProfile,
            'CROWN_SHIELD_DROP'
          );
          showBanner(t.crownShieldsDroppedBanner);
        } else if (chainSnappedOnPick) {
          soundEngine.playSpecialTrigger('CHAIN_SNAP', 0.05);
          triggerSpecialEventHaptic(
            player.preferences.hapticsEnabled,
            hapticProfile,
            'CHAIN_SNAP'
          );
          showBanner(t.chainSnappedBanner);
        }
      }
      if (willFillTray) {
        pendingEndTransitionRef.current = true;
        setLossReason('TRAY_FULL');
        soundEngine.playDefeat();
        if (deadEndTimerRef.current !== null) {
          window.clearTimeout(deadEndTimerRef.current);
        }
        deadEndTimerRef.current = window.setTimeout(
          () => {
            deadEndTimerRef.current = null;
            pendingEndTransitionRef.current = false;
            setPhase('DEAD_END');
          },
          player.preferences.reducedMotion ? 40 : 340
        );
        setPlayer((prev) => {
          const prevW = prev.stats.winStreakCount ?? 0;
          if (prevW <= 0) return prev;
          return {
            ...prev,
            stats: {
              ...prev.stats,
              winStreakCount: 0,
              lastLostWinStreak: prevW,
            },
          };
        });
      }

      const nowMs = Date.now();
      setPlayer((prev) => {
        const active = prev.activeBoard;
        if (!active) return prev;
        const liveTile = active.tiles.find((bt) => bt.id === tile.id);
        const currentTray = active.trayTiles ?? [];
        if (
          !liveTile ||
          liveTile.removed ||
          currentTray.length >= 4 ||
          currentTray.some((tr) => tr.id === tile.id || doFacesMatch(tr, liveTile))
        ) {
          return prev;
        }

        const updatedTiles = active.tiles.map((bt) =>
          bt.id === tile.id ? { ...bt, removed: true } : bt
        );
        const updatedTray = [...currentTray, { ...tile, removed: false }];

        return {
          ...prev,
          activeBoard: {
            ...active,
            tiles: updatedTiles,
            trayTiles: updatedTray,
            moveHistory: [
              ...active.moveHistory,
              {
                kind: 'TRAY_PICK',
                tileAId: tile.id,
                tileBId: tile.id,
                pointsAwarded: 0,
                comboCountAtMove: active.combo.count,
                comboMultiplierAtMove: active.combo.multiplier,
                prevCombo: active.combo,
                prevDoubleScoreUntilMs: active.doubleScoreUntilMs ?? null,
                timestampMs: nowMs,
                gemDropped: false,
              },
            ],
          },
        };
      });
    },
    [
      executeMatchPair,
      phase,
      player.activeBoard,
      player.preferences.hapticProfile,
      player.preferences.hapticsEnabled,
      player.preferences.reducedMotion,
      removingIds,
      revealedFaceDownUntil,
      showBanner,
      showLockedOverlay,
      t.chainSnappedBanner,
      t.crownShieldsDroppedBanner,
    ]
  );

  const handleUndo = useCallback(() => {
    const board = player.activeBoard;
    if (!board || board.moveHistory.length === 0) return;
    if (player.economy.assistance.undosRemaining <= 0) {
      showBanner(t.noUndosLeft);
      return;
    }

    if (deadEndTimerRef.current !== null) {
      window.clearTimeout(deadEndTimerRef.current);
      deadEndTimerRef.current = null;
    }
    for (const timerId of autoMatchTimersRef.current) {
      window.clearTimeout(timerId);
    }
    autoMatchTimersRef.current.clear();
    pendingAutoMatchIdsRef.current.clear();
    pendingEndTransitionRef.current = false;
    queuedTileTapIdsRef.current.clear();

    soundEngine.playSelect();
    setSelectedTileId(null);
    setHintPairIds(null);
    setLockedFeedback(null);
    if (phase === 'DEAD_END') setPhase('PLAYING');

    setPlayer((prev) => {
      const active = prev.activeBoard;
      if (!active || active.moveHistory.length === 0) return prev;
      const move = active.moveHistory[active.moveHistory.length - 1];
      const currentTray = active.trayTiles ?? [];

      let restoredTiles = active.tiles;
      let restoredTray = currentTray;

      if (move.kind === 'TRAY_PICK') {
        restoredTiles = active.tiles.map((bt) =>
          bt.id === move.tileAId ? { ...bt, removed: false } : bt
        );
        restoredTray = currentTray.filter((tr) => tr.id !== move.tileAId);
      } else if (move.kind === 'TRAY_MATCH' && move.matchedTrayTile) {
        restoredTiles = active.tiles.map((bt) =>
          bt.id === move.tileBId ? { ...bt, removed: false } : bt
        );
        restoredTray = [...currentTray, move.matchedTrayTile];
      } else {
        restoredTiles = active.tiles.map((bt) =>
          bt.id === move.tileAId || bt.id === move.tileBId
            ? { ...bt, removed: false }
            : bt
        );
      }

      const undoBreakdown = move.scoreBreakdown;
      return {
        ...prev,
        economy: {
          ...prev.economy,
          assistance: {
            ...prev.economy.assistance,
            undosRemaining: Math.max(0, prev.economy.assistance.undosRemaining - 1),
          },
        },
        activeBoard: {
          ...active,
          tiles: restoredTiles,
          trayTiles: restoredTray,
          moveHistory: active.moveHistory.slice(0, -1),
          score: Math.max(0, active.score - move.pointsAwarded),
          baseScoreTotal: Math.max(
            0,
            (active.baseScoreTotal ?? 0) - (undoBreakdown?.basePoints ?? move.pointsAwarded)
          ),
          comboBonusTotal: Math.max(
            0,
            (active.comboBonusTotal ?? 0) - (undoBreakdown?.comboBonus ?? 0)
          ),
          specialBonusTotal: Math.max(
            0,
            (active.specialBonusTotal ?? 0) - (undoBreakdown?.specialBonus ?? 0)
          ),
          doubleScoreUntilMs: move.prevDoubleScoreUntilMs ?? null,
          combo: move.prevCombo ?? createInitialComboState(),
          assistsUsedThisLevel: active.assistsUsedThisLevel + 1,
        },
      };
    });
  }, [phase, player.activeBoard, player.economy.assistance.undosRemaining, showBanner, t.noUndosLeft]);

  const handleHint = useCallback(() => {
    const board = player.activeBoard;
    if (!board || phase !== 'PLAYING' || pendingEndTransitionRef.current) return;
    if (player.economy.assistance.hintsRemaining <= 0) {
      showBanner(t.noHintsLeft);
      return;
    }

    const tray = board.trayTiles ?? [];
    const matchesCompleted = getMatchesCompleted(board.tiles, tray);
    const selectable = getSelectableTileIds(board.tiles, { matchesCompleted });
    const unavailableIds = new Set<string>([
      ...removingIds,
      ...queuedTileTapIdsRef.current,
      ...pendingAutoMatchIdsRef.current,
    ]);
    const freeTiles = board.tiles.filter(
      (bt) => !bt.removed && !unavailableIds.has(bt.id) && selectable.has(bt.id)
    );

    const nowHintMs = Date.now();

    // If a valid hint is already glowing, refresh any concealed peek without double-charging
    if (hintPairIds) {
      const [hA, hB] = hintPairIds;
      const activeBoardA = board.tiles.find(
        (bt) => bt.id === hA && !bt.removed && !unavailableIds.has(bt.id)
      );
      const activeBoardB = board.tiles.find(
        (bt) => bt.id === hB && !bt.removed && !unavailableIds.has(bt.id)
      );
      const activeTrayB = tray.find((tr) => tr.id === hB);
      const isExistingPairValid = Boolean(
        activeBoardA &&
          selectable.has(activeBoardA.id) &&
          ((activeTrayB && doFacesMatch(activeBoardA, activeTrayB)) ||
            (activeBoardB &&
              activeBoardA.id !== activeBoardB.id &&
              selectable.has(activeBoardB.id) &&
              doFacesMatch(activeBoardA, activeBoardB)))
      );
      if (isExistingPairValid) {
        if (activeBoardA?.faceDown || activeBoardB?.faceDown) {
          setBoardNowMs(nowHintMs);
          setRevealedFaceDownUntil((prev) => ({
            ...prev,
            ...(activeBoardA?.faceDown ? { [activeBoardA.id]: nowHintMs + 2000 } : {}),
            ...(activeBoardB?.faceDown ? { [activeBoardB.id]: nowHintMs + 2000 } : {}),
          }));
        }
        soundEngine.playSelect();
        return;
      }
    }

    // Prefer matching a tile already waiting in the 4-slot tray (ranked strategically)
    let hintReason: HintReasonInfo | null = null;
    const trayMatchCandidates = freeTiles
      .map((fb) => {
        const trayPartner = tray.find((tr) => doFacesMatch(tr, fb));
        return trayPartner ? { fb, trayPartner } : null;
      })
      .filter((entry): entry is { fb: BoardTile; trayPartner: BoardTile } => Boolean(entry));
    if (trayMatchCandidates.length > 0) {
      trayMatchCandidates.sort(
        (a, b) =>
          scoreStrategicMove(b.fb, b.trayPartner, board.tiles, { matchesCompleted }) -
          scoreStrategicMove(a.fb, a.trayPartner, board.tiles, { matchesCompleted })
      );
      const bestTray = trayMatchCandidates[0];
      setHintPairIds([bestTray.fb.id, bestTray.trayPartner.id]);
      hintReason = explainStrategicMove(
        bestTray.fb,
        bestTray.trayPartner,
        board.tiles,
        { matchesCompleted },
        true
      );
      if (bestTray.fb.faceDown) {
        setBoardNowMs(nowHintMs);
        setRevealedFaceDownUntil((prev) => ({
          ...prev,
          [bestTray.fb.id]: nowHintMs + 2000,
        }));
      }
    } else {
      const moves = findLegalMoves(board.tiles, { matchesCompleted }).filter(
        ([a, b]) => !unavailableIds.has(a.id) && !unavailableIds.has(b.id)
      );
      if (moves.length === 0) return;
      moves.sort(
        (a, b) =>
          scoreStrategicMove(b[0], b[1], board.tiles, { matchesCompleted }) -
          scoreStrategicMove(a[0], a[1], board.tiles, { matchesCompleted })
      );
      const [a, b] = moves[0];
      setHintPairIds([a.id, b.id]);
      hintReason = explainStrategicMove(
        a,
        b,
        board.tiles,
        { matchesCompleted },
        false
      );
      if (a.faceDown || b.faceDown) {
        setBoardNowMs(nowHintMs);
        setRevealedFaceDownUntil((prev) => ({
          ...prev,
          ...(a.faceDown ? { [a.id]: nowHintMs + 2000 } : {}),
          ...(b.faceDown ? { [b.id]: nowHintMs + 2000 } : {}),
        }));
      }
    }

    if (hintReason) {
      const reasonMap: Record<HintReasonInfo['code'], string> = {
        TRAY_MATCH: t.hintReasonTray,
        EMBER_URGENT: t.hintReasonEmber,
        CROWN_KEY: t.hintReasonCrown,
        TWIN_CHAIN: t.hintReasonChain,
        FROST_MELT: t.hintReasonFrost,
        UNLOCKS_TILES: t.hintReasonUnlocks.replace(
          '{n}',
          formatLocalizedNumber(hintReason.count ?? 1, lang)
        ),
        TOP_LAYER: t.hintReasonTopLayer,
        BEST_OPEN: t.hintReasonBestOpen,
      };
      showBanner(reasonMap[hintReason.code]);
    }

    soundEngine.playSelect();
    setPlayer((prev) => {
      if (!prev.activeBoard) return prev;
      return {
        ...prev,
        economy: {
          ...prev.economy,
          assistance: {
            ...prev.economy.assistance,
            hintsRemaining: Math.max(0, prev.economy.assistance.hintsRemaining - 1),
          },
        },
        dailyProgress: {
          ...prev.dailyProgress,
          hintsUsed: (prev.dailyProgress.hintsUsed ?? 0) + 1,
        },
        timedTasks: {
          ...(prev.timedTasks ?? prev.dailyProgress),
          hintsUsed: ((prev.timedTasks ?? prev.dailyProgress).hintsUsed ?? 0) + 1,
        },
        weeklyProgress: {
          ...prev.weeklyProgress,
          hintsUsed: (prev.weeklyProgress.hintsUsed ?? 0) + 1,
        },
        activeBoard: {
          ...prev.activeBoard,
          assistsUsedThisLevel: prev.activeBoard.assistsUsedThisLevel + 1,
        },
      };
    });
  }, [
    hintPairIds,
    phase,
    player.activeBoard,
    player.economy.assistance.hintsRemaining,
    removingIds,
    showBanner,
    t.noHintsLeft,
  ]);

  const handleShuffle = useCallback(
    (bypassQuota = false) => {
      const board = player.activeBoard;
      if (!board) return;
      if (!bypassQuota && player.economy.assistance.shufflesRemaining <= 0) {
        showBanner(t.noShufflesLeft);
        return;
      }

      // Return any unmatched tray tiles back onto their board slots first so active count is even
      const trayIds = new Set((board.trayTiles ?? []).map((tr) => tr.id));
      const restoredForShuffle = board.tiles.map((bt) =>
        trayIds.has(bt.id) ? { ...bt, removed: false } : bt
      );

      const completedForShuffle = getMatchesCompleted(restoredForShuffle, []);
      const reshuffled = shuffleRemainingTiles(
        restoredForShuffle,
        Date.now(),
        completedForShuffle
      );
      if (!reshuffled) return;

      if (deadEndTimerRef.current !== null) {
        window.clearTimeout(deadEndTimerRef.current);
        deadEndTimerRef.current = null;
      }
      for (const timerId of autoMatchTimersRef.current) {
        window.clearTimeout(timerId);
      }
      autoMatchTimersRef.current.clear();
      pendingAutoMatchIdsRef.current.clear();
      pendingEndTransitionRef.current = false;
      queuedTileTapIdsRef.current.clear();

      soundEngine.playSelect();
      setSelectedTileId(null);
      setHintPairIds(null);
      setLockedFeedback(null);
      setRevealedFaceDownUntil({});
      setShufflePulse((n) => n + 1);
      if (phase === 'DEAD_END') setPhase('PLAYING');
      showBanner(t.shufflingBoard);

      setPlayer((prev) => {
        if (!prev.activeBoard) return prev;
        return {
          ...prev,
          economy: bypassQuota
            ? prev.economy
            : {
                ...prev.economy,
                assistance: {
                  ...prev.economy.assistance,
                  shufflesRemaining: Math.max(
                    0,
                    prev.economy.assistance.shufflesRemaining - 1
                  ),
                },
              },
          activeBoard: {
            ...prev.activeBoard,
            tiles: reshuffled,
            trayTiles: [],
            moveHistory: [],
            combo: resetComboPreservingMax(prev.activeBoard.combo),
            shufflesUsedThisLevel: (prev.activeBoard.shufflesUsedThisLevel ?? 0) + 1,
            assistsUsedThisLevel: prev.activeBoard.assistsUsedThisLevel + 1,
          },
        };
      });
    },
    [
      phase,
      player.activeBoard,
      player.economy.assistance.shufflesRemaining,
      showBanner,
      t.noShufflesLeft,
      t.shufflingBoard,
    ]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showLaunchSplash) return;
      if (hubModal) {
        if (e.key === 'Escape') setHubModal(null);
        return;
      }
      if (phase === 'TITLE_MENU') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartOrContinue();
        }
        return;
      }
      if (e.key === 'Escape') {
        if (phase === 'LEVEL_SELECT') setPhase('TITLE_MENU');
        else if (phase === 'PLAYING') handlePause();
        else if (phase === 'PAUSED') handleResume();
      } else if (phase === 'PLAYING') {
        if (e.key === 'h' || e.key === 'H') handleHint();
        else if (e.key === 'z' || e.key === 'Z') handleUndo();
        else if (e.key === 'r' || e.key === 'R') handleShuffle(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleHint,
    handlePause,
    handleResume,
    handleShuffle,
    handleStartOrContinue,
    handleUndo,
    hubModal,
    phase,
    showLaunchSplash,
  ]);

  // Resolved cosmetics (with live store preview override if active)
  const previewItem = previewItemId ? getCosmeticById(previewItemId) : null;
  const activeBoardTheme =
    previewItem?.category === 'BOARD'
      ? previewItem
      : getCosmeticById(player.economy.equippedBoardId);
  const activeHomeWallpaper =
    previewItem?.category === 'HOME_WALLPAPER'
      ? previewItem
      : getCosmeticById(
          player.economy.equippedHomeBackgroundId || 'home_bg_bamboo_habitat'
        );
  const activeBackgroundTheme =
    previewItem?.category === 'BACKGROUND'
      ? previewItem
      : getCosmeticById(player.economy.equippedBackgroundId);
  const activeTileTheme =
    previewItem?.category === 'TILE'
      ? previewItem
      : getCosmeticById(player.economy.equippedTileId);
  const activeEffectTheme =
    previewItem?.category === 'MATCH_EFFECT'
      ? previewItem
      : getCosmeticById(player.economy.equippedEffectId);

  const handleClaimMission = (mission: MissionDefinition) => {
    const timedBucket = player.timedTasks ?? player.dailyProgress;
    const bucket =
      mission.scope === 'DAILY' ? timedBucket : player.weeklyProgress;
    const txKey = `mission_${mission.id}_${bucket.periodKey}`;
    if (
      bucket.claimedIds.includes(mission.id) ||
      getMissionMetricValue(mission, bucket) < mission.target
    ) {
      return;
    }

    soundEngine.playGemDrop();
    setPlayer((prev) => {
      const prevTimed = prev.timedTasks ?? prev.dailyProgress;
      const targetBucket =
        mission.scope === 'DAILY' ? prevTimed : prev.weeklyProgress;
      if (
        targetBucket.claimedIds.includes(mission.id) ||
        getMissionMetricValue(mission, targetBucket) < mission.target
      ) {
        return prev;
      }

      const res = creditGems(prev.economy, {
        idempotencyKey: txKey,
        type: 'MISSION_REWARD',
        amount: mission.rewardGems,
        labelEn: mission.titleEn,
        labelAr: mission.titleAr,
      });

      let nextEconomy = res.state;
      if (res.applied && mission.rewardAssist) {
        nextEconomy = grantAssistByAd(
          nextEconomy,
          mission.rewardAssist.type,
          mission.rewardAssist.amount
        );
      }

      const updatedBucket = {
        ...targetBucket,
        claimedIds: [...targetBucket.claimedIds, mission.id],
      };

      return {
        ...prev,
        economy: nextEconomy,
        timedTasks: mission.scope === 'DAILY' ? updatedBucket : prevTimed,
        weeklyProgress: mission.scope === 'WEEKLY' ? updatedBucket : prev.weeklyProgress,
        stats: {
          ...prev.stats,
          xp: prev.stats.xp + mission.rewardXp,
          dailyChallengesDone:
            (prev.stats.dailyChallengesDone ?? 0) +
            (mission.scope === 'DAILY' ? 1 : 0),
        },
      };
    });
  };

  const handleClaimAchievement = (achievementId: string) => {
    const ach = ACHIEVEMENTS.find((a) => a.id === achievementId);
    if (
      !ach ||
      player.claimedAchievements.includes(achievementId) ||
      !evaluateAchievementProgress(ach, player).done
    ) {
      return;
    }

    soundEngine.playGemDrop();
    setPlayer((prev) => {
      if (
        prev.claimedAchievements.includes(achievementId) ||
        !evaluateAchievementProgress(ach, prev).done
      ) {
        return prev;
      }
      const res = creditGems(prev.economy, {
        idempotencyKey: `ach_${achievementId}`,
        type: 'ACHIEVEMENT_REWARD',
        amount: ach.rewardGems,
        labelEn: ach.titleEn,
        labelAr: ach.titleAr,
      });
      return {
        ...prev,
        economy: res.state,
        claimedAchievements: [...prev.claimedAchievements, achievementId],
        stats: {
          ...prev.stats,
          xp: prev.stats.xp + ach.rewardXp,
        },
      };
    });
  };

  const handleSyncLedger = async () => {
    const unsynced = player.economy.transactions.filter((tx) => !tx.synced);
    if (unsynced.length === 0) return;
    try {
      const res = await fetch('/api/economy/reconcile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactions: unsynced }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { verifiedIds?: string[] };
      const verified = new Set(data.verifiedIds ?? []);
      setPlayer((prev) => ({
        ...prev,
        economy: {
          ...prev.economy,
          transactions: prev.economy.transactions.map((tx) =>
            verified.has(tx.id) ? { ...tx, synced: true } : tx
          ),
        },
      }));
    } catch {
      // Offline mode continues cleanly
    }
  };

  const handleUploadCustomMusic = useCallback(async (file: File) => {
    try {
      soundEngine.unlock();
      const stored = await saveCustomMusicFile(file);
      soundEngine.setCustomTrack(stored.blob, stored.name);
      setCustomTrackName(stored.name);
      setPlayer((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          musicTrackId: 'custom_user_track',
          musicEnabled: true,
        },
      }));
    } catch {
      // Fallback safely if IndexedDB is unavailable
    }
  }, []);

  const handleRemoveCustomMusic = useCallback(async () => {
    await clearCustomMusicFile();
    soundEngine.setCustomTrack(null, null);
    setCustomTrackName(null);
    setPlayer((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        musicTrackId:
          prev.preferences.musicTrackId === 'custom_user_track'
            ? 'forest_stream'
            : prev.preferences.musicTrackId,
        menuTrackId:
          prev.preferences.menuTrackId === 'custom_user_track'
            ? 'peaceful_nature'
            : prev.preferences.menuTrackId,
      },
    }));
  }, []);

  // Automatically present the 24h Random Daily Gift popup on first open each day
  useEffect(() => {
    if (
      showLaunchSplash ||
      phase !== 'TITLE_MENU' ||
      hubModal !== null ||
      dailyGiftModal.open ||
      dailyGiftAutoShownRef.current
    ) {
      return;
    }
    if (!isDailyGiftAvailable(player.economy)) {
      dailyGiftAutoShownRef.current = true;
      return;
    }
    dailyGiftAutoShownRef.current = true;
    const timer = window.setTimeout(() => {
      setDailyGiftModal({ open: true, claimedReward: null });
    }, 380);
    return () => window.clearTimeout(timer);
  }, [showLaunchSplash, phase, hubModal, dailyGiftModal.open, player.economy]);

  // Politely present illustrated new-features & tips carousel once per session unless disabled
  useEffect(() => {
    if (
      showLaunchSplash ||
      phase !== 'TITLE_MENU' ||
      hubModal !== null ||
      dailyGiftModal.open ||
      winChestModal.open ||
      highlightsTipsOpen ||
      highlightsAutoShownRef.current ||
      player.preferences.hideWhatsNewModal
    ) {
      return;
    }
    if (!dailyGiftAutoShownRef.current && isDailyGiftAvailable(player.economy)) {
      return;
    }
    highlightsAutoShownRef.current = true;
    const timer = window.setTimeout(() => {
      setHighlightsTipsOpen(true);
    }, 480);
    return () => window.clearTimeout(timer);
  }, [
    showLaunchSplash,
    phase,
    hubModal,
    dailyGiftModal.open,
    winChestModal.open,
    highlightsTipsOpen,
    player.preferences.hideWhatsNewModal,
    player.economy,
  ]);

  const handleCloseHighlightsTips = useCallback((dontShowAgain: boolean) => {
    setHighlightsTipsOpen(false);
    if (dontShowAgain) {
      setPlayer((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          hideWhatsNewModal: true,
        },
      }));
    }
  }, []);

  const handleHighlightsTipAction = useCallback(
    (target: TipActionTarget, dontShowAgain: boolean) => {
      setHighlightsTipsOpen(false);
      if (dontShowAgain) {
        setPlayer((prev) => ({
          ...prev,
          preferences: {
            ...prev.preferences,
            hideWhatsNewModal: true,
          },
        }));
      }
      if (target === 'SANCTUARY') {
        setHubModal('SANCTUARY');
      } else if (target === 'CALENDAR') {
        setMissionsInitialTab('DAILY');
        setHubModal('MISSIONS');
      } else if (target === 'TILE_PACKS') {
        setStoreInitialTab('TILE_PACKS');
        setHubModal('TILE_PACKS');
      } else if (target === 'SETTINGS') {
        setSettingsInitialTab('GENERAL');
        setHubModal('SETTINGS');
      }
    },
    []
  );

  const handleOpenDailyGift = useCallback(() => {
    const ready = isDailyGiftAvailable(playerRef.current.economy);
    setDailyGiftModal({
      open: true,
      claimedReward: ready
        ? null
        : playerRef.current.economy.dailyGift?.lastReward ?? null,
    });
  }, []);

  const handleClaimDailyGift = useCallback(() => {
    const nowMs = Date.now();
    const res = claimDailyGift(playerRef.current.economy, nowMs);
    if (!res.applied || !res.reward) {
      setDailyGiftModal({
        open: true,
        claimedReward: playerRef.current.economy.dailyGift?.lastReward ?? null,
      });
      return;
    }
    soundEngine.unlock();
    soundEngine.playGemDrop();
    setPlayer((prev) => ({
      ...prev,
      economy: res.state,
    }));
    setDailyGiftModal({ open: true, claimedReward: res.reward });
    if (cloudUser) {
      const updatedSnapshot: PlayerState = {
        ...playerRef.current,
        economy: res.state,
      };
      void saveProgressToCloud(cloudUser, updatedSnapshot).catch(() => {
        // Ignore offline cloud errors gracefully
      });
    }
  }, [cloudUser]);

  const claimableStreakCount = useMemo(
    () =>
      getClaimableStreakMilestones(player.stats.streakDays, player.economy).length,
    [player.stats.streakDays, player.economy]
  );

  const claimableSanctuaryCount = useMemo(
    () =>
      countClaimableSanctuaryRelics(
        player.stats.levelsCleared,
        player.stats.claimedSanctuaryRelics ?? []
      ),
    [player.stats.levelsCleared, player.stats.claimedSanctuaryRelics]
  );

  const handleClaimSanctuaryRelic = useCallback(
    (relic: SanctuaryRelicDef) => {
      if (playerRef.current.stats.levelsCleared < relic.requiredClears) {
        soundEngine.playBlocked();
        return;
      }
      const alreadyClaimed = playerRef.current.stats.claimedSanctuaryRelics ?? [];
      if (alreadyClaimed.includes(relic.id)) {
        return;
      }
      soundEngine.unlock();
      soundEngine.playGemDrop();
      setPlayer((prev) => {
        const claimed = prev.stats.claimedSanctuaryRelics ?? [];
        if (claimed.includes(relic.id) || prev.stats.levelsCleared < relic.requiredClears) {
          return prev;
        }
        return {
          ...prev,
          economy: {
            ...prev.economy,
            gems: prev.economy.gems + relic.rewardGems,
          },
          stats: {
            ...prev.stats,
            claimedSanctuaryRelics: [...claimed, relic.id],
          },
        };
      });
      showBanner(
        `${t.sanctuaryRestoredLabel}: ${relic.nameByLang[lang]} (+${formatLocalizedNumber(
          relic.rewardGems,
          lang
        )})`
      );
    },
    [lang, showBanner, t.sanctuaryRestoredLabel]
  );

  const handleClaimStreakMilestone = useCallback(
    (targetDays: number) => {
      const nowMs = Date.now();
      const res = claimStreakMilestonePrize(
        playerRef.current.economy,
        playerRef.current.stats.streakDays,
        targetDays,
        nowMs
      );
      if (!res.applied) {
        soundEngine.playBlocked();
        return;
      }
      soundEngine.unlock();
      soundEngine.playGemDrop();
      setPlayer((prev) => {
        const nextRes = claimStreakMilestonePrize(
          prev.economy,
          prev.stats.streakDays,
          targetDays,
          nowMs
        );
        return nextRes.applied ? { ...prev, economy: nextRes.state } : prev;
      });
      showBanner(t.streakPrizeClaimedBanner);
      if (cloudUser) {
        const updatedSnapshot: PlayerState = {
          ...playerRef.current,
          economy: res.state,
        };
        void saveProgressToCloud(cloudUser, updatedSnapshot).catch(() => {
          // Ignore offline cloud errors gracefully
        });
      }
    },
    [cloudUser, showBanner, t.streakPrizeClaimedBanner]
  );

  const completeMiniGameStage = useCallback(
    (levelNumber: number, solvedPuzzle: AnyMiniGamePuzzle, finalScore: number, startedAtMs: number, assistsUsed: number) => {
      const nowMs = Date.now();
      const elapsedSeconds = Math.max(1, Math.round((nowMs - startedAtMs) / 1000));
      const stars = evaluateMiniGameStars(solvedPuzzle);
      const nextStreak = (playerRef.current.stats.miniGameStreak ?? 0) + 1;
      const prize = rollMiniGamePrize(solvedPuzzle, nextStreak);
      const totalScore = Math.max(
        100,
        finalScore + stars * 250 + (assistsUsed === 0 ? 150 : 0)
      );
      const prevBest = playerRef.current.stats.personalBestByLevel[levelNumber] ?? 0;
      const isNewBest = totalScore > prevBest;
      const prevStars = playerRef.current.stats.bestStarsByLevel?.[levelNumber] ?? 0;
      const starEval: StageStarEvaluation = {
        stars,
        threeStarTimeLimitSec: 45,
        twoStarTimeLimitSec: 90,
        durationMet3Star: stars === 3,
        durationMet2Star: stars >= 2,
        recordComboTarget: 1,
        recordMatchesTarget: 1,
        matchesRecordMet: true,
        comboRecordMet: true,
        beatPreviousRecord: isNewBest,
      };

      soundEngine.playVictory();

      const labelEn = `Stage ${levelNumber} Bonus (${prize.titleEn})`;
      const labelAr = `مكافأة المرحلة ${levelNumber} (${prize.titleAr})`;
      const prevWinStreakGlobal = playerRef.current.stats.winStreakCount ?? 0;
      const earnedChestGlobal = (prevWinStreakGlobal + 1) > 0 && (prevWinStreakGlobal + 1) % 5 === 0;
      setPlayer((prev) => {
        const res = claimMiniGameReward(prev.economy, {
          puzzleId: `stage_${levelNumber}_${solvedPuzzle.puzzleId}`,
          gems: prize.gems,
          assistType: prize.assistType,
          assistAmount: prize.assistAmount,
          labelEn,
          labelAr,
          nowMs,
        });
        const completedSet = new Set(prev.stats.completedLevels);
        completedSet.add(levelNumber);
        const completedLevels = Array.from(completedSet).sort((a, b) => a - b);
        const nextBestScore = Math.max(prevBest, totalScore);
        const nextBestStars = Math.max(prevStars, stars) as 1 | 2 | 3;
        const nextWinStreak = (prev.stats.winStreakCount ?? 0) + 1;
        const earnedChestNow = nextWinStreak > 0 && nextWinStreak % 5 === 0;
        return {
          ...prev,
          economy: res.applied ? res.state : prev.economy,
          currentLevelNumber: Math.max(prev.currentLevelNumber, levelNumber + 1),
          activeBoard: null,
          stats: {
            ...prev.stats,
            completedLevels,
            levelsCleared: prev.stats.levelsCleared + 1,
            winStreakCount: nextWinStreak,
            bestWinStreak: Math.max(prev.stats.bestWinStreak ?? 0, nextWinStreak),
            lastLostWinStreak: null,
            pendingWinChests:
              (prev.stats.pendingWinChests ?? 0) + (earnedChestNow ? 1 : 0),
            xp: prev.stats.xp + prize.xp,
            personalBestByLevel: {
              ...prev.stats.personalBestByLevel,
              [levelNumber]: nextBestScore,
            },
            bestStarsByLevel: {
              ...(prev.stats.bestStarsByLevel ?? {}),
              [levelNumber]: nextBestStars,
            },
            miniGamesPlayed: (prev.stats.miniGamesPlayed ?? 0) + 1,
            miniGamesWon: (prev.stats.miniGamesWon ?? 0) + 1,
            miniGameStreak: nextStreak,
          },
        };
      });

      if (mgSolveTimerRef.current !== null) {
        window.clearTimeout(mgSolveTimerRef.current);
      }
      const solveDelay = playerRef.current.preferences.reducedMotion ? 120 : 880;
      mgSolveTimerRef.current = window.setTimeout(() => {
        setVictoryInfo({
          levelNumber,
          score: totalScore,
          previousBestScore: prevBest,
          baseScoreTotal: totalScore,
          comboBonusTotal: 0,
          specialBonusTotal: 0,
          elapsedSeconds,
          maxCombo: 1,
          matchesMade: 1,
          starEvaluation: starEval,
          xpEarned: prize.xp,
          gemsEarned: prize.gems,
          completedMissionCount: 0,
          isJackpotWin: stars === 3 && solvedPuzzle.difficulty === 'MASTER',
          isNewBest,
          isNewWorldRecord: false,
        });
        setPhase('VICTORY');
        if (earnedChestGlobal) {
          setWinChestModal({ open: true, reward: null });
        }
      }, solveDelay);
    },
    []
  );

  const handleMgAnswerPattern = useCallback(
    (faceId: string) => {
      const prev = activeMiniGameRef.current;
      if (!prev || prev.puzzle.mode !== 'PATTERN_MATRIX' || prev.puzzle.solved) return;
      soundEngine.unlock();
      const res = answerPatternMatrix(prev.puzzle, faceId);
      if (res.correct) {
        soundEngine.playMatch(2);
        triggerMatchHaptic(playerRef.current.preferences.hapticsEnabled, 2, undefined, playerRef.current.preferences.hapticProfile ?? 'balanced');
        const nextScore = prev.score + 500;
        const nextState = { ...prev, puzzle: res.puzzle, score: nextScore };
        activeMiniGameRef.current = nextState;
        setActiveMiniGame(nextState);
        setMgHintActive(false);
        completeMiniGameStage(prev.levelNumber, res.puzzle, nextScore, prev.startedAtMs, prev.assistsUsed);
        return;
      }
      soundEngine.playBlocked();
      const nextState = { ...prev, puzzle: res.puzzle };
      activeMiniGameRef.current = nextState;
      setActiveMiniGame(nextState);
      setMgLastWrongChoiceId(faceId);
      window.setTimeout(() => {
        setMgLastWrongChoiceId((cur) => (cur === faceId ? null : cur));
      }, 420);
    },
    [completeMiniGameStage]
  );

  const handleMgSlideTile = useCallback(
    (index: number) => {
      const prev = activeMiniGameRef.current;
      if (!prev || prev.puzzle.mode !== 'SLIDING_MOSAIC' || prev.puzzle.solved) return;
      soundEngine.unlock();
      const res = moveSlidingTile(prev.puzzle, index);
      if (!res.moved) return;
      const movingVal = prev.puzzle.cells[index];
      const addedPts = res.landedInHome ? 120 : 25;
      const nextScore = prev.score + addedPts;
      const nextState = { ...prev, puzzle: res.puzzle, score: nextScore };
      activeMiniGameRef.current = nextState;
      setActiveMiniGame(nextState);
      soundEngine.playMiniGameSlide();
      triggerSelectionHaptic(playerRef.current.preferences.hapticsEnabled, playerRef.current.preferences.hapticProfile ?? 'balanced');
      setMgHintActive(false);
      setMgHintSlideIndex(null);
      if (res.landedInHome && movingVal !== null) {
        soundEngine.playSelect();
        setMgLastLandedHomeVal(movingVal);
        window.setTimeout(() => {
          setMgLastLandedHomeVal((cur) => (cur === movingVal ? null : cur));
        }, 650);
      }
      if (res.puzzle.solved) {
        completeMiniGameStage(prev.levelNumber, res.puzzle, nextScore, prev.startedAtMs, prev.assistsUsed);
      }
    },
    [completeMiniGameStage]
  );

  const handleMgFlipMemoryCard = useCallback(
    (index: number) => {
      const prev = activeMiniGameRef.current;
      if (!prev || prev.puzzle.mode !== 'MEMORY_SANCTUARY' || prev.puzzle.solved) return;
      soundEngine.unlock();
      const res = flipMemoryCard(prev.puzzle, index);
      if (res.outcome === 'IGNORED') return;
      if (res.outcome === 'OPENED_FIRST') {
        const nextState = { ...prev, puzzle: res.puzzle };
        activeMiniGameRef.current = nextState;
        setActiveMiniGame(nextState);
        soundEngine.playSelect();
        triggerSelectionHaptic(playerRef.current.preferences.hapticsEnabled, playerRef.current.preferences.hapticProfile ?? 'balanced');
        return;
      }
      if (res.outcome === 'MATCHED') {
        const prevMatchedIds = prev.puzzle.openIndices;
        const pairIndices: [number, number] = [prevMatchedIds[0] ?? index, index];
        const nextScore = prev.score + 220;
        const nextState = { ...prev, puzzle: res.puzzle, score: nextScore };
        activeMiniGameRef.current = nextState;
        setActiveMiniGame(nextState);
        soundEngine.playMatch(2);
        triggerMatchHaptic(playerRef.current.preferences.hapticsEnabled, 2, undefined, playerRef.current.preferences.hapticProfile ?? 'balanced');
        setMgHintActive(false);
        setMgHintMemoryIndices(null);
        setMgLastMatchedMemoryIndices(pairIndices);
        window.setTimeout(() => {
          setMgLastMatchedMemoryIndices((cur) =>
            cur && cur[0] === pairIndices[0] && cur[1] === pairIndices[1] ? null : cur
          );
        }, 700);
        if (res.puzzle.solved) {
          completeMiniGameStage(prev.levelNumber, res.puzzle, nextScore, prev.startedAtMs, prev.assistsUsed);
        }
        return;
      }
      // MISMATCH
      const nextState = { ...prev, puzzle: res.puzzle };
      activeMiniGameRef.current = nextState;
      setActiveMiniGame(nextState);
      soundEngine.playBlocked();
      if (mgMismatchTimerRef.current !== null) {
        window.clearTimeout(mgMismatchTimerRef.current);
      }
      mgMismatchTimerRef.current = window.setTimeout(() => {
        setActiveMiniGame((cur) => {
          if (!cur || cur.puzzle.mode !== 'MEMORY_SANCTUARY') return cur;
          return { ...cur, puzzle: clearMemoryMismatch(cur.puzzle) };
        });
      }, 720);
    },
    [completeMiniGameStage]
  );

  const handleMgPickTripleTile = useCallback(
    (tileId: string) => {
      const prev = activeMiniGameRef.current;
      if (!prev || prev.puzzle.mode !== 'TRIPLE_MATCH' || prev.puzzle.solved) return;
      soundEngine.unlock();
      const res = pickTripleTile(prev.puzzle, tileId);
      if (res.outcome === 'IGNORED') return;
      setMgHintActive(false);
      setMgHintTripleTileId(null);
      if (res.outcome === 'PLACED') {
        const nextState = { ...prev, puzzle: res.puzzle, score: prev.score + 30 };
        activeMiniGameRef.current = nextState;
        setActiveMiniGame(nextState);
        soundEngine.playSelect();
        triggerSelectionHaptic(playerRef.current.preferences.hapticsEnabled, playerRef.current.preferences.hapticProfile ?? 'balanced');
        return;
      }
      if (res.outcome === 'OVERFLOW') {
        const nextState = { ...prev, puzzle: res.puzzle };
        activeMiniGameRef.current = nextState;
        setActiveMiniGame(nextState);
        soundEngine.playBlocked();
        return;
      }
      // TRIPLE_CLEARED
      const nextScore = prev.score + 320;
      const nextState = { ...prev, puzzle: res.puzzle, score: nextScore };
      activeMiniGameRef.current = nextState;
      setActiveMiniGame(nextState);
      soundEngine.playMatch(3);
      triggerMatchHaptic(playerRef.current.preferences.hapticsEnabled, 3, undefined, playerRef.current.preferences.hapticProfile ?? 'balanced');
      if (res.clearedFaceId) {
        const clearedId = res.clearedFaceId;
        setMgLastClearedTripleFaceId(clearedId);
        window.setTimeout(() => {
          setMgLastClearedTripleFaceId((cur) => (cur === clearedId ? null : cur));
        }, 700);
      }
      if (res.puzzle.solved) {
        completeMiniGameStage(prev.levelNumber, res.puzzle, nextScore, prev.startedAtMs, prev.assistsUsed);
      }
    },
    [completeMiniGameStage]
  );

  const handleMgTapSequenceTile = useCallback(
    (tileIndex: number) => {
      const prev = activeMiniGameRef.current;
      if (!prev || prev.puzzle.mode !== 'SEQUENCE_LINK' || prev.puzzle.solved) return;
      soundEngine.unlock();
      const res = tapSequenceTile(prev.puzzle, tileIndex);
      if (res.outcome === 'IGNORED') return;
      const nextScore =
        res.outcome === 'STEP_OK'
          ? prev.score + 60
          : res.outcome === 'ROUND_CLEARED'
            ? prev.score + 280
            : prev.score;
      const nextState = { ...prev, puzzle: res.puzzle, score: nextScore };
      activeMiniGameRef.current = nextState;
      setActiveMiniGame(nextState);
      setMgHintActive(false);
      setMgHintSequenceIndex(null);
      setMgLastSequenceTapIdx(tileIndex);
      setMgLastSequenceOutcome(res.outcome);
      window.setTimeout(() => {
        setMgLastSequenceTapIdx((cur) => (cur === tileIndex ? null : cur));
        setMgLastSequenceOutcome((cur) => (cur === res.outcome ? null : cur));
      }, 560);
      if (res.outcome === 'STEP_OK') {
        soundEngine.playSelect();
        triggerSelectionHaptic(playerRef.current.preferences.hapticsEnabled, playerRef.current.preferences.hapticProfile ?? 'balanced');
        return;
      }
      if (res.outcome === 'ROUND_CLEARED') {
        soundEngine.playMatch(3);
        triggerMatchHaptic(playerRef.current.preferences.hapticsEnabled, 3, undefined, playerRef.current.preferences.hapticProfile ?? 'balanced');
        if (res.puzzle.solved) {
          completeMiniGameStage(prev.levelNumber, res.puzzle, nextScore, prev.startedAtMs, prev.assistsUsed);
        }
        return;
      }
      // MISTAKE
      soundEngine.playBlocked();
    },
    [completeMiniGameStage]
  );

  const handleMgSortQuickTile = useCallback(
    (categoryId: string) => {
      const prev = activeMiniGameRef.current;
      if (!prev || prev.puzzle.mode !== 'QUICK_SORT' || prev.puzzle.solved) return;
      soundEngine.unlock();
      const res = sortQuickTile(prev.puzzle, categoryId);
      if (res.outcome === 'IGNORED') return;
      setMgHintActive(false);
      setMgHintQuickSortCategoryId(null);
      if (res.outcome === 'CORRECT') {
        const streak = res.puzzle.streak;
        const nextScore = prev.score + 80 + Math.min(80, streak * 15);
        const nextState = { ...prev, puzzle: res.puzzle, score: nextScore };
        activeMiniGameRef.current = nextState;
        setActiveMiniGame(nextState);
        if (streak >= 2) {
          soundEngine.playMatch(Math.min(4, streak));
        } else {
          soundEngine.playSelect();
        }
        triggerMatchHaptic(
          playerRef.current.preferences.hapticsEnabled,
          Math.min(4, Math.max(1, streak)),
          undefined,
          playerRef.current.preferences.hapticProfile ?? 'balanced'
        );
        if (res.puzzle.solved) {
          completeMiniGameStage(prev.levelNumber, res.puzzle, nextScore, prev.startedAtMs, prev.assistsUsed);
        }
        return;
      }
      // WRONG
      const nextState = { ...prev, puzzle: res.puzzle };
      activeMiniGameRef.current = nextState;
      setActiveMiniGame(nextState);
      soundEngine.playBlocked();
      setMgLastQuickSortWrongCatId(categoryId);
      window.setTimeout(() => {
        setMgLastQuickSortWrongCatId((cur) => (cur === categoryId ? null : cur));
      }, 480);
    },
    [completeMiniGameStage]
  );

  const handleMgShuffle = useCallback(() => {
    if (!activeMiniGame) return;
    soundEngine.unlock();
    soundEngine.playShuffle();
    if (activeMiniGame.puzzle.mode === 'TRIPLE_MATCH' && !activeMiniGame.puzzle.solved) {
      setMgHintActive(false);
      setMgHintTripleTileId(null);
      setActiveMiniGame((prev) =>
        prev && prev.puzzle.mode === 'TRIPLE_MATCH'
          ? { ...prev, puzzle: shuffleTripleBoard(prev.puzzle, prev.puzzle.moves + 1) }
          : prev
      );
      return;
    }
    setRestartCount((n) => n + 1);
    startLevel(activeMiniGame.levelNumber, undefined, true);
  }, [activeMiniGame, startLevel]);

  const handleMgHint = useCallback(() => {
    if (!activeMiniGame) return;
    soundEngine.unlock();
    soundEngine.playMiniGameClue();
    const p = activeMiniGame.puzzle;
    if (p.solved) return;
    setMgHintActive(true);
    setActiveMiniGame((prev) =>
      prev ? { ...prev, assistsUsed: prev.assistsUsed + 1 } : prev
    );
    if (p.mode === 'SLIDING_MOSAIC') {
      const optimalIdx = getSlidingMosaicHintIndex(p);
      setMgHintSlideIndex(optimalIdx);
      showBanner(
        lang === 'ar'
          ? 'تم تمييز البلاطة الأنسب للتحريك'
          : 'Highlighted the best tile to slide'
      );
    } else if (p.mode === 'PATTERN_MATRIX') {
      showBanner(
        lang === 'ar'
          ? 'تم تمييز البلاطة الصحيحة بالذهب'
          : 'Highlighted the matching answer tile'
      );
    } else if (p.mode === 'TRIPLE_MATCH') {
      const bestTileId = getTripleMatchHintTileId(p);
      setMgHintTripleTileId(bestTileId);
      showBanner(
        lang === 'ar'
          ? 'تم تمييز أفضل بلاطة لتكوين ثلاثية'
          : 'Highlighted the best tile toward a triple'
      );
    } else if (p.mode === 'SEQUENCE_LINK') {
      const nextIdx = getSequenceHintIndex(p);
      setMgHintSequenceIndex(nextIdx);
      showBanner(
        lang === 'ar'
          ? 'تم تمييز البلاطة التالية في التسلسل'
          : 'Highlighted the next tile in the sequence'
      );
    } else if (p.mode === 'QUICK_SORT') {
      const catId = getQuickSortHintCategoryId(p);
      setMgHintQuickSortCategoryId(catId);
      showBanner(
        lang === 'ar'
          ? 'تم تمييز السلة الصحيحة للبلاطة الحالية'
          : 'Highlighted the matching basket for this tile'
      );
    } else {
      const idxA = p.cards.findIndex((c) => !c.matched);
      if (idxA >= 0) {
        const idxB = p.cards.findIndex(
          (c, i) => i !== idxA && !c.matched && c.face.matchGroup === p.cards[idxA].face.matchGroup
        );
        if (idxB >= 0) {
          setMgHintMemoryIndices([idxA, idxB]);
          showBanner(
            lang === 'ar'
              ? 'تم تمييز زوج متطابق'
              : 'Highlighted a matching pair'
          );
        }
      }
    }
  }, [activeMiniGame, lang, showBanner]);

  const handleMgUndo = useCallback(() => {
    if (!activeMiniGame) return;
    soundEngine.unlock();
    soundEngine.playUndo();
    const p = activeMiniGame.puzzle;
    if (p.mode === 'SLIDING_MOSAIC') {
      const res = undoSlidingTile(p);
      if (res.undone) {
        setMgHintActive(false);
        setMgHintSlideIndex(null);
        setActiveMiniGame((prev) => (prev ? { ...prev, puzzle: res.puzzle } : prev));
      }
    } else if (p.mode === 'TRIPLE_MATCH') {
      const res = undoTripleMove(p);
      if (res.undone) {
        setMgHintActive(false);
        setMgHintTripleTileId(null);
        setMgLastClearedTripleFaceId(null);
        setActiveMiniGame((prev) => (prev ? { ...prev, puzzle: res.puzzle } : prev));
      }
    } else if (p.mode === 'SEQUENCE_LINK') {
      const res = undoSequenceStep(p);
      if (res.undone) {
        setMgHintActive(false);
        setMgHintSequenceIndex(null);
        setActiveMiniGame((prev) => (prev ? { ...prev, puzzle: res.puzzle } : prev));
      }
    } else if (p.mode === 'QUICK_SORT') {
      const res = undoQuickSort(p);
      if (res.undone) {
        setMgHintActive(false);
        setMgHintQuickSortCategoryId(null);
        setActiveMiniGame((prev) => (prev ? { ...prev, puzzle: res.puzzle } : prev));
      }
    } else if (p.mode === 'PATTERN_MATRIX' && p.wrongChoiceIds.length > 0) {
      setActiveMiniGame((prev) =>
        prev && prev.puzzle.mode === 'PATTERN_MATRIX'
          ? { ...prev, puzzle: { ...prev.puzzle, wrongChoiceIds: [] } }
          : prev
      );
    } else if (p.mode === 'MEMORY_SANCTUARY' && p.openIndices.length > 0) {
      setActiveMiniGame((prev) =>
        prev && prev.puzzle.mode === 'MEMORY_SANCTUARY'
          ? { ...prev, puzzle: clearMemoryMismatch(prev.puzzle) }
          : prev
      );
    }
  }, [activeMiniGame]);

  const handleRepairLostStreak = useCallback(() => {
    const nowMs = Date.now();
    const res = restoreLostStreak(playerRef.current, nowMs);
    if (!res.applied) {
      soundEngine.playBlocked();
      if (res.cost > 0) {
        showBanner(
          t.streakInsufficientGems.replace(
            '{n}',
            formatLocalizedNumber(res.cost, lang)
          )
        );
      }
      return;
    }
    soundEngine.unlock();
    soundEngine.playGemDrop();
    setPlayer((prev) => {
      const r = restoreLostStreak(prev, nowMs);
      return r.applied ? r.state : prev;
    });
    setLostStreakBannerDismissed(true);
    showBanner(
      t.streakRestoredBanner.replace(
        '{n}',
        formatLocalizedNumber(res.restoredDays, lang)
      )
    );
    if (cloudUser) {
      void saveProgressToCloud(cloudUser, res.state).catch(() => {
        // Ignore offline cloud errors gracefully
      });
    }
  }, [
    cloudUser,
    lang,
    showBanner,
    t.streakInsufficientGems,
    t.streakRestoredBanner,
  ]);

  const handleConfirmResetLostStreak = useCallback(() => {
    const nowMs = Date.now();
    soundEngine.unlock();
    soundEngine.playButtonTap();
    setPlayer((prev) => confirmResetLostStreak(prev, nowMs));
    setLostStreakBannerDismissed(true);
    showBanner(t.streakResetDoneBanner);
    if (cloudUser) {
      const nextState = confirmResetLostStreak(playerRef.current, nowMs);
      void saveProgressToCloud(cloudUser, nextState).catch(() => {
        // Ignore offline cloud errors gracefully
      });
    }
  }, [cloudUser, showBanner, t.streakResetDoneBanner]);

  const handleRestoreStreakByAd = useCallback(
    (adNonce: string) => {
      if (!adNonce) return;
      const nowMs = Date.now();
      const res = restoreLostStreakByAd(playerRef.current, nowMs);
      if (!res.applied) return;
      soundEngine.unlock();
      soundEngine.playGemDrop();
      setPlayer((prev) => {
        const r = restoreLostStreakByAd(prev, nowMs);
        return r.applied ? r.state : prev;
      });
      setLostStreakBannerDismissed(true);
      showBanner(
        t.streakRestoredBanner.replace(
          '{n}',
          formatLocalizedNumber(res.restoredDays, lang)
        )
      );
    },
    [lang, showBanner, t.streakRestoredBanner]
  );

  const handleRestoreWinStreakByAd = useCallback(
    (adNonce: string) => {
      if (!adNonce) return;
      const res = restoreLostWinStreak(playerRef.current);
      if (!res.applied) return;
      soundEngine.unlock();
      soundEngine.playGemDrop();
      setPlayer((prev) => {
        const r = restoreLostWinStreak(prev);
        return r.applied ? r.state : prev;
      });
      showBanner(
        t.winStreakRestoredBanner.replace(
          '{n}',
          formatLocalizedNumber(res.restoredWins, lang)
        )
      );
    },
    [lang, showBanner, t.winStreakRestoredBanner]
  );

  const handleOpenWinChest = useCallback((): WinStreakChestReward | null => {
    const cur = playerRef.current;
    const pending = cur.stats.pendingWinChests ?? 0;
    if (pending <= 0) return null;
    const rolled = rollAndGrantWinStreakChest(cur.economy);
    const updatedPlayer = {
      ...cur,
      economy: rolled.state,
      stats: {
        ...cur.stats,
        pendingWinChests: Math.max(0, pending - 1),
      },
    };
    playerRef.current = updatedPlayer;
    setPlayer(updatedPlayer);
    setWinChestModal({ open: true, reward: rolled.reward });
    return rolled.reward;
  }, []);

  const handleEquipChestCosmetic = useCallback((cosmeticId: string) => {
    setPlayer((prev) => ({
      ...prev,
      economy: equipCosmetic(prev.economy, cosmeticId),
    }));
  }, []);

  const handleApplyTilePack = useCallback((pack: TileMaterialPack) => {
    setPlayer((prev) => {
      const owned = new Set(prev.economy.ownedCosmetics ?? []);
      owned.add(pack.tileThemeId);
      owned.add(pack.effectThemeId);
      owned.add(pack.particleThemeId);
      if (pack.boardThemeId) owned.add(pack.boardThemeId);
      return {
        ...prev,
        economy: {
          ...prev.economy,
          ownedCosmetics: Array.from(owned),
          equippedTileId: pack.tileThemeId,
          equippedEffectId: pack.effectThemeId,
          equippedParticleId: pack.particleThemeId,
          ...(pack.boardThemeId ? { equippedBoardId: pack.boardThemeId } : {}),
        },
        preferences: {
          ...prev.preferences,
          activeTilePackId: pack.id,
          customTileColor: null,
          hapticProfile: pack.hapticProfile,
        },
      };
    });
  }, []);

  const handleToggleNeonTiles = useCallback(() => {
    setPlayer((prev) => {
      const isNeon = prev.economy.equippedTileId === 'tile_neon_cyber';
      const nextTileId = isNeon ? 'tile_warm_ivory' : 'tile_neon_cyber';
      const owned = new Set(prev.economy.ownedCosmetics ?? []);
      owned.add('tile_neon_cyber');
      owned.add('tile_warm_ivory');
      return {
        ...prev,
        economy: {
          ...prev.economy,
          ownedCosmetics: Array.from(owned),
          equippedTileId: nextTileId,
        },
        preferences: {
          ...prev.preferences,
          activeTilePackId: isNeon ? 'pack_ivory' : 'pack_neon',
          customTileColor: null,
        },
      };
    });
  }, []);

  const startDailyChallenge = useCallback(() => {
    const todayKey = getUtcDayKey();
    const dailySeed = getDailyChallengeSeed(todayKey);
    const levelNumber = 6;
    const generated = generateValidatedLevel(levelNumber, dailySeed);
    clearPendingBoardTimers();
    setActiveMiniGame(null);
    setStageOutroBanner(null);
    setSelectedTileId(null);
    setHintPairIds(null);
    setLockedFeedback(null);
    setRemovingIds(new Set());
    setCollisions([]);
    setScoreFlights([]);
    setJackpotWaveOrigin(null);
    setPopups([]);
    setVictoryInfo(null);
    setLossReason('NO_MOVES');
    setHubModal(null);
    setRevealedFaceDownUntil({});
    setRestartCount((n) => n + 1);
    pausedAtRef.current = null;
    soundEngine.unlock();
    soundEngine.playHomeButton();
    setPlayer((prev) => ({
      ...prev,
      activeBoard: {
        levelNumber,
        seed: dailySeed,
        blueprintId: generated.blueprintId,
        nameEn: 'Daily Challenge',
        nameAr: 'تحدّي اليوم',
        stagePlan: generated.stagePlan,
        tiles: generated.tiles,
        initialTiles: generated.tiles,
        trayTiles: [],
        moveHistory: [],
        score: 0,
        baseScoreTotal: 0,
        comboBonusTotal: 0,
        specialBonusTotal: 0,
        doubleScoreUntilMs: null,
        claimedSpecialKeys: [],
        shufflesUsedThisLevel: 0,
        combo: createInitialComboState(),
        elapsedActiveSeconds: 0,
        gemsDroppedThisLevel: 0,
        assistsUsedThisLevel: 0,
        metrics: generated.metrics,
        isDailyChallenge: true,
        dailyChallengeDateKey: todayKey,
      },
      stats: {
        ...prev.stats,
        levelsAttempted: prev.stats.levelsAttempted + 1,
      },
    }));
    setPhase('PLAYING');
    triggerStageBanner(
      levelNumber,
      t.dailyChallenge,
      generated.tiles.length,
      generated.stagePlan
    );
  }, [clearPendingBoardTimers, t.dailyChallenge, triggerStageBanner]);

  const handleTriggerPreviewEffect = useCallback(
    (item: ReturnType<typeof getCosmeticById>) => {
      const livePlayer = playerRef.current;
      if (livePlayer.preferences.reducedMotion) return;
      const nowMs = Date.now();
      const vw = typeof window !== 'undefined' ? window.innerWidth : 400;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
      const cx = Math.round(vw / 2);
      const cy = Math.round(vh * 0.42);
      const w = 54;
      const h = 72;
      const activeTileMeta =
        item.category === 'TILE'
          ? item
          : getCosmeticById(livePlayer.economy.equippedTileId);
      const activeEffectMeta =
        item.category === 'MATCH_EFFECT'
          ? item
          : getCosmeticById(livePlayer.economy.equippedEffectId);
      const activeParticleMeta =
        item.category === 'PARTICLE_EFFECT'
          ? item
          : getCosmeticById(livePlayer.economy.equippedParticleId);
      const sampleFaceA = {
        id: 'FLOWER_1',
        suit: 'FLOWER' as const,
        rank: 1,
        matchGroup: 'FLOWER_1',
        labelEn: 'Water Lotus',
        labelAr: 'زهرة اللوتس',
        cornerCode: 'LT',
      };
      const collisionId = `preview_col_${nowMs}_${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      setCollisions((prev) => [
        ...prev,
        {
          id: collisionId,
          tileA: {
            id: 'pv_a',
            face: sampleFaceA,
            x: 0,
            y: 0,
            z: 0,
            removed: false,
          },
          tileB: {
            id: 'pv_b',
            face: sampleFaceA,
            x: 4,
            y: 0,
            z: 0,
            removed: false,
          },
          rectA: { left: cx - 78, top: cy - h / 2, width: w, height: h },
          rectB: { left: cx + 24, top: cy - h / 2, width: w, height: h },
          effectColor: activeEffectMeta.effectColor ?? '#F5C451',
          particleColor: activeParticleMeta.effectColor ?? '#FDE047',
          particleShape: activeParticleMeta.particleShape ?? 'SPARK',
          tileFaceBg: activeTileMeta.tileFaceBg ?? '#FFFFFF',
          tileSideBg: activeTileMeta.tileSideBg ?? '#BAC8D0',
          tileBorderColor: activeTileMeta.tileBorderColor ?? '#E2EAEB',
          tileInkPrimary: activeTileMeta.tileInkPrimary ?? '#111827',
          isDefaultIvory: activeTileMeta.id === 'tile_warm_ivory',
          comboCount: 3,
        },
      ]);
      window.setTimeout(() => {
        setCollisions((prev) => prev.filter((c) => c.id !== collisionId));
      }, 1520);
    },
    []
  );

  const handleSignInGoogle = useCallback(async () => {
    setCloudSyncing(true);
    setCloudStatusMessage(null);
    try {
      await signInWithGoogleAccount();
    } catch {
      setCloudStatusMessage(t.cloudSyncError);
      setCloudSyncing(false);
    }
  }, [t.cloudSyncError]);

  const handleSignOutGoogle = useCallback(async () => {
    setCloudSyncing(true);
    try {
      await signOutGoogleAccount();
      setCloudStatusMessage(null);
    } finally {
      setCloudSyncing(false);
    }
  }, []);

  const handleCloudSyncNow = useCallback(async () => {
    if (!cloudUser) return;
    setCloudSyncing(true);
    setCloudStatusMessage(null);
    try {
      const cloudRecord = await loadProgressFromCloud(cloudUser);
      const merged = cloudRecord
        ? mergeCloudProgress(playerRef.current, cloudRecord)
        : playerRef.current;
      if (cloudRecord) {
        setPlayer(merged);
      }
      await saveProgressToCloud(cloudUser, merged);
      setCloudStatusMessage(t.cloudSyncedSuccess);
    } catch {
      setCloudStatusMessage(t.cloudSyncError);
    } finally {
      setCloudSyncing(false);
    }
  }, [cloudUser, t.cloudSyncError, t.cloudSyncedSuccess]);

  const handleGrantAssistAd = useCallback(
    (adNonce: string, verifiedAssistType?: 'SHUFFLE' | 'HINT' | 'UNDO') => {
      if (!rewardedAssistTarget || !adNonce) return;
      if (verifiedAssistType && verifiedAssistType !== rewardedAssistTarget) return;
      const target = rewardedAssistTarget;
      const txKey = `assist_ad_${adNonce}`;
      if (playerRef.current.economy.processedTxIds.includes(txKey)) {
        setRewardedAssistTarget(null);
        return;
      }

      setPlayer((prev) => {
        const res = grantVerifiedAdAssist(prev.economy, target, adNonce, 1);
        if (!res.applied) return prev;
        return {
          ...prev,
          economy: res.state,
        };
      });
      setRewardedAssistTarget(null);
      soundEngine.playGemDrop();
      showBanner(t.assistRefillGranted);
    },
    [rewardedAssistTarget, showBanner, t.assistRefillGranted]
  );

  const handleRescueLossByAd = useCallback(
    (adNonce: string) => {
      if (!adNonce) return;
      const txKey = `assist_ad_${adNonce}`;
      if (playerRef.current.economy.processedTxIds.includes(txKey)) return;

      if (deadEndTimerRef.current !== null) {
        window.clearTimeout(deadEndTimerRef.current);
        deadEndTimerRef.current = null;
      }
      pendingEndTransitionRef.current = false;
      queuedTileTapIdsRef.current.clear();

      if (lossReason === 'TRAY_FULL') {
        soundEngine.playGemDrop();
        setSelectedTileId(null);
        setHintPairIds(null);
        setLockedFeedback(null);
        setPlayer((prev) => {
          const active = prev.activeBoard;
          const res = grantVerifiedAdAssist(
            prev.economy,
            'RESCUE_BUNDLE',
            adNonce,
            1
          );
          if (!res.applied) return prev;
          const rescuedEconomy = res.state;
          if (!active) {
            return { ...prev, economy: rescuedEconomy };
          }
          const currentTray = active.trayTiles ?? [];
          const lastMove = active.moveHistory[active.moveHistory.length - 1];
          let nextTiles = active.tiles;
          let nextTray = currentTray;
          let nextHistory = active.moveHistory;

          if (lastMove?.kind === 'TRAY_PICK') {
            nextTiles = active.tiles.map((bt) =>
              bt.id === lastMove.tileAId ? { ...bt, removed: false } : bt
            );
            nextTray = currentTray.filter((tr) => tr.id !== lastMove.tileAId);
            nextHistory = active.moveHistory.slice(0, -1);
          } else if (currentTray.length > 0) {
            const popped = currentTray[currentTray.length - 1];
            nextTiles = active.tiles.map((bt) =>
              bt.id === popped.id ? { ...bt, removed: false } : bt
            );
            nextTray = currentTray.slice(0, -1);
          }

          return {
            ...prev,
            economy: rescuedEconomy,
            activeBoard: {
              ...active,
              tiles: nextTiles,
              trayTiles: nextTray,
              moveHistory: nextHistory,
              assistsUsedThisLevel: active.assistsUsedThisLevel + 1,
            },
          };
        });
        setLossReason('NO_MOVES');
        setPhase('PLAYING');
        showBanner(t.adRewardGranted);
        return;
      }

      // Consume the adNonce before executing the free rescue shuffle so replays are impossible
      setPlayer((prev) => {
        if (prev.economy.processedTxIds.includes(txKey)) return prev;
        return {
          ...prev,
          economy: {
            ...prev.economy,
            processedTxIds: [...prev.economy.processedTxIds.slice(-499), txKey],
          },
        };
      });
      handleShuffle(true);
    },
    [handleShuffle, lossReason, showBanner, t.adRewardGranted]
  );

  const activeBoard = player.activeBoard;
  const activeTray = activeBoard?.trayTiles ?? [];
  const tilesRemaining = activeBoard
    ? activeBoard.tiles.filter((bt) => !bt.removed).length + activeTray.length
    : 0;
  const activeMatchesCompleted = useMemo(
    () => (activeBoard ? getMatchesCompleted(activeBoard.tiles, activeTray) : 0),
    [activeBoard, activeTray]
  );
  const activeStagePlan = useMemo(
    () =>
      activeBoard
        ? getStagePlanForLevel(activeBoard.levelNumber, activeBoard.stagePlan)
        : 'CLASSIC_SANCTUARY',
    [activeBoard]
  );
  const activeHasCelestialTiles = useMemo(
    () =>
      Boolean(
        activeBoard?.tiles.some((bt) => !bt.removed && Boolean(bt.celestialPhase))
      ),
    [activeBoard]
  );
  const hasAnyHint = useMemo(() => {
    if (!activeBoard) return false;
    const selectable = getSelectableTileIds(activeBoard.tiles, {
      matchesCompleted: activeMatchesCompleted,
    });
    const free = activeBoard.tiles.filter((bt) => !bt.removed && selectable.has(bt.id));
    if (free.some((fb) => activeTray.some((tr) => doFacesMatch(tr, fb)))) {
      return true;
    }
    return (
      findLegalMoves(activeBoard.tiles, {
        matchesCompleted: activeMatchesCompleted,
      }).length > 0
    );
  }, [activeBoard, activeMatchesCompleted, activeTray]);

  const { dailyReadyCount, weeklyReadyCount, tasksReadyCount } = useMemo(() => {
    const timedBucket = player.timedTasks ?? player.dailyProgress;
    const dailyReady = getRotatingTimedMissions(Date.now(), 4).filter(
      (m) =>
        !timedBucket.claimedIds.includes(m.id) &&
        getMissionMetricValue(m, timedBucket) >= m.target
    ).length;
    const weeklyReady = WEEKLY_MISSIONS.filter(
      (m) =>
        !player.weeklyProgress.claimedIds.includes(m.id) &&
        getMissionMetricValue(m, player.weeklyProgress) >= m.target
    ).length;
    return {
      dailyReadyCount: dailyReady,
      weeklyReadyCount: weeklyReady,
      tasksReadyCount: dailyReady + weeklyReady,
    };
  }, [player.timedTasks, player.dailyProgress, player.weeklyProgress]);

  const motionDuration = player.preferences.reducedMotion ? 0 : 0.38;

  const highestUnlockedLevel = useMemo(() => {
    const maxCompleted =
      player.stats.completedLevels.length > 0
        ? Math.max(...player.stats.completedLevels)
        : 0;
    return Math.max(1, player.currentLevelNumber, maxCompleted + 1);
  }, [player.currentLevelNumber, player.stats.completedLevels]);

  const hasResumableTitleBoard = Boolean(
    activeBoard &&
      tilesRemaining > 0 &&
      (activeBoard.trayTiles?.length ?? 0) < 4 &&
      activeBoard.levelNumber >= highestUnlockedLevel
  );

  const mergedGlobalLeaderboard = useMemo(
    () => mergeGlobalLeaderboardEntries(globalLeaderboardRaw, player, cloudUser),
    [cloudUser, globalLeaderboardRaw, player]
  );

  const myGlobalRank = useMemo(() => {
    const idx = mergedGlobalLeaderboard.findIndex((e) => e.isCurrentUser);
    return idx >= 0 ? idx + 1 : null;
  }, [mergedGlobalLeaderboard]);

  const stageChampionsByLevel = useMemo(
    () => groupStageChampionsSummary(stageChampionsRaw, player, cloudUser),
    [cloudUser, player, stageChampionsRaw]
  );

  const handleSplashComplete = useCallback(() => {
    setShowLaunchSplash(false);
  }, []);

  const showPersistentMenuWallpaper =
    phase === 'TITLE_MENU' || phase === 'LEVEL_SELECT';

  return (
    <div className="fixed inset-0 w-full h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#06251D] text-[#F4EFE4] flex flex-col">
      {/* Persistent Single-Mount Wallpaper Layer (never unmounts or flashes blank tiles between Home & Level Select) */}
      {showPersistentMenuWallpaper && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
          style={{
            background:
              activeHomeWallpaper.boardGradient ||
              'radial-gradient(circle at 50% 38%, #12563B 0%, #093524 46%, #051D13 100%)',
            contain: 'strict',
          }}
        >
          <img
            key={`persistent-home-wp-${activeHomeWallpaper.id}`}
            src={activeHomeWallpaper.boardImage || EMERALD_BACKDROP_IMAGE}
            alt=""
            decoding="sync"
            loading="eager"
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover opacity-78 ${
              !player.preferences.reducedMotion &&
              activeHomeWallpaper.motionEffect === 'ROTATE_180'
                ? 'animate-bg-rotate-180'
                : !player.preferences.reducedMotion &&
                    activeHomeWallpaper.motionEffect === 'PAN_SWAY'
                  ? 'animate-bg-pan-sway'
                  : !player.preferences.reducedMotion &&
                      activeHomeWallpaper.motionEffect === 'BREATHE_DRIFT'
                    ? 'animate-bg-breathe-drift'
                    : ''
            }`}
          />
        </div>
      )}

      <AnimatePresence>
        {showLaunchSplash && (
          <SplashIntro
            t={t}
            reducedMotion={player.preferences.reducedMotion}
            isReady={bootReady}
            onComplete={handleSplashComplete}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {phase === 'TITLE_MENU' ? (
          <motion.div
            key="screen-title"
            initial={player.preferences.reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={player.preferences.reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: player.preferences.reducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full h-full flex flex-col"
          >
            <TitleScreen
              t={t}
              lang={lang}
              currentLevelNumber={
                hasResumableTitleBoard && activeBoard
                  ? activeBoard.levelNumber
                  : highestUnlockedLevel
              }
              hasActiveBoard={hasResumableTitleBoard}
              gems={player.economy.gems}
              streakDays={player.stats.streakDays}
              lostStreakDays={player.stats.lostStreakDays ?? null}
              lostStreakBannerDismissed={lostStreakBannerDismissed}
              claimableStreakCount={claimableStreakCount}
              economy={player.economy}
              homeWallpaper={activeHomeWallpaper}
              timedTasks={player.timedTasks ?? player.dailyProgress}
              weeklyTasks={player.weeklyProgress}
              reducedMotion={player.preferences.reducedMotion}
              graphicsQuality={player.preferences.graphicsQuality ?? 'HIGH'}
              targetFps={player.preferences.targetFps ?? 60}
              cloudUser={cloudUser}
              cloudSyncing={cloudSyncing}
              globalLeaderboardTop3={mergedGlobalLeaderboard.slice(0, 3)}
              myGlobalRank={myGlobalRank}
              onStartOrContinue={handleStartOrContinue}
              onOpenLevels={() => setHubModal('LEVELS')}
              onOpenLeaderboard={(tab, stg) => openLeaderboard(tab, stg)}
              onOpenStore={() => {
                setStoreInitialTab('COSMETICS');
                setHubModal('STORE');
              }}
              onOpenStreak={() => setHubModal('STREAK')}
              onRepairLostStreak={handleRepairLostStreak}
              onDismissLostStreakBanner={() => setLostStreakBannerDismissed(true)}
              onConfirmResetLostStreak={handleConfirmResetLostStreak}
              dailyReadyCount={dailyReadyCount}
              weeklyReadyCount={weeklyReadyCount}
              onOpenMissions={(tab = 'DAILY') => {
                setMissionsInitialTab(tab);
                setHubModal('MISSIONS');
              }}
              onOpenDailyGift={handleOpenDailyGift}
              onClaimMission={handleClaimMission}
              onOpenProfile={() => setHubModal('PROFILE')}
              onOpenSettings={(tab = 'GENERAL') => {
                setSettingsInitialTab(tab);
                setHubModal('SETTINGS');
              }}
              onOpenTilePacks={() => {
                setStoreInitialTab('TILE_PACKS');
                setHubModal('TILE_PACKS');
              }}
              onOpenSanctuary={() => setHubModal('SANCTUARY')}
              sanctuaryClaimableCount={claimableSanctuaryCount}
              onOpenOnboarding={() => {
                setPendingStartLevelAfterTutorial(null);
                setHubModal('ONBOARDING');
              }}
              dailyChallengeDoneToday={
                player.stats.lastDailyChallengeDate === getUtcDayKey()
              }
              onStartDailyChallenge={startDailyChallenge}
              winStreakCount={player.stats.winStreakCount ?? 0}
              lastLostWinStreak={player.stats.lastLostWinStreak ?? null}
              pendingWinChests={player.stats.pendingWinChests ?? 0}
              onOpenWinChest={() => setWinChestModal({ open: true, reward: null })}
              onRestoreStreakByAd={handleRestoreStreakByAd}
              onRestoreWinStreakByAd={handleRestoreWinStreakByAd}
              isNeonTheme={activeTileTheme.id === 'tile_neon_cyber'}
              hideWallpaper
              onToggleLanguage={() =>
                setPlayer((prev) => ({
                  ...prev,
                  preferences: {
                    ...prev.preferences,
                    language: getNextLanguage(prev.preferences.language),
                  },
                }))
              }
            />
          </motion.div>
        ) : phase === 'LEVEL_SELECT' ? (
          <motion.div
            key="screen-level-select"
            initial={player.preferences.reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={player.preferences.reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: player.preferences.reducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full h-full flex flex-col"
          >
            <LevelSelectScreen
              t={t}
              lang={lang}
              player={player}
              homeWallpaper={activeHomeWallpaper}
              highestUnlockedLevel={highestUnlockedLevel}
              stageChampionsByLevel={stageChampionsByLevel}
              onSelectLevel={handlePlaySelectedLevel}
              onOpenStageRanking={(lv) => openLeaderboard('STAGE', lv)}
              onOpenDailyGift={handleOpenDailyGift}
              onBack={() => setPhase('TITLE_MENU')}
              hideWallpaper
            />
          </motion.div>
        ) : (
          <motion.div
            key="screen-gameplay"
            initial={player.preferences.reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={player.preferences.reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: player.preferences.reducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex-1 min-h-0 w-full h-full flex flex-col overflow-hidden"
            style={{
              background:
                activeBackgroundTheme.id !== 'bg_emerald_canopy'
                  ? activeBackgroundTheme.boardGradient
                  : activeBoardTheme.boardGradient ??
                    'linear-gradient(180deg, #052019 0%, #0D5647 48%, #0E6352 100%)',
            }}
          >
            {/* Equipped In-Game Wallpaper Layer */}
            {activeBackgroundTheme.id !== 'bg_emerald_canopy' &&
              activeBackgroundTheme.boardImage && (
                <img
                  decoding="sync"
                  loading="eager"
                  src={activeBackgroundTheme.boardImage}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none select-none ${
                    activeBackgroundTheme.id === 'bg_dark_moss_slate' ? 'scale-105' : ''
                  }`}
                />
              )}

            {/* Seamless Emerald Botanical Backdrop + Lotus Leaf Edge Accents */}
            {activeBoardTheme.id === 'board_emerald_botanical' &&
              activeBackgroundTheme.id === 'bg_emerald_canopy' && (
                <>
                  <img
                    decoding="sync"
                    loading="eager"
                    src={EMERALD_BACKDROP_IMAGE}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-55 mix-blend-soft-light pointer-events-none select-none"
                  />
                  <svg
                    viewBox="0 0 400 800"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-45"
                  >
                    <circle cx="-18" cy="390" r="105" fill="#1B7A54" />
                    <circle cx="-18" cy="390" r="92" fill="none" stroke="#36A171" strokeWidth="1.5" strokeOpacity="0.45" />
                    <circle cx="385" cy="740" r="145" fill="#1A7D56" />
                    <circle cx="385" cy="740" r="128" fill="none" stroke="#42B582" strokeWidth="1.8" strokeOpacity="0.4" />
                    <path d="M385 740 L270 675 M385 740 L315 620 M385 740 L385 605 M385 740 L250 740" stroke="#42B582" strokeWidth="1.3" strokeOpacity="0.35" />
                  </svg>
                </>
              )}

            {activeMiniGame && !activeBoard && (() => {
              const mgRemaining =
                activeMiniGame.puzzle.mode === 'SLIDING_MOSAIC'
                  ? activeMiniGame.puzzle.cells.filter((v, idx) => v !== null && v !== idx).length
                  : activeMiniGame.puzzle.mode === 'MEMORY_SANCTUARY'
                    ? activeMiniGame.puzzle.cards.filter((c) => !c.matched).length
                    : activeMiniGame.puzzle.mode === 'TRIPLE_MATCH'
                      ? activeMiniGame.puzzle.boardTiles.filter((t) => !t.removed).length
                      : activeMiniGame.puzzle.mode === 'SEQUENCE_LINK'
                        ? activeMiniGame.puzzle.rounds.length - activeMiniGame.puzzle.currentRoundIndex - (activeMiniGame.puzzle.solved ? 1 : 0)
                        : activeMiniGame.puzzle.mode === 'QUICK_SORT'
                          ? Math.max(0, activeMiniGame.puzzle.queue.length - activeMiniGame.puzzle.currentIndex)
                          : activeMiniGame.puzzle.solved
                            ? 0
                            : 1;
              const mgTotal =
                activeMiniGame.puzzle.mode === 'SLIDING_MOSAIC'
                  ? 8
                  : activeMiniGame.puzzle.mode === 'MEMORY_SANCTUARY'
                    ? activeMiniGame.puzzle.cards.length
                    : activeMiniGame.puzzle.mode === 'TRIPLE_MATCH'
                      ? activeMiniGame.puzzle.totalTriples * 3
                      : activeMiniGame.puzzle.mode === 'SEQUENCE_LINK'
                        ? activeMiniGame.puzzle.rounds.length
                        : activeMiniGame.puzzle.mode === 'QUICK_SORT'
                          ? activeMiniGame.puzzle.queue.length
                          : 9;
              const mgCanUndo =
                activeMiniGame.puzzle.mode === 'SLIDING_MOSAIC'
                  ? activeMiniGame.puzzle.history.length > 0
                  : activeMiniGame.puzzle.mode === 'TRIPLE_MATCH'
                    ? activeMiniGame.puzzle.history.length > 0
                    : activeMiniGame.puzzle.mode === 'SEQUENCE_LINK'
                      ? activeMiniGame.puzzle.stepIndex > 0
                      : activeMiniGame.puzzle.mode === 'QUICK_SORT'
                        ? activeMiniGame.puzzle.history.length > 0
                        : activeMiniGame.puzzle.mode === 'PATTERN_MATRIX'
                          ? activeMiniGame.puzzle.wrongChoiceIds.length > 0
                          : activeMiniGame.puzzle.openIndices.length > 0;

              return (
                <>
                  <GameplayHud
                    t={t}
                    lang={lang}
                    levelNumber={activeMiniGame.levelNumber}
                    stagePlan="CLASSIC_SANCTUARY"
                    tilesRemaining={mgRemaining}
                    totalTiles={mgTotal}
                    score={activeMiniGame.score}
                    combo={createInitialComboState()}
                    comboFraction={0}
                    doubleScoreSecondsLeft={0}
                    trayTiles={[]}
                    showTray={false}
                    soundEnabled={player.preferences.soundEnabled}
                    musicEnabled={player.preferences.musicEnabled}
                    reducedMotion={player.preferences.reducedMotion}
                    feedbackBanner={feedbackBanner}
                    tasksReadyCount={tasksReadyCount}
                    onToggleSound={() => {
                      soundEngine.unlock();
                      setPlayer((prev) => ({
                        ...prev,
                        preferences: {
                          ...prev.preferences,
                          soundEnabled: !prev.preferences.soundEnabled,
                        },
                      }));
                    }}
                    onToggleMusic={() => {
                      soundEngine.unlock();
                      setPlayer((prev) => ({
                        ...prev,
                        preferences: {
                          ...prev.preferences,
                          musicEnabled: !prev.preferences.musicEnabled,
                        },
                      }));
                    }}
                    onPause={handlePause}
                    onOpenTasks={() => {
                      soundEngine.unlock();
                      soundEngine.playButtonTap();
                      setHubModal('MISSIONS');
                    }}
                    onOpenStageGuide={() => {
                      soundEngine.unlock();
                      soundEngine.playButtonTap();
                      const meta = getMiniGameStageMeta(activeMiniGame.puzzle.mode);
                      showBanner(lang === 'ar' ? meta.descAr : meta.descEn);
                    }}
                  />

                  <div className="relative z-10 flex-1 min-h-0 w-full max-w-[1100px] mx-auto flex flex-col overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`mg-stage-${activeMiniGame.levelNumber}-${activeMiniGame.puzzle.puzzleId}-${restartCount}`}
                        initial={
                          player.preferences.reducedMotion
                            ? false
                            : { opacity: 0, scale: 0.96, y: 14 }
                        }
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={
                          player.preferences.reducedMotion
                            ? undefined
                            : { opacity: 0, scale: 1.03, y: -12 }
                        }
                        transition={{ duration: motionDuration, ease: [0.22, 1, 0.36, 1] }}
                        className="w-full h-full flex-1 min-h-0 flex flex-col"
                      >
                        <MiniGameStageBoard
                          t={t}
                          lang={lang}
                          puzzle={activeMiniGame.puzzle}
                          reducedMotion={player.preferences.reducedMotion}
                          hintActive={mgHintActive}
                          hintTargetTileId={
                            activeMiniGame.puzzle.mode === 'PATTERN_MATRIX'
                              ? activeMiniGame.puzzle.answerFace.id
                              : null
                          }
                          hintSlideIndex={mgHintSlideIndex}
                          hintMemoryIndices={mgHintMemoryIndices}
                          hintTripleTileId={mgHintTripleTileId}
                          hintSequenceIndex={mgHintSequenceIndex}
                          hintQuickSortCategoryId={mgHintQuickSortCategoryId}
                          lastLandedHomeVal={mgLastLandedHomeVal}
                          lastWrongChoiceId={mgLastWrongChoiceId}
                          lastMatchedMemoryIndices={mgLastMatchedMemoryIndices}
                          lastClearedTripleFaceId={mgLastClearedTripleFaceId}
                          lastSequenceOutcome={mgLastSequenceOutcome}
                          lastSequenceTapIdx={mgLastSequenceTapIdx}
                          lastQuickSortWrongCatId={mgLastQuickSortWrongCatId}
                          stageDealKey={`${activeMiniGame.levelNumber}-${activeMiniGame.puzzle.puzzleId}-${restartCount}`}
                          onAnswerPattern={handleMgAnswerPattern}
                          onSlideTile={handleMgSlideTile}
                          onFlipMemoryCard={handleMgFlipMemoryCard}
                          onPickTripleTile={handleMgPickTripleTile}
                          onUndoTripleMove={handleMgUndo}
                          onTapSequenceTile={handleMgTapSequenceTile}
                          onSortQuickTile={handleMgSortQuickTile}
                        />
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <BottomCircularControls
                    t={t}
                    lang={lang}
                    shufflesRemaining={1}
                    hintsRemaining={1}
                    undosRemaining={1}
                    hasAnyHint={!activeMiniGame.puzzle.solved}
                    canUndoMove={mgCanUndo}
                    onShuffle={handleMgShuffle}
                    onHint={handleMgHint}
                    onUndo={handleMgUndo}
                    onRequestAssistAd={() => {}}
                    showBadges={false}
                  />
                </>
              );
            })()}

            {activeBoard && (
              <>
                <GameplayHud
                  t={t}
                  lang={lang}
                  levelNumber={activeBoard.levelNumber}
                  stagePlan={activeStagePlan}
                  matchesCompleted={activeMatchesCompleted}
                  hasCelestialTiles={activeHasCelestialTiles}
                  boardTiles={activeBoard.tiles}
                  tilesRemaining={tilesRemaining}
                  totalTiles={activeBoard.tiles.length}
                  score={activeBoard.score}
                  combo={activeBoard.combo}
                  comboFraction={comboFraction}
                  doubleScoreSecondsLeft={doubleScoreSecondsLeft}
                  trayTiles={activeTray}
                  hintPairIds={hintPairIds}
                  soundEnabled={player.preferences.soundEnabled}
                  musicEnabled={player.preferences.musicEnabled}
                  reducedMotion={player.preferences.reducedMotion}
                  feedbackBanner={feedbackBanner}
                  tasksReadyCount={tasksReadyCount}
                  onToggleSound={() => {
                    soundEngine.unlock();
                    setPlayer((prev) => ({
                      ...prev,
                      preferences: {
                        ...prev.preferences,
                        soundEnabled: !prev.preferences.soundEnabled,
                      },
                    }));
                  }}
                  onToggleMusic={() => {
                    soundEngine.unlock();
                    setPlayer((prev) => ({
                      ...prev,
                      preferences: {
                        ...prev.preferences,
                        musicEnabled: !prev.preferences.musicEnabled,
                      },
                    }));
                  }}
                  onPause={handlePause}
                  onOpenTasks={() => {
                    soundEngine.unlock();
                    soundEngine.playButtonTap();
                    setHubModal('MISSIONS');
                  }}
                  onOpenStageGuide={() => {
                    soundEngine.unlock();
                    soundEngine.playButtonTap();
                    setFirstTimeGuide({
                      levelNumber: activeBoard.levelNumber,
                      stagePlan: activeStagePlan,
                      difficulty: activeBoard.metrics.estimatedTier,
                      isReview: true,
                    });
                  }}
                  tileTheme={activeTileTheme}
                  activeTilePackId={player.preferences.activeTilePackId ?? null}
                  customTileColor={player.preferences.customTileColor ?? null}
                />

                <div className="relative z-10 flex-1 min-h-0 w-full max-w-[1100px] mx-auto flex flex-col overflow-hidden">
                  <AmbientParticles
                    variant={
                      activeTileTheme.id === 'tile_neon_cyber' ? 'neon' : 'emerald'
                    }
                    reducedMotion={player.preferences.reducedMotion}
                    density="board"
                    graphicsQuality={player.preferences.graphicsQuality ?? 'HIGH'}
                    targetFps={player.preferences.targetFps ?? 60}
                  />
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`stage-${activeBoard.levelNumber}-${activeBoard.seed}-${restartCount}`}
                      initial={
                        player.preferences.reducedMotion
                          ? false
                          : { opacity: 0, scale: 0.96, y: 14 }
                      }
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={
                        player.preferences.reducedMotion
                          ? undefined
                          : { opacity: 0, scale: 1.03, y: -12 }
                      }
                      transition={{ duration: motionDuration, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full h-full flex-1 min-h-0 flex flex-col"
                    >
                      <MahjongBoard
                        tiles={activeBoard.tiles}
                        matchesCompleted={activeMatchesCompleted}
                        selectedTileId={selectedTileId}
                        hintPairIds={hintPairIds}
                        shakeTileId={shakeTileId}
                        lockedFeedback={lockedFeedback}
                        removingIds={removingIds}
                        popups={popups}
                        shufflePulse={shufflePulse}
                        stageDealKey={`${activeBoard.levelNumber}-${activeBoard.seed}-${restartCount}`}
                        comboCount={activeBoard.combo.count}
                        doubleScoreActive={doubleScoreSecondsLeft > 0}
                        revealedFaceDownUntil={revealedFaceDownUntil}
                        boardNowMs={boardNowMs}
                        boardTheme={activeBoardTheme}
                        tileTheme={activeTileTheme}
                        effectTheme={activeEffectTheme}
                        highlightFreeTiles={player.preferences.highlightFreeTiles}
                        highFocusMode={Boolean(player.preferences.highFocusMode)}
                        largeHighContrastTiles={Boolean(
                          player.preferences.largeHighContrastTiles
                        )}
                        activeTilePackId={player.preferences.activeTilePackId ?? null}
                        customTileColor={player.preferences.customTileColor ?? null}
                        showTileCodes={player.preferences.showTileCodes}
                        reducedMotion={player.preferences.reducedMotion}
                        boardShaking={boardShaking}
                        onTileClick={handleTileClick}
                      />
                    </motion.div>
                  </AnimatePresence>

                </div>

                {/* 2-Second Stage Start Entrance Showcase */}
                <AnimatePresence>
                  {stageTransitionBanner && (
                    <motion.div
                      key={`banner-start-${stageTransitionBanner.levelNumber}-${restartCount}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.48 }}
                      className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center p-4"
                    >
                      <motion.div
                        initial={{ opacity: 0, scale: 0.86, y: 16 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 1.06, y: -12 }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        className="relative w-full max-w-xs sm:max-w-sm rounded-2xl bg-[#072216]/96 border border-[#F5C451]/60 px-6 py-5 shadow-[0_18px_50px_rgba(0,0,0,0.65)] text-center overflow-hidden"
                      >
                        <motion.div
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: [0.6, 1.15, 1], opacity: 1 }}
                          transition={{ duration: 0.9, ease: 'easeOut' }}
                          className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#D4AF37]/20 border border-[#F5C451]/55 text-[#F5C451] mb-2"
                        >
                          <Sparkles className="w-5 h-5" />
                        </motion.div>
                        <div className="text-[11px] font-mono-tabular uppercase tracking-widest text-[#F5C451]">
                          {t.stageTransitionEntering}{' '}
                          {formatLocalizedNumber(stageTransitionBanner.levelNumber, lang)}
                        </div>
                        <div className="font-display text-2xl font-semibold text-[#FDFBF4] mt-0.5">
                          {stageTransitionBanner.label}
                        </div>
                        {(() => {
                          const planMeta = getStagePlanMeta(
                            stageTransitionBanner.stagePlan,
                            t
                          );
                          const isUnlockStage =
                            stageTransitionBanner.levelNumber > 1 &&
                            getStagePlanUnlockLevel(stageTransitionBanner.stagePlan) ===
                              stageTransitionBanner.levelNumber;
                          return (
                            <div className="mt-1.5 space-y-0.5">
                              {isUnlockStage && (
                                <div className="text-[11px] font-bold text-[#FDE047] uppercase tracking-wide">
                                  ✦ {t.newMechanicBadge} ✦
                                </div>
                              )}
                              <div className="text-xs font-medium text-[#A7F3D0]">
                                {planMeta.name}
                                {stageTransitionBanner.tileCount > 0 && (
                                  <span className="font-mono-tabular text-[#D8F3E5]">
                                    {' · '}
                                    {formatLocalizedNumber(
                                      stageTransitionBanner.tileCount,
                                      lang
                                    )}{' '}
                                    {t.tilesLeft}
                                  </span>
                                )}
                              </div>
                              {stageTransitionBanner.stagePlan !==
                                'CLASSIC_SANCTUARY' && (
                                <div className="text-[11px] text-[#C4DBD0] leading-snug">
                                  {planMeta.desc}
                                </div>
                              )}
                            </div>
                          );
                        })()}
                        <div className="mt-4 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 2, ease: 'easeInOut' }}
                            style={{ transformOrigin: 'left center' }}
                            className="h-full bg-gradient-to-r from-[#34D399] via-[#FDE047] to-[#D4AF37]"
                          />
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <BottomCircularControls
                  t={t}
                  lang={lang}
                  shufflesRemaining={player.economy.assistance.shufflesRemaining}
                  hintsRemaining={player.economy.assistance.hintsRemaining}
                  undosRemaining={player.economy.assistance.undosRemaining}
                  hasAnyHint={hasAnyHint}
                  canUndoMove={activeBoard.moveHistory.length > 0}
                  onShuffle={() => handleShuffle(false)}
                  onHint={handleHint}
                  onUndo={handleUndo}
                  onRequestAssistAd={(assistType) => setRewardedAssistTarget(assistType)}
                />
              </>
            )}

            {/* 2-Second New 3-Star Illumination Stage Completion Finale */}
            <AnimatePresence>
              {stageOutroBanner && (
                <motion.div
                  key={`banner-end-${stageOutroBanner.levelNumber}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/68 overflow-hidden"
                >
                  {/* Rotating Golden Sunburst & Ascending Light Motes */}
                  <div
                    className="fixed left-1/2 top-1/2 w-[560px] h-[560px] rounded-full opacity-30 animate-sunburst-spin"
                    style={{
                      background:
                        'repeating-conic-gradient(from 0deg, rgba(253,224,71,0.38) 0deg 10deg, transparent 10deg 26deg)',
                      maskImage: 'radial-gradient(circle, black 10%, transparent 66%)',
                      WebkitMaskImage: 'radial-gradient(circle, black 10%, transparent 66%)',
                    }}
                  />
                  {Array.from({ length: stageOutroBanner.stars * 6 + 4 }, (_, i) => {
                    const x0 = ((i * 49) % 300) - 150;
                    const x1 = x0 + (i % 2 === 0 ? 38 : -38);
                    const y1 = -(140 + ((i * 37) % 180));
                    return (
                      <div
                        key={i}
                        className="fixed left-1/2 top-1/2 w-2 h-2 rounded-full animate-celestial-mote"
                        style={
                          {
                            backgroundColor:
                              i % 2 === 0 ? '#FDE047' : '#6EE7B7',
                            boxShadow: '0 0 10px rgba(253,224,71,0.75)',
                            '--mx0': `${x0}px`,
                            '--mx1': `${x1}px`,
                            '--my1': `${y1}px`,
                            '--mdur': `${1.7 + (i % 4) * 0.22}s`,
                            '--mdel': `${(i * 90) % 900}ms`,
                          } as React.CSSProperties
                        }
                      />
                    );
                  })}

                  <motion.div
                    initial={{ opacity: 0, scale: 0.84, y: 18 }}
                    animate={{ opacity: 1, scale: [0.84, 1.03, 1], y: 0 }}
                    exit={{ opacity: 0, scale: 1.06 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="relative w-full max-w-sm rounded-2xl bg-gradient-to-b from-[#0C2F22]/96 to-[#071D15]/96 border-2 border-[#FDE047]/80 px-6 py-6 shadow-[0_0_64px_rgba(245,196,81,0.45)] text-center overflow-hidden"
                  >
                    {/* Sequential 3-Star Illumination Arch */}
                    <div className="flex items-end justify-center gap-3.5 mb-3 pt-1">
                      {[1, 2, 3].map((slot) => {
                        const lit = slot <= stageOutroBanner.stars;
                        const isCenter = slot === 2;
                        const igniteDelay = slot === 1 ? 0.16 : slot === 2 ? 0.52 : 0.88;
                        return (
                          <div
                            key={slot}
                            className={`relative flex items-center justify-center ${
                              isCenter ? '-translate-y-2' : ''
                            }`}
                          >
                            {lit && (
                              <div
                                className="absolute left-1/2 top-1/2 w-11 h-11 rounded-full border-2 border-[#FDE047]/80 animate-star-ring"
                                style={
                                  {
                                    '--rdel': `${Math.round(igniteDelay * 1000)}ms`,
                                  } as React.CSSProperties
                                }
                              />
                            )}
                            <motion.div
                              initial={lit ? { scale: 0.35, opacity: 0.25 } : { scale: 0.9, opacity: 0.35 }}
                              animate={
                                lit
                                  ? { scale: [0.35, 1.24, 1], opacity: 1 }
                                  : { scale: 1, opacity: 0.35 }
                              }
                              transition={{
                                duration: 0.52,
                                delay: igniteDelay,
                                ease: [0.22, 1.15, 0.36, 1],
                              }}
                              className={`flex items-center justify-center rounded-2xl border ${
                                isCenter ? 'w-13 h-13' : 'w-10 h-10'
                              } ${
                                lit
                                  ? 'bg-gradient-to-br from-[#FEF08A] via-[#F5C451] to-[#D97706] border-[#FDE047] text-[#1A1407] shadow-[0_0_24px_rgba(250,204,21,0.55)]'
                                  : 'bg-[#0F2A1F] border-white/15 text-white/25'
                              }`}
                            >
                              <Star
                                className={`${isCenter ? 'w-7 h-7' : 'w-5 h-5'} ${
                                  lit ? 'fill-current' : ''
                                }`}
                              />
                            </motion.div>
                          </div>
                        );
                      })}
                    </div>

                    <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#FDE047]">
                      {t.level} {formatLocalizedNumber(stageOutroBanner.levelNumber, lang)}
                    </p>
                    <h3 className="font-display text-3xl font-bold text-[#FDFBF4] mt-1">
                      {stageOutroBanner.isJackpot
                        ? t.jackpotVictoryTitle
                        : stageOutroBanner.stars === 3
                          ? t.threeStarPerfectionTitle
                          : stageOutroBanner.stars === 2
                            ? t.twoStarMasteryTitle
                            : t.oneStarClearTitle}
                    </h3>
                    <p className="text-xs text-[#A7F3D0] mt-1">
                      {stageOutroBanner.isJackpot
                        ? t.jackpotVictorySubtitle
                        : t.stageCompleteSubtitle}
                    </p>
                    <div className="mt-4 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 2, ease: 'easeInOut' }}
                        style={{ transformOrigin: 'left center' }}
                        className="h-full bg-gradient-to-r from-[#34D399] via-[#FDE047] to-[#F59E0B]"
                      />
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            <MatchCollisionOverlay
              lang={lang}
              collisions={collisions}
              scoreFlights={scoreFlights}
              comboPraises={comboPraises}
              jackpotWaveOrigin={jackpotWaveOrigin}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Gameplay Modals */}
      {phase === 'PAUSED' && !previewItemId && (
        <PauseModal
          t={t}
          lang={lang}
          soundEnabled={player.preferences.soundEnabled}
          musicEnabled={player.preferences.musicEnabled}
          musicVolume={player.preferences.musicVolume}
          sfxVolume={player.preferences.sfxVolume}
          touchSfxPack={(player.preferences.touchSfxPack ?? 'wood') as TouchSfxPackId}
          crushSfxPack={
            (player.preferences.crushSfxPack ?? 'porcelain_shatter') as CrushSfxPackId
          }
          onToggleSound={() =>
            setPlayer((prev) => ({
              ...prev,
              preferences: {
                ...prev.preferences,
                soundEnabled: !prev.preferences.soundEnabled,
              },
            }))
          }
          onToggleMusic={() =>
            setPlayer((prev) => ({
              ...prev,
              preferences: {
                ...prev.preferences,
                musicEnabled: !prev.preferences.musicEnabled,
              },
            }))
          }
          onChangeMusicVolume={(val) =>
            setPlayer((prev) => ({
              ...prev,
              preferences: {
                ...prev.preferences,
                musicVolume: val,
              },
            }))
          }
          onChangeSfxVolume={(val) =>
            setPlayer((prev) => ({
              ...prev,
              preferences: {
                ...prev.preferences,
                sfxVolume: val,
                soundEnabled: val > 0 ? true : prev.preferences.soundEnabled,
              },
            }))
          }
          onChangeTouchSfxPack={(packId) =>
            setPlayer((prev) => ({
              ...prev,
              preferences: {
                ...prev.preferences,
                touchSfxPack: packId,
                soundEnabled: true,
              },
            }))
          }
          onChangeCrushSfxPack={(packId) =>
            setPlayer((prev) => ({
              ...prev,
              preferences: {
                ...prev.preferences,
                crushSfxPack: packId,
                soundEnabled: true,
              },
            }))
          }
          onResume={handleResume}
          onRestart={restartCurrentLevel}
          onOpenRules={() => setHubModal('ONBOARDING')}
          onOpenSettings={() => setHubModal('SETTINGS')}
          onReturnStages={() => {
            clearPendingBoardTimers();
            setStageOutroBanner(null);
            setStageTransitionBanner(null);
            pausedAtRef.current = null;
            setPhase('LEVEL_SELECT');
          }}
          onReturnTitle={() => {
            clearPendingBoardTimers();
            setStageOutroBanner(null);
            setStageTransitionBanner(null);
            pausedAtRef.current = null;
            setPhase('TITLE_MENU');
          }}
        />
      )}

      {phase === 'VICTORY' && victoryInfo && (
        <VictoryModal
          t={t}
          lang={lang}
          levelNumber={victoryInfo.levelNumber}
          score={victoryInfo.score}
          previousBestScore={victoryInfo.previousBestScore}
          starEvaluation={victoryInfo.starEvaluation}
          isJackpotWin={victoryInfo.isJackpotWin}
          isDailyChallenge={Boolean(victoryInfo.isDailyChallenge)}
          winStreakCount={player.stats.winStreakCount ?? 0}
          pendingWinChests={player.stats.pendingWinChests ?? 0}
          gemsEarned={victoryInfo.gemsEarned}
          currentGems={player.economy.gems}
          onOpenWinChest={() => setWinChestModal({ open: true, reward: null })}
          isNewBest={victoryInfo.isNewBest}
          isNewWorldRecord={victoryInfo.isNewWorldRecord}
          reducedMotion={player.preferences.reducedMotion}
          targetFps={player.preferences.targetFps ?? 60}
          timedTasks={player.timedTasks ?? player.dailyProgress}
          onClaimMission={handleClaimMission}
          onNextLevel={() =>
            victoryInfo.isDailyChallenge
              ? startLevel(player.currentLevelNumber)
              : startLevel(victoryInfo.levelNumber + 1)
          }
          onReplay={() => {
            if (victoryInfo.replaySnapshot) {
              const snap = victoryInfo.replaySnapshot;
              const freshTiles = snap.tiles.map((bt) => ({ ...bt, removed: false }));
              clearPendingBoardTimers();
              setStageOutroBanner(null);
              setStageTransitionBanner(null);
              setSelectedTileId(null);
              setHintPairIds(null);
              setLockedFeedback(null);
              setRemovingIds(new Set());
              setCollisions([]);
              setScoreFlights([]);
              setJackpotWaveOrigin(null);
              setPopups([]);
              setVictoryInfo(null);
              setLossReason('NO_MOVES');
              setHubModal(null);
              setRevealedFaceDownUntil({});
              setRestartCount((n) => n + 1);
              pausedAtRef.current = null;
              setPlayer((prev) => {
                const reconciled = reconcilePeriods(prev);
                return {
                  ...reconciled,
                  currentLevelNumber: Math.max(
                    reconciled.currentLevelNumber,
                    snap.levelNumber
                  ),
                  activeBoard: {
                    ...snap,
                    tiles: freshTiles,
                    initialTiles: freshTiles,
                  },
                  stats: {
                    ...reconciled.stats,
                    levelsAttempted: reconciled.stats.levelsAttempted + 1,
                  },
                };
              });
              setPhase('PLAYING');
              triggerStageBanner(
                snap.levelNumber,
                lang === 'ar' ? snap.nameAr : snap.nameEn,
                freshTiles.length,
                getStagePlanForLevel(snap.levelNumber, snap.stagePlan)
              );
              return;
            }
            startLevel(victoryInfo.levelNumber, undefined, false);
          }}
          onReturnStages={() => {
            clearPendingBoardTimers();
            setVictoryInfo(null);
            setStageOutroBanner(null);
            setStageTransitionBanner(null);
            setPhase('LEVEL_SELECT');
          }}
          onReturnTitle={() => {
            clearPendingBoardTimers();
            setVictoryInfo(null);
            setStageOutroBanner(null);
            setStageTransitionBanner(null);
            setPhase('TITLE_MENU');
          }}
        />
      )}

      {phase === 'DEAD_END' && activeBoard && lossReason === 'TRAY_FULL' && (
        <DeadEndModal
          t={t}
          lang={lang}
          lossReason={lossReason}
          shufflesRemaining={player.economy.assistance.shufflesRemaining}
          canUndo={activeBoard.moveHistory.length > 0}
          undosRemaining={player.economy.assistance.undosRemaining}
          onShuffle={() => handleShuffle(false)}
          onUndo={handleUndo}
          onRestart={restartCurrentLevel}
          onReturnStages={() => {
            clearPendingBoardTimers();
            setStageOutroBanner(null);
            setStageTransitionBanner(null);
            setPlayer((prev) => ({
              ...prev,
              activeBoard: null,
              currentLevelNumber: Math.max(
                1,
                prev.currentLevelNumber,
                prev.stats.completedLevels.length > 0
                  ? Math.max(...prev.stats.completedLevels) + 1
                  : 1
              ),
            }));
            setPhase('LEVEL_SELECT');
          }}
          onReturnTitle={() => {
            clearPendingBoardTimers();
            setStageOutroBanner(null);
            setStageTransitionBanner(null);
            setPlayer((prev) => ({
              ...prev,
              activeBoard: null,
              currentLevelNumber: Math.max(
                1,
                prev.currentLevelNumber,
                prev.stats.completedLevels.length > 0
                  ? Math.max(...prev.stats.completedLevels) + 1
                  : 1
              ),
            }));
            setPhase('TITLE_MENU');
          }}
          onRewardedRescue={handleRescueLossByAd}
          lostWinStreak={player.stats.lastLostWinStreak ?? 0}
          onRestoreWinStreak={handleRestoreWinStreakByAd}
        />
      )}

      {rewardedAssistTarget && (
        <RewardedAssistModal
          t={t}
          lang={lang}
          assistType={rewardedAssistTarget}
          assistLabel={
            rewardedAssistTarget === 'SHUFFLE'
              ? t.shuffle
              : rewardedAssistTarget === 'HINT'
                ? t.hint
                : t.undo
          }
          gems={player.economy.gems}
          gemCost={ASSIST_REFILL_GEM_COST[rewardedAssistTarget]}
          onGrantReward={handleGrantAssistAd}
          onSelectAssistType={(nextType) => setRewardedAssistTarget(nextType)}
          onPurchaseWithGems={(assistType) => {
            const skuId =
              assistType === 'HINT'
                ? 'aid_hints_2'
                : assistType === 'UNDO'
                  ? 'aid_undos_2'
                  : 'aid_shuffles_2';
            const res = purchaseDailyAid(playerRef.current.economy, skuId);
            if (!res.success) {
              soundEngine.playBlocked();
              return;
            }
            soundEngine.playGemDrop();
            setPlayer((prev) => {
              const r = purchaseDailyAid(prev.economy, skuId);
              return r.success ? { ...prev, economy: r.state } : prev;
            });
            setRewardedAssistTarget(null);
            showBanner(t.aidRefillPurchased);
          }}
          onOpenGemStore={() => {
            setRewardedAssistTarget(null);
            if (phase === 'PLAYING') {
              handlePause();
            }
            setStoreInitialTab('GEM_PACKS');
            setHubModal('STORE');
          }}
          onClose={() => setRewardedAssistTarget(null)}
        />
      )}

      {/* Hub Modals */}
      {hubModal === 'LEVELS' && (
        <LevelMapModal
          t={t}
          lang={lang}
          player={player}
          onSelectLevel={(lv, customBp) => startLevel(lv, customBp)}
          onClose={() => setHubModal(null)}
        />
      )}

      {hubModal === 'LEADERBOARD' && (
        <LeaderboardModal
          t={t}
          lang={lang}
          player={player}
          cloudUser={cloudUser}
          initialTab={leaderboardTab}
          initialStageNumber={leaderboardStage}
          globalEntries={globalLeaderboardRaw}
          stageEntriesByLevel={stageDetailsByLevel}
          loadingGlobal={loadingGlobalBoard}
          loadingStage={loadingStageBoard}
          onRequestStageBoard={requestStageBoard}
          onRefreshAll={(stg) => {
            void refreshLeaderboards(stg);
          }}
          onSignInGoogle={handleSignInGoogle}
          onClose={() => setHubModal(null)}
        />
      )}

      {(hubModal === 'STORE' || hubModal === 'TILE_PACKS') && (
        <StoreModal
          t={t}
          lang={lang}
          player={player}
          initialTab={hubModal === 'TILE_PACKS' ? 'TILE_PACKS' : storeInitialTab}
          inGameplayScreen={phase === 'PLAYING' || phase === 'PAUSED'}
          previewItemId={previewItemId}
          reducedMotion={player.preferences.reducedMotion}
          onApplyTilePack={handleApplyTilePack}
          onUpdateCustomColor={(hex) =>
            setPlayer((prev) => ({
              ...prev,
              preferences: { ...prev.preferences, customTileColor: hex },
            }))
          }
          onPreview={(id) => setPreviewItemId(id)}
          onTriggerPreviewEffect={handleTriggerPreviewEffect}
          onPurchase={(id) => {
            soundEngine.playGemDrop();
            setPlayer((prev) => ({
              ...prev,
              economy: purchaseCosmetic(prev.economy, id).state,
            }));
          }}
          onEquip={(id) => {
            soundEngine.playButtonTap();
            setPlayer((prev) => ({
              ...prev,
              economy: equipCosmetic(prev.economy, id),
            }));
          }}
          onSelectSoundPack={(kind, touchId, crushId) => {
            setPlayer((prev) => ({
              ...prev,
              preferences: {
                ...prev.preferences,
                soundEnabled: true,
                touchSfxPack:
                  kind === 'TOUCH' || kind === 'BOTH'
                    ? touchId
                    : prev.preferences.touchSfxPack,
                crushSfxPack:
                  kind === 'CRUSH' || kind === 'BOTH'
                    ? crushId
                    : prev.preferences.crushSfxPack,
              },
            }));
          }}
          onAdProgressCosmetic={(id, adNonce) => {
            if (!id || !adNonce) return;
            const txKey = `cosmetic_ad_${adNonce}`;
            if (playerRef.current.economy.processedTxIds.includes(txKey)) return;
            soundEngine.playGemDrop();
            setPlayer((prev) => {
              const res = recordVerifiedCosmeticAdReward(prev.economy, id, adNonce);
              if (!res.applied) return prev;
              if (res.autoUnlocked) {
                showBanner(t.unlockCelebration);
              }
              return {
                ...prev,
                economy: res.state,
              };
            });
          }}
          onRewardedAdGems={(adNonce) => {
            if (!adNonce) return;
            const txKey = `ad_store_${adNonce}`;
            if (playerRef.current.economy.processedTxIds.includes(txKey)) return;
            soundEngine.playGemDrop();
            setPlayer((prev) => {
              const res = creditGems(prev.economy, {
                idempotencyKey: txKey,
                type: 'REWARDED_AD',
                amount: 6,
                labelEn: 'Rewarded Ad Bonus',
                labelAr: 'مكافأة الإعلان الموثقة',
              });
              return res.applied ? { ...prev, economy: res.state } : prev;
            });
          }}
          onRewardedAdAssist={(adNonce, assistType) => {
            if (!adNonce) return;
            const txKey = `assist_ad_${adNonce}`;
            if (playerRef.current.economy.processedTxIds.includes(txKey)) return;
            soundEngine.playGemDrop();
            setPlayer((prev) => {
              const res = grantVerifiedAdAssist(prev.economy, assistType, adNonce, 1);
              return res.applied ? { ...prev, economy: res.state } : prev;
            });
          }}
          onPurchaseDailyAid={(skuId) => {
            const res = purchaseDailyAid(playerRef.current.economy, skuId);
            if (!res.success) {
              return { success: false, reason: res.reason };
            }
            setPlayer((prev) => {
              const r = purchaseDailyAid(prev.economy, skuId);
              return r.success ? { ...prev, economy: r.state } : prev;
            });
            return { success: true };
          }}
          onPurchaseGemGiftBox={(giftId) => {
            const res = purchaseGemGiftBox(playerRef.current.economy, giftId);
            if (!res.success) {
              return { success: false, gemsWon: 0, reason: res.reason };
            }
            setPlayer((prev) => ({
              ...prev,
              economy: res.state,
            }));
            return { success: true, gemsWon: res.gemsWon, item: res.item };
          }}
          onVerifiedBillingPurchase={(productId, txId) => {
            setPlayer((prev) => {
              const res = grantVerifiedBillingBundle(prev.economy, productId, txId);
              return res.applied ? { ...prev, economy: res.state } : prev;
            });
          }}
          onClose={() => {
            setPreviewItemId(null);
            setHubModal(null);
          }}
        />
      )}

      {hubModal === 'MISSIONS' && (
        <MissionsModal
          t={t}
          lang={lang}
          player={player}
          initialTab={missionsInitialTab}
          onOpenDailyGift={handleOpenDailyGift}
          onClaimMission={handleClaimMission}
          onClaimAchievement={handleClaimAchievement}
          onClose={() => setHubModal(null)}
        />
      )}

      {hubModal === 'PROFILE' && (
        <ProfileStatsModal
          t={t}
          lang={lang}
          player={player}
          cloudUser={cloudUser}
          cloudSyncing={cloudSyncing}
          cloudStatusMessage={cloudStatusMessage}
          reducedMotion={player.preferences.reducedMotion}
          onSignInGoogle={handleSignInGoogle}
          onSignOutGoogle={handleSignOutGoogle}
          onCloudSyncNow={handleCloudSyncNow}
          onSyncLedger={handleSyncLedger}
          onResetSave={() => {
            clearPendingBoardTimers();
            setVictoryInfo(null);
            setStageOutroBanner(null);
            setStageTransitionBanner(null);
            const fresh = clearPlayerState();
            setPlayer(fresh);
            setPhase('TITLE_MENU');
            setHubModal(null);
          }}
          onClose={() => setHubModal(null)}
        />
      )}

      {hubModal === 'STREAK' && (
        <DailyStreakModal
          t={t}
          lang={lang}
          streakDays={player.stats.streakDays}
          lostStreakDays={player.stats.lostStreakDays ?? null}
          gems={player.economy.gems}
          claimedMilestones={player.economy.claimedStreakMilestones ?? []}
          onClaimMilestone={handleClaimStreakMilestone}
          onRepairStreak={handleRepairLostStreak}
          onRestoreStreakByAd={handleRestoreStreakByAd}
          onOpenGemStore={() => {
            setStoreInitialTab('GEM_PACKS');
            setHubModal('STORE');
          }}
          onClose={() => setHubModal(null)}
        />
      )}

      {hubModal === 'SANCTUARY' && (
        <SanctuaryAlbumModal
          lang={lang}
          t={t}
          levelsCleared={player.stats.levelsCleared}
          claimedRelicIds={player.stats.claimedSanctuaryRelics ?? []}
          onClaimRelic={handleClaimSanctuaryRelic}
          onClose={() => setHubModal(null)}
        />
      )}

      {hubModal === 'SETTINGS' && (
        <SettingsModal
          t={t}
          lang={lang}
          preferences={player.preferences}
          customTrackName={customTrackName}
          equippedTileId={activeTileTheme.id}
          initialTab={settingsInitialTab}
          onToggleNeonTiles={handleToggleNeonTiles}
          onUpdatePreferences={(patch) =>
            setPlayer((prev) => ({
              ...prev,
              preferences: { ...prev.preferences, ...patch },
            }))
          }
          onUploadCustomMusic={handleUploadCustomMusic}
          onRemoveCustomMusic={handleRemoveCustomMusic}
          onOpenOnboarding={() => {
            setPendingStartLevelAfterTutorial(null);
            setHubModal('ONBOARDING');
          }}
          onOpenHighlightsTips={() => {
            setHubModal(null);
            setHighlightsTipsOpen(true);
          }}
          onClose={() => setHubModal(null)}
        />
      )}

      {winChestModal.open && (
        <WinStreakChestModal
          t={t}
          lang={lang}
          winStreakCount={player.stats.winStreakCount ?? 0}
          pendingCount={player.stats.pendingWinChests ?? 0}
          reward={winChestModal.reward}
          reducedMotion={player.preferences.reducedMotion}
          onOpen={handleOpenWinChest}
          onEquipCosmetic={handleEquipChestCosmetic}
          onNextChest={() => setWinChestModal({ open: true, reward: null })}
          onClose={() => setWinChestModal({ open: false, reward: null })}
        />
      )}

      {hubModal === 'ONBOARDING' && (
        <VisualTutorialOverlay
          t={t}
          lang={lang}
          reducedMotion={player.preferences.reducedMotion}
          onComplete={() => {
            const targetLv = pendingStartLevelAfterTutorial;
            setPendingStartLevelAfterTutorial(null);
            setPlayer((prev) => ({
              ...prev,
              preferences: { ...prev.preferences, onboardingCompleted: true },
            }));
            setHubModal(null);
            if (targetLv !== null) {
              startLevel(targetLv);
            }
          }}
        />
      )}

      <AnimatePresence>
        {dailyGiftModal.open && (
          <DailyGiftModal
            t={t}
            lang={lang}
            claimedReward={dailyGiftModal.claimedReward}
            reducedMotion={player.preferences.reducedMotion}
            onClaim={handleClaimDailyGift}
            onClose={() => setDailyGiftModal({ open: false, claimedReward: null })}
          />
        )}
      </AnimatePresence>

      {phase === 'PLAYING' && firstTimeGuide && (
        <FirstTimeStageGuideModal
          t={t}
          lang={lang}
          levelNumber={firstTimeGuide.levelNumber}
          stagePlan={firstTimeGuide.stagePlan}
          difficulty={firstTimeGuide.difficulty}
          isReview={firstTimeGuide.isReview}
          reducedMotion={player.preferences.reducedMotion}
          onDismiss={() => {
            const dismissed = firstTimeGuide;
            setFirstTimeGuide(null);
            setPlayer((prev) => ({
              ...prev,
              preferences: {
                ...prev.preferences,
                seenStagePlans: Array.from(
                  new Set([
                    ...(prev.preferences.seenStagePlans ?? []),
                    ...(dismissed.stagePlan ? [dismissed.stagePlan] : []),
                  ])
                ),
                seenDifficulties: Array.from(
                  new Set([
                    ...(prev.preferences.seenDifficulties ?? []),
                    ...(dismissed.difficulty ? [dismissed.difficulty] : []),
                  ])
                ),
              },
            }));
          }}
        />
      )}

      {/* Top Task-Completion Notification Banner */}
      <AnimatePresence>
        {taskToastQueue.length > 0 && (
          <motion.div
            key={taskToastQueue[0].id}
            initial={player.preferences.reducedMotion ? false : { opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={player.preferences.reducedMotion ? undefined : { opacity: 0, y: -14, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="fixed top-2.5 inset-x-4 flex justify-center z-[75] pointer-events-none"
          >
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#09271D]/97 border border-[#34D399]/65 shadow-[0_10px_28px_rgba(2,18,11,0.65)] max-w-sm">
              <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
              <div className="flex items-center gap-1.5 min-w-0 text-xs">
                <span className="font-bold text-[#34D399] shrink-0">
                  {t.taskCompletedToast}
                </span>
                <span className="text-[#FDFBF4] font-medium truncate">
                  {lang === 'ar' ? taskToastQueue[0].titleAr : taskToastQueue[0].titleEn}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#123B29] border border-[#F5C451]/45 text-[11px] font-mono-tabular font-bold text-[#F5C451] shrink-0">
                +{formatLocalizedNumber(taskToastQueue[0].rewardGems, lang)}
                <Gem className="w-3 h-3" />
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {highlightsTipsOpen && (
          <HighlightsTipsModal
            lang={lang}
            t={t}
            reducedMotion={player.preferences.reducedMotion}
            dontShowAgainInitial={Boolean(player.preferences.hideWhatsNewModal)}
            onClose={handleCloseHighlightsTips}
            onAction={handleHighlightsTipAction}
          />
        )}
      </AnimatePresence>
      <OfflineIndicator label={t.pwaOfflineBadge} />
    </div>
  );
}

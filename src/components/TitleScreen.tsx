import React, { useEffect, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  Flame,
  Gem,
  Gift,
  Globe,
  Landmark,
  Palette,
  Play,
  ScrollText,
  Settings,
  Trophy,
  Tv,
  User,
  X,
} from 'lucide-react';
import {
  formatLocalizedNumber,
  Language,
  SUPPORTED_LANGUAGES,
  Translations,
} from '../data/i18n.ts';
import {
  getNextTaskReplacementMs,
  getRotatingTimedMissions,
  MissionDefinition,
  WEEKLY_MISSIONS,
} from '../data/missions.ts';
import { CosmeticItem, EMERALD_BACKDROP_IMAGE } from '../data/themes.ts';
import { TileFace } from '../engine/types.ts';
import { soundEngine } from '../store/audio.ts';
import {
  EconomyState,
  getStreakRepairGemCost,
  isDailyGiftAvailable,
} from '../store/economy.ts';
import { GlobalLeaderboardEntry } from '../store/firebase.ts';
import { admobService } from '../store/admob.ts';
import {
  getMissionMetricValue,
  getNextUtcMidnightMs,
  MissionProgressBucket,
} from '../store/persistence.ts';
import { AmbientParticles } from './AmbientParticles.tsx';
import { TileArtwork } from './TileArtwork.tsx';

const HERO_TILE_LEFT: TileFace = {
  id: 'DRAGON_G',
  suit: 'DRAGON',
  rank: 'G',
  matchGroup: 'DRAGON_G',
  labelEn: 'Emerald Heron',
  labelAr: 'مالك الحزين',
  cornerCode: 'HR',
};

const HERO_TILE_RIGHT: TileFace = {
  id: 'FLOWER_1',
  suit: 'FLOWER',
  rank: 1,
  matchGroup: 'FLOWER_1',
  labelEn: 'Water Lotus',
  labelAr: 'زهرة اللوتس',
  cornerCode: 'LT',
};

function formatCountdownHms(ms: number, _lang?: Language): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

interface TitleScreenProps {
  t: Translations;
  lang: Language;
  currentLevelNumber: number;
  hasActiveBoard: boolean;
  gems: number;
  streakDays: number;
  lostStreakDays?: number | null;
  lostStreakBannerDismissed?: boolean;
  claimableStreakCount: number;
  economy: EconomyState;
  homeWallpaper: CosmeticItem;
  timedTasks: MissionProgressBucket;
  weeklyTasks?: MissionProgressBucket;
  dailyReadyCount?: number;
  weeklyReadyCount?: number;
  reducedMotion: boolean;
  cloudUser: FirebaseUser | null;
  cloudSyncing: boolean;
  globalLeaderboardTop3: GlobalLeaderboardEntry[];
  myGlobalRank: number | null;
  onStartOrContinue: () => void;
  onOpenLevels: () => void;
  onOpenLeaderboard: (tab?: 'GLOBAL' | 'STAGE', stageNumber?: number) => void;
  onOpenStore: () => void;
  onOpenStreak: () => void;
  onRepairLostStreak?: () => void;
  onDismissLostStreakBanner?: () => void;
  onConfirmResetLostStreak?: () => void;
  onOpenMissions: (tab?: 'DAILY' | 'WEEKLY' | 'ACHIEVEMENTS') => void;
  onOpenDailyGift: () => void;
  onClaimMission: (mission: MissionDefinition) => void;
  onOpenProfile: () => void;
  onOpenSettings: (tab?: 'GENERAL' | 'AUDIO' | 'TILE_SFX' | 'MUSIC') => void;
  onOpenTilePacks?: () => void;
  onOpenSanctuary?: () => void;
  sanctuaryClaimableCount?: number;
  onOpenOnboarding: () => void;
  onToggleLanguage: () => void;
  dailyChallengeDoneToday?: boolean;
  onStartDailyChallenge?: () => void;
  winStreakCount?: number;
  lastLostWinStreak?: number | null;
  pendingWinChests?: number;
  onOpenWinChest?: () => void;
  onRestoreStreakByAd?: (adNonce: string) => void;
  onRestoreWinStreakByAd?: (adNonce: string) => void;
  isNeonTheme?: boolean;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  t,
  lang,
  currentLevelNumber,
  hasActiveBoard,
  gems,
  streakDays,
  lostStreakDays = null,
  lostStreakBannerDismissed = false,
  claimableStreakCount,
  economy,
  homeWallpaper,
  timedTasks,
  weeklyTasks,
  dailyReadyCount,
  weeklyReadyCount = 0,
  reducedMotion,
  cloudUser,
  cloudSyncing,
  onStartOrContinue,
  onOpenLeaderboard,
  onOpenStore,
  onOpenStreak,
  onRepairLostStreak,
  onDismissLostStreakBanner,
  onConfirmResetLostStreak,
  onOpenMissions,
  onOpenDailyGift,
  onOpenProfile,
  onOpenSettings,
  onOpenTilePacks,
  onOpenSanctuary,
  sanctuaryClaimableCount = 0,
  onOpenOnboarding,
  onToggleLanguage,
  dailyChallengeDoneToday = false,
  onStartDailyChallenge,
  winStreakCount = 0,
  lastLostWinStreak = null,
  pendingWinChests = 0,
  onOpenWinChest,
  onRestoreStreakByAd,
  onRestoreWinStreakByAd,
  isNeonTheme = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [adNotice, setAdNotice] = useState<string | null>(null);
  const [showStreakResetConfirm, setShowStreakResetConfirm] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [homeWallpaper.id]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }
      setNowMs(Date.now());
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const activeTasks = getRotatingTimedMissions(nowMs, 4);
  const nextTaskCountdown = formatCountdownHms(
    getNextTaskReplacementMs(nowMs),
    lang
  );
  const dailyChallengeCountdown = formatCountdownHms(
    getNextUtcMidnightMs(nowMs),
    lang
  );
  const dailyGiftReady = isDailyGiftAvailable(economy, nowMs);

  const handleQuickAdRestoreDaily = async () => {
    if (!onRestoreStreakByAd) return;
    setAdNotice(null);
    const res = await admobService.requestAndShowRewardedAd({ kind: 'STREAK_RESTORE' });
    if (res.earned && res.status === 'REWARD_EARNED' && res.target?.kind === 'STREAK_RESTORE') {
      onRestoreStreakByAd(res.nonce);
      return;
    }
    setAdNotice(lang === 'ar' ? res.messageAr : res.messageEn);
  };

  const handleQuickAdRestoreWin = async () => {
    if (!onRestoreWinStreakByAd) return;
    setAdNotice(null);
    const res = await admobService.requestAndShowRewardedAd({ kind: 'WIN_STREAK_RESTORE' });
    if (res.earned && res.status === 'REWARD_EARNED' && res.target?.kind === 'WIN_STREAK_RESTORE') {
      onRestoreWinStreakByAd(res.nonce);
      return;
    }
    setAdNotice(lang === 'ar' ? res.messageAr : res.messageEn);
  };

  let completedDailyCount = 0;
  let readyDailyCount = 0;
  for (const mission of activeTasks) {
    const curr = Math.min(
      mission.target,
      getMissionMetricValue(mission, timedTasks)
    );
    const claimed = timedTasks.claimedIds.includes(mission.id);
    if (claimed || curr >= mission.target) completedDailyCount += 1;
    if (!claimed && curr >= mission.target) readyDailyCount += 1;
  }

  let completedWeeklyCount = 0;
  let readyWeeklyComputed = 0;
  if (weeklyTasks) {
    for (const mission of WEEKLY_MISSIONS) {
      const curr = Math.min(
        mission.target,
        getMissionMetricValue(mission, weeklyTasks)
      );
      const claimed = weeklyTasks.claimedIds.includes(mission.id);
      if (claimed || curr >= mission.target) completedWeeklyCount += 1;
      if (!claimed && curr >= mission.target) readyWeeklyComputed += 1;
    }
  }
  const resolvedDailyBadge = dailyReadyCount ?? readyDailyCount;
  const resolvedWeeklyBadge = weeklyReadyCount || readyWeeklyComputed;

  const triggerHomeButton = (action: () => void) => {
    soundEngine.unlock();
    soundEngine.playHomeButton();
    action();
  };

  const tapSpring = reducedMotion ? undefined : { scale: 0.95, y: 1 };
  const buttonTransition = { type: 'spring' as const, stiffness: 520, damping: 28 };

  // Top-left vertical icon rail: vibrant rounded medallions with soft tinted jewel gradients
  const topLeftColumnIcons = [
    {
      id: 'settings',
      icon: Settings,
      label: t.settings,
      caption: t.settings,
      onClick: () => onOpenSettings('GENERAL'),
      badge: undefined as string | undefined,
      isCloudActive: false,
      shellClass:
        'from-[#334155]/92 via-[#1E293B]/92 to-[#0F172A]/95 border-[#93C5FD]/50 group-hover:border-[#FDE047]/80 shadow-[0_8px_20px_rgba(2,14,9,0.52),0_0_14px_rgba(147,197,253,0.18),inset_0_1.5px_0_rgba(255,255,255,0.28)]',
      iconClass: 'text-[#BAE6FD] drop-shadow-[0_0_6px_rgba(125,211,252,0.45)] group-hover:rotate-45',
    },
    {
      id: 'profile',
      icon: User,
      label: t.profile,
      caption: t.profile,
      onClick: onOpenProfile,
      badge: undefined as string | undefined,
      isCloudActive: Boolean(cloudUser),
      shellClass:
        'from-[#135D43]/92 via-[#0C3F2D]/92 to-[#07261B]/95 border-[#34D399]/55 group-hover:border-[#6EE7B7]/85 shadow-[0_8px_20px_rgba(2,14,9,0.52),0_0_14px_rgba(52,211,153,0.2),inset_0_1.5px_0_rgba(255,255,255,0.28)]',
      iconClass: 'text-[#6EE7B7] drop-shadow-[0_0_6px_rgba(52,211,153,0.45)]',
    },
    {
      id: 'leaderboard',
      icon: Trophy,
      label: t.globalRankingTitle,
      caption: t.captionRankings,
      onClick: () => onOpenLeaderboard('GLOBAL'),
      badge: undefined as string | undefined,
      isCloudActive: false,
      shellClass:
        'from-[#784F0B]/92 via-[#4C3106]/92 to-[#2E1D04]/95 border-[#FBBF24]/60 group-hover:border-[#FEF08A]/85 shadow-[0_8px_20px_rgba(2,14,9,0.52),0_0_16px_rgba(251,191,36,0.24),inset_0_1.5px_0_rgba(255,255,255,0.32)]',
      iconClass: 'text-[#FDE047] drop-shadow-[0_0_7px_rgba(253,224,71,0.5)]',
    },
    {
      id: 'store',
      icon: Palette,
      label: t.store,
      caption: t.captionStore,
      onClick: onOpenStore,
      badge: undefined as string | undefined,
      isCloudActive: false,
      shellClass:
        'from-[#5B216E]/92 via-[#3B154A]/92 to-[#230C2D]/95 border-[#E879F9]/55 group-hover:border-[#F5D0FE]/85 shadow-[0_8px_20px_rgba(2,14,9,0.52),0_0_15px_rgba(232,121,249,0.2),inset_0_1.5px_0_rgba(255,255,255,0.28)]',
      iconClass: 'text-[#F0ABFC] drop-shadow-[0_0_6px_rgba(232,121,249,0.45)]',
    },
    {
      id: 'onboarding',
      icon: BookOpen,
      label: t.howToPlay,
      caption: t.captionGuide,
      onClick: onOpenOnboarding,
      badge: undefined as string | undefined,
      isCloudActive: false,
      shellClass:
        'from-[#0E5466]/92 via-[#093A47]/92 to-[#06242D]/95 border-[#22D3EE]/55 group-hover:border-[#A5F3FC]/85 shadow-[0_8px_20px_rgba(2,14,9,0.52),0_0_15px_rgba(34,211,238,0.2),inset_0_1.5px_0_rgba(255,255,255,0.28)]',
      iconClass: 'text-[#67E8F9] drop-shadow-[0_0_6px_rgba(34,211,238,0.45)]',
    },
  ];
  const currentLangMeta =
    SUPPORTED_LANGUAGES.find((item) => item.code === lang) ?? SUPPORTED_LANGUAGES[0];

  return (
    <div
      className="relative w-screen h-screen overflow-y-auto overflow-x-hidden text-[#FDFBF4] flex flex-col justify-between select-none"
      style={{
        background:
          homeWallpaper.boardGradient ||
          'radial-gradient(circle at 50% 38%, #12563B 0%, #093524 46%, #051D13 100%)',
      }}
    >
      {/* Selected Home Screen Wallpaper */}
      {!imgFailed && (
        <div
          aria-hidden="true"
          className="fixed inset-0 overflow-hidden pointer-events-none"
        >
          <img
            src={homeWallpaper.boardImage || EMERALD_BACKDROP_IMAGE}
            alt={lang === 'ar' ? homeWallpaper.nameAr : homeWallpaper.nameEn}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`w-full h-full object-cover opacity-80 ${
              !reducedMotion && homeWallpaper.motionEffect === 'ROTATE_180'
                ? 'animate-bg-rotate-180'
                : !reducedMotion && homeWallpaper.motionEffect === 'PAN_SWAY'
                  ? 'animate-bg-pan-sway'
                  : !reducedMotion && homeWallpaper.motionEffect === 'BREATHE_DRIFT'
                    ? 'animate-bg-breathe-drift'
                    : ''
            }`}
          />
        </div>
      )}

      {/* Soft Vignette for Legibility */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            homeWallpaper.id === 'home_bg_bamboo_habitat'
              ? 'radial-gradient(ellipse 72% 62% at 50% 45%, rgba(8,46,31,0.2) 0%, rgba(4,20,13,0.7) 100%)'
              : 'radial-gradient(ellipse 72% 62% at 50% 45%, rgba(8,12,14,0.12) 0%, rgba(4,6,8,0.62) 100%)',
        }}
      />

      {/* Calm Living Ambient Background Particles */}
      <AmbientParticles
        variant={isNeonTheme ? 'neon' : 'emerald'}
        reducedMotion={reducedMotion}
        density="home"
      />

      {/* Physical Top-Left Vertical Icon Column (Settings first, Profile below it, enlarged icons with captions) */}
      <div
        dir="ltr"
        className="fixed top-3.5 left-2 sm:top-5 sm:left-4 z-30 flex items-start gap-2 pointer-events-none"
      >
        <nav
          aria-label={lang === 'ar' ? 'القائمة السريعة' : 'Quick menu'}
          className="flex flex-col items-center gap-1.5 sm:gap-2 pointer-events-auto"
        >
          {topLeftColumnIcons.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              data-no-press-css="true"
              whileHover={reducedMotion ? undefined : { scale: 1.07, y: -2 }}
              whileTap={tapSpring}
              transition={buttonTransition}
              onClick={() => triggerHomeButton(item.onClick)}
              aria-label={item.label}
              title={item.label}
              className="group flex flex-col items-center gap-1 focus-visible:outline-none"
            >
              <span
                className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-full border bg-gradient-to-b inline-flex items-center justify-center group-focus-visible:ring-2 group-focus-visible:ring-[#F5C451] transition-all duration-200 ${item.shellClass}`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-2.5 top-1 h-2 rounded-full bg-white/18 blur-[1px]"
                />
                <item.icon className={`relative z-10 w-6 h-6 sm:w-7 sm:h-7 stroke-[2.1] transition-transform duration-300 ${item.iconClass}`} />
                {item.badge && (
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#F5C451] text-[#09291B] text-[10px] font-mono-tabular font-bold inline-flex items-center justify-center shadow">
                    {item.badge}
                  </span>
                )}
                {item.isCloudActive && !item.badge && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-[#34D399] border-2 border-[#082A1C] shadow-[0_0_8px_rgba(52,211,153,0.75)]"
                  />
                )}
              </span>
              <span className="text-[11px] font-semibold leading-tight text-[#FDFBF4] drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] max-w-[64px] sm:max-w-[74px] truncate text-center">
                {item.caption}
              </span>
            </motion.button>
          ))}
        </nav>

        {/* Language medallion neatly beside Settings */}
        <div className="flex items-start gap-2 pointer-events-auto">
          <motion.button
            type="button"
            data-no-press-css="true"
            whileHover={reducedMotion ? undefined : { scale: 1.05, y: -2 }}
            whileTap={tapSpring}
            transition={buttonTransition}
            onClick={() => triggerHomeButton(onToggleLanguage)}
            aria-label={t.captionLanguage}
            title={t.captionLanguage}
            className="group flex flex-col items-center gap-1 focus-visible:outline-none"
          >
            <span className="relative h-12 sm:h-14 px-3.5 rounded-full bg-gradient-to-b from-[#134E5E]/92 via-[#0B3542]/92 to-[#07212A]/95 border border-[#67E8F9]/50 group-hover:border-[#FDE047]/75 text-xs sm:text-sm font-bold text-[#ECFEFF] inline-flex items-center gap-1.5 shadow-[0_8px_20px_rgba(2,14,9,0.52),0_0_14px_rgba(34,211,238,0.16),inset_0_1.5px_0_rgba(255,255,255,0.28)] group-focus-visible:ring-2 group-focus-visible:ring-[#F5C451] transition-all">
              <Globe className="w-5 h-5 sm:w-6 sm:h-6 text-[#67E8F9] drop-shadow-[0_0_6px_rgba(103,232,249,0.45)]" />
              <span>{currentLangMeta.shortLabel}</span>
            </span>
            <span className="text-[11px] font-semibold leading-tight text-[#FDFBF4] drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] text-center">
              {currentLangMeta.nativeLabel}
            </span>
          </motion.button>
        </div>
      </div>

      {/* Physical Top-Right Persistent Streak & Gems Counters */}
      <div
        dir="ltr"
        className="fixed top-3.5 right-3 sm:top-5 sm:right-5 z-30 h-12 sm:h-14 inline-flex items-center gap-2.5 sm:gap-4 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
      >
        <button
          type="button"
          onClick={() => triggerHomeButton(onOpenStreak)}
          aria-label={`${t.streakCounterLabel}: ${formatLocalizedNumber(streakDays, lang)}`}
          title={t.dailyStreakTitle}
          className="relative inline-flex items-center gap-1.5 px-3 h-9 sm:h-10 rounded-full bg-gradient-to-b from-[#451A03]/88 to-[#240D02]/90 hover:from-[#5C2506] border border-[#FB923C]/65 text-[#FDFBF4] shadow-[0_6px_16px_rgba(249,115,22,0.22),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all hover:scale-[1.04] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451]"
        >
          <span className="relative inline-flex items-center justify-center shrink-0">
            {!reducedMotion && streakDays > 0 && (
              <span aria-hidden="true" className="pointer-events-none absolute -inset-1">
                <span className="animate-flame-spark streak-spark-a" />
                <span className="animate-flame-spark streak-spark-b" />
                <span className="animate-flame-spark streak-spark-c" />
                <span className="animate-flame-spark streak-spark-d" />
                <span className="animate-flame-spark streak-spark-e" />
              </span>
            )}
            <Flame
              className={`relative z-10 w-4 h-4 sm:w-5 sm:h-5 text-[#FB923C] fill-[#FDE047]/90 shrink-0 ${
                !reducedMotion && streakDays > 0 ? 'animate-flame-flicker' : ''
              }`}
            />
          </span>
          <span className="font-mono-tabular tabular-nums text-sm sm:text-base font-bold text-[#FEF3C7]">
            {formatLocalizedNumber(streakDays, lang)}
          </span>
          {claimableStreakCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F5C451] text-[#09291B] text-[10px] font-mono-tabular font-bold inline-flex items-center justify-center shadow">
              {formatLocalizedNumber(claimableStreakCount, lang)}
            </span>
          )}
        </button>

        <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 h-9 sm:h-10 rounded-full bg-gradient-to-b from-[#3E2C07]/88 to-[#1F1604]/92 border border-[#F5C451]/60 font-mono-tabular text-sm sm:text-base font-bold text-[#FEF08A] shadow-[0_6px_16px_rgba(245,196,81,0.2),inset_0_1px_0_rgba(255,255,255,0.24)] pointer-events-none">
          <Gem className="w-4 h-4 sm:w-5 sm:h-5 text-[#FDE047] drop-shadow-[0_0_6px_rgba(253,224,71,0.45)] shrink-0" />
          <span>{formatLocalizedNumber(gems, lang)}</span>
        </div>
      </div>

      {/* Symmetrically Centered Main Interface Stack */}
      <div className="relative z-10 w-[calc(100%-136px)] sm:w-[calc(100%-168px)] md:w-full max-w-[420px] mx-auto min-h-screen flex flex-col items-center justify-center py-24 gap-4">
        {/* Hero Tiles + Brand Name + Tagline */}
        <div className="flex flex-col items-center text-center space-y-2.5 pt-1">
          <div className="relative flex items-center justify-center h-24" aria-hidden="true">
            <div
              className={`absolute w-44 h-32 rounded-full pointer-events-none ${
                reducedMotion ? '' : 'animate-sanctuary-aura'
              }`}
              style={{
                background:
                  'radial-gradient(circle, rgba(245,196,81,0.28) 0%, rgba(52,211,153,0.14) 48%, transparent 74%)',
              }}
            />
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 8, rotate: -9 }}
              animate={{ opacity: 1, y: 0, rotate: -6 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-16 h-22 rounded-[11px] bg-gradient-to-b from-white via-[#F9FBFA] to-[#EDF2F1] border border-[#E2EAEB] p-1 flex items-center justify-center -me-3"
              style={{
                boxShadow:
                  'inset 0 1px 0 #ffffff, 3px 3px 0 #C8D6DC, 6px 6px 0 #467482, 8px 14px 24px rgba(2,18,11,0.58)',
              }}
            >
              <div className="w-[88%] h-[88%]">
                <TileArtwork face={HERO_TILE_LEFT} inkPrimary="#111827" />
              </div>
            </motion.div>
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12, rotate: 9 }}
              animate={{ opacity: 1, y: 0, rotate: 6 }}
              transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-16 h-22 rounded-[11px] bg-gradient-to-b from-white via-[#F9FBFA] to-[#EDF2F1] border border-[#E2EAEB] p-1 flex items-center justify-center mt-3"
              style={{
                boxShadow:
                  'inset 0 1px 0 #ffffff, 3px 3px 0 #C8D6DC, 6px 6px 0 #467482, 8px 14px 24px rgba(2,18,11,0.58)',
              }}
            >
              <div className="w-[88%] h-[88%]">
                <TileArtwork face={HERO_TILE_RIGHT} inkPrimary="#111827" />
              </div>
            </motion.div>
          </div>

          <div className="space-y-1">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#FDFBF4] [text-wrap:balance] drop-shadow-[0_3px_12px_rgba(0,0,0,0.72)]">
              {t.brandName}
            </h1>
            <p className="text-xs sm:text-sm tracking-[0.18em] text-[#D1F2DF] font-semibold drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
              {t.tagline}
            </p>
          </div>
        </div>

        {/* Center Interactive Cards Stack */}
        <div className="w-full space-y-3">
          {/* Lost Daily Login Sequence Warning Notification */}
          {typeof lostStreakDays === 'number' &&
            lostStreakDays > 1 &&
            !lostStreakBannerDismissed && (
              <div
                role="alert"
                className="w-full rounded-2xl bg-gradient-to-br from-[#2B1410]/95 via-[#24130F]/95 to-[#180E0B]/95 border border-[#F59E0B]/65 px-3.5 sm:px-4 py-3 shadow-[0_12px_28px_rgba(0,0,0,0.55)] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#F59E0B]/18 border border-[#F59E0B]/55 text-[#FBBF24] flex items-center justify-center shrink-0 mt-0.5">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-xs sm:text-sm font-bold text-[#FEF3C7]">
                        {t.streakLostWarningTitle}
                      </div>
                      <p className="text-[11px] sm:text-xs text-[#FDE68A]/90 leading-snug">
                        {t.streakLostWarningBody.replace(
                          '{n}',
                          formatLocalizedNumber(lostStreakDays, lang)
                        )}
                      </p>
                      <p className="text-[10px] text-[#FDBA74]/80">
                        {t.streakRepairRuleNote}
                      </p>
                    </div>
                  </div>
                  {(onConfirmResetLostStreak || onDismissLostStreakBanner) && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playButtonTap();
                        if (onConfirmResetLostStreak) {
                          setShowStreakResetConfirm(true);
                        } else if (onDismissLostStreakBanner) {
                          onDismissLostStreakBanner();
                        }
                      }}
                      aria-label={t.streakDismissWarning}
                      className="w-7 h-7 rounded-full hover:bg-white/12 text-[#FDE68A]/80 hover:text-[#FEF3C7] inline-flex items-center justify-center shrink-0 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {(onRepairLostStreak || onRestoreStreakByAd) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {onRestoreStreakByAd && (
                      <button
                        type="button"
                        onClick={() => void handleQuickAdRestoreDaily()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#19402F] hover:bg-[#22543E] border border-[#34D399]/60 text-[#E6F8EE] text-[11px] font-semibold transition whitespace-nowrap"
                      >
                        <Tv className="w-3.5 h-3.5 text-[#34D399]" />
                        <span>{t.watchAdRestoreDailyStreak}</span>
                      </button>
                    )}
                    {onRepairLostStreak && (
                      <button
                        type="button"
                        onClick={() => triggerHomeButton(onRepairLostStreak)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#FDE047] via-[#F5C451] to-[#E5AF37] text-[#141310] text-xs font-bold shadow hover:brightness-105 transition whitespace-nowrap"
                      >
                        <span>{t.streakRepairBtn}</span>
                        <span className="inline-flex items-center gap-1 font-mono-tabular">
                          <Gem className="w-3.5 h-3.5" />
                          {formatLocalizedNumber(
                            getStreakRepairGemCost(lostStreakDays),
                            lang
                          )}
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

          {/* Primary Play CTA with subtle gilded bevel and gentle light sweep */}
          <motion.button
            type="button"
            data-no-press-css="true"
            whileHover={reducedMotion ? undefined : { scale: 1.015, y: -1 }}
            whileTap={tapSpring}
            transition={buttonTransition}
            onClick={() => triggerHomeButton(onStartOrContinue)}
            className="relative overflow-hidden w-full inline-flex items-center justify-center gap-3 px-4 sm:px-6 py-3.5 rounded-2xl bg-gradient-to-b from-[#FCE084] via-[#F5C451] to-[#D99D26] text-[#082418] font-bold text-sm sm:text-base border border-[#FEF08A]/75 shadow-[0_14px_30px_rgba(2,18,11,0.56),0_3px_0_#9A6B12,inset_0_1px_0_rgba(255,255,255,0.68)] whitespace-nowrap"
          >
            {!reducedMotion && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/38 to-transparent animate-cta-sheen"
              />
            )}
            <Play className="relative z-10 w-6 h-6 sm:w-7 sm:h-7 fill-current shrink-0 drop-shadow-[0_1px_0_rgba(255,255,255,0.35)]" />
            <span className="relative z-10 truncate">
              {hasActiveBoard
                ? `${t.continueLevel} ${formatLocalizedNumber(currentLevelNumber, lang)}`
                : `${t.startGame} · ${t.level} ${formatLocalizedNumber(currentLevelNumber, lang)}`}
            </span>
          </motion.button>

          {/* Compact Half-Height Side-by-Side Daily & Weekly Missions Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <motion.button
              type="button"
              data-no-press-css="true"
              whileHover={reducedMotion ? undefined : { scale: 1.02, y: -1 }}
              whileTap={tapSpring}
              transition={buttonTransition}
              onClick={() => triggerHomeButton(() => onOpenMissions('DAILY'))}
              aria-label={t.dailyMissions}
              title={t.dailyMissions}
              className="relative group rounded-xl bg-[#07261A]/82 hover:bg-[#0D3A28]/90 border border-white/14 hover:border-[#F5C451]/55 shadow-[0_6px_16px_rgba(2,14,9,0.4)] px-2.5 py-2 flex items-center gap-2 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451]"
            >
              {resolvedDailyBadge > 0 && (
                <span className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#34D399] text-[#062117] text-[10px] font-mono-tabular font-extrabold inline-flex items-center justify-center shadow">
                  {formatLocalizedNumber(resolvedDailyBadge, lang)}
                </span>
              )}
              <span className="w-8 h-8 rounded-full bg-gradient-to-b from-[#F5C451]/30 to-[#78350F]/60 border border-[#FDE047]/55 text-[#FEF08A] flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(245,196,81,0.22),inset_0_1px_0_rgba(255,255,255,0.28)] group-hover:scale-105 transition-transform">
                <ScrollText className="w-4 h-4" />
              </span>
              <span className="min-w-0 flex-1 flex flex-col">
                <span className="text-xs font-semibold text-[#FDFBF4] leading-tight truncate">
                  {t.dailyMissions}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono-tabular text-[#B8DFC9] leading-tight mt-0.5">
                  <span className="text-[#FDE047] font-semibold">
                    {formatLocalizedNumber(completedDailyCount, lang)}/{formatLocalizedNumber(activeTasks.length, lang)}
                  </span>
                  <span aria-hidden="true" className="text-white/25 hidden sm:inline">·</span>
                  <Clock className="w-2.5 h-2.5 shrink-0 opacity-80 hidden sm:inline" />
                  <span className="hidden sm:inline">{nextTaskCountdown.slice(0, 5)}</span>
                </span>
              </span>
            </motion.button>

            <motion.button
              type="button"
              data-no-press-css="true"
              whileHover={reducedMotion ? undefined : { scale: 1.02, y: -1 }}
              whileTap={tapSpring}
              transition={buttonTransition}
              onClick={() => triggerHomeButton(() => onOpenMissions('WEEKLY'))}
              aria-label={t.weeklyMissions}
              title={t.weeklyMissions}
              className="relative group rounded-2xl bg-[#07261A]/82 hover:bg-[#0D3A28]/90 border border-white/14 hover:border-[#7DD3FC]/55 shadow-[0_6px_16px_rgba(2,14,9,0.4)] px-2.5 py-2 flex items-center gap-2 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451]"
            >
              {resolvedWeeklyBadge > 0 && (
                <span className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F5C451] text-[#09291B] text-[10px] font-mono-tabular font-extrabold inline-flex items-center justify-center shadow">
                  {formatLocalizedNumber(resolvedWeeklyBadge, lang)}
                </span>
              )}
              <span className="w-8 h-8 rounded-full bg-gradient-to-b from-[#38BDF8]/32 to-[#0C4A6E]/65 border border-[#7DD3FC]/55 text-[#BAE6FD] flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(56,189,248,0.22),inset_0_1px_0_rgba(255,255,255,0.28)] group-hover:scale-105 transition-transform">
                <CalendarDays className="w-4 h-4" />
              </span>
              <span className="min-w-0 flex-1 flex flex-col">
                <span className="text-xs font-semibold text-[#FDFBF4] leading-tight truncate">
                  {t.weeklyMissions}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono-tabular text-[#B8DFC9] leading-tight mt-0.5">
                  <span className="text-[#7DD3FC] font-semibold">
                    {formatLocalizedNumber(completedWeeklyCount, lang)}/{formatLocalizedNumber(WEEKLY_MISSIONS.length, lang)}
                  </span>
                  <span aria-hidden="true" className="text-white/25 hidden sm:inline">·</span>
                  <span className="hidden sm:inline">{t.tasksTabWeekly}</span>
                </span>
              </span>
            </motion.button>
          </div>

          {/* Daily Fixed Challenge & Integrated Tile Packs Quick Row */}
          {onStartDailyChallenge && (
            <div className={`grid gap-2 ${onOpenSanctuary ? 'grid-cols-[1fr_auto_auto]' : 'grid-cols-[1fr_auto]'}`}>
              <motion.button
                type="button"
                data-no-press-css="true"
                whileHover={reducedMotion ? undefined : { scale: 1.015, y: -1 }}
                whileTap={tapSpring}
                transition={buttonTransition}
                onClick={() => triggerHomeButton(onStartDailyChallenge)}
                className={`group rounded-2xl px-3 py-2.5 border flex items-center justify-between gap-2 text-start shadow-[0_6px_16px_rgba(2,14,9,0.4)] transition-colors ${
                  dailyChallengeDoneToday
                    ? 'bg-[#093221]/82 border-[#34D399]/50 text-[#D1FAE5]'
                    : 'bg-gradient-to-r from-[#1A2F22]/88 via-[#0D3826]/88 to-[#1A2F22]/88 hover:brightness-110 border-[#F5C451]/55 text-[#FDFBF4]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-gradient-to-b from-[#34D399]/30 to-[#065F46]/70 border border-[#6EE7B7]/55 text-[#FDE047] flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(52,211,153,0.22),inset_0_1px_0_rgba(255,255,255,0.28)] group-hover:scale-105 transition-transform">
                    {dailyChallengeDoneToday ? (
                      <CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" />
                    ) : (
                      <CalendarCheck className="w-4 h-4 text-[#FDE047]" />
                    )}
                  </span>
                  <span className="min-w-0 flex flex-col">
                    <span className="text-xs font-bold leading-tight truncate">
                      {t.dailyChallenge}
                    </span>
                    <span className="text-[11px] font-mono-tabular text-[#D1E8DC] leading-tight mt-0.5 truncate">
                      {dailyChallengeDoneToday
                        ? `${t.dailyCompletedBadge} · ${dailyChallengeCountdown.slice(0, 5)}`
                        : `${t.dailyChallengeDoubleRewardBadge}`}
                    </span>
                  </span>
                </span>
              </motion.button>

              <motion.button
                type="button"
                data-no-press-css="true"
                whileHover={reducedMotion ? undefined : { scale: 1.03, y: -1 }}
                whileTap={tapSpring}
                transition={buttonTransition}
                onClick={() => triggerHomeButton(() => onOpenTilePacks?.())}
                title={t.tilePacksTitle}
                aria-label={t.tilePacksTitle}
                className="group rounded-2xl px-3.5 py-2.5 bg-gradient-to-b from-[#5B216E]/80 to-[#290F33]/88 hover:brightness-110 border border-[#E879F9]/55 text-[#FAE8FF] shadow-[0_6px_16px_rgba(2,14,9,0.42),inset_0_1px_0_rgba(255,255,255,0.22)] flex flex-col items-center justify-center gap-0.5"
              >
                <Palette className="w-4 h-4 text-[#F0ABFC] group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-semibold whitespace-nowrap">
                  {t.quickTileStyleBtn}
                </span>
              </motion.button>

              {onOpenSanctuary && (
                <motion.button
                  type="button"
                  data-no-press-css="true"
                  whileHover={reducedMotion ? undefined : { scale: 1.03, y: -1 }}
                  whileTap={tapSpring}
                  transition={buttonTransition}
                  onClick={() => triggerHomeButton(onOpenSanctuary)}
                  title={t.sanctuaryTitle}
                  aria-label={t.sanctuaryTitle}
                  className="relative group rounded-2xl px-3 py-2.5 bg-gradient-to-b from-[#0E4A36]/88 to-[#07261B]/92 hover:brightness-110 border border-[#D4AF37]/55 text-[#FDFBF4] shadow-[0_6px_16px_rgba(2,14,9,0.42),inset_0_1px_0_rgba(255,255,255,0.2)] flex flex-col items-center justify-center gap-0.5"
                >
                  {sanctuaryClaimableCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-b from-[#FCE38A] to-[#D4AF37] text-[#052319] text-[10px] font-bold font-mono-tabular flex items-center justify-center shadow ring-1 ring-[#052319]"
                    >
                      {formatLocalizedNumber(sanctuaryClaimableCount, lang)}
                    </span>
                  )}
                  <Landmark className="w-4 h-4 text-[#FCE38A] group-hover:scale-110 transition-transform" />
                  <span className="text-[11px] font-semibold whitespace-nowrap">
                    {t.sanctuaryBtnLabel}
                  </span>
                </motion.button>
              )}
            </div>
          )}

          {/* Consecutive Win Streak Progress / Chest / Ad-Restore Bar */}
          {(pendingWinChests > 0 || winStreakCount > 0 || (lastLostWinStreak ?? 0) > 0) && (
            <div className="rounded-xl bg-[#072216]/86 border border-[#F5C451]/32 px-3 py-2 flex items-center justify-between gap-2 text-xs shadow-[0_6px_16px_rgba(2,14,9,0.38)]">
              {pendingWinChests > 0 && onOpenWinChest ? (
                <button
                  type="button"
                  onClick={() => triggerHomeButton(onOpenWinChest)}
                  className="w-full inline-flex items-center justify-center gap-2 py-1 rounded-lg bg-gradient-to-b from-[#FDE047] to-[#E5AF37] text-[#09291B] font-bold text-xs shadow"
                >
                  <Gift className="w-4 h-4" />
                  <span>
                    {t.winStreakChestReadyTitle} · {t.winStreakChestOpenBtn}
                  </span>
                </button>
              ) : (lastLostWinStreak ?? 0) > 0 && winStreakCount === 0 && onRestoreWinStreakByAd ? (
                <>
                  <span className="inline-flex items-center gap-1.5 text-[#FEF3C7] font-semibold truncate">
                    <Flame className="w-4 h-4 text-[#F59E0B] shrink-0" />
                    <span className="truncate">
                      {t.winStreakLostBody.replace(
                        '{n}',
                        formatLocalizedNumber(lastLostWinStreak ?? 0, lang)
                      )}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleQuickAdRestoreWin()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1F3A2E] hover:bg-[#274B3B] border border-[#34D399]/55 text-[#E6F8EE] text-[11px] font-semibold shrink-0"
                  >
                    <Tv className="w-3.5 h-3.5 text-[#34D399]" />
                    <span>{t.watchAdKeepWinStreak}</span>
                  </button>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5 text-[#FEF3C7] font-semibold">
                    <Flame className="w-4 h-4 text-[#F97316]" />
                    <span>
                      {t.winStreakLabel}: {formatLocalizedNumber(winStreakCount, lang)}
                    </span>
                  </span>
                  <span className="font-mono-tabular text-[11px] font-semibold text-[#FDE68A]">
                    {t.winStreakChestProgress.replace(
                      '{n}',
                      formatLocalizedNumber(
                        winStreakCount % 5 === 0 && winStreakCount > 0 ? 5 : winStreakCount % 5,
                        lang
                      )
                    )}
                  </span>
                </>
              )}
            </div>
          )}

          {adNotice && (
            <div className="rounded-xl bg-[#2B1B1B]/95 border border-[#EF4444]/45 px-3 py-2 text-[11px] text-[#FECACA] text-center shadow">
              {adNotice}
            </div>
          )}

          {dailyGiftReady && (
            <motion.button
              type="button"
              data-no-press-css="true"
              whileHover={reducedMotion ? undefined : { scale: 1.015, y: -1 }}
              whileTap={tapSpring}
              transition={buttonTransition}
              onClick={() => triggerHomeButton(onOpenDailyGift)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0E3F29]/92 via-[#145338]/92 to-[#0E3F29]/92 border border-[#F5C451]/60 text-[#FEF08A] text-xs sm:text-sm font-bold shadow-[0_8px_20px_rgba(2,14,9,0.42)] hover:brightness-110 transition"
            >
              <Gift className="w-4 h-4 text-[#F5C451]" />
              <span>{t.dailyGiftClaimBtn}</span>
            </motion.button>
          )}
        </div>

        {/* Quiet Bottom Keyboard / Control Hint */}
        <footer className="text-center pt-1">
          <p className="text-xs text-[#C8E8D7] font-medium drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] [text-wrap:balance]">
            {t.controlHint}
          </p>
        </footer>
      </div>

      {/* Warning Confirmation Dialog when dismissing the Daily Streak Restore banner */}
      {showStreakResetConfirm && typeof lostStreakDays === 'number' && lostStreakDays > 1 && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="streak-reset-dialog-title"
          className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-[3px] flex items-center justify-center p-4"
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#2B1410] via-[#1F100D] to-[#140A08] border border-[#F59E0B]/70 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.75)] space-y-4 text-center"
          >
            <div className="mx-auto w-14 h-14 rounded-full bg-gradient-to-b from-[#F59E0B]/30 to-[#B45309]/40 border border-[#FBBF24]/70 text-[#FDE047] flex items-center justify-center shadow-[0_0_24px_rgba(245,158,11,0.35)]">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h2
                id="streak-reset-dialog-title"
                className="font-display text-xl font-bold text-[#FEF3C7]"
              >
                {t.streakResetConfirmTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#FDE68A]/90 leading-relaxed">
                {t.streakResetConfirmBody.replace(
                  '{n}',
                  formatLocalizedNumber(lostStreakDays, lang)
                )}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playButtonTap();
                  setShowStreakResetConfirm(false);
                }}
                className="min-h-[44px] px-3 py-2.5 rounded-2xl bg-[#163D2D] hover:bg-[#1E523D] border border-[#34D399]/55 text-[#ECFDF5] text-xs sm:text-sm font-bold transition-colors"
              >
                {t.streakResetConfirmReject}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playButtonTap();
                  setShowStreakResetConfirm(false);
                  if (onConfirmResetLostStreak) {
                    onConfirmResetLostStreak();
                  } else if (onDismissLostStreakBanner) {
                    onDismissLostStreakBanner();
                  }
                }}
                className="min-h-[44px] px-3 py-2.5 rounded-2xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] hover:brightness-110 border border-[#FCA5A5]/60 text-white text-xs sm:text-sm font-bold shadow transition"
              >
                {t.streakResetConfirmAccept}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

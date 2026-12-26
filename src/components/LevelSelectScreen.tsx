import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownUp,
  Award,
  Boxes,
  Brain,
  Check,
  Clock,
  Compass,
  Crown,
  Gift,
  Layers,
  LayoutGrid,
  ListOrdered,
  Lock,
  Medal,
  Play,
  Shapes,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import {
  formatLocalizedNumber,
  getStagePlanMeta,
  Language,
  Translations,
} from '../data/i18n.ts';
import { BackButton } from './BackButton.tsx';
import { CosmeticItem, EMERALD_BACKDROP_IMAGE } from '../data/themes.ts';
import { getBlueprintForLevel } from '../engine/generator.ts';
import {
  getStagePlanForLevel,
  getStagePlanUnlockLevel,
} from '../engine/layouts.ts';
import {
  getMiniGameDifficultyForLevel,
  getMiniGameStageMeta,
  getMiniGameStageModeForLevel,
  MiniGameModeId,
} from '../engine/minigames.ts';
import { DifficultyTier } from '../engine/types.ts';
import { soundEngine } from '../store/audio.ts';
import {
  getNextDailyGiftRemainingMs,
  isDailyGiftAvailable,
} from '../store/economy.ts';
import { StageLeaderboardEntry } from '../store/firebase.ts';
import { PlayerState } from '../store/persistence.ts';

type StageFilterMode = 'ALL' | 'CLASSIC' | MiniGameModeId;
type StageKind = 'CLASSIC' | MiniGameModeId;

interface ModeVisualMeta {
  id: StageKind;
  labelAr: string;
  labelEn: string;
  shortAr: string;
  shortEn: string;
  ruleAr: string;
  ruleEn: string;
  accentHex: string;
  cardBorderClass: string;
  badgeClass: string;
  accentBarClass: string;
  medallionClass: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MODE_VISUALS: Record<StageKind, ModeVisualMeta> = {
  CLASSIC: {
    id: 'CLASSIC',
    labelAr: 'ماهجونغ كلاسيك',
    labelEn: 'Classic Mahjong',
    shortAr: 'كلاسيك',
    shortEn: 'Classic',
    ruleAr: 'طابق كل بلاطتين متشابهتين وحرّتين لإفراغ اللوحة.',
    ruleEn: 'Match pairs of free identical tiles to clear the board.',
    accentHex: '#34D399',
    cardBorderClass: 'border-white/15 hover:border-[#34D399]/55',
    badgeClass: 'bg-[#0E4A36]/90 border-[#34D399]/45 text-[#9EF0C8]',
    accentBarClass: 'border-s-[#34D399]',
    medallionClass: 'bg-[#0C3B28] text-[#FDFBF4] border-[#34D399]/30',
    icon: Layers,
  },
  TRIPLE_MATCH: {
    id: 'TRIPLE_MATCH',
    labelAr: 'التطابق الثلاثي · 3×',
    labelEn: 'Triple Match · 3×',
    shortAr: 'ثلاثي 3×',
    shortEn: 'Triple 3×',
    ruleAr: 'اجمع 3 بلاطات متطابقة في الصينية لإزالتها معاً.',
    ruleEn: 'Collect 3 identical tiles in the tray to clear them.',
    accentHex: '#F5C451',
    cardBorderClass: 'border-[#F5C451]/40 hover:border-[#FDE047]/80',
    badgeClass: 'bg-[#463109]/92 border-[#F5C451]/70 text-[#FDE68A]',
    accentBarClass: 'border-s-[#F5C451]',
    medallionClass: 'bg-[#3F2C08] text-[#FDE68A] border-[#F5C451]/55',
    icon: Boxes,
  },
  MEMORY_SANCTUARY: {
    id: 'MEMORY_SANCTUARY',
    labelAr: 'ذاكرة الأزواج',
    labelEn: 'Pair Memory',
    shortAr: 'ذاكرة',
    shortEn: 'Memory',
    ruleAr: 'اقلب البطاقات وتذكّر أماكن الأزواج المتطابقة.',
    ruleEn: 'Flip cards and recall matching tile pairs.',
    accentHex: '#C084FC',
    cardBorderClass: 'border-[#C084FC]/35 hover:border-[#D8B4FE]/75',
    badgeClass: 'bg-[#2E1A4A]/92 border-[#C084FC]/60 text-[#E9D5FF]',
    accentBarClass: 'border-s-[#C084FC]',
    medallionClass: 'bg-[#2A1744] text-[#E9D5FF] border-[#C084FC]/50',
    icon: Brain,
  },
  SLIDING_MOSAIC: {
    id: 'SLIDING_MOSAIC',
    labelAr: 'منزلقة 3×3',
    labelEn: 'Sliding 3×3',
    shortAr: 'منزلقة',
    shortEn: 'Sliding',
    ruleAr: 'حرّك البلاطات نحو الفراغ لترتيبها من 1 إلى 8.',
    ruleEn: 'Slide tiles into the empty slot to order 1–8.',
    accentHex: '#38BDF8',
    cardBorderClass: 'border-[#38BDF8]/35 hover:border-[#7DD3FC]/75',
    badgeClass: 'bg-[#0C334C]/92 border-[#38BDF8]/60 text-[#BAE6FD]',
    accentBarClass: 'border-s-[#38BDF8]',
    medallionClass: 'bg-[#0B2D45] text-[#BAE6FD] border-[#38BDF8]/50',
    icon: LayoutGrid,
  },
  PATTERN_MATRIX: {
    id: 'PATTERN_MATRIX',
    labelAr: 'مصفوفة الأنماط',
    labelEn: 'Pattern Matrix',
    shortAr: 'أنماط',
    shortEn: 'Patterns',
    ruleAr: 'اكتشف قاعدة التناظر واختر البلاطة المفقودة.',
    ruleEn: 'Spot the symmetry rule and place the missing tile.',
    accentHex: '#FB7185',
    cardBorderClass: 'border-[#FB7185]/35 hover:border-[#FDA4AF]/75',
    badgeClass: 'bg-[#461926]/92 border-[#FB7185]/60 text-[#FECDD3]',
    accentBarClass: 'border-s-[#FB7185]',
    medallionClass: 'bg-[#3F1622] text-[#FECDD3] border-[#FB7185]/50',
    icon: Shapes,
  },
  SEQUENCE_LINK: {
    id: 'SEQUENCE_LINK',
    labelAr: 'سلسلة التناغم',
    labelEn: 'Harmony Sequence',
    shortAr: 'تسلسل',
    shortEn: 'Sequence',
    ruleAr: 'راقب توهج البلاطات واضغطها بنفس الترتيب.',
    ruleEn: 'Watch the glowing order and tap tiles back in sequence.',
    accentHex: '#2DD4BF',
    cardBorderClass: 'border-[#2DD4BF]/35 hover:border-[#5EEAD4]/75',
    badgeClass: 'bg-[#0D3C3A]/92 border-[#2DD4BF]/60 text-[#99F6E4]',
    accentBarClass: 'border-s-[#2DD4BF]',
    medallionClass: 'bg-[#0B3534] text-[#99F6E4] border-[#2DD4BF]/50',
    icon: ListOrdered,
  },
  QUICK_SORT: {
    id: 'QUICK_SORT',
    labelAr: 'الفرز السريع',
    labelEn: 'Quick Sort',
    shortAr: 'فرز سريع',
    shortEn: 'Sort',
    ruleAr: 'صنّف كل بلاطة بسرعة إلى سلة عائلتها الصحيحة.',
    ruleEn: 'Sort each incoming tile into its matching family basket.',
    accentHex: '#FB923C',
    cardBorderClass: 'border-[#FB923C]/40 hover:border-[#FDBA74]/80',
    badgeClass: 'bg-[#46210B]/92 border-[#FB923C]/65 text-[#FED7AA]',
    accentBarClass: 'border-s-[#FB923C]',
    medallionClass: 'bg-[#3D1D0A] text-[#FED7AA] border-[#FB923C]/55',
    icon: ArrowDownUp,
  },
};

const FILTER_ORDER: StageFilterMode[] = [
  'ALL',
  'CLASSIC',
  'TRIPLE_MATCH',
  'QUICK_SORT',
  'MEMORY_SANCTUARY',
  'SLIDING_MOSAIC',
  'SEQUENCE_LINK',
  'PATTERN_MATRIX',
];

interface LevelSelectScreenProps {
  t: Translations;
  lang: Language;
  player: PlayerState;
  homeWallpaper: CosmeticItem;
  highestUnlockedLevel: number;
  stageChampionsByLevel: Record<number, StageLeaderboardEntry[]>;
  onSelectLevel: (levelNumber: number) => void;
  onOpenStageRanking: (levelNumber: number) => void;
  onOpenDailyGift: () => void;
  onBack: () => void;
}

function difficultyLabel(tier: DifficultyTier, t: Translations): string {
  switch (tier) {
    case 'SERENE':
      return t.difficultySerene;
    case 'BALANCED':
      return t.difficultyBalanced;
    case 'STRATEGIC':
      return t.difficultyStrategic;
    case 'MASTER':
      return t.difficultyMaster;
  }
}

const DailyGiftBanner: React.FC<{
  economy: PlayerState['economy'];
  isAr: boolean;
  t: Translations;
  onOpenDailyGift: () => void;
}> = React.memo(({ economy, isAr, t, onOpenDailyGift }) => {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const giftReady = isDailyGiftAvailable(economy, nowMs);
  const giftNextMs = getNextDailyGiftRemainingMs(economy, nowMs);
  const totalSecs = Math.max(0, Math.floor(giftNextMs / 1000));
  const giftCountdown = `${String(Math.floor(totalSecs / 3600)).padStart(2, '0')}:${String(
    Math.floor((totalSecs % 3600) / 60)
  ).padStart(2, '0')}:${String(totalSecs % 60).padStart(2, '0')}`;
  const lastGift = economy.dailyGift?.lastReward;

  return (
    <div className="mb-2 shrink-0">
      {giftReady ? (
        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playHomeButton();
            onOpenDailyGift();
          }}
          className="w-full rounded-2xl bg-gradient-to-r from-[#2D240E]/92 via-[#1A3523]/92 to-[#0A2F20]/92 border border-[#F5C451]/70 px-4 py-2.5 flex items-center justify-between gap-3 shadow-lg transition-transform active:scale-[0.99]"
        >
          <div className="flex items-center gap-3 min-w-0 text-start">
            <div className="w-9 h-9 rounded-full bg-gradient-to-b from-[#FDE047]/35 to-[#B45309]/45 border border-[#FDE047]/70 text-[#FEF08A] flex items-center justify-center shrink-0">
              <Gift className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#FDFBF4] truncate">
                {t.dailyGiftTitle}
              </div>
              <div className="text-[11px] text-[#FDE047] truncate">
                {t.dailyGiftReadyBadge}
              </div>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-lg bg-[#F5C451] text-[#09291B] text-xs font-bold whitespace-nowrap shrink-0">
            {t.claimReward}
          </span>
        </button>
      ) : (
        <div className="w-full rounded-2xl bg-[#072418]/84 border border-white/12 px-3.5 py-2 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#0D3928] border border-white/15 text-[#A8D5BD] flex items-center justify-center shrink-0">
              <Gift className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#FDFBF4] truncate">
                {t.dailyGiftTitle}
                {lastGift ? ` · ${isAr ? lastGift.titleAr : lastGift.titleEn}` : ''}
              </div>
              <div className="text-[11px] font-mono-tabular text-[#A8D5BD] inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#F5C451]/80" />
                <span>
                  {t.dailyGiftNextIn} {giftCountdown}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({
  t,
  lang,
  player,
  homeWallpaper,
  highestUnlockedLevel,
  stageChampionsByLevel,
  onSelectLevel,
  onOpenStageRanking,
  onOpenDailyGift,
  onBack,
}) => {
  const isAr = lang === 'ar';
  const [imgFailed, setImgFailed] = useState(false);
  const [lockedToast, setLockedToast] = useState<string | null>(null);
  const [shakingLevel, setShakingLevel] = useState<number | null>(null);
  const [activeFilter, setActiveFilter] = useState<StageFilterMode>('ALL');
  const currentCardRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const lockedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [homeWallpaper.id]);

  const totalDisplayedLevels = Math.max(32, highestUnlockedLevel + 14);

  const levels = useMemo(() => {
    return Array.from({ length: totalDisplayedLevels }, (_, idx) => {
      const levelNumber = idx + 1;
      const mgMode = getMiniGameStageModeForLevel(levelNumber);
      if (mgMode) {
        const mgDiff = getMiniGameDifficultyForLevel(levelNumber);
        const mgMeta = getMiniGameStageMeta(mgMode);
        return {
          levelNumber,
          kind: mgMode as StageKind,
          nameEn: mgMeta.nameEn,
          nameAr: mgMeta.nameAr,
          tier: (mgDiff === 'MASTER'
            ? 'STRATEGIC'
            : mgDiff === 'ADEPT'
              ? 'BALANCED'
              : 'SERENE') as DifficultyTier,
          stagePlan: 'CLASSIC_SANCTUARY' as const,
          isPlanUnlockStage: false,
          tileCount: mgMeta.tileCountForLevel(mgDiff),
        };
      }
      const deterministicSeed = (levelNumber * 2654435761) >>> 0;
      const bp = getBlueprintForLevel(levelNumber, deterministicSeed);
      const stagePlan = getStagePlanForLevel(levelNumber, bp.stagePlan);
      return {
        levelNumber,
        kind: 'CLASSIC' as StageKind,
        nameEn: bp.nameEn,
        nameAr: bp.nameAr,
        tier: bp.targetDifficulty,
        stagePlan,
        isPlanUnlockStage:
          levelNumber > 1 && getStagePlanUnlockLevel(stagePlan) === levelNumber,
        tileCount: bp.slots.length,
      };
    });
  }, [totalDisplayedLevels]);

  const filteredLevels = useMemo(() => {
    if (activeFilter === 'ALL') return levels;
    return levels.filter((lv) => lv.kind === activeFilter);
  }, [levels, activeFilter]);

  const scrollToCurrentLevel = (smooth: boolean) => {
    const container = listRef.current;
    const card = currentCardRef.current;
    if (!container || !card) return;
    const targetTop = Math.max(
      0,
      card.offsetTop - container.clientHeight / 2 + card.offsetHeight / 2
    );
    container.scrollTo({
      top: targetTop,
      behavior: smooth ? 'smooth' : 'auto',
    });
  };

  useEffect(() => {
    if (activeFilter !== 'ALL') {
      listRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const timer = window.setTimeout(() => {
      scrollToCurrentLevel(!player.preferences.reducedMotion);
    }, 80);
    return () => window.clearTimeout(timer);
  }, [player.preferences.reducedMotion, highestUnlockedLevel, activeFilter]);

  useEffect(() => {
    return () => {
      if (lockedTimerRef.current !== null) {
        window.clearTimeout(lockedTimerRef.current);
      }
    };
  }, []);

  const handleLockedTap = (lv: number) => {
    soundEngine.unlock();
    soundEngine.playBlocked();
    setShakingLevel(lv);
    setLockedToast(t.levelLockedHint);
    window.setTimeout(() => setShakingLevel(null), 260);
    if (lockedTimerRef.current !== null) {
      window.clearTimeout(lockedTimerRef.current);
    }
    lockedTimerRef.current = window.setTimeout(() => {
      setLockedToast(null);
    }, 1900);
  };

  const handleJumpToCurrent = () => {
    soundEngine.unlock();
    soundEngine.playButtonTap();
    if (activeFilter !== 'ALL') {
      setActiveFilter('ALL');
    } else {
      scrollToCurrentLevel(!player.preferences.reducedMotion);
    }
  };

  const activeBoardLevel =
    player.activeBoard &&
    player.activeBoard.tiles.some((bt) => !bt.removed) &&
    (player.activeBoard.trayTiles?.length ?? 0) < 4
      ? player.activeBoard.levelNumber
      : null;

  return (
    <div
      className="fixed inset-0 w-full h-[100dvh] overflow-hidden text-[#FDFBF4] flex flex-col select-none"
      style={{
        background:
          homeWallpaper.boardGradient ||
          'radial-gradient(circle at 50% 35%, #0E4B33 0%, #062519 85%)',
      }}
    >
      {/* Selected Home Screen Wallpaper */}
      {!imgFailed && (
        <img
          decoding="async"
          src={homeWallpaper.boardImage || EMERALD_BACKDROP_IMAGE}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover opacity-65 pointer-events-none ${
            !player.preferences.reducedMotion && homeWallpaper.motionEffect === 'ROTATE_180'
              ? 'animate-bg-rotate-180'
              : !player.preferences.reducedMotion && homeWallpaper.motionEffect === 'PAN_SWAY'
                ? 'animate-bg-pan-sway'
                : !player.preferences.reducedMotion && homeWallpaper.motionEffect === 'BREATHE_DRIFT'
                  ? 'animate-bg-breathe-drift'
                  : ''
          }`}
        />
      )}

      {/* Portrait Shell */}
      <div className="relative z-10 w-full max-w-[540px] mx-auto h-full flex flex-col px-4 sm:px-6 pb-4">
        {/* Persistent Top Bar with Always-Visible Back Button */}
        <header className="relative z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 pt-[max(0.85rem,env(safe-area-inset-top))] pb-3 mb-2 flex items-center justify-between gap-2.5 shrink-0 bg-[#051B12]/84 backdrop-blur-md border-b border-white/10 shadow-[0_8px_24px_rgba(0,0,0,0.3)]">
          <BackButton
            lang={lang}
            label={t.backBtnLabel}
            onClick={onBack}
            showLabel
            tone="emerald"
          />

          <div className="text-center min-w-0 flex-1">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#FDFBF4] truncate">
              {t.levelSelectTitle}
            </h1>
            <p className="text-[11px] text-[#A8D5BD] truncate">
              {t.levelSelectSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={handleJumpToCurrent}
            className="h-10 px-3 rounded-full bg-gradient-to-b from-[#3E2C07]/90 to-[#1E1504]/92 hover:from-[#573E0B] border border-[#F5C451]/60 text-xs text-[#FEF08A] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-[0_6px_16px_rgba(245,196,81,0.2),inset_0_1px_0_rgba(255,255,255,0.24)] transition-all hover:scale-[1.04] active:scale-95"
          >
            <Compass className="w-4 h-4 text-[#FDE047]" />
            <span>
              {t.jumpToCurrent} · {formatLocalizedNumber(highestUnlockedLevel, lang)}
            </span>
          </button>
        </header>

        {/* Locked feedback toast */}
        {lockedToast && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none px-4">
            <div className="px-4 py-2 rounded-full bg-[#1F1414]/92 border border-[#EF4444]/40 text-xs text-[#FCA5A5] shadow-xl whitespace-nowrap">
              {lockedToast}
            </div>
          </div>
        )}

        {/* 24h Daily Gift Banner (isolated clock avoids re-rendering all stage cards every second) */}
        <DailyGiftBanner
          economy={player.economy}
          isAr={isAr}
          t={t}
          onOpenDailyGift={onOpenDailyGift}
        />

        {/* Horizontal Gameplay Mode Filter Bar */}
        <div className="mb-2 shrink-0 -mx-1 px-1 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {FILTER_ORDER.map((filterId) => {
            const selected = activeFilter === filterId;
            if (filterId === 'ALL') {
              return (
                <button
                  key="filter-all"
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playButtonTap();
                    setActiveFilter('ALL');
                  }}
                  className={`h-8 px-3 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#FDFBF4] text-[#072217] border-white shadow-sm'
                      : 'bg-[#072217]/80 text-[#C6E4D4] border-white/15 hover:border-white/35'
                  }`}
                >
                  {isAr ? 'الكل' : 'All'}
                </button>
              );
            }
            const meta = MODE_VISUALS[filterId];
            const Icon = meta.icon;
            return (
              <button
                key={`filter-${filterId}`}
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playButtonTap();
                  setActiveFilter(filterId);
                }}
                className={`h-8 px-2.5 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  selected
                    ? `${meta.badgeClass} ring-1 ring-white/40 shadow-md`
                    : 'bg-[#072217]/78 text-[#B9DAC9] border-white/12 hover:border-white/30'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{isAr ? meta.shortAr : meta.shortEn}</span>
              </button>
            );
          })}
        </div>

        {/* Vertical Scrollable Mode-Coded Level Path */}
        <div
          ref={listRef}
          className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain pe-1 py-1.5 space-y-3 scroll-smooth"
        >
          {filteredLevels.map((lv) => {
            const visual = MODE_VISUALS[lv.kind];
            const ModeIcon = visual.icon;
            const isSpecialMode = lv.kind !== 'CLASSIC';
            const isCompleted = player.stats.completedLevels.includes(lv.levelNumber);
            const isReachedCurrent = lv.levelNumber === highestUnlockedLevel;
            const isUnlocked = lv.levelNumber <= highestUnlockedLevel;
            const isUpcomingLocked = !isUnlocked;
            const isInProgress = activeBoardLevel === lv.levelNumber;
            const bestScore = player.stats.personalBestByLevel[lv.levelNumber];
            const bestStars = player.stats.bestStarsByLevel?.[lv.levelNumber] ?? 0;
            const stageTop3 = stageChampionsByLevel[lv.levelNumber] ?? [];
            const isShaking = shakingLevel === lv.levelNumber;

            const activateStage = () => {
              if (isUpcomingLocked) {
                handleLockedTap(lv.levelNumber);
                return;
              }
              soundEngine.unlock();
              soundEngine.playHomeButton();
              onSelectLevel(lv.levelNumber);
            };

            return (
              <div
                key={lv.levelNumber}
                ref={isReachedCurrent ? currentCardRef : undefined}
                role="button"
                tabIndex={0}
                aria-disabled={isUpcomingLocked}
                onClick={activateStage}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    activateStage();
                  }
                }}
                className={`relative w-full text-start rounded-2xl border border-s-4 p-3.5 transition-all overflow-hidden cursor-pointer ${visual.accentBarClass} ${
                  isShaking ? 'animate-tile-shake' : ''
                } ${
                  isReachedCurrent
                    ? 'bg-gradient-to-r from-[#0F4F37]/95 via-[#0B3C29]/95 to-[#082B1D]/95 border-[#F5C451] shadow-[0_10px_28px_rgba(0,0,0,0.48)] ring-1 ring-[#F5C451]/40'
                    : isUnlocked
                      ? `bg-[#082A1D]/88 hover:bg-[#0D3C2A]/92 ${visual.cardBorderClass} shadow-md active:scale-[0.99]`
                      : `bg-[#061D14]/70 border-white/10`
                }`}
              >
                {/* Prominent Gameplay Mode Badge — Always sharp and readable even before unlocking! */}
                <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold whitespace-nowrap shadow-sm ${visual.badgeClass}`}
                    >
                      <ModeIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{isAr ? visual.labelAr : visual.labelEn}</span>
                    </span>

                    {isReachedCurrent && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5C451]/20 border border-[#F5C451]/55 text-[10px] font-semibold text-[#FDE047]">
                        <Sparkles className="w-2.5 h-2.5" />
                        {t.levelReachedBadge}
                      </span>
                    )}

                    {isInProgress && !isReachedCurrent && (
                      <span className="px-2 py-0.5 rounded-full bg-[#34D399]/18 border border-[#34D399]/45 text-[10px] font-semibold text-[#8CE0B8]">
                        {t.levelInProgress}
                      </span>
                    )}

                    {isCompleted && !isReachedCurrent && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#14533B] border border-[#34D399]/35 text-[10px] font-medium text-[#8CE0B8]">
                        <Check className="w-2.5 h-2.5" />
                        {t.levelCompletedBadge}
                      </span>
                    )}
                  </div>

                  {isUpcomingLocked && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundEngine.unlock();
                          soundEngine.playButtonTap();
                          onOpenStageRanking(lv.levelNumber);
                        }}
                        className="h-7 px-2.5 rounded-full bg-[#061C13]/92 hover:bg-[#0B3322] border border-[#F5C451]/35 text-[10px] font-medium text-[#F5C451] inline-flex items-center gap-1"
                      >
                        <Trophy className="w-3 h-3" />
                        <span>{t.viewStageRanking}</span>
                      </button>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#061C13]/90 border border-white/15 text-[10px] font-medium text-[#B8D2C5]">
                        <Lock className="w-3 h-3 text-[#F5C451]/85" />
                        <span>{t.levelUpcomingLocked}</span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Main Card Body */}
                <div
                  className={`flex items-center justify-between gap-3 transition-all ${
                    isUpcomingLocked ? 'opacity-65' : ''
                  }`}
                >
                  {/* Level Number Medallion */}
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center font-mono-tabular text-base font-bold shrink-0 border ${
                        isReachedCurrent
                          ? 'bg-[#F5C451] text-[#082418] border-[#FCE38A] shadow-md'
                          : isCompleted
                            ? 'bg-[#124D36] text-[#8CE0B8] border-[#34D399]/40'
                            : isUnlocked
                              ? visual.medallionClass
                              : 'bg-[#0A251B] text-[#7D9E8E] border-white/10'
                      }`}
                    >
                      <span>{formatLocalizedNumber(lv.levelNumber, lang)}</span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display text-base sm:text-lg font-semibold text-[#FDFBF4] truncate">
                          {isAr ? lv.nameAr : lv.nameEn}
                        </span>

                        {bestStars > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-[#FDE047]">
                            {Array.from({ length: 3 }, (_, idx) => (
                              <Star
                                key={idx}
                                className={`w-3 h-3 ${
                                  idx < bestStars
                                    ? 'fill-current text-[#FDE047]'
                                    : 'text-white/20'
                                }`}
                              />
                            ))}
                          </span>
                        )}
                      </div>

                      {/* Crisp 1-line mode objective so player knows what to expect before entering */}
                      <p className="text-[11px] text-[#C8E4D5]/90 leading-snug line-clamp-1">
                        {isAr ? visual.ruleAr : visual.ruleEn}
                      </p>

                      <div className="flex items-center gap-2 text-[11px] text-[#A8D5BD]/90 tabular-nums flex-wrap pt-0.5">
                        <span>{difficultyLabel(lv.tier, t)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {formatLocalizedNumber(lv.tileCount, lang)}{' '}
                          {isSpecialMode ? (isAr ? 'بلاطة' : 'tiles') : t.tilesLeft}
                        </span>
                        {!isSpecialMode && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#D8F3E5]">
                              {getStagePlanMeta(lv.stagePlan, t).name}
                            </span>
                          </>
                        )}
                        {lv.isPlanUnlockStage && (
                          <span className="text-[11px] font-semibold text-[#FDE047]">
                            ✦ {t.newMechanicBadge}
                          </span>
                        )}
                        {bestScore ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#F5C451] font-mono-tabular">
                              {t.score}: {formatLocalizedNumber(bestScore, lang)}
                            </span>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Right Action Cluster for Unlocked Stages */}
                  {isUnlocked && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundEngine.unlock();
                          soundEngine.playButtonTap();
                          onOpenStageRanking(lv.levelNumber);
                        }}
                        aria-label={`${t.viewStageRanking} ${lv.levelNumber}`}
                        className="h-9 px-2.5 rounded-xl bg-[#072116]/85 hover:bg-[#0D3928] border border-[#F5C451]/35 text-[11px] font-semibold text-[#F5C451] inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <Trophy className="w-3.5 h-3.5 shrink-0" />
                        <span className="hidden sm:inline">{t.viewStageRanking}</span>
                      </button>
                      <div
                        className={`w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 ${
                          isReachedCurrent
                            ? 'bg-[#F5C451] text-[#09291B] shadow-md'
                            : 'bg-white/12 text-[#FDFBF4]'
                        }`}
                      >
                        <Play className="w-4 h-4 fill-current ms-0.5" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Individual Per-Stage Global Top 3 Strip */}
                {!isUpcomingLocked && stageTop3.length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] tabular-nums flex-wrap">
                    <div className="flex items-center gap-2.5 flex-wrap min-w-0">
                      {stageTop3.slice(0, 3).map((rec, rankIdx) => {
                        const isGold = rankIdx === 0;
                        const isSilver = rankIdx === 1;
                        return (
                          <span
                            key={`${rec.ownerId}-${rankIdx}`}
                            className={`inline-flex items-center gap-1 font-medium truncate max-w-[140px] ${
                              isGold
                                ? 'text-[#FDE047]'
                                : isSilver
                                  ? 'text-[#E2E8F0]'
                                  : 'text-[#FDBA74]'
                            }`}
                          >
                            {isGold ? (
                              <Crown className="w-3 h-3 fill-current shrink-0" />
                            ) : isSilver ? (
                              <Medal className="w-3 h-3 shrink-0" />
                            ) : (
                              <Award className="w-3 h-3 shrink-0" />
                            )}
                            <span className="truncate">{rec.displayName}</span>
                            <span className="font-mono-tabular opacity-90">
                              {formatLocalizedNumber(rec.score, lang)}
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

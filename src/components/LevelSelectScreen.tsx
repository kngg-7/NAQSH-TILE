import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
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
  Star,
  Trophy,
  X,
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
import { DifficultyTier, StagePlanId } from '../engine/types.ts';
import { soundEngine } from '../store/audio.ts';
import {
  getNextDailyGiftRemainingMs,
  isDailyGiftAvailable,
} from '../store/economy.ts';
import { StageLeaderboardEntry } from '../store/firebase.ts';
import { PlayerState } from '../store/persistence.ts';

type StageFilterMode = 'ALL' | 'CLASSIC' | MiniGameModeId;
type StageKind = 'CLASSIC' | MiniGameModeId;

interface StageEntry {
  levelNumber: number;
  kind: StageKind;
  nameEn: string;
  nameAr: string;
  tier: DifficultyTier;
  stagePlan: StagePlanId;
  isPlanUnlockStage: boolean;
  tileCount: number;
}

interface ModeVisualMeta {
  id: StageKind;
  labelAr: string;
  labelEn: string;
  shortAr: string;
  shortEn: string;
  ruleAr: string;
  ruleEn: string;
  accentHex: string;
  nodeBg: string;
  nodeRing: string;
  iconBg: string;
  filterActiveClass: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MODE_VISUALS: Record<StageKind, ModeVisualMeta> = {
  CLASSIC: {
    id: 'CLASSIC',
    labelAr: 'ماهجونغ كلاسيك',
    labelEn: 'Classic Mahjong',
    shortAr: 'كلاسيك',
    shortEn: 'Classic',
    ruleAr: 'طابق كل بلاطتين متشابهتين وحرتين لإفراغ اللوحة.',
    ruleEn: 'Match pairs of free identical tiles to clear the board.',
    accentHex: '#34D399',
    nodeBg: 'radial-gradient(circle at 32% 28%, #1F7A56 0%, #0D442F 72%, #07281B 100%)',
    nodeRing: '#34D399',
    iconBg: '#063B27',
    filterActiveClass: 'bg-[#0E4A36] border-[#34D399]/70 text-[#A7F3D0]',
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
    nodeBg: 'radial-gradient(circle at 32% 28%, #8F6818 0%, #52390B 72%, #2B1E05 100%)',
    nodeRing: '#F5C451',
    iconBg: '#463007',
    filterActiveClass: 'bg-[#463109] border-[#F5C451]/75 text-[#FDE68A]',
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
    nodeBg: 'radial-gradient(circle at 32% 28%, #6D3EA8 0%, #3E2163 72%, #211136 100%)',
    nodeRing: '#C084FC',
    iconBg: '#321952',
    filterActiveClass: 'bg-[#2E1A4A] border-[#C084FC]/70 text-[#E9D5FF]',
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
    nodeBg: 'radial-gradient(circle at 32% 28%, #1C6E99 0%, #0E415E 72%, #072233 100%)',
    nodeRing: '#38BDF8',
    iconBg: '#0A354D',
    filterActiveClass: 'bg-[#0C334C] border-[#38BDF8]/70 text-[#BAE6FD]',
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
    nodeBg: 'radial-gradient(circle at 32% 28%, #9C3148 0%, #591A28 72%, #2F0D15 100%)',
    nodeRing: '#FB7185',
    iconBg: '#4A1521',
    filterActiveClass: 'bg-[#461926] border-[#FB7185]/70 text-[#FECDD3]',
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
    nodeBg: 'radial-gradient(circle at 32% 28%, #177870 0%, #0D4742 72%, #062623 100%)',
    nodeRing: '#2DD4BF',
    iconBg: '#093B37',
    filterActiveClass: 'bg-[#0D3C3A] border-[#2DD4BF]/70 text-[#99F6E4]',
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
    nodeBg: 'radial-gradient(circle at 32% 28%, #A34E18 0%, #5E2B0D 72%, #311606 100%)',
    nodeRing: '#FB923C',
    iconBg: '#4E230A',
    filterActiveClass: 'bg-[#46210B] border-[#FB923C]/70 text-[#FED7AA]',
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

const NODE_STEP_Y = 112;
const TOP_PAD_Y = 74;
const BOTTOM_PAD_Y = 128;

function getNodeXPct(index: number): number {
  // Smooth S-curve sway between 24% and 76% of the trail width
  return 50 + Math.sin(index * 0.92) * 26;
}

function buildCurvePath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midY = (prev.y + curr.y) / 2;
    d += ` C ${prev.x} ${midY}, ${curr.x} ${midY}, ${curr.x} ${curr.y}`;
  }
  return d;
}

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
  hideWallpaper?: boolean;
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

const DailyGiftHeaderButton: React.FC<{
  economy: PlayerState['economy'];
  t: Translations;
  onOpenDailyGift: () => void;
  onShowCooldown: (msg: string) => void;
}> = React.memo(({ economy, t, onOpenDailyGift, onShowCooldown }) => {
  const [giftReady, setGiftReady] = useState(() => isDailyGiftAvailable(economy, Date.now()));

  useEffect(() => {
    const sync = () => setGiftReady(isDailyGiftAvailable(economy, Date.now()));
    sync();
    const id = window.setInterval(sync, 30_000);
    return () => window.clearInterval(id);
  }, [economy]);

  const handleClick = () => {
    soundEngine.unlock();
    if (isDailyGiftAvailable(economy, Date.now())) {
      soundEngine.playHomeButton();
      onOpenDailyGift();
      return;
    }
    soundEngine.playButtonTap();
    const remainingMs = getNextDailyGiftRemainingMs(economy, Date.now());
    const totalSecs = Math.max(0, Math.floor(remainingMs / 1000));
    const h = String(Math.floor(totalSecs / 3600)).padStart(2, '0');
    const m = String(Math.floor((totalSecs % 3600) / 60)).padStart(2, '0');
    const s = String(totalSecs % 60).padStart(2, '0');
    onShowCooldown(`${t.dailyGiftNextIn} ${h}:${m}:${s}`);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={t.dailyGiftTitle}
      className={`relative w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 border transition-transform active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047] ${
        giftReady
          ? 'bg-gradient-to-b from-[#F5C451] to-[#C6891B] border-[#FEF08A] text-[#09291B] shadow-[0_0_16px_rgba(245,196,81,0.55)]'
          : 'bg-[#08261B]/90 border-white/20 text-[#CBE8D8] hover:border-[#F5C451]/50'
      }`}
    >
      <Gift className="w-[18px] h-[18px]" />
    </button>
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
  hideWallpaper = false,
}) => {
  const isAr = lang === 'ar';
  const [imgFailed, setImgFailed] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<StageFilterMode>('ALL');
  const [selectedStage, setSelectedStage] = useState<StageEntry | null>(null);
  const [shakingLevel, setShakingLevel] = useState<number | null>(null);
  const currentNodeRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const reducedMotion = player.preferences.reducedMotion;

  useEffect(() => {
    setImgFailed(false);
  }, [homeWallpaper.id]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2200);
  };

  const totalDisplayedLevels = Math.max(32, highestUnlockedLevel + 14);

  const levels = useMemo<StageEntry[]>(() => {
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

  const totalStarsEarned = useMemo(() => {
    const map = player.stats.bestStarsByLevel ?? {};
    let sum = 0;
    for (const v of Object.values(map)) {
      sum += Number(v) || 0;
    }
    return sum;
  }, [player.stats.bestStarsByLevel]);

  const activeBoardLevel =
    player.activeBoard &&
    player.activeBoard.tiles.some((bt) => !bt.removed) &&
    (player.activeBoard.trayTiles?.length ?? 0) < 4
      ? player.activeBoard.levelNumber
      : null;

  const trailPoints = useMemo(() => {
    return filteredLevels.map((_, idx) => ({
      x: getNodeXPct(idx),
      y: TOP_PAD_Y + idx * NODE_STEP_Y,
    }));
  }, [filteredLevels]);

  const lastClearedTrailIndex = useMemo(() => {
    let last = -1;
    for (let i = 0; i < filteredLevels.length; i++) {
      if (filteredLevels[i].levelNumber <= highestUnlockedLevel) {
        last = i;
      } else {
        break;
      }
    }
    return last;
  }, [filteredLevels, highestUnlockedLevel]);

  const svgHeight = useMemo(() => {
    if (filteredLevels.length === 0) return 240;
    return TOP_PAD_Y + (filteredLevels.length - 1) * NODE_STEP_Y + BOTTOM_PAD_Y;
  }, [filteredLevels.length]);

  const fullPathD = useMemo(() => buildCurvePath(trailPoints), [trailPoints]);
  const unlockedPathD = useMemo(() => {
    if (lastClearedTrailIndex < 1) return '';
    return buildCurvePath(trailPoints.slice(0, lastClearedTrailIndex + 1));
  }, [trailPoints, lastClearedTrailIndex]);

  const scrollToCurrentLevel = (smooth: boolean) => {
    const container = scrollRef.current;
    const node = currentNodeRef.current;
    if (!container || !node) return;
    const targetTop = Math.max(
      0,
      node.offsetTop - container.clientHeight / 2 + node.offsetHeight / 2
    );
    container.scrollTo({
      top: targetTop,
      behavior: smooth ? 'smooth' : 'auto',
    });
  };

  useEffect(() => {
    if (activeFilter !== 'ALL') {
      scrollRef.current?.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      return;
    }
    const timer = window.setTimeout(() => {
      scrollToCurrentLevel(!reducedMotion);
    }, 90);
    return () => window.clearTimeout(timer);
  }, [reducedMotion, highestUnlockedLevel, activeFilter]);

  const handleJumpToCurrent = () => {
    soundEngine.unlock();
    soundEngine.playButtonTap();
    if (activeFilter !== 'ALL') {
      setActiveFilter('ALL');
    } else {
      scrollToCurrentLevel(!reducedMotion);
    }
  };

  const handleNodeClick = (lv: StageEntry) => {
    const isUnlocked = lv.levelNumber <= highestUnlockedLevel;
    soundEngine.unlock();
    if (isUnlocked) {
      soundEngine.playButtonTap();
    } else {
      soundEngine.playBlocked();
      setShakingLevel(lv.levelNumber);
      window.setTimeout(() => setShakingLevel(null), 260);
    }
    setSelectedStage(lv);
  };

  const selectedVisual = selectedStage ? MODE_VISUALS[selectedStage.kind] : null;
  const SelectedIcon = selectedVisual?.icon;
  const selectedUnlocked = selectedStage
    ? selectedStage.levelNumber <= highestUnlockedLevel
    : false;
  const selectedStars = selectedStage
    ? (player.stats.bestStarsByLevel?.[selectedStage.levelNumber] ?? 0)
    : 0;
  const selectedBestScore = selectedStage
    ? player.stats.personalBestByLevel[selectedStage.levelNumber]
    : undefined;
  const selectedTop3 = selectedStage
    ? (stageChampionsByLevel[selectedStage.levelNumber] ?? [])
    : [];

  return (
    <div
      className="fixed inset-0 w-full h-[100dvh] overflow-hidden text-[#FDFBF4] flex flex-col select-none"
      style={{
        background: hideWallpaper
          ? 'transparent'
          : homeWallpaper.boardGradient ||
            'radial-gradient(circle at 50% 35%, #0E4B33 0%, #062519 85%)',
      }}
    >
      {/* Selected Home Screen Wallpaper */}
      {!hideWallpaper && !imgFailed && (
        <img
          decoding="sync"
          loading="eager"
          src={homeWallpaper.boardImage || EMERALD_BACKDROP_IMAGE}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover opacity-70 pointer-events-none ${
            !reducedMotion && homeWallpaper.motionEffect === 'ROTATE_180'
              ? 'animate-bg-rotate-180'
              : !reducedMotion && homeWallpaper.motionEffect === 'PAN_SWAY'
                ? 'animate-bg-pan-sway'
                : !reducedMotion && homeWallpaper.motionEffect === 'BREATHE_DRIFT'
                  ? 'animate-bg-breathe-drift'
                  : ''
          }`}
        />
      )}

      {/* Gentle atmospheric vignette so glowing lanterns & trail pop clearly */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(4,18,12,0.72) 0%, rgba(4,18,12,0.28) 28%, rgba(4,18,12,0.34) 72%, rgba(3,14,10,0.82) 100%)',
        }}
      />

      {/* Sticky Minimal Top Header */}
      <header className="relative z-20 w-full shrink-0 px-3.5 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2.5 bg-[#051B12]/80 border-b border-white/10">
        <div className="w-full max-w-[540px] mx-auto flex items-center justify-between gap-2">
          <BackButton
            lang={lang}
            label={t.backBtnLabel}
            onClick={onBack}
            showLabel
            tone="emerald"
          />

          <div className="text-center min-w-0 flex-1 px-1">
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#FDFBF4] leading-tight truncate">
              {t.levelSelectTitle}
            </h1>
            <div className="flex items-center justify-center gap-2 text-[11px] text-[#C8E6D6]/90 tabular-nums leading-tight mt-0.5">
              <span>
                {isAr ? 'المرحلة' : 'Stage'} {formatLocalizedNumber(highestUnlockedLevel, lang)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-0.5 text-[#FDE047]">
                <Star className="w-3 h-3 fill-current" />
                {formatLocalizedNumber(totalStarsEarned, lang)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <DailyGiftHeaderButton
              economy={player.economy}
              t={t}
              onOpenDailyGift={onOpenDailyGift}
              onShowCooldown={showToast}
            />
            <button
              type="button"
              onClick={handleJumpToCurrent}
              aria-label={`${t.jumpToCurrent} ${highestUnlockedLevel}`}
              className="h-10 px-3 rounded-full bg-gradient-to-b from-[#3E2C07]/95 to-[#1E1504]/95 border border-[#F5C451]/65 text-xs text-[#FEF08A] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047]"
            >
              <Compass className="w-4 h-4 text-[#FDE047]" />
              <span className="font-mono-tabular">
                {formatLocalizedNumber(highestUnlockedLevel, lang)}
              </span>
            </button>
          </div>
        </div>

        {/* Sleek Mode Filter Bar with Soft Edge Fade */}
        <div
          className="w-full max-w-[540px] mx-auto mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5 px-2 scrollbar-none"
          style={{
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 16px, black calc(100% - 16px), transparent 100%)',
            maskImage:
              'linear-gradient(to right, transparent 0%, black 16px, black calc(100% - 16px), transparent 100%)',
          }}
        >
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
                  className={`h-8 px-3.5 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#FDFBF4] text-[#072217] border-white shadow-sm'
                      : 'bg-[#072217]/82 text-[#C8E4D5] border-white/15 hover:border-white/35'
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
                className={`h-8 px-3 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  selected
                    ? `${meta.filterActiveClass} shadow-sm`
                    : 'bg-[#072217]/80 text-[#BFDCD0] border-white/12 hover:border-white/30'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{isAr ? meta.shortAr : meta.shortEn}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Lightweight Toast (Gift Cooldown / Info) */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed top-[124px] left-1/2 -translate-x-1/2 z-40 pointer-events-none px-4"
          >
            <div className="px-4 py-2 rounded-full bg-[#061D14]/95 border border-[#F5C451]/45 text-xs font-medium text-[#FEF08A] inline-flex items-center gap-1.5 shadow-xl whitespace-nowrap">
              <Clock className="w-3.5 h-3.5 text-[#FDE047]" />
              <span>{toastMsg}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Winding Lantern Saga Trail */}
      <div
        ref={scrollRef}
        className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain"
      >
        <div
          className="relative w-full max-w-[440px] mx-auto"
          style={{ height: `${svgHeight}px` }}
        >
          {/* Continuous Winding Trail SVG */}
          <svg
            viewBox={`0 0 100 ${svgHeight}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {/* Soft dark shadow bed behind entire trail */}
            {fullPathD && (
              <path
                d={fullPathD}
                fill="none"
                stroke="rgba(3, 16, 11, 0.72)"
                strokeWidth={11}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            )}
            {/* Upcoming dashed lantern thread */}
            {fullPathD && (
              <path
                d={fullPathD}
                fill="none"
                stroke="rgba(226, 242, 233, 0.34)"
                strokeWidth={3}
                strokeDasharray="6 9"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            )}
            {/* Unlocked / journeyed solid golden thread */}
            {unlockedPathD && (
              <path
                d={unlockedPathD}
                fill="none"
                stroke="#F5C451"
                strokeWidth={4}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>

          {/* Subtle Chapter Milestone Labels (only in full view) */}
          {activeFilter === 'ALL' &&
            filteredLevels.map((lv, idx) => {
              if (lv.levelNumber % 10 !== 1) return null;
              const chapterNum = Math.floor((lv.levelNumber - 1) / 10) + 1;
              const yPos = Math.max(12, trailPoints[idx].y - 62);
              return (
                <div
                  key={`chapter-${chapterNum}`}
                  style={{ top: `${yPos}px` }}
                  className="pointer-events-none absolute inset-x-6 flex items-center gap-3"
                >
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#F5C451]/40" />
                  <span className="text-[11px] font-semibold tracking-wide text-[#FDE68A]/90 whitespace-nowrap">
                    {isAr
                      ? `الفصل ${formatLocalizedNumber(chapterNum, lang)}`
                      : `Chapter ${formatLocalizedNumber(chapterNum, lang)}`}
                  </span>
                  <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#F5C451]/40" />
                </div>
              );
            })}

          {/* Sculpted Lantern Stage Nodes */}
          {filteredLevels.map((lv, idx) => {
            const visual = MODE_VISUALS[lv.kind];
            const ModeIcon = visual.icon;
            const point = trailPoints[idx];
            const isCompleted = player.stats.completedLevels.includes(lv.levelNumber);
            const isCurrent = lv.levelNumber === highestUnlockedLevel;
            const isUnlocked = lv.levelNumber <= highestUnlockedLevel;
            const isInProgress = activeBoardLevel === lv.levelNumber;
            const bestStars = player.stats.bestStarsByLevel?.[lv.levelNumber] ?? 0;
            const isShaking = shakingLevel === lv.levelNumber;
            const isOnRightHalf = point.x >= 50;

            const sizeClass = isCurrent ? 'w-[78px] h-[78px]' : 'w-[62px] h-[62px]';
            const numClass = isCurrent
              ? 'text-2xl font-bold'
              : 'text-lg font-bold';

            return (
              <div
                key={lv.levelNumber}
                ref={isCurrent ? currentNodeRef : undefined}
                style={{
                  left: `${point.x}%`,
                  top: `${point.y}px`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute z-10 flex items-center justify-center ${
                  isCurrent ? 'z-20' : ''
                }`}
              >
                {/* Warm radial lantern aura behind the active stage (no GPU blur filter!) */}
                {isCurrent && (
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute w-[154px] h-[154px] rounded-full ${
                      reducedMotion ? '' : 'animate-sanctuary-aura'
                    }`}
                    style={{
                      background:
                        'radial-gradient(circle, rgba(245,196,81,0.42) 0%, rgba(245,196,81,0.14) 44%, transparent 72%)',
                    }}
                  />
                )}

                {/* Open-Side Unboxed Label (Stage Name + Mode) */}
                <div
                  onClick={() => handleNodeClick(lv)}
                  className={`pointer-events-auto cursor-pointer absolute top-1/2 -translate-y-1/2 w-[132px] sm:w-[152px] ${
                    isOnRightHalf
                      ? 'right-[calc(100%+14px)] text-right'
                      : 'left-[calc(100%+14px)] text-left'
                  }`}
                >
                  <div
                    className={`text-[12px] sm:text-[13px] font-bold leading-tight truncate ${
                      isCurrent
                        ? 'text-[#FEF08A]'
                        : isUnlocked
                          ? 'text-[#FDFBF4]'
                          : 'text-[#DCEEE5]/85'
                    }`}
                    style={{ textShadow: '0 2px 6px rgba(2,12,8,0.95)' }}
                  >
                    {isAr ? lv.nameAr : lv.nameEn}
                  </div>
                  <div
                    className="text-[11px] font-semibold leading-tight mt-0.5 truncate"
                    style={{
                      color: isUnlocked ? visual.accentHex : `${visual.accentHex}CC`,
                      textShadow: '0 1px 5px rgba(2,12,8,0.95)',
                    }}
                  >
                    {isAr ? visual.shortAr : visual.shortEn}
                    {isCurrent
                      ? isAr
                        ? ' · الحالية'
                        : ' · Now'
                      : isInProgress
                        ? isAr
                          ? ' · قيد اللعب'
                          : ' · Active'
                        : ''}
                  </div>
                </div>

                {/* Tactile Lantern Medallion Button */}
                <button
                  type="button"
                  onClick={() => handleNodeClick(lv)}
                  aria-label={`${isAr ? lv.nameAr : lv.nameEn} ${lv.levelNumber}`}
                  style={{
                    background: isCurrent
                      ? 'radial-gradient(circle at 34% 26%, #FFF2B8 0%, #F5C451 54%, #B57914 100%)'
                      : isUnlocked
                        ? visual.nodeBg
                        : 'radial-gradient(circle at 35% 30%, #163327 0%, #0B1F17 75%, #07140F 100%)',
                    borderColor: isCurrent
                      ? '#FEF08A'
                      : isUnlocked
                        ? visual.nodeRing
                        : `${visual.nodeRing}66`,
                    boxShadow: isCurrent
                      ? '0 10px 26px rgba(0,0,0,0.62), 0 0 0 4px rgba(245,196,81,0.28), inset 0 2px 3px rgba(255,255,255,0.7)'
                      : isUnlocked
                        ? '0 8px 18px rgba(0,0,0,0.52), inset 0 1px 2px rgba(255,255,255,0.26)'
                        : '0 6px 14px rgba(0,0,0,0.45)',
                  }}
                  className={`relative ${sizeClass} rounded-full border-[2.5px] flex items-center justify-center cursor-pointer transition-transform active:scale-92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FEF08A] ${
                    isShaking ? 'animate-tile-shake' : ''
                  }`}
                >
                  {/* Stage Number — always crisp and high-contrast even when locked */}
                  <span
                    className={`font-mono-tabular leading-none ${numClass} ${
                      isCurrent
                        ? 'text-[#082418]'
                        : isUnlocked
                          ? 'text-[#FDFBF4]'
                          : 'text-[#DCECE3]/90'
                    }`}
                  >
                    {formatLocalizedNumber(lv.levelNumber, lang)}
                  </span>

                  {/* Corner Gameplay Mode Icon Ring (always clearly marks mode type!) */}
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundColor: visual.iconBg,
                      borderColor: isUnlocked ? visual.nodeRing : `${visual.nodeRing}99`,
                      color: visual.accentHex,
                    }}
                    className="absolute -top-1 -end-1 w-6 h-6 rounded-full border flex items-center justify-center shadow-md"
                  >
                    <ModeIcon className="w-3 h-3" />
                  </span>

                  {/* Tiny Corner Lock or Check Badge */}
                  {!isUnlocked && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 -start-0.5 w-5 h-5 rounded-full bg-[#091D15] border border-white/25 text-[#FDE68A]/90 flex items-center justify-center shadow"
                    >
                      <Lock className="w-2.5 h-2.5" />
                    </span>
                  )}
                  {isCompleted && !isCurrent && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 -start-0.5 w-5 h-5 rounded-full bg-[#064E3B] border border-[#34D399] text-[#A7F3D0] flex items-center justify-center shadow"
                    >
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </button>

                {/* Stars Arc Directly Beneath Completed Nodes */}
                {isCompleted && bestStars > 0 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-0.5"
                  >
                    {[0, 1, 2].map((sIdx) => (
                      <Star
                        key={sIdx}
                        className={`w-3.5 h-3.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] ${
                          sIdx < bestStars
                            ? 'text-[#FDE047] fill-[#FDE047]'
                            : 'text-[#89A598]/45 fill-[#081F16]/70'
                        }`}
                      />
                    ))}
                  </div>
                )}

                {/* Tiny Play Label Beneath Current Stage */}
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#F5C451] text-[#082418] text-[10px] font-bold whitespace-nowrap shadow-md inline-flex items-center gap-0.5"
                  >
                    <Play className="w-2.5 h-2.5 fill-current" />
                    <span>{isAr ? 'العب' : 'Play'}</span>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Bottom Stage Preview Sheet */}
      <AnimatePresence>
        {selectedStage && selectedVisual && SelectedIcon && (
          <>
            <motion.div
              key="sheet-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setSelectedStage(null)}
              className="fixed inset-0 z-40 bg-black/58"
            />
            <motion.div
              key={`sheet-card-${selectedStage.levelNumber}`}
              role="dialog"
              aria-modal="true"
              initial={reducedMotion ? false : { opacity: 0, y: 80 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 80 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-0 bottom-0 z-50 px-3 sm:px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pointer-events-none flex justify-center"
            >
              <div
                style={{ borderColor: `${selectedVisual.nodeRing}80` }}
                className="pointer-events-auto w-full max-w-[460px] rounded-3xl bg-[#072217]/96 border shadow-[0_-12px_40px_rgba(0,0,0,0.65)] p-5 space-y-4"
              >
                {/* Header Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      style={{
                        background: selectedUnlocked
                          ? selectedVisual.nodeBg
                          : 'radial-gradient(circle at 35% 30%, #163327 0%, #0A1D15 100%)',
                        borderColor: selectedVisual.nodeRing,
                      }}
                      className="w-14 h-14 rounded-2xl border-2 flex items-center justify-center shrink-0 relative shadow-lg"
                    >
                      <span className="font-mono-tabular text-xl font-bold text-[#FDFBF4]">
                        {formatLocalizedNumber(selectedStage.levelNumber, lang)}
                      </span>
                      <span
                        style={{
                          backgroundColor: selectedVisual.iconBg,
                          borderColor: selectedVisual.nodeRing,
                          color: selectedVisual.accentHex,
                        }}
                        className="absolute -top-1.5 -end-1.5 w-6 h-6 rounded-full border flex items-center justify-center"
                      >
                        <SelectedIcon className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <div className="min-w-0 space-y-0.5">
                      <div
                        className="text-[11px] font-bold"
                        style={{ color: selectedVisual.accentHex }}
                      >
                        {isAr ? selectedVisual.labelAr : selectedVisual.labelEn}
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#FDFBF4] leading-tight truncate">
                        {isAr ? selectedStage.nameAr : selectedStage.nameEn}
                      </h2>
                      {selectedStars > 0 && (
                        <div className="flex items-center gap-0.5 pt-0.5">
                          {[0, 1, 2].map((idx) => (
                            <Star
                              key={idx}
                              className={`w-4 h-4 ${
                                idx < selectedStars
                                  ? 'text-[#FDE047] fill-[#FDE047]'
                                  : 'text-white/20'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      soundEngine.playButtonTap();
                      setSelectedStage(null);
                    }}
                    aria-label={isAr ? 'إغلاق' : 'Close'}
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/18 text-[#D8EFE2] inline-flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Clear 1-line objective */}
                <p className="text-sm text-[#D6EDE0] leading-relaxed">
                  {isAr ? selectedVisual.ruleAr : selectedVisual.ruleEn}
                </p>

                {/* Clean Unboxed Metadata */}
                <div className="flex items-center gap-2 text-xs text-[#A8D5BD] tabular-nums flex-wrap">
                  <span>{difficultyLabel(selectedStage.tier, t)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {formatLocalizedNumber(selectedStage.tileCount, lang)}{' '}
                    {selectedStage.kind !== 'CLASSIC'
                      ? isAr
                        ? 'بلاطة'
                        : 'tiles'
                      : t.tilesLeft}
                  </span>
                  {selectedStage.kind === 'CLASSIC' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#E0F5EA]">
                        {getStagePlanMeta(selectedStage.stagePlan, t).name}
                      </span>
                    </>
                  )}
                  {selectedStage.isPlanUnlockStage && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#FDE047] font-semibold">
                        ✦ {t.newMechanicBadge}
                      </span>
                    </>
                  )}
                  {selectedBestScore ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#F5C451] font-mono-tabular font-semibold">
                        {t.score}: {formatLocalizedNumber(selectedBestScore, lang)}
                      </span>
                    </>
                  ) : null}
                </div>

                {/* Stage Top 3 Strip */}
                {selectedTop3.length > 0 && (
                  <div className="pt-2.5 border-t border-white/10 flex items-center gap-3 flex-wrap text-xs tabular-nums">
                    {selectedTop3.slice(0, 3).map((rec, rankIdx) => (
                      <span
                        key={`${rec.ownerId}-${rankIdx}`}
                        className={`inline-flex items-center gap-1 font-medium truncate max-w-[140px] ${
                          rankIdx === 0
                            ? 'text-[#FDE047]'
                            : rankIdx === 1
                              ? 'text-[#E2E8F0]'
                              : 'text-[#FDBA74]'
                        }`}
                      >
                        {rankIdx === 0 ? (
                          <Crown className="w-3.5 h-3.5 fill-current shrink-0" />
                        ) : rankIdx === 1 ? (
                          <Medal className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Award className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span className="truncate">{rec.displayName}</span>
                        <span className="font-mono-tabular opacity-90">
                          {formatLocalizedNumber(rec.score, lang)}
                        </span>
                      </span>
                    ))}
                  </div>
                )}

                {/* Primary & Secondary Action Buttons */}
                <div className="flex items-center gap-2.5 pt-1">
                  {selectedUnlocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playHomeButton();
                        const levelNum = selectedStage.levelNumber;
                        setSelectedStage(null);
                        onSelectLevel(levelNum);
                      }}
                      className="flex-1 h-12 rounded-2xl bg-gradient-to-b from-[#FCE38A] via-[#F5C451] to-[#D49724] text-[#082418] text-base font-bold inline-flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(245,196,81,0.34)] cursor-pointer transition-transform active:scale-[0.98]"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      <span>
                        {activeBoardLevel === selectedStage.levelNumber
                          ? isAr
                            ? 'استكمال المرحلة'
                            : 'Resume Stage'
                          : isAr
                            ? 'العب الآن'
                            : 'Play Now'}
                      </span>
                    </button>
                  ) : (
                    <div className="flex-1 h-12 rounded-2xl bg-white/8 border border-white/15 text-[#CBE2D6] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 px-3 text-center">
                      <Lock className="w-4 h-4 text-[#FDE68A]/85 shrink-0" />
                      <span className="truncate">
                        {isAr ? 'مقفلة · أكمل المراحل السابقة لفتحها' : t.levelLockedHint}
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      soundEngine.playButtonTap();
                      const levelNum = selectedStage.levelNumber;
                      setSelectedStage(null);
                      onOpenStageRanking(levelNum);
                    }}
                    className="h-12 px-4 rounded-2xl bg-[#0D3928] hover:bg-[#134D36] border border-[#F5C451]/40 text-[#FDE68A] text-sm font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors active:scale-95"
                  >
                    <Trophy className="w-4 h-4 shrink-0" />
                    <span>{t.viewStageRanking}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

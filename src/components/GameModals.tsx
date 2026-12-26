import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gem,
  Gift,
  Home,
  Layers,
  Lightbulb,
  Loader2,
  Music,
  Play,
  RotateCcw,
  ScrollText,
  Settings,
  Shield,
  Shuffle,
  Sparkles,
  Star,
  Timer,
  Trophy,
  Tv,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  formatLocalizedNumber,
  Language,
  Translations,
} from '../data/i18n.ts';
import {
  getRotatingTimedMissions,
  MissionDefinition,
} from '../data/missions.ts';
import { StageStarEvaluation } from '../engine/scoring.ts';
import { admobService, RewardedAdPhase } from '../store/admob.ts';
import {
  CRUSH_SFX_PACKS,
  CrushSfxPackId,
  soundEngine,
  TOUCH_SFX_PACKS,
  TouchSfxPackId,
} from '../store/audio.ts';
import { DailyGiftReward } from '../store/economy.ts';
import {
  getMissionMetricValue,
  MissionProgressBucket,
} from '../store/persistence.ts';

interface PauseModalProps {
  t: Translations;
  lang: Language;
  soundEnabled: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  touchSfxPack: TouchSfxPackId;
  crushSfxPack: CrushSfxPackId;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onChangeMusicVolume: (val: number) => void;
  onChangeSfxVolume: (val: number) => void;
  onChangeTouchSfxPack: (packId: TouchSfxPackId) => void;
  onChangeCrushSfxPack: (packId: CrushSfxPackId) => void;
  onResume: () => void;
  onRestart: () => void;
  onOpenRules: () => void;
  onOpenSettings: () => void;
  onReturnStages: () => void;
  onReturnTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  t,
  lang,
  soundEnabled,
  musicEnabled,
  musicVolume,
  sfxVolume,
  touchSfxPack,
  crushSfxPack,
  onToggleSound,
  onToggleMusic,
  onChangeMusicVolume,
  onChangeSfxVolume,
  onChangeTouchSfxPack,
  onChangeCrushSfxPack,
  onResume,
  onRestart,
  onOpenRules,
  onOpenSettings,
  onReturnStages,
  onReturnTitle,
}) => {
  const musicPct = Math.round((musicVolume ?? 0.65) * 100);
  const sfxPct = Math.round((sfxVolume ?? 0.9) * 100);
  const touchIdx = Math.max(
    0,
    TOUCH_SFX_PACKS.findIndex((p) => p.id === touchSfxPack)
  );
  const activeTouchMeta = TOUCH_SFX_PACKS[touchIdx] ?? TOUCH_SFX_PACKS[0];
  const crushIdx = Math.max(
    0,
    CRUSH_SFX_PACKS.findIndex((p) => p.id === crushSfxPack)
  );
  const activeCrushMeta = CRUSH_SFX_PACKS[crushIdx] ?? CRUSH_SFX_PACKS[0];

  const cycleTouchPack = (dir: -1 | 1) => {
    const nextIdx =
      (touchIdx + dir + TOUCH_SFX_PACKS.length) % TOUCH_SFX_PACKS.length;
    const nextPack = TOUCH_SFX_PACKS[nextIdx];
    soundEngine.previewTouchPack(nextPack.id);
    onChangeTouchSfxPack(nextPack.id);
  };

  const cycleCrushPack = (dir: -1 | 1) => {
    const nextIdx =
      (crushIdx + dir + CRUSH_SFX_PACKS.length) % CRUSH_SFX_PACKS.length;
    const nextPack = CRUSH_SFX_PACKS[nextIdx];
    soundEngine.previewCrushPack(nextPack.id);
    onChangeCrushSfxPack(nextPack.id);
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-xl bg-[#181A20] border border-[#D4AF37]/30 p-6 space-y-5 shadow-2xl">
        <div className="space-y-1 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#F4EFE4]">
            {t.pausedTitle}
          </h2>
          <p className="text-xs text-[#A8A092]">{t.pausedSubtitle}</p>
        </div>

        {/* In-Stage Live Volume Controls (Tile Hit SFX + Music) */}
        <div className="rounded-xl bg-[#111318] border border-white/10 p-3.5 space-y-3">
          <div className="text-[11px] font-semibold text-[#D4AF37]">
            {t.pauseAudioTitle}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs text-[#E6DFD1]">
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onToggleSound();
                }}
                className="inline-flex items-center gap-1.5 hover:text-[#F5C451] transition-colors"
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#34D399]" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#9E9689]" />
                )}
                <span>{t.sfxVolume}</span>
              </button>
              <span className="font-mono-tabular text-[#D4AF37]">
                {formatLocalizedNumber(sfxPct, lang)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={sfxPct}
              aria-label={t.sfxVolume}
              onChange={(e) => {
                soundEngine.unlock();
                onChangeSfxVolume(Number(e.target.value) / 100);
              }}
              onPointerUp={() => {
                soundEngine.unlock();
                soundEngine.playButtonTap();
              }}
              onKeyUp={() => {
                soundEngine.unlock();
                soundEngine.playButtonTap();
              }}
              className="w-full accent-[#D4AF37] cursor-pointer"
            />
          </div>

          <div className="space-y-1.5 pt-1 border-t border-white/8">
            <div className="flex items-center justify-between gap-2 text-xs text-[#E6DFD1]">
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  onToggleMusic();
                }}
                className="inline-flex items-center gap-1.5 hover:text-[#F5C451] transition-colors"
              >
                {musicEnabled ? (
                  <Music className="w-3.5 h-3.5 text-[#F5C451]" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#9E9689]" />
                )}
                <span>{t.musicVolume}</span>
              </button>
              <span className="font-mono-tabular text-[#D4AF37]">
                {formatLocalizedNumber(musicPct, lang)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={musicPct}
              aria-label={t.musicVolume}
              onChange={(e) => {
                soundEngine.unlock();
                onChangeMusicVolume(Number(e.target.value) / 100);
              }}
              className="w-full accent-[#D4AF37] cursor-pointer"
            />
          </div>

          {/* Quick Tile Press-Down & Collision Sound Customization */}
          <div className="space-y-2 pt-2 border-t border-white/8">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#A8A092] shrink-0">{t.pressSoundLabel}</span>
              <div className="flex items-center gap-1 min-w-0">
                <button
                  type="button"
                  aria-label={`${t.pressSoundLabel} previous`}
                  onClick={() => cycleTouchPack(-1)}
                  className="w-7 h-7 rounded-md bg-white/6 hover:bg-white/14 border border-white/10 text-[#E6DFD1] inline-flex items-center justify-center shrink-0"
                >
                  <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => soundEngine.previewTouchPack(activeTouchMeta.id)}
                  className="px-2.5 h-7 rounded-md bg-[#D4AF37]/12 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/35 text-[#F4EFE4] font-medium truncate max-w-[140px]"
                >
                  {lang === 'ar' ? activeTouchMeta.nameAr : activeTouchMeta.nameEn}
                </button>
                <button
                  type="button"
                  aria-label={`${t.pressSoundLabel} next`}
                  onClick={() => cycleTouchPack(1)}
                  className="w-7 h-7 rounded-md bg-white/6 hover:bg-white/14 border border-white/10 text-[#E6DFD1] inline-flex items-center justify-center shrink-0"
                >
                  <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#A8A092] shrink-0">{t.collisionSoundLabel}</span>
              <div className="flex items-center gap-1 min-w-0">
                <button
                  type="button"
                  aria-label={`${t.collisionSoundLabel} previous`}
                  onClick={() => cycleCrushPack(-1)}
                  className="w-7 h-7 rounded-md bg-white/6 hover:bg-white/14 border border-white/10 text-[#E6DFD1] inline-flex items-center justify-center shrink-0"
                >
                  <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => soundEngine.previewCrushPack(activeCrushMeta.id)}
                  className="px-2.5 h-7 rounded-md bg-[#D4AF37]/12 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/35 text-[#F4EFE4] font-medium truncate max-w-[140px]"
                >
                  {lang === 'ar' ? activeCrushMeta.nameAr : activeCrushMeta.nameEn}
                </button>
                <button
                  type="button"
                  aria-label={`${t.collisionSoundLabel} next`}
                  onClick={() => cycleCrushPack(1)}
                  className="w-7 h-7 rounded-md bg-white/6 hover:bg-white/14 border border-white/10 text-[#E6DFD1] inline-flex items-center justify-center shrink-0"
                >
                  <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#D4AF37] hover:bg-[#E1BE4C] text-[#141310] font-semibold text-sm transition-colors"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{t.resume}</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/6 hover:bg-white/12 border border-white/10 text-sm text-[#F4EFE4] transition-colors"
          >
            <RotateCcw className="w-4 h-4 text-[#D4AF37]" />
            <span>{t.restart}</span>
          </button>
          <button
            type="button"
            onClick={onOpenRules}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/6 hover:bg-white/12 border border-white/10 text-sm text-[#F4EFE4] transition-colors"
          >
            <BookOpen className="w-4 h-4 text-[#D4AF37]" />
            <span>{t.howToPlay}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/6 hover:bg-white/12 border border-white/10 text-sm text-[#F4EFE4] transition-colors"
          >
            <Settings className="w-4 h-4 text-[#D4AF37]" />
            <span>{t.settings}</span>
          </button>
          <button
            type="button"
            onClick={onReturnStages}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/6 hover:bg-white/12 border border-white/10 text-sm text-[#F4EFE4] transition-colors"
          >
            <Layers className="w-4 h-4 text-[#D4AF37]" />
            <span>{t.backToStages}</span>
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-transparent hover:bg-white/6 border border-white/10 text-sm text-[#B8B0A2] transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>{t.returnTitle}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface DailyGiftModalProps {
  t: Translations;
  lang: Language;
  claimedReward: DailyGiftReward | null;
  reducedMotion?: boolean;
  onClaim: () => void;
  onClose: () => void;
}

export const DailyGiftModal: React.FC<DailyGiftModalProps> = ({
  t,
  lang,
  claimedReward,
  reducedMotion = false,
  onClaim,
  onClose,
}) => {
  const assistLabel =
    claimedReward?.assistType === 'HINT'
      ? t.hint
      : claimedReward?.assistType === 'UNDO'
        ? t.undo
        : claimedReward?.assistType === 'SHUFFLE'
          ? t.shuffle
          : '';

  return (
    <div className="fixed inset-0 z-50 bg-black/82 flex items-center justify-center p-4">
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, scale: 0.92, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: reducedMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-sm rounded-2xl bg-gradient-to-b from-[#0E3928] via-[#09281C] to-[#061B12] border border-[#F5C451]/55 p-6 text-center space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.72)] overflow-hidden"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.skip}
          className="absolute top-3.5 end-3.5 w-8 h-8 rounded-lg hover:bg-white/10 inline-flex items-center justify-center text-[#A8D5BD] hover:text-[#FDFBF4]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FDE047]/25 to-[#D97706]/25 border border-[#F5C451]/60 flex items-center justify-center shadow-[0_0_32px_rgba(245,196,81,0.3)]">
          {claimedReward ? (
            <Sparkles className="w-8 h-8 text-[#FDE047]" />
          ) : (
            <Gift className="w-8 h-8 text-[#FDE047]" />
          )}
        </div>

        <div className="space-y-1.5">
          <h2 className="font-display text-2xl font-semibold text-[#FDFBF4]">
            {claimedReward ? t.dailyGiftClaimedTitle : t.dailyGiftTitle}
          </h2>
          <p className="text-xs text-[#B4DEC7] leading-relaxed">
            {t.dailyGiftSubtitle}
          </p>
        </div>

        {claimedReward ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#072016]/90 border border-[#F5C451]/40 p-4 space-y-2">
              <div className="text-lg font-bold text-[#FDE047]">
                {lang === 'ar' ? claimedReward.titleAr : claimedReward.titleEn}
              </div>
              <div className="flex items-center justify-center gap-3 text-xs font-mono-tabular text-[#D5E9DE]">
                {claimedReward.gems > 0 && (
                  <span className="inline-flex items-center gap-1 text-[#F5C451]">
                    <Gem className="w-3.5 h-3.5" />+
                    {formatLocalizedNumber(claimedReward.gems, lang)} {t.gems}
                  </span>
                )}
                {claimedReward.assistType &&
                  claimedReward.assistAmount &&
                  claimedReward.assistAmount > 0 && (
                    <span className="inline-flex items-center gap-1 text-[#6CD4A0]">
                      +{formatLocalizedNumber(claimedReward.assistAmount, lang)}{' '}
                      {assistLabel}
                    </span>
                  )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-gradient-to-b from-[#F9D26B] via-[#F5C451] to-[#E5AF37] text-[#09291B] font-bold text-sm shadow-lg transition-transform active:scale-[0.98]"
            >
              {t.dailyGiftContinue}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onClaim}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-b from-[#F9D26B] via-[#F5C451] to-[#E5AF37] text-[#09291B] font-bold text-sm shadow-[0_10px_26px_rgba(2,18,11,0.5)] transition-transform active:scale-[0.98]"
          >
            <Gift className="w-4 h-4" />
            <span>{t.dailyGiftClaimBtn}</span>
          </button>
        )}
      </motion.div>
    </div>
  );
};

interface VictoryModalProps {
  t: Translations;
  lang: Language;
  levelNumber: number;
  score: number;
  previousBestScore?: number;
  starEvaluation: StageStarEvaluation;
  isJackpotWin?: boolean;
  isDailyChallenge?: boolean;
  winStreakCount?: number;
  pendingWinChests?: number;
  onOpenWinChest?: () => void;
  isNewBest: boolean;
  isNewWorldRecord?: boolean;
  reducedMotion?: boolean;
  timedTasks?: MissionProgressBucket;
  onClaimMission?: (mission: MissionDefinition) => void;
  onNextLevel: () => void;
  onReplay: () => void;
  onReturnStages: () => void;
  onReturnTitle: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  t,
  lang,
  levelNumber,
  score,
  previousBestScore = 0,
  starEvaluation,
  isJackpotWin = false,
  isDailyChallenge = false,
  winStreakCount = 0,
  pendingWinChests = 0,
  onOpenWinChest,
  isNewBest,
  isNewWorldRecord = false,
  reducedMotion = false,
  timedTasks,
  onClaimMission,
  onNextLevel,
  onReplay,
  onReturnStages,
  onReturnTitle,
}) => {
  const [animTotal, setAnimTotal] = useState(reducedMotion ? score : 0);
  const earnedStars = starEvaluation.stars;
  const activeTasks = timedTasks ? getRotatingTimedMissions(Date.now(), 4) : [];

  useEffect(() => {
    if (reducedMotion) {
      setAnimTotal(score);
      return;
    }

    const starTimers: number[] = [];
    const starDelays: Array<[1 | 2 | 3, number]> = [
      [1, 250],
      [2, 780],
      [3, 1310],
    ];
    for (const [slot, ms] of starDelays) {
      if (slot <= earnedStars) {
        starTimers.push(
          window.setTimeout(() => {
            soundEngine.playStarPop(slot);
          }, ms)
        );
      }
    }

    let rafId = 0;
    const startDelayTimer = window.setTimeout(() => {
      const duration = 900;
      const startTs = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - startTs) / duration);
        const ease = 1 - Math.pow(1 - p, 3);
        setAnimTotal(Math.round(score * ease));
        if (p < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }, 1520);

    return () => {
      for (const id of starTimers) window.clearTimeout(id);
      window.clearTimeout(startDelayTimer);
      cancelAnimationFrame(rafId);
    };
  }, [earnedStars, reducedMotion, score]);

  const starHeading = isDailyChallenge
    ? t.dailyChallengeVictoryTitle
    : isJackpotWin
      ? t.jackpotVictoryTitle
      : earnedStars === 3
        ? t.threeStarPerfectionTitle
        : earnedStars === 2
          ? t.twoStarMasteryTitle
          : t.oneStarClearTitle;

  const encouragingPhrase = isNewWorldRecord
    ? t.victoryEncWorldRecord
    : isNewBest
      ? t.victoryEncPersonalRecord
      : null;

  const hasPreviousScore = previousBestScore > 0;
  const bottomMenuDelay = reducedMotion ? 0 : 1.55;

  return (
    <div className="fixed inset-0 z-40 bg-black/84 backdrop-blur-sm flex flex-col items-center justify-between p-4 sm:p-6 overflow-y-auto overflow-x-hidden">
      {/* Celestial Aura & Ascending Golden Motes */}
      {!reducedMotion && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div
            className="fixed left-1/2 top-[36%] w-[560px] h-[560px] rounded-full opacity-25 animate-sunburst-spin"
            style={{
              background:
                earnedStars >= 3 || isJackpotWin
                  ? 'repeating-conic-gradient(from 0deg, rgba(253,224,71,0.34) 0deg 10deg, transparent 10deg 26deg)'
                  : 'repeating-conic-gradient(from 0deg, rgba(52,211,153,0.22) 0deg 10deg, transparent 10deg 28deg)',
              maskImage: 'radial-gradient(circle, black 12%, transparent 68%)',
              WebkitMaskImage: 'radial-gradient(circle, black 12%, transparent 68%)',
            }}
          />
          {Array.from({ length: earnedStars * 5 + 4 }, (_, i) => {
            const xOffset = ((i * 53) % 320) - 160;
            const driftX = xOffset + ((i % 2 === 0 ? 1 : -1) * 42 + (i % 3) * 10);
            const riseY = -(160 + ((i * 39) % 210));
            return (
              <div
                key={i}
                className="fixed left-1/2 top-[42%] w-2 h-2 rounded-full animate-celestial-mote"
                style={
                  {
                    background:
                      i % 3 === 0 ? '#FDE047' : i % 3 === 1 ? '#6EE7B7' : '#F59E0B',
                    boxShadow: '0 0 10px rgba(253, 224, 71, 0.8)',
                    '--mx0': `${xOffset}px`,
                    '--mx1': `${driftX}px`,
                    '--my1': `${riseY}px`,
                    '--mdur': `${1.9 + (i % 5) * 0.25}s`,
                    '--mdel': `${(i * 110) % 1200}ms`,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </div>
      )}

      {/* Center Sequential Star Showcase */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center w-full max-w-md">
        <div className="flex items-end justify-center gap-5 sm:gap-7 pb-5">
          {[1, 2, 3].map((slot) => {
            const lit = slot <= earnedStars;
            const isCenter = slot === 2;
            const igniteDelay = slot === 1 ? 0.25 : slot === 2 ? 0.78 : 1.31;
            return (
              <div
                key={slot}
                className={`relative flex items-center justify-center ${
                  isCenter ? '-translate-y-4' : ''
                }`}
              >
                {lit && !reducedMotion && (
                  <div
                    className="absolute left-1/2 top-1/2 w-16 h-16 rounded-full border-2 border-[#FDE047]/85 animate-star-ring pointer-events-none"
                    style={
                      {
                        '--rdel': `${Math.round(igniteDelay * 1000)}ms`,
                      } as React.CSSProperties
                    }
                  />
                )}
                <motion.div
                  initial={
                    reducedMotion
                      ? false
                      : lit
                        ? { scale: 0.2, opacity: 0, rotate: -28 }
                        : { scale: 0.85, opacity: 0 }
                  }
                  animate={
                    lit
                      ? { scale: [0.2, 1.26, 1], opacity: 1, rotate: 0 }
                      : { scale: 1, opacity: 0.36 }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.52,
                    delay: reducedMotion ? 0 : igniteDelay,
                    ease: [0.22, 1.15, 0.36, 1],
                  }}
                  className={`flex items-center justify-center rounded-3xl border ${
                    isCenter ? 'w-20 h-20 sm:w-24 sm:h-24' : 'w-16 h-16 sm:w-18 sm:h-18'
                  } ${
                    lit
                      ? 'bg-gradient-to-br from-[#FEF08A] via-[#F5C451] to-[#D97706] border-[#FDE047] text-[#1A1407] shadow-[0_0_34px_rgba(250,204,21,0.65)]'
                      : 'bg-[#1B2028] border-white/12 text-[#4E5663]'
                  }`}
                >
                  <Star
                    className={`${isCenter ? 'w-10 h-10 sm:w-12 sm:h-12' : 'w-8 h-8'} ${
                      lit ? 'fill-current' : ''
                    }`}
                  />
                </motion.div>
              </div>
            );
          })}
        </div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.45, delay: reducedMotion ? 0 : 0.15 }}
          className="text-center space-y-1.5"
        >
          <p className="text-xs font-mono-tabular uppercase tracking-widest text-[#D4AF37]">
            {t.level} {formatLocalizedNumber(levelNumber, lang)}
          </p>
          <h2
            className={`font-display text-3xl sm:text-4xl font-semibold ${
              isJackpotWin || earnedStars === 3 ? 'text-[#FDE047]' : 'text-[#F4EFE4]'
            }`}
          >
            {starHeading}
          </h2>
        </motion.div>
      </div>

      {/* Simple Bottom Menu Appearing After Star Reveal */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reducedMotion ? 0 : 0.5,
          delay: bottomMenuDelay,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={`relative z-10 w-full max-w-md rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xl ${
          isJackpotWin || earnedStars === 3
            ? 'bg-gradient-to-b from-[#1E2318] to-[#121417] border border-[#FDE047]/60 shadow-[0_0_48px_rgba(245,196,81,0.28)]'
            : 'bg-[#161920]/96 border border-[#D4AF37]/40'
        }`}
      >
        <div className="space-y-1.5 text-center">
          <div className="text-[11px] uppercase tracking-wider text-[#9E9689] font-medium">
            {t.victoryNewScoreLabel}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="font-mono-tabular text-4xl font-bold text-[#FDE047]">
              {formatLocalizedNumber(animTotal, lang)}
            </span>
            {encouragingPhrase && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                  isNewWorldRecord
                    ? 'bg-[#FDE047]/16 border border-[#FDE047]/55 text-[#FDE047]'
                    : 'bg-[#2E8B6E]/20 border border-[#6CD4A0]/50 text-[#8CE0B8]'
                }`}
              >
                {isNewWorldRecord ? (
                  <Trophy className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{encouragingPhrase}</span>
              </span>
            )}
          </div>
          {hasPreviousScore && (
            <div className="text-xs font-mono-tabular text-[#B8B0A2] pt-0.5">
              {t.victoryOldScoreLabel}: {formatLocalizedNumber(previousBestScore, lang)}
            </div>
          )}
          {isDailyChallenge && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5C451]/15 border border-[#F5C451]/45 text-xs font-semibold text-[#FDE047] mt-1">
              <Gem className="w-3.5 h-3.5 shrink-0" />
              <span>{t.dailyChallengeRewardNote}</span>
            </div>
          )}
          {winStreakCount > 0 && (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-[#0F261C]/90 border border-[#F5C451]/30 px-3 py-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#FEF3C7] font-semibold">
                <Flame className="w-3.5 h-3.5 text-[#F97316]" />
                <span>
                  {t.winStreakLabel}: {formatLocalizedNumber(winStreakCount, lang)}
                </span>
              </span>
              {pendingWinChests > 0 && onOpenWinChest ? (
                <button
                  type="button"
                  onClick={onOpenWinChest}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5C451] text-[#09291B] text-[11px] font-bold shadow"
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>{t.winStreakChestOpenBtn}</span>
                </button>
              ) : (
                <span className="font-mono-tabular text-[11px] text-[#FDE68A]">
                  {t.winStreakChestProgress.replace(
                    '{n}',
                    formatLocalizedNumber(winStreakCount % 5 === 0 ? 5 : winStreakCount % 5, lang)
                  )}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Tasks Progress & Claim List Below the Record */}
        {timedTasks && activeTasks.length > 0 && (() => {
          const completedCount = activeTasks.filter((m) => {
            const curr = Math.min(m.target, getMissionMetricValue(m, timedTasks));
            return timedTasks.claimedIds.includes(m.id) || curr >= m.target;
          }).length;

          return (
            <div className="rounded-xl bg-[#0F1714]/90 border border-[#D4AF37]/25 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5C451]">
                  <ScrollText className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.tasksDropdownTitle}</span>
                </span>
                <span className="font-mono-tabular text-[11px] font-semibold text-[#8CE0B8]">
                  {formatLocalizedNumber(completedCount, lang)}/
                  {formatLocalizedNumber(activeTasks.length, lang)}
                </span>
              </div>

              <div className="space-y-1.5 max-h-[150px] overflow-y-auto pe-0.5">
                {activeTasks.map((mission) => {
                  const curr = Math.min(
                    mission.target,
                    getMissionMetricValue(mission, timedTasks)
                  );
                  const claimed = timedTasks.claimedIds.includes(mission.id);
                  const ready = !claimed && curr >= mission.target;
                  const pct = Math.min(
                    100,
                    Math.round((curr / Math.max(1, mission.target)) * 100)
                  );
                  const MissionIcon =
                    mission.iconKey === 'trophy'
                      ? Trophy
                      : mission.iconKey === 'flame'
                        ? Flame
                        : mission.iconKey === 'lightbulb'
                          ? Lightbulb
                          : mission.iconKey === 'shield'
                            ? Shield
                            : mission.iconKey === 'gem'
                              ? Gem
                              : mission.iconKey === 'timer'
                                ? Timer
                                : Layers;

                  return (
                    <div
                      key={mission.id}
                      className={`rounded-lg border px-2.5 py-2 flex items-center gap-2.5 ${
                        ready
                          ? 'bg-[#123B29]/90 border-[#F5C451]/55'
                          : 'bg-[#081510]/85 border-white/8'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-md bg-[#0D2E20] border border-[#F5C451]/25 text-[#F5C451] flex items-center justify-center shrink-0">
                        <MissionIcon className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-[#FDFBF4] truncate">
                            {lang === 'ar' ? mission.titleAr : mission.titleEn}
                          </span>
                          <span className="text-[10px] font-mono-tabular text-[#F5C451] shrink-0">
                            +{formatLocalizedNumber(mission.rewardGems, lang)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#34D399] to-[#F5C451] transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-mono-tabular text-[#9AC2AD] shrink-0">
                            {formatLocalizedNumber(curr, lang)}/
                            {formatLocalizedNumber(mission.target, lang)}
                          </span>
                        </div>
                      </div>
                      {claimed ? (
                        <span className="w-6 h-6 rounded-md bg-[#34D399]/15 text-[#6EE7B7] inline-flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : ready && onClaimMission ? (
                        <button
                          type="button"
                          onClick={() => onClaimMission(mission)}
                          className="px-2 py-1 rounded-md bg-gradient-to-b from-[#F9D26B] to-[#E5AF37] text-[#09291B] text-[10px] font-bold shrink-0 shadow"
                        >
                          {t.claimReward}
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onNextLevel}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] text-[#141310] font-semibold text-sm transition-colors whitespace-nowrap"
          >
            <span>{t.nextLevel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-xs text-[#F4EFE4] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.replayLevel}</span>
            </button>
            <button
              type="button"
              onClick={onReturnStages}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-xs text-[#F4EFE4] transition-colors whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span className="truncate">{t.backToStages}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onReturnTitle}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-transparent hover:bg-white/6 border border-white/10 text-xs text-[#B8B0A2] transition-colors whitespace-nowrap"
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            <span>{t.returnTitle}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

interface DeadEndModalProps {
  t: Translations;
  lang: Language;
  lossReason?: 'TRAY_FULL' | 'NO_MOVES';
  shufflesRemaining: number;
  canUndo: boolean;
  undosRemaining: number;
  onShuffle: () => void;
  onUndo: () => void;
  onRestart: () => void;
  onReturnStages: () => void;
  onReturnTitle: () => void;
  onRewardedRescue: (adNonce: string) => void;
  lostWinStreak?: number;
  onRestoreWinStreak?: (adNonce: string) => void;
}

export const DeadEndModal: React.FC<DeadEndModalProps> = ({
  t,
  lang,
  lossReason = 'NO_MOVES',
  shufflesRemaining,
  canUndo,
  undosRemaining,
  onShuffle,
  onUndo,
  onRestart,
  onReturnStages,
  onReturnTitle,
  onRewardedRescue,
  lostWinStreak = 0,
  onRestoreWinStreak,
}) => {
  const [adBusy, setAdBusy] = useState(false);
  const [adPhase, setAdPhase] = useState<RewardedAdPhase>('IDLE');
  const [adStatusMsg, setAdStatusMsg] = useState<string | null>(null);
  const [adEarned, setAdEarned] = useState(false);
  const isTrayLoss = lossReason === 'TRAY_FULL';
  const isBrowserEnv = admobService.getEnvironment() === 'BROWSER_PREVIEW';

  useEffect(() => {
    return admobService.subscribePhase((next) => setAdPhase(next));
  }, []);

  const handleWatchRewardedRescue = async () => {
    if (adBusy || adEarned) return;
    setAdBusy(true);
    setAdStatusMsg(null);
    const result = await admobService.requestAndShowRewardedAd({
      kind: 'LOSS_RESCUE',
    });
    setAdBusy(false);

    if (
      result.earned &&
      result.status === 'REWARD_EARNED' &&
      result.target?.kind === 'LOSS_RESCUE'
    ) {
      setAdEarned(true);
      onRewardedRescue(result.nonce);
      return;
    }

    setAdStatusMsg(lang === 'ar' ? result.messageAr : result.messageEn);
  };

  const [winStreakRestored, setWinStreakRestored] = useState(false);

  const handleWatchAdKeepWinStreak = async () => {
    if (adBusy || winStreakRestored || !onRestoreWinStreak) return;
    setAdBusy(true);
    setAdStatusMsg(null);
    const result = await admobService.requestAndShowRewardedAd({
      kind: 'WIN_STREAK_RESTORE',
    });
    setAdBusy(false);

    if (
      result.earned &&
      result.status === 'REWARD_EARNED' &&
      result.target?.kind === 'WIN_STREAK_RESTORE'
    ) {
      setWinStreakRestored(true);
      onRestoreWinStreak(result.nonce);
      return;
    }

    setAdStatusMsg(lang === 'ar' ? result.messageAr : result.messageEn);
  };

  const phaseText =
    adPhase === 'CHECKING'
      ? t.checkingAdStatus
      : adPhase === 'LOADING'
        ? t.adLoading
        : t.adPresentingNow;

  return (
    <div className="fixed inset-0 z-40 bg-black/78 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl bg-[#181A20] border border-[#EF4444]/45 p-6 space-y-5 shadow-2xl">
        <div className="text-center space-y-1.5">
          <h2 className="font-display text-3xl font-semibold text-[#FCA5A5]">
            {isTrayLoss ? t.trayLossTitle : t.deadEndTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#C4BCB0]">
            {isTrayLoss ? t.trayLossSubtitle : t.deadEndSubtitle}
          </p>
        </div>

        <div className="space-y-2.5">
          {isTrayLoss ? (
            <>
              <button
                type="button"
                onClick={onRestart}
                disabled={adBusy}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-50 text-[#141310] font-semibold text-sm transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.tryAgain}</span>
              </button>

              {!adBusy && !adEarned && (
                <button
                  type="button"
                  onClick={() => void handleWatchRewardedRescue()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1F242E] hover:bg-[#28303D] border border-[#D4AF37]/35 text-sm text-[#F4EFE4] transition-colors"
                >
                  <Tv className="w-4 h-4 text-[#D4AF37]" />
                  <span>{t.watchAdRescueLoss}</span>
                </button>
              )}

              {!adBusy && !winStreakRestored && lostWinStreak > 0 && onRestoreWinStreak && (
                <button
                  type="button"
                  onClick={() => void handleWatchAdKeepWinStreak()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2B1D0E] hover:bg-[#3A2713] border border-[#F59E0B]/55 text-sm font-medium text-[#FEF3C7] transition-colors"
                >
                  <Flame className="w-4 h-4 text-[#FBBF24]" />
                  <span>
                    {t.watchAdKeepWinStreak} ({formatLocalizedNumber(lostWinStreak, lang)})
                  </span>
                </button>
              )}

              {adBusy && (
                <div className="rounded-lg bg-[#121318] border border-[#D4AF37]/30 p-3 text-center space-y-1">
                  <div className="inline-flex items-center justify-center gap-2 text-xs text-[#D4AF37] font-medium">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{phaseText}</span>
                  </div>
                  <p className="text-[11px] text-[#9E9689]">{t.adOptInBody}</p>
                </div>
              )}

              {adStatusMsg && (
                <div className="rounded-lg bg-[#2B1B1B] border border-[#EF4444]/45 p-3 text-xs text-[#FCA5A5] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{adStatusMsg}</span>
                </div>
              )}

              {isBrowserEnv && !adStatusMsg && (
                <p className="text-[11px] text-[#8D8578] text-center leading-relaxed">
                  {t.adEnvironmentBrowserNote}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onReturnStages}
                  disabled={adBusy}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-white/8 hover:bg-white/14 disabled:opacity-50 border border-white/10 text-xs sm:text-sm text-[#F4EFE4] transition-colors whitespace-nowrap"
                >
                  <Layers className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span className="truncate">{t.backToStages}</span>
                </button>
                <button
                  type="button"
                  onClick={onReturnTitle}
                  disabled={adBusy}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-white/8 hover:bg-white/14 disabled:opacity-50 border border-white/10 text-xs sm:text-sm text-[#B8B0A2] transition-colors whitespace-nowrap"
                >
                  <Home className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.returnTitle}</span>
                </button>
              </div>
            </>
          ) : (
            <>
              {shufflesRemaining > 0 && (
                <button
                  type="button"
                  onClick={onShuffle}
                  disabled={adBusy}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-50 text-[#141310] font-semibold text-sm transition-colors"
                >
                  <Shuffle className="w-4 h-4" />
                  <span>{t.useShuffle}</span>
                </button>
              )}

              {canUndo && undosRemaining > 0 && (
                <button
                  type="button"
                  onClick={onUndo}
                  disabled={adBusy}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/8 hover:bg-white/14 disabled:opacity-50 border border-white/10 text-sm text-[#F4EFE4] transition-colors"
                >
                  <Undo2 className="w-4 h-4 text-[#D4AF37]" />
                  <span>{t.undoLastMove}</span>
                </button>
              )}

              {shufflesRemaining === 0 && !adBusy && !adEarned && (
                <button
                  type="button"
                  onClick={() => void handleWatchRewardedRescue()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#242B35] hover:bg-[#2E3744] border border-[#D4AF37]/30 text-sm text-[#F4EFE4] transition-colors"
                >
                  <Tv className="w-4 h-4 text-[#D4AF37]" />
                  <span>{t.watchAdRescue}</span>
                </button>
              )}

              {adBusy && (
                <div className="rounded-lg bg-[#121318] border border-[#D4AF37]/30 p-3 text-center space-y-1">
                  <div className="inline-flex items-center justify-center gap-2 text-xs text-[#D4AF37] font-medium">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{phaseText}</span>
                  </div>
                  <p className="text-[11px] text-[#9E9689]">{t.adOptInBody}</p>
                </div>
              )}

              {adEarned && (
                <div className="rounded-lg bg-[#172821] border border-[#2E8B6E]/40 p-2.5 text-center text-xs text-[#8CE0B8] inline-flex items-center justify-center gap-2 w-full">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t.adRewardGranted}</span>
                </div>
              )}

              {adStatusMsg && (
                <div className="rounded-lg bg-[#2B1B1B] border border-[#EF4444]/45 p-3 text-xs text-[#FCA5A5] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{adStatusMsg}</span>
                </div>
              )}

              {isBrowserEnv && shufflesRemaining === 0 && !adStatusMsg && !adEarned && (
                <p className="text-[11px] text-[#8D8578] text-center leading-relaxed">
                  {t.adEnvironmentBrowserNote}
                </p>
              )}

              <button
                type="button"
                onClick={onRestart}
                disabled={adBusy}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-transparent hover:bg-white/6 disabled:opacity-50 border border-white/10 text-sm text-[#B8B0A2] transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.restart}</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onReturnStages}
                  disabled={adBusy}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-white/8 hover:bg-white/14 disabled:opacity-50 border border-white/10 text-xs sm:text-sm text-[#F4EFE4] transition-colors whitespace-nowrap"
                >
                  <Layers className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span className="truncate">{t.backToStages}</span>
                </button>
                <button
                  type="button"
                  onClick={onReturnTitle}
                  disabled={adBusy}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-white/8 hover:bg-white/14 disabled:opacity-50 border border-white/10 text-xs sm:text-sm text-[#B8B0A2] transition-colors whitespace-nowrap"
                >
                  <Home className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.returnTitle}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

interface OnboardingModalProps {
  t: Translations;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  t,
  onClose,
}) => {
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: t.onboardingStep1Title,
      body: t.onboardingStep1Body,
    },
    {
      title: t.onboardingStep2Title,
      body: t.onboardingStep2Body,
    },
    {
      title: t.onboardingStep3Title,
      body: t.onboardingStep3Body,
    },
  ];
  const current = steps[step];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl bg-[#181A20] border border-[#D4AF37]/35 p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-xs text-[#D4AF37] font-mono-tabular">
            <Gem className="w-3.5 h-3.5" />
            {step + 1} / {steps.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.skip}
            className="text-xs text-[#9E9689] hover:text-[#F4EFE4] inline-flex items-center gap-1"
          >
            <span>{t.skip}</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2 py-2">
          <h2 className="font-display text-2xl font-semibold text-[#F4EFE4]">
            {current.title}
          </h2>
          <p className="text-sm text-[#C4BCB0] leading-relaxed">
            {current.body}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="px-5 py-2.5 rounded-lg bg-[#D4AF37] hover:bg-[#E1BE4C] text-[#141310] font-semibold text-sm transition-colors"
            >
              {t.next}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg bg-[#D4AF37] hover:bg-[#E1BE4C] text-[#141310] font-semibold text-sm transition-colors"
            >
              {t.finish}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface RewardedAssistModalProps {
  t: Translations;
  lang: Language;
  assistType: 'SHUFFLE' | 'HINT' | 'UNDO';
  assistLabel: string;
  gems: number;
  gemCost: number;
  onGrantReward: (
    adNonce: string,
    verifiedAssistType: 'SHUFFLE' | 'HINT' | 'UNDO'
  ) => void;
  onPurchaseWithGems: (assistType: 'SHUFFLE' | 'HINT' | 'UNDO') => void;
  onOpenGemStore: () => void;
  onClose: () => void;
}

export const RewardedAssistModal: React.FC<RewardedAssistModalProps> = ({
  t,
  lang,
  assistType,
  assistLabel,
  gems,
  gemCost,
  onGrantReward,
  onPurchaseWithGems,
  onOpenGemStore,
  onClose,
}) => {
  const [adBusy, setAdBusy] = useState(false);
  const [adPhase, setAdPhase] = useState<RewardedAdPhase>('IDLE');
  const [adErrorMsg, setAdErrorMsg] = useState<string | null>(null);
  const isBrowserEnv = admobService.getEnvironment() === 'BROWSER_PREVIEW';
  const canAffordGems = gems >= gemCost;

  useEffect(() => {
    return admobService.subscribePhase((next) => setAdPhase(next));
  }, []);

  const handleStartRewardedAd = async () => {
    if (adBusy) return;
    setAdBusy(true);
    setAdErrorMsg(null);
    const result = await admobService.requestAndShowRewardedAd({
      kind: 'ASSIST_REFILL',
      assistType,
    });
    setAdBusy(false);

    if (
      result.earned &&
      result.status === 'REWARD_EARNED' &&
      result.target?.kind === 'ASSIST_REFILL' &&
      result.target?.assistType === assistType
    ) {
      onGrantReward(result.nonce, assistType);
      return;
    }

    setAdErrorMsg(lang === 'ar' ? result.messageAr : result.messageEn);
  };

  const handleBuyGems = () => {
    if (!canAffordGems) {
      soundEngine.playBlocked();
      setAdErrorMsg(t.insufficientGemsNotice);
      return;
    }
    onPurchaseWithGems(assistType);
  };

  const phaseText =
    adPhase === 'CHECKING'
      ? t.checkingAdStatus
      : adPhase === 'LOADING'
        ? t.adLoading
        : t.adPresentingNow;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl bg-[#181A20] border border-[#D4AF37]/35 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#D4AF37]">
            <Tv className="w-4 h-4" />
            <span>{assistLabel}</span>
          </span>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111318] border border-[#D4AF37]/30 text-xs font-mono-tabular text-[#F5C451]">
              <Gem className="w-3.5 h-3.5" />
              {formatLocalizedNumber(gems, lang)}
            </span>
            {!adBusy && (
              <button
                type="button"
                onClick={onClose}
                aria-label={t.cancel}
                className="text-xs text-[#9E9689] hover:text-[#F4EFE4] inline-flex items-center gap-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="text-center space-y-1.5">
          <h2 className="font-display text-2xl font-semibold text-[#F4EFE4]">
            {t.assistOrPurchaseTitle}
          </h2>
          <p className="text-xs text-[#C4BCB0] leading-relaxed">
            {t.adModalAssistSubtitle}
          </p>
        </div>

        {adErrorMsg && (
          <div className="rounded-lg bg-[#2B1B1B] border border-[#EF4444]/45 p-3 text-xs text-[#FCA5A5] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{adErrorMsg}</span>
          </div>
        )}

        {isBrowserEnv && !adErrorMsg && (
          <div className="rounded-lg bg-[#12161E] border border-[#D4AF37]/25 p-2.5 text-[11px] text-[#C4BCB0] text-center leading-relaxed">
            {t.adEnvironmentBrowserNote}
          </div>
        )}

        {!adBusy ? (
          <div className="space-y-2.5">
            {/* Option 1: Watch Verified Rewarded Ad */}
            <button
              type="button"
              onClick={() => void handleStartRewardedAd()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] text-[#141310] font-semibold text-sm transition-colors"
            >
              <Tv className="w-4 h-4" />
              <span>{t.watchAdProgress} (+2 {assistLabel})</span>
            </button>

            {/* Option 2: Direct Refill Using Gems */}
            <button
              type="button"
              onClick={handleBuyGems}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors border ${
                canAffordGems
                  ? 'bg-[#173628] hover:bg-[#1E4735] border-[#34D399]/50 text-[#E6F8EE]'
                  : 'bg-[#1E222A] hover:bg-[#252A34] border-white/12 text-[#B8B0A2]'
              }`}
            >
              <Gem className="w-4 h-4 text-[#F5C451]" />
              <span>
                {t.buyWithGems} (+2 {assistLabel}) · {formatLocalizedNumber(gemCost, lang)} {t.gems}
              </span>
            </button>

            {/* Option 3: Open Gem Packs & Aids Shop */}
            <button
              type="button"
              onClick={onOpenGemStore}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F242E] hover:bg-[#28303D] border border-[#D4AF37]/30 text-xs font-semibold text-[#F5C451] transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.openTreasuryBtn} ($0.99 – $9.99)</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 rounded-lg bg-transparent hover:bg-white/8 text-xs text-[#9E9689] transition-colors"
            >
              {t.cancel}
            </button>
          </div>
        ) : (
          <div className="rounded-lg bg-[#121318] border border-[#D4AF37]/30 p-4 text-center space-y-2">
            <div className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#D4AF37]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{phaseText}</span>
            </div>
            <p className="text-[11px] text-[#9E9689]">{t.adOptInBody}</p>
          </div>
        )}
      </div>
    </div>
  );
};

interface WinStreakChestModalProps {
  t: Translations;
  lang: Language;
  winStreakCount: number;
  opened: boolean;
  gemsAwarded?: number;
  reducedMotion?: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export const WinStreakChestModal: React.FC<WinStreakChestModalProps> = ({
  t,
  lang,
  winStreakCount,
  opened,
  gemsAwarded = 80,
  reducedMotion = false,
  onOpen,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/82 flex items-center justify-center p-4">
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, scale: 0.9, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-sm rounded-2xl bg-gradient-to-b from-[#173624] via-[#0E261A] to-[#081911] border border-[#F5C451]/65 p-6 text-center space-y-5 shadow-[0_24px_64px_rgba(0,0,0,0.78)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.skip}
          className="absolute top-3.5 end-3.5 w-8 h-8 rounded-lg hover:bg-white/10 inline-flex items-center justify-center text-[#B4DEC7] hover:text-[#FDFBF4]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-[#FDE047]/30 to-[#D97706]/30 border border-[#F5C451]/75 flex items-center justify-center shadow-[0_0_38px_rgba(245,196,81,0.38)]">
          {opened ? (
            <Sparkles className="w-10 h-10 text-[#FDE047]" />
          ) : (
            <Gift className="w-10 h-10 text-[#FDE047]" />
          )}
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono-tabular font-semibold text-[#FDE68A]">
            <Flame className="w-3.5 h-3.5 text-[#F97316]" />
            <span>
              {t.winStreakLabel}: {formatLocalizedNumber(winStreakCount, lang)}
            </span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#FDFBF4]">
            {opened ? t.winStreakChestOpenedTitle : t.winStreakChestModalTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#D1E8DC] leading-relaxed">
            {t.winStreakChestModalSubtitle}
          </p>
        </div>

        {opened ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#072016]/90 border border-[#F5C451]/45 p-4 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-mono-tabular font-semibold">
              <span className="inline-flex items-center gap-1 text-[#FDE047]">
                <Gem className="w-4 h-4" />+{formatLocalizedNumber(gemsAwarded, lang)} {t.gems}
              </span>
              <span className="text-[#6EE7B7]">+1 {t.shuffle}</span>
              <span className="text-[#7DD3FC]">+1 {t.hint}</span>
              <span className="text-[#FDE68A]">+1 {t.undo}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-gradient-to-b from-[#FCE084] via-[#F5C451] to-[#D99D26] text-[#09291B] font-bold text-sm shadow-lg"
            >
              {t.dailyGiftContinue}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpen}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-b from-[#FCE084] via-[#F5C451] to-[#D99D26] text-[#09291B] font-bold text-sm shadow-[0_10px_28px_rgba(2,18,11,0.5)]"
          >
            <Gift className="w-4 h-4" />
            <span>{t.winStreakChestOpenBtn}</span>
          </button>
        )}
      </motion.div>
    </div>
  );
};

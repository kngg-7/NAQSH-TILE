import React, { useEffect, useRef, useState } from 'react';
import {
  Crown,
  EyeOff,
  Flame,
  HelpCircle,
  Lightbulb,
  Link2,
  Moon,
  Music,
  Pause,
  ScrollText,
  Shuffle,
  Snowflake,
  Sparkles,
  Sun,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  formatLocalizedNumber,
  getStagePlanMeta,
  Language,
  Translations,
} from '../data/i18n.ts';
import { getCurrentCelestialPhase } from '../engine/rules.ts';
import {
  DOUBLE_SCORE_DURATION_MS,
  getComboVisualTier,
} from '../engine/scoring.ts';
import { BoardTile, ComboState, StagePlanId } from '../engine/types.ts';
import { CosmeticItem } from '../data/themes.ts';
import {
  deriveCustomTileColors,
  getTileMaterialPackById,
  getTileTextureOverlay,
  isHexColorDark,
} from '../data/tilePacks.ts';
import { TileArtwork } from './TileArtwork.tsx';

interface GameplayHudProps {
  t: Translations;
  lang: Language;
  levelNumber: number;
  stagePlan?: StagePlanId;
  matchesCompleted?: number;
  hasCelestialTiles?: boolean;
  boardTiles?: BoardTile[];
  tilesRemaining: number;
  totalTiles: number;
  score: number;
  combo: ComboState;
  comboFraction: number;
  doubleScoreSecondsLeft: number;
  trayTiles: BoardTile[];
  hintPairIds?: [string, string] | null;
  soundEnabled: boolean;
  musicEnabled: boolean;
  reducedMotion: boolean;
  feedbackBanner: string | null;
  tasksReadyCount?: number;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onPause: () => void;
  onOpenTasks: () => void;
  onOpenStageGuide?: () => void;
  showTray?: boolean;
  tileTheme?: CosmeticItem;
  activeTilePackId?: string | null;
  customTileColor?: string | null;
}

export const GameplayHud: React.FC<GameplayHudProps> = ({
  t,
  lang,
  levelNumber,
  stagePlan = 'CLASSIC_SANCTUARY',
  matchesCompleted = 0,
  hasCelestialTiles = false,
  boardTiles = [],
  tilesRemaining,
  score,
  combo,
  comboFraction,
  doubleScoreSecondsLeft,
  trayTiles,
  hintPairIds = null,
  soundEnabled,
  musicEnabled,
  reducedMotion,
  feedbackBanner,
  tasksReadyCount = 0,
  onToggleSound,
  onToggleMusic,
  onPause,
  onOpenTasks,
  onOpenStageGuide,
  showTray = true,
  tileTheme,
  activeTilePackId = null,
  customTileColor = null,
}) => {
  const slots = [0, 1, 2, 3];
  const [displayScore, setDisplayScore] = useState(score);
  const displayScoreRef = useRef(score);

  useEffect(() => {
    if (reducedMotion || Math.abs(score - displayScoreRef.current) < 4 || score < displayScoreRef.current) {
      displayScoreRef.current = score;
      setDisplayScore(score);
      return;
    }

    const startVal = displayScoreRef.current;
    const diff = score - startVal;
    const duration = 420;
    const startTs = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + diff * eased);
      displayScoreRef.current = current;
      setDisplayScore(current);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [score, reducedMotion]);

  const comboTier = getComboVisualTier(combo.count);
  const comboTierStyle =
    comboTier === 'MAX'
      ? 'bg-[#2C1414]/80 text-[#FECACA] border-[#FB923C]/55 shadow-[0_4px_18px_rgba(249,115,22,0.22)]'
      : comboTier === 'HIGH'
        ? 'bg-[#261E0D]/80 text-[#FDE68A] border-[#F5C451]/55 shadow-[0_4px_16px_rgba(245,196,81,0.18)]'
        : comboTier === 'MEDIUM'
          ? 'bg-[#092C22]/80 text-[#F5C451] border-[#F5C451]/45 shadow-[0_4px_14px_rgba(0,0,0,0.22)]'
          : 'bg-[#07261E]/75 text-[#9AE6C2] border-[#6CD4A0]/35 shadow-[0_4px_12px_rgba(0,0,0,0.18)]';
  const comboBarColor =
    comboTier === 'MAX'
      ? 'bg-gradient-to-r from-[#FB923C] to-[#FDE047]'
      : comboTier === 'HIGH'
        ? 'bg-gradient-to-r from-[#F59E0B] to-[#FEF08A]'
        : 'bg-current';
  const doubleTotalSeconds = Math.max(1, DOUBLE_SCORE_DURATION_MS / 1000);
  const doubleFraction = Math.min(
    1,
    Math.max(0, doubleScoreSecondsLeft / doubleTotalSeconds)
  );

  return (
    <>
      {/* Top Bar with Smooth Counting Score */}
      <header className="relative z-30 w-full max-w-[540px] mx-auto px-3 sm:px-4 pt-[max(0.6rem,env(safe-area-inset-top))] pb-1 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={onPause}
              aria-label={t.pause}
              title={t.pause}
              className="w-10 h-10 rounded-full bg-gradient-to-b from-[#1E4F3D]/92 to-[#0B2A1E]/95 hover:from-[#26654E] border border-[#6EE7B7]/50 hover:border-[#FDE047]/75 text-[#ECFDF5] shadow-[0_6px_14px_rgba(0,0,0,0.42),0_0_10px_rgba(52,211,153,0.16),inset_0_1.5px_0_rgba(255,255,255,0.28)] inline-flex items-center justify-center transition-all hover:scale-105 active:scale-95 shrink-0"
            >
              <Pause className="w-4 h-4 stroke-[2.4]" />
            </button>

            {onOpenStageGuide && (
              <button
                type="button"
                onClick={onOpenStageGuide}
                aria-label={t.stageGuideBtnLabel}
                title={t.stageGuideBtnLabel}
                className="absolute top-full mt-1.5 start-0 w-10 h-10 rounded-full bg-gradient-to-b from-[#0E5466]/92 to-[#062630]/95 hover:from-[#126B82] border border-[#67E8F9]/60 text-[#A5F3FC] shadow-[0_6px_16px_rgba(0,0,0,0.45),0_0_12px_rgba(34,211,238,0.22),inset_0_1.5px_0_rgba(255,255,255,0.28)] inline-flex items-center justify-center transition-all hover:scale-105 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451]"
              >
                <HelpCircle className="w-5 h-5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenTasks}
            aria-label={t.tasksDropdownTitle}
            title={t.tasksDropdownTitle}
            className={`relative w-10 h-10 rounded-full border inline-flex items-center justify-center transition-all hover:scale-105 active:scale-95 shrink-0 ${
              tasksReadyCount > 0
                ? 'bg-gradient-to-b from-[#784F0B]/92 to-[#3A2504]/95 border-[#FDE047]/80 text-[#FEF08A] shadow-[0_6px_16px_rgba(245,196,81,0.28),inset_0_1.5px_0_rgba(255,255,255,0.32)]'
                : 'bg-gradient-to-b from-[#3E2C07]/86 to-[#1D1503]/92 hover:from-[#573E0B] border-[#F5C451]/45 hover:border-[#FDE047]/75 text-[#FDE68A] shadow-[0_6px_14px_rgba(0,0,0,0.42),inset_0_1.5px_0_rgba(255,255,255,0.24)]'
            }`}
          >
            <ScrollText className="w-4 h-4 stroke-[2.3]" />
            {tasksReadyCount > 0 && (
              <span className="absolute -top-1 -end-1 min-w-[16px] h-4 px-1 rounded-full bg-[#34D399] text-[#062117] font-mono-tabular text-[10px] font-extrabold inline-flex items-center justify-center shadow">
                {formatLocalizedNumber(tasksReadyCount, lang)}
              </span>
            )}
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-bold text-[#FDFBF4] tabular-nums drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)] truncate">
          <span className="whitespace-nowrap">
            {t.level} {formatLocalizedNumber(levelNumber, lang)}
          </span>
          <span aria-hidden="true" className="text-[#F5C451]/60">·</span>
          <span className="text-[#E6F5EC] font-semibold whitespace-nowrap">
            {formatLocalizedNumber(tilesRemaining, lang)} {t.tilesLeft}
          </span>
          <span aria-hidden="true" className="text-[#F5C451]/60">·</span>
          <span
            id="hud-score-counter"
            className="font-mono-tabular font-bold text-[#FDE047] transition-transform whitespace-nowrap"
          >
            {formatLocalizedNumber(displayScore, lang)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={t.ambientMusic}
            title={t.ambientMusic}
            className={`w-10 h-10 rounded-full border shadow-[0_6px_14px_rgba(0,0,0,0.42),inset_0_1.5px_0_rgba(255,255,255,0.26)] inline-flex items-center justify-center transition-all hover:scale-105 active:scale-95 shrink-0 ${
              musicEnabled
                ? 'bg-gradient-to-b from-[#5B216E]/90 to-[#290F33]/94 border-[#E879F9]/55 text-[#F0ABFC]'
                : 'bg-gradient-to-b from-[#232A33]/88 to-[#12161C]/92 border-white/15 text-white/40'
            }`}
          >
            <Music className="w-4 h-4 stroke-[2.3]" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={t.soundEffects}
            title={t.soundEffects}
            className={`w-10 h-10 rounded-full border shadow-[0_6px_14px_rgba(0,0,0,0.42),inset_0_1.5px_0_rgba(255,255,255,0.26)] inline-flex items-center justify-center transition-all hover:scale-105 active:scale-95 shrink-0 ${
              soundEnabled
                ? 'bg-gradient-to-b from-[#134E5E]/90 to-[#082630]/94 border-[#67E8F9]/55 text-[#67E8F9]'
                : 'bg-gradient-to-b from-[#232A33]/88 to-[#12161C]/92 border-white/15 text-white/40'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 stroke-[2.3]" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* Clean Typographic Stage Rule & Active Symbol Legend */}
      {(() => {
        const activeBoardTiles = boardTiles.filter((bt) => !bt.removed);
        const hasCrownGuard = activeBoardTiles.some(
          (bt) => bt.isCrownKey || bt.crownGuarded
        );
        const hasKeySeal = activeBoardTiles.some(
          (bt) =>
            bt.sealUnlockAtMatches !== undefined &&
            bt.sealUnlockAtMatches > matchesCompleted
        );
        const hasFrost = activeBoardTiles.some(
          (bt) => bt.frostAnchorNeighborIds && bt.frostAnchorNeighborIds.length > 0
        );
        const hasChain = activeBoardTiles.some(
          (bt) => bt.chainPartnerId !== undefined
        );
        const hasEmber = activeBoardTiles.some(
          (bt) => bt.emberDeadlineMatches !== undefined
        );
        const hasVeiled = activeBoardTiles.some((bt) => Boolean(bt.faceDown));
        const showPhase =
          hasCelestialTiles || stagePlan === 'SOLAR_LUNAR';

        if (
          stagePlan === 'CLASSIC_SANCTUARY' &&
          !hasCrownGuard &&
          !hasKeySeal &&
          !hasFrost &&
          !hasChain &&
          !hasEmber &&
          !hasVeiled &&
          !showPhase
        ) {
          return null;
        }

        const planMeta = getStagePlanMeta(stagePlan, t);
        const phaseNow = getCurrentCelestialPhase(matchesCompleted);
        const eclipseAligned = tilesRemaining <= 4;

        return (
          <div className="relative z-20 w-full max-w-[620px] mx-auto px-3 pb-0.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[11px] text-[#D7EDE2]/90 shrink-0">
            <button
              type="button"
              onClick={onOpenStageGuide}
              disabled={!onOpenStageGuide}
              className="inline-flex items-center gap-1 font-medium text-[#F5C451] hover:underline disabled:no-underline shrink-0"
            >
              {stagePlan === 'KEYSTONE_VAULT' && (
                <Snowflake className="w-3 h-3 text-[#7DD3FC]" />
              )}
              {stagePlan === 'VEILED_MYSTERY' && <EyeOff className="w-3 h-3" />}
              {stagePlan === 'FROST_SHATTER' && (
                <Snowflake className="w-3 h-3 text-[#7DD3FC]" />
              )}
              {stagePlan === 'CROWN_GUARD' && (
                <Crown className="w-3 h-3 text-[#FDE047]" />
              )}
              {stagePlan === 'TWIN_CHAINS' && (
                <Link2 className="w-3 h-3 text-[#6EE7B7]" />
              )}
              {stagePlan === 'EMBER_COUNTDOWN' && (
                <Flame className="w-3 h-3 text-[#FB923C]" />
              )}
              {stagePlan === 'SOLAR_LUNAR' &&
                (phaseNow === 'SUN' ? (
                  <Sun className="w-3 h-3 text-[#FBBF24]" />
                ) : (
                  <Moon className="w-3 h-3 text-[#A5B4FC]" />
                ))}
              {stagePlan === 'ROYAL_GAUNTLET' && (
                <Sparkles className="w-3 h-3 text-[#FDE047]" />
              )}
              <span>{planMeta.name}</span>
            </button>

            {showPhase && (
              <>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                    eclipseAligned
                      ? 'text-[#6EE7B7]'
                      : phaseNow === 'SUN'
                        ? 'text-[#FDE047]'
                        : 'text-[#C7D2FE]'
                  }`}
                >
                  {eclipseAligned ? (
                    <span>{t.eclipseAlignedLabel}</span>
                  ) : phaseNow === 'SUN' ? (
                    <>
                      <Sun className="w-3 h-3" />
                      <span>{t.sunTurnLabel}</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3 h-3" />
                      <span>{t.moonTurnLabel}</span>
                    </>
                  )}
                </span>
              </>
            )}

            {hasCrownGuard && (
              <>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-[#FDE68A]/90 shrink-0">
                  <Crown className="w-3 h-3 text-[#F5C451]" />
                  <span>{t.symbolCueCrownShield}</span>
                </span>
              </>
            )}

            {hasKeySeal && (
              <>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-[#BAE6FD]/90 shrink-0">
                  <Snowflake className="w-3 h-3 text-[#7DD3FC]" />
                  <span>{t.symbolCueKeySeal}</span>
                </span>
              </>
            )}

            {hasFrost && (
              <>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-[#BAE6FD]/90 shrink-0">
                  <Snowflake className="w-3 h-3 text-[#7DD3FC]" />
                  <span>{t.symbolCueFrost}</span>
                </span>
              </>
            )}

            {hasChain && (
              <>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-[#A7F3D0]/90 shrink-0">
                  <Link2 className="w-3 h-3 text-[#34D399]" />
                  <span>{t.symbolCueChain}</span>
                </span>
              </>
            )}

            {hasEmber && (
              <>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-[#FED7AA]/90 shrink-0">
                  <Flame className="w-3 h-3 text-[#FB923C]" />
                  <span>{t.symbolCueEmber}</span>
                </span>
              </>
            )}

            {hasVeiled && !hasCrownGuard && !hasFrost && !hasChain && !hasEmber && !showPhase && (
              <>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-[#D7EDE2]/90 shrink-0">
                  <EyeOff className="w-3 h-3 text-[#F5C451]" />
                  <span>{t.symbolCueVeiled}</span>
                </span>
              </>
            )}
          </div>
        );
      })()}

      {/* Fixed-Height Zero-Shift Active Multiplier Dock (Combo + Smooth ×2 Booster) */}
      <div className="relative z-20 w-full h-8 flex items-center justify-center gap-2 px-4 shrink-0 pointer-events-none">
        <AnimatePresence initial={false} mode="popLayout">
          {combo.count >= 2 && (
            <motion.div
              key="hud-combo-dock"
              layout
              initial={reducedMotion ? false : { opacity: 0, y: -5, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.96 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className={`relative overflow-hidden inline-flex items-center gap-1.5 h-7 px-3 rounded-full border text-[11px] sm:text-xs font-semibold tabular-nums ${comboTierStyle}`}
            >
              <Flame className="w-3.5 h-3.5 shrink-0 opacity-90" />
              <motion.span
                key={`combo-val-${combo.count}`}
                initial={reducedMotion ? false : { scale: 1.12, opacity: 0.85 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>{t.combo}</span>
                <span className="font-bold">×{formatLocalizedNumber(combo.count, lang)}</span>
                <span className="opacity-70 text-[10px]">
                  ({combo.multiplier.toFixed(1)}×)
                </span>
              </motion.span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10"
              >
                <span
                  className={`block h-full origin-start transition-[width] duration-150 ease-linear ${comboBarColor}`}
                  style={{ width: `${Math.round(comboFraction * 100)}%` }}
                />
              </span>
            </motion.div>
          )}

          {doubleScoreSecondsLeft > 0 && (
            <motion.div
              key="hud-double-dock"
              layout
              initial={reducedMotion ? false : { opacity: 0, y: -5, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.96 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-[#241B0A]/82 text-[#FEF08A] border border-[#F5C451]/55 text-[11px] sm:text-xs font-semibold tabular-nums shadow-[0_4px_18px_rgba(245,196,81,0.18)]"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#F5C451]" />
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <span className="font-extrabold text-[#FDE047]">×2</span>
                <span className="text-[#FEF9C3]/90">{t.doublePointsLabel}</span>
                <span aria-hidden="true" className="text-[#F5C451]/50">·</span>
                <span className="font-mono-tabular text-[#FDE68A]/95">
                  {formatLocalizedNumber(doubleScoreSecondsLeft, lang)}s
                </span>
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F5C451]/15"
              >
                <span
                  className="block h-full origin-start bg-gradient-to-r from-[#D97706] via-[#F5C451] to-[#FEF08A] transition-[width] duration-500 ease-linear"
                  style={{ width: `${Math.round(doubleFraction * 100)}%` }}
                />
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4-Slot Carved Jade Match Tray */}
      {showTray && (
      <div className="relative z-20 w-full flex justify-center pt-1.5 pb-2 px-4 shrink-0">
        <div
          className={`relative grid grid-cols-4 w-[258px] sm:w-[308px] h-[80px] sm:h-[94px] rounded-2xl border overflow-hidden transition-colors duration-200 ${
            trayTiles.length >= 4
              ? 'border-[#F87171]/90 bg-[#450A0A]/88 shadow-[inset_0_4px_14px_rgba(0,0,0,0.55),0_0_24px_rgba(239,68,68,0.42)] animate-tile-shake'
              : trayTiles.length === 3
                ? 'border-[#FBBF24]/90 bg-gradient-to-b from-[#3A2207]/85 to-[#241404]/90 shadow-[inset_0_4px_14px_rgba(0,0,0,0.5),0_0_20px_rgba(245,158,11,0.34)]'
                : 'border-[#F5C451]/50 bg-gradient-to-b from-[#041E17]/84 to-[#082E24]/78 shadow-[inset_0_4px_14px_rgba(0,0,0,0.52),0_10px_24px_rgba(0,0,0,0.38),0_0_0_1px_rgba(255,255,255,0.08)]'
          }`}
          aria-label="Match tray"
        >
          {slots.map((slotIndex) => {
            const tile = trayTiles[slotIndex];
            const isTrayHinted = Boolean(
              tile &&
                hintPairIds &&
                (hintPairIds[0] === tile.id || hintPairIds[1] === tile.id)
            );
            const trayPack = getTileMaterialPackById(activeTilePackId);
            const trayCustom = customTileColor
              ? deriveCustomTileColors(customTileColor)
              : trayPack && trayPack.id !== 'pack_ivory' && trayPack.id !== 'pack_neon'
                ? deriveCustomTileColors(trayPack.defaultFaceHex)
                : null;
            const trayIsNeon =
              tileTheme?.id === 'tile_neon_cyber' || trayPack?.id === 'pack_neon';
            const trayDefaultIvory =
              (!tileTheme || tileTheme.id === 'tile_warm_ivory') &&
              !trayPack &&
              !customTileColor;
            const trayFaceBg = tileTheme?.tileFaceBg ?? '#FFFFFF';
            const traySideBg = tileTheme?.tileSideBg ?? '#467482';
            const trayBorder = tileTheme?.tileBorderColor ?? '#E2EAEB';
            const trayInk = tileTheme?.tileInkPrimary ?? '#111827';
            const trayIsDark = trayCustom
              ? trayCustom.isDark
              : Boolean(
                  trayIsNeon || trayPack?.isDarkFace || isHexColorDark(trayFaceBg)
                );
            const trayTex = trayPack ? getTileTextureOverlay(trayPack.pattern) : undefined;
            const trayBgColor = trayDefaultIvory
              ? '#F9FBFA'
              : trayIsNeon
                ? trayCustom
                  ? trayCustom.faceMid
                  : '#0C182D'
                : trayCustom
                  ? trayCustom.faceMid
                  : trayFaceBg.includes('gradient')
                    ? 'transparent'
                    : trayFaceBg;
            const trayBgImage = trayDefaultIvory
              ? 'linear-gradient(180deg, #FFFFFF 0%, #F9FBFA 78%, #EDF2F1 100%)'
              : trayIsNeon
                ? trayCustom
                  ? `${trayTex ? `${trayTex}, ` : ''}linear-gradient(165deg, ${trayCustom.faceTop} 0%, ${trayCustom.faceMid} 60%, ${trayCustom.faceBot} 100%)`
                  : `${trayTex ? `${trayTex}, ` : ''}linear-gradient(165deg, #132544 0%, #0C182D 62%, #081224 100%)`
                : trayCustom
                  ? `${trayTex ? `${trayTex}, ` : ''}linear-gradient(175deg, ${trayCustom.faceTop} 0%, ${trayCustom.faceMid} 65%, ${trayCustom.faceBot} 100%)`
                  : trayFaceBg.includes('gradient')
                    ? `${trayTex ? `${trayTex}, ` : ''}${trayFaceBg}`
                    : trayTex || 'none';
            const trayBorderColor = trayIsNeon
              ? '#22D3EE'
              : trayCustom
                ? trayCustom.border
                : trayBorder;
            const trayBevelMid = trayCustom
              ? trayCustom.midBevel
              : trayIsNeon
                ? '#083344'
                : trayDefaultIvory
                  ? '#BAC8D0'
                  : traySideBg;
            const trayBevelOuter = trayCustom
              ? trayCustom.outerEdge
              : trayIsNeon
                ? '#06B6D4'
                : traySideBg;

            return (
              <div
                key={slotIndex}
                className="flex items-center justify-center p-1.5 border-e border-[#F5C451]/18 last:border-e-0"
              >
                {tile ? (
                  <div
                    key={tile.id}
                    data-tray-tile-id={tile.id}
                    className={`relative w-full h-full rounded-[8px] border p-0.5 flex items-center justify-center will-change-transform ${
                      !reducedMotion ? 'animate-tray-tile-land' : ''
                    }`}
                    style={{
                      backgroundColor: trayBgColor,
                      backgroundImage: trayBgImage,
                      backgroundSize:
                        trayPack?.pattern === 'STONE_SPECKLE'
                          ? '14px 14px, 19px 19px, 100% 100%'
                          : trayPack?.pattern === 'NEON_GRID'
                            ? '12px 12px, 12px 12px, 100% 100%'
                            : 'auto',
                      borderColor: trayBorderColor,
                      boxShadow: `inset 0 1px 0 ${
                        trayIsDark ? 'rgba(255,255,255,0.2)' : '#ffffff'
                      }, 2px 2px 0 ${trayBevelMid}, 3px 3px 0 ${trayBevelOuter}`,
                    }}
                  >
                    <div className="w-[90%] h-[90%]">
                      <TileArtwork
                        face={tile.face}
                        inkPrimary={trayIsDark ? '#F8FAFC' : trayInk}
                        isDarkFace={trayIsDark}
                      />
                    </div>
                    {isTrayHinted && (
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 rounded-[7px] ring-2 ring-[#F5C451] z-10 ${
                          !reducedMotion ? 'animate-hint-pulse' : ''
                        }`}
                      />
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
      )}

      {/* Subtle status cue positioned cleanly below the tiles */}
      {feedbackBanner && (
        <div className="fixed bottom-[96px] sm:bottom-[104px] inset-x-4 flex justify-center z-30 pointer-events-none">
          <div className="px-4 py-1.5 rounded-xl bg-black/78 text-white text-xs sm:text-sm shadow-xl border border-white/12 text-center max-w-sm leading-snug">
            {feedbackBanner}
          </div>
        </div>
      )}
    </>
  );
};

interface BottomCircularControlsProps {
  t: Translations;
  lang: Language;
  shufflesRemaining: number;
  hintsRemaining: number;
  undosRemaining: number;
  hasAnyHint: boolean;
  canUndoMove: boolean;
  onShuffle: () => void;
  onHint: () => void;
  onUndo: () => void;
  onRequestAssistAd: (assistType: 'SHUFFLE' | 'HINT' | 'UNDO') => void;
  showBadges?: boolean;
}

export const BottomCircularControls: React.FC<BottomCircularControlsProps> = ({
  t,
  lang,
  shufflesRemaining,
  hintsRemaining,
  undosRemaining,
  hasAnyHint,
  canUndoMove,
  onShuffle,
  onHint,
  onUndo,
  onRequestAssistAd,
  showBadges = true,
}) => {
  return (
    <footer className="relative z-20 w-full max-w-[460px] mx-auto px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1.5 flex items-center justify-center gap-6 sm:gap-9 shrink-0">
      <button
        type="button"
        onClick={() =>
          shufflesRemaining > 0 ? onShuffle() : onRequestAssistAd('SHUFFLE')
        }
        aria-label={t.shuffle}
        title={
          shufflesRemaining > 0
            ? `${t.shuffle} (${formatLocalizedNumber(shufflesRemaining, lang)})`
            : t.watchAdRefillAssist
        }
        className="relative w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-full bg-gradient-to-b from-[#117A65]/95 via-[#0B5345]/95 to-[#062F27]/96 hover:brightness-110 text-[#ECFDF5] border border-[#34D399]/70 shadow-[0_8px_22px_rgba(16,185,129,0.28),0_2px_0_rgba(3,18,14,0.85),inset_0_1.5px_0_rgba(255,255,255,0.34)] inline-flex items-center justify-center transition-all duration-150 hover:scale-105 hover:-translate-y-0.5 active:scale-90 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34D399]"
      >
        <Shuffle className="w-6 h-6 stroke-[2.3] text-[#6EE7B7]" />
        {showBadges && (
          <span
            className={`absolute -bottom-1.5 -end-1 min-w-[22px] h-5 px-1.5 rounded-full font-mono-tabular text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 shadow ring-1 ring-[#06281F] ${
              shufflesRemaining > 0
                ? 'bg-gradient-to-b from-[#6EE7B7] to-[#10B981] text-[#052E16]'
                : 'bg-gradient-to-b from-[#FDE047] to-[#D97706] text-[#141310]'
            }`}
          >
            {shufflesRemaining > 0 ? (
              formatLocalizedNumber(shufflesRemaining, lang)
            ) : (
              <>
                <Tv className="w-2.5 h-2.5" />
                <span>+1</span>
              </>
            )}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() =>
          hintsRemaining > 0 ? onHint() : onRequestAssistAd('HINT')
        }
        disabled={hintsRemaining > 0 && !hasAnyHint}
        aria-label={t.hint}
        title={
          hintsRemaining > 0
            ? `${t.hint} (${formatLocalizedNumber(hintsRemaining, lang)})`
            : t.watchAdRefillAssist
        }
        className="relative w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-full bg-gradient-to-b from-[#1D4ED8]/95 via-[#1E3A8A]/95 to-[#172554]/96 hover:brightness-110 disabled:opacity-40 disabled:pointer-events-none text-[#EFF6FF] border border-[#60A5FA]/75 shadow-[0_8px_22px_rgba(59,130,246,0.3),0_2px_0_rgba(12,20,46,0.85),inset_0_1.5px_0_rgba(255,255,255,0.34)] inline-flex items-center justify-center transition-all duration-150 hover:scale-105 hover:-translate-y-0.5 active:scale-90 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
      >
        <Lightbulb className="w-6 h-6 stroke-[2.3] text-[#FEF08A]" />
        {showBadges && (
          <span
            className={`absolute -bottom-1.5 -end-1 min-w-[22px] h-5 px-1.5 rounded-full font-mono-tabular text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 shadow ring-1 ring-[#172554] ${
              hintsRemaining > 0
                ? 'bg-gradient-to-b from-[#FCE084] to-[#E5AF37] text-[#141310]'
                : 'bg-gradient-to-b from-[#FDE047] to-[#D97706] text-[#141310]'
            }`}
          >
            {hintsRemaining > 0 ? (
              formatLocalizedNumber(hintsRemaining, lang)
            ) : (
              <>
                <Tv className="w-2.5 h-2.5" />
                <span>+1</span>
              </>
            )}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() =>
          undosRemaining > 0 ? onUndo() : onRequestAssistAd('UNDO')
        }
        disabled={undosRemaining > 0 && !canUndoMove}
        aria-label={t.undo}
        title={
          undosRemaining > 0
            ? `${t.undo} (${formatLocalizedNumber(undosRemaining, lang)})`
            : t.watchAdRefillAssist
        }
        className="relative w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-full bg-gradient-to-b from-[#BE123C]/95 via-[#881337]/95 to-[#4C0519]/96 hover:brightness-110 disabled:opacity-40 disabled:pointer-events-none text-[#FFF1F2] border border-[#FB7185]/70 shadow-[0_8px_22px_rgba(244,63,94,0.28),0_2px_0_rgba(38,6,14,0.85),inset_0_1.5px_0_rgba(255,255,255,0.34)] inline-flex items-center justify-center transition-all duration-150 hover:scale-105 hover:-translate-y-0.5 active:scale-90 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FB7185]"
      >
        <Undo2 className="w-6 h-6 stroke-[2.3] text-[#FECDD3]" />
        {showBadges && (
          <span
            className={`absolute -bottom-1.5 -end-1 min-w-[22px] h-5 px-1.5 rounded-full font-mono-tabular text-[10px] font-extrabold inline-flex items-center justify-center gap-0.5 shadow ring-1 ring-[#4C0519] ${
              undosRemaining > 0
                ? 'bg-gradient-to-b from-[#FDA4AF] to-[#F43F5E] text-white'
                : 'bg-gradient-to-b from-[#FDE047] to-[#D97706] text-[#141310]'
            }`}
          >
            {undosRemaining > 0 ? (
              formatLocalizedNumber(undosRemaining, lang)
            ) : (
              <>
                <Tv className="w-2.5 h-2.5" />
                <span>+1</span>
              </>
            )}
          </span>
        )}
      </button>

      {showBadges && (
        <button
          type="button"
          onClick={() => onRequestAssistAd('HINT')}
          aria-label={t.watchAdRefillAssist}
          title={t.watchAdRefillAssist}
          className="relative w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-full bg-gradient-to-b from-[#0F766E] via-[#134E5E] to-[#082F3B] hover:brightness-110 text-[#ECFEFF] border border-[#67E8F9]/65 shadow-[0_8px_22px_rgba(34,211,238,0.22),0_2px_0_rgba(4,22,28,0.85),inset_0_1.5px_0_rgba(255,255,255,0.3)] inline-flex items-center justify-center transition-all duration-150 hover:scale-105 hover:-translate-y-0.5 active:scale-90 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#67E8F9]"
        >
          <Tv className="w-5 h-5 stroke-[2.3] text-[#67E8F9]" />
          <span className="absolute -bottom-1.5 -end-1 min-w-[24px] h-5 px-1.5 rounded-full font-mono-tabular text-[10px] font-extrabold inline-flex items-center justify-center shadow ring-1 ring-[#082F3B] bg-gradient-to-b from-[#FDE047] to-[#D97706] text-[#141310]">
            +1
          </span>
        </button>
      )}
    </footer>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Clock,
  Flame,
  Lock,
  Pause,
  Play,
  Pointer,
  RotateCcw,
  RotateCw,
  Sparkles,
  X,
} from 'lucide-react';
import { Language, Translations } from '../data/i18n.ts';
import { TileFace } from '../engine/types.ts';
import { soundEngine } from '../store/audio.ts';
import { TileArtwork } from './TileArtwork.tsx';

const FACE_OWL: TileFace = {
  id: 'CHAR_3',
  suit: 'CHARACTER',
  rank: 3,
  matchGroup: 'CHAR_3',
  labelEn: 'Night Owl',
  labelAr: 'بومة',
  cornerCode: '3A',
};

const FACE_LOTUS: TileFace = {
  id: 'FLOWER_1',
  suit: 'FLOWER',
  rank: 1,
  matchGroup: 'FLOWER_1',
  labelEn: 'Water Lotus',
  labelAr: 'زهرة اللوتس',
  cornerCode: 'LT',
};

const FACE_HERON: TileFace = {
  id: 'DRAGON_G',
  suit: 'DRAGON',
  rank: 'G',
  matchGroup: 'DRAGON_G',
  labelEn: 'Emerald Heron',
  labelAr: 'مالك الحزين',
  cornerCode: 'HR',
};

const ACT_DURATIONS_MS = [5400, 5000, 5000] as const;

type TouchCue = 'none' | 'tap' | 'blocked_tap';

const TouchIndicator: React.FC<{ touch: TouchCue }> = ({ touch }) => {
  if (touch === 'none') return null;
  const isBlocked = touch === 'blocked_tap';
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
      <motion.span
        key={`tut_rip_${touch}`}
        initial={{ scale: 0.45, opacity: 0.95 }}
        animate={{ scale: 1.45, opacity: 0 }}
        transition={{ duration: 0.45, repeat: Infinity, repeatDelay: 0.2 }}
        className={`absolute w-10 h-10 rounded-full border-2 ${
          isBlocked
            ? 'border-[#EF4444] bg-[#EF4444]/25'
            : 'border-[#FDE047] bg-[#F5C451]/25'
        }`}
      />
      <motion.div
        initial={{ scale: 1.15, y: -4 }}
        animate={{ scale: 0.88, y: 2 }}
        transition={{ duration: 0.16 }}
        className={`relative -bottom-2.5 -end-2 w-6 h-6 rounded-full border flex items-center justify-center shadow-lg ${
          isBlocked
            ? 'bg-[#EF4444] border-white text-white'
            : 'bg-[#F5C451] border-[#09291B] text-[#09291B]'
        }`}
      >
        <Pointer className="w-3.5 h-3.5 -rotate-12" />
      </motion.div>
    </div>
  );
};

interface VisualTutorialOverlayProps {
  t: Translations;
  lang: Language;
  reducedMotion: boolean;
  onComplete: () => void;
}

export const VisualTutorialOverlay: React.FC<VisualTutorialOverlayProps> = ({
  t,
  reducedMotion,
  onComplete,
}) => {
  const [scene, setScene] = useState<0 | 1 | 2>(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(!reducedMotion);
  const [replayNonce, setReplayNonce] = useState(0);

  const actDuration = ACT_DURATIONS_MS[scene];

  useEffect(() => {
    setElapsedMs(reducedMotion ? Math.round(actDuration * 0.65) : 0);
    setIsPlaying(!reducedMotion);
  }, [scene, replayNonce, reducedMotion, actDuration]);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    let frameId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(80, now - lastTs);
      lastTs = now;
      setElapsedMs((prev) => {
        const next = prev + dt;
        if (next >= actDuration) {
          setIsPlaying(false);
          return actDuration;
        }
        return next;
      });
      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying, reducedMotion, actDuration]);

  const progress = Math.min(1, Math.max(0, elapsedMs / Math.max(1, actDuration)));

  // Act 1: 0.08..0.28 blocked center tap -> 0.30..0.44 tap left Owl -> 0.44..0.62 in tray -> 0.62..0.74 tap right Owl -> 0.74..0.88 match burst -> 0.88..1.0 open lotus!
  const scene0State = useMemo(() => {
    const blockedTap = scene === 0 && progress >= 0.08 && progress < 0.28;
    const leftTap = scene === 0 && progress >= 0.3 && progress < 0.44;
    const owlInTray = scene === 0 && progress >= 0.44 && progress < 0.86;
    const rightTap = scene === 0 && progress >= 0.6 && progress < 0.74;
    const matching = scene === 0 && progress >= 0.74 && progress < 0.86;
    const matched = scene === 0 && progress >= 0.86;
    return { blockedTap, leftTap, owlInTray, rightTap, matching, matched };
  }, [scene, progress]);

  // Act 2: Match Lotus pair (0.14..0.52) -> combo ×2 -> Match Heron pair (0.56..0.94) -> combo ×3!
  const scene1State = useMemo(() => {
    const lotusTap1 = scene === 1 && progress >= 0.14 && progress < 0.26;
    const lotusInTray = scene === 1 && progress >= 0.26 && progress < 0.5;
    const lotusTap2 = scene === 1 && progress >= 0.34 && progress < 0.44;
    const lotusMatching = scene === 1 && progress >= 0.44 && progress < 0.52;
    const lotusDone = scene === 1 && progress >= 0.52;

    const heronTap1 = scene === 1 && progress >= 0.56 && progress < 0.68;
    const heronInTray = scene === 1 && progress >= 0.68 && progress < 0.92;
    const heronTap2 = scene === 1 && progress >= 0.76 && progress < 0.85;
    const heronMatching = scene === 1 && progress >= 0.85 && progress < 0.93;
    const heronDone = scene === 1 && progress >= 0.93;

    const comboCount = heronDone ? 3 : lotusDone ? 2 : 1;
    return {
      lotusTap1,
      lotusInTray,
      lotusTap2,
      lotusMatching,
      lotusDone,
      heronTap1,
      heronInTray,
      heronTap2,
      heronMatching,
      heronDone,
      comboCount,
    };
  }, [scene, progress]);

  // Act 3: Tap concealed right tile (0.14..0.26) -> 2s peek open (0.26..0.56) -> tap left Heron into tray (0.56..0.72) -> tap revealed right Heron -> match burst!
  const scene2State = useMemo(() => {
    const peekTap = scene === 2 && progress >= 0.12 && progress < 0.24;
    const peekOpen = scene === 2 && progress >= 0.24 && progress < 0.84;
    const leftTap = scene === 2 && progress >= 0.48 && progress < 0.6;
    const trayReady = scene === 2 && progress >= 0.6 && progress < 0.88;
    const rightTap = scene === 2 && progress >= 0.7 && progress < 0.8;
    const matching = scene === 2 && progress >= 0.8 && progress < 0.89;
    const matched = scene === 2 && progress >= 0.89;
    const peekRemaining = peekOpen ? Math.max(0, (0.84 - progress) / 0.6) : 0;
    return { peekTap, peekOpen, leftTap, trayReady, rightTap, matching, matched, peekRemaining };
  }, [scene, progress]);

  const activeTitle =
    scene === 0
      ? t.tutorialAct1Title
      : scene === 1
        ? t.tutorialAct2Title
        : t.tutorialAct3Title;

  const activeCaption =
    scene === 0
      ? t.tutorialAct1Caption
      : scene === 1
        ? t.tutorialAct2Caption
        : t.tutorialAct3Caption;

  const trayFace: TileFace | null =
    scene === 0 && scene0State.owlInTray
      ? FACE_OWL
      : scene === 1 && scene1State.lotusInTray
        ? FACE_LOTUS
        : scene === 1 && scene1State.heronInTray
          ? FACE_HERON
          : scene === 2 && scene2State.trayReady
            ? FACE_HERON
            : null;

  const isTrayMatching =
    (scene === 0 && scene0State.matching) ||
    (scene === 1 && (scene1State.lotusMatching || scene1State.heronMatching)) ||
    (scene === 2 && scene2State.matching);

  const handleRedoCurrentPart = () => {
    soundEngine.unlock();
    soundEngine.playButtonTap();
    setReplayNonce((n) => n + 1);
  };

  const handleNextOrContinue = () => {
    soundEngine.unlock();
    if (scene < 2) {
      soundEngine.playButtonTap();
      setScene((s) => (s < 2 ? ((s + 1) as 0 | 1 | 2) : s));
      return;
    }
    soundEngine.playHomeButton();
    onComplete();
  };

  const handleSelectScene = (idx: 0 | 1 | 2) => {
    soundEngine.unlock();
    soundEngine.playButtonTap();
    setScene(idx);
    setReplayNonce((n) => n + 1);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[3px] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md max-h-[82vh] overflow-y-auto rounded-3xl bg-gradient-to-b from-[#0D3928]/97 via-[#082419]/97 to-[#051810]/97 border border-[#F5C451]/45 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.75)] flex flex-col gap-3.5 select-none"
      >
        {/* Top Video Header + Step Tabs + Close */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-[#8CE0B8] truncate">
              {t.tutorialVideoBadge}
            </div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-[#FDFBF4] truncate">
              {activeTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playButtonTap();
              onComplete();
            }}
            aria-label={t.skip}
            className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 border border-white/15 text-[#D5E9DE] flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Manual 3-Step Selector Pills (No running timer bar) */}
        <div className="grid grid-cols-3 gap-1.5">
          {([0, 1, 2] as const).map((idx) => {
            const isActive = idx === scene;
            const isPast = idx < scene;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`${idx + 1}/3`}
                onClick={() => handleSelectScene(idx)}
                className={`py-1.5 px-2 rounded-lg border text-xs font-mono-tabular font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#F5C451] text-[#09291B] border-[#FDE047] shadow-sm'
                    : isPast
                      ? 'bg-[#174A34]/85 text-[#8CE0B8] border-[#34D399]/40 hover:bg-[#174A34]'
                      : 'bg-black/30 text-[#B8D7C6] border-white/10 hover:bg-black/45'
                }`}
              >
                {idx + 1}/3
              </button>
            );
          })}
        </div>

        {/* Video Viewport Stage */}
        <div
          onClick={() => {
            if (progress >= 1) {
              handleRedoCurrentPart();
            } else {
              setIsPlaying((p) => !p);
            }
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              if (progress >= 1) {
                handleRedoCurrentPart();
              } else {
                setIsPlaying((p) => !p);
              }
            }
          }}
          className="relative w-full rounded-2xl border border-[#F5C451]/30 p-3.5 flex flex-col items-center gap-3 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451]"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, #0F4B33 0%, #07261A 74%, #04170F 100%)',
          }}
        >
          {/* Mini 4-Slot Tray + Play/Pause Indicator */}
          <div className="w-full flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-[#04160E]/90 border border-[#F5C451]/35 shadow-inner">
              {[0, 1, 2, 3].map((slotIdx) => {
                const face = slotIdx === 0 ? trayFace : null;
                const matchSlot = slotIdx === 0 && isTrayMatching;
                return (
                  <div
                    key={slotIdx}
                    className={`w-9 h-11 rounded-md border flex items-center justify-center p-0.5 transition-colors ${
                      matchSlot
                        ? 'border-[#34D399] bg-[#34D399]/20 shadow-[0_0_12px_rgba(52,211,153,0.65)]'
                        : 'border-white/15 bg-white/[0.04]'
                    }`}
                  >
                    {face && (
                      <motion.div
                        key={`tray_${scene}_${face.id}`}
                        initial={reducedMotion ? false : { scale: 0.6, y: 10, opacity: 0 }}
                        animate={
                          matchSlot
                            ? { scale: [1, 1.18, 0.7], opacity: [1, 1, 0.2] }
                            : { scale: 1, y: 0, opacity: 1 }
                        }
                        transition={{ duration: 0.25 }}
                        className="w-full h-full rounded-[4px] bg-[#FDFBF4] border border-[#E2EAEB] p-0.5 shadow"
                      >
                        <TileArtwork face={face} inkPrimary="#111827" />
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>

            <span className="inline-flex items-center gap-1 text-[11px] font-mono-tabular text-[#F5C451]">
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5" />
              ) : progress >= 1 ? (
                <RotateCcw className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              <span>{scene + 1}/3</span>
            </span>
          </div>

          {/* Animated Action Stage */}
          <div className="relative w-full h-36 flex items-center justify-center">
            {scene === 0 && (
              <div className="flex items-center justify-center gap-3 relative">
                {/* Left Open Owl */}
                {!scene0State.owlInTray && !scene0State.matched ? (
                  <div className="relative">
                    <motion.div
                      animate={scene0State.leftTap ? { scale: 0.9, y: 2 } : { scale: 1, y: 0 }}
                      transition={{ duration: 0.16 }}
                      className="w-16 h-21 rounded-xl bg-[#FDFBF4] border-2 border-[#F5C451] p-1.5 shadow-[4px_4px_0_#C8D6DC,0_0_20px_rgba(245,196,81,0.45)] flex items-center justify-center"
                    >
                      <TileArtwork face={FACE_OWL} inkPrimary="#111827" />
                    </motion.div>
                    <TouchIndicator touch={scene0State.leftTap ? 'tap' : 'none'} />
                  </div>
                ) : (
                  <div className="w-16 h-21 rounded-xl border border-dashed border-white/10 bg-white/[0.02] opacity-40" />
                )}

                {/* Center Sandwiched Lotus */}
                <div className="relative">
                  <motion.div
                    animate={
                      scene0State.blockedTap
                        ? { x: [0, -4, 4, -3, 3, 0] }
                        : { x: 0 }
                    }
                    transition={{ duration: 0.25 }}
                    className={`relative w-16 h-21 rounded-xl border-2 p-1.5 flex items-center justify-center transition-colors ${
                      scene0State.matched
                        ? 'bg-[#FDFBF4] border-[#34D399] shadow-[4px_4px_0_#C8D6DC,0_0_22px_rgba(52,211,153,0.65)]'
                        : 'bg-[#EAEFE9]/80 border-[#C8D6DC] shadow-[4px_4px_0_#94A3B8]'
                    }`}
                  >
                    <TileArtwork face={FACE_LOTUS} inkPrimary="#111827" />
                    {!scene0State.matched && (
                      <div className="absolute inset-0 rounded-xl bg-black/35 flex items-center justify-between px-0.5 pointer-events-none">
                        <span className="-ms-2 w-5 h-5 rounded-full bg-[#EF4444] text-white flex items-center justify-center shadow">
                          <Lock className="w-3 h-3" />
                        </span>
                        <span className="-me-2 w-5 h-5 rounded-full bg-[#EF4444] text-white flex items-center justify-center shadow">
                          <Lock className="w-3 h-3" />
                        </span>
                      </div>
                    )}
                  </motion.div>
                  <TouchIndicator touch={scene0State.blockedTap ? 'blocked_tap' : 'none'} />
                </div>

                {/* Right Open Owl */}
                {!scene0State.matched ? (
                  <div className="relative">
                    <motion.div
                      animate={
                        scene0State.matching
                          ? { scale: [1, 1.15, 0.7], opacity: [1, 1, 0.15] }
                          : scene0State.rightTap
                            ? { scale: 0.9, y: 2 }
                            : { scale: 1, y: 0 }
                      }
                      transition={{ duration: scene0State.matching ? 0.35 : 0.16 }}
                      className={`w-16 h-21 rounded-xl p-1.5 flex items-center justify-center border-2 ${
                        scene0State.matching
                          ? 'bg-[#FEF9C3] border-[#34D399] shadow-[0_0_24px_rgba(52,211,153,0.9)]'
                          : scene0State.owlInTray
                            ? 'bg-[#FDFBF4] border-[#F5C451] shadow-[4px_4px_0_#C8D6DC,0_0_22px_rgba(245,196,81,0.55)]'
                            : 'bg-[#FDFBF4] border-[#E2EAEB] shadow-[4px_4px_0_#C8D6DC]'
                      }`}
                    >
                      <TileArtwork face={FACE_OWL} inkPrimary="#111827" />
                    </motion.div>
                    {scene0State.matching && (
                      <div className="pointer-events-none absolute -top-2.5 inset-x-0 flex justify-center">
                        <span className="w-6 h-6 rounded-full bg-[#10B981] text-[#052E16] flex items-center justify-center shadow-lg">
                          <Sparkles className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    )}
                    <TouchIndicator touch={scene0State.rightTap ? 'tap' : 'none'} />
                  </div>
                ) : (
                  <motion.div
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1.05, opacity: 1 }}
                    className="w-16 h-21 flex items-center justify-center"
                  >
                    <div className="w-11 h-11 rounded-full bg-[#34D399]/25 border-2 border-[#34D399] flex items-center justify-center text-[#6EE7B7]">
                      <Check className="w-6 h-6 stroke-[3]" />
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {scene === 1 && (
              <div className="flex flex-col items-center gap-3">
                <motion.div
                  key={`combo_${scene1State.comboCount}`}
                  initial={{ scale: 0.85 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F59E0B]/20 border border-[#F5C451]/60 text-[#FDE047] text-xs font-mono-tabular font-bold"
                >
                  <Flame className="w-4 h-4 fill-[#F59E0B]/40" />
                  <span>×{scene1State.comboCount}</span>
                  {scene1State.comboCount > 1 && <Sparkles className="w-3.5 h-3.5" />}
                </motion.div>

                <div className="flex items-center justify-center gap-2.5">
                  {/* Pair 1: Lotus */}
                  {!scene1State.lotusInTray && !scene1State.lotusDone ? (
                    <div className="relative">
                      <motion.div
                        animate={scene1State.lotusTap1 ? { scale: 0.9, y: 2 } : { scale: 1, y: 0 }}
                        className="w-13 h-17 rounded-xl bg-[#FDFBF4] border-2 border-[#F5C451] p-1 shadow-[3px_3px_0_#C8D6DC]"
                      >
                        <TileArtwork face={FACE_LOTUS} inkPrimary="#111827" />
                      </motion.div>
                      <TouchIndicator touch={scene1State.lotusTap1 ? 'tap' : 'none'} />
                    </div>
                  ) : (
                    <div className="w-13 h-17 rounded-xl border border-dashed border-white/10 opacity-35" />
                  )}

                  {!scene1State.lotusDone ? (
                    <div className="relative">
                      <motion.div
                        animate={
                          scene1State.lotusMatching
                            ? { scale: [1, 1.15, 0.7], opacity: [1, 1, 0.15] }
                            : scene1State.lotusTap2
                              ? { scale: 0.9, y: 2 }
                              : { scale: 1, y: 0 }
                        }
                        className={`w-13 h-17 rounded-xl border-2 p-1 shadow-[3px_3px_0_#C8D6DC] ${
                          scene1State.lotusMatching
                            ? 'bg-[#FEF9C3] border-[#34D399]'
                            : scene1State.lotusInTray
                              ? 'bg-[#FDFBF4] border-[#34D399]'
                              : 'bg-[#FDFBF4] border-[#F5C451]'
                        }`}
                      >
                        <TileArtwork face={FACE_LOTUS} inkPrimary="#111827" />
                      </motion.div>
                      <TouchIndicator touch={scene1State.lotusTap2 ? 'tap' : 'none'} />
                    </div>
                  ) : (
                    <div className="w-13 h-17 rounded-xl border border-dashed border-white/10 opacity-35" />
                  )}

                  {/* Pair 2: Heron */}
                  {!scene1State.heronInTray && !scene1State.heronDone ? (
                    <div className="relative">
                      <motion.div
                        animate={scene1State.heronTap1 ? { scale: 0.9, y: 2 } : { scale: 1, y: 0 }}
                        className={`w-13 h-17 rounded-xl bg-[#FDFBF4] border-2 p-1 shadow-[3px_3px_0_#C8D6DC] ${
                          scene1State.lotusDone ? 'border-[#F5C451]' : 'border-[#E2EAEB]'
                        }`}
                      >
                        <TileArtwork face={FACE_HERON} inkPrimary="#111827" />
                      </motion.div>
                      <TouchIndicator touch={scene1State.heronTap1 ? 'tap' : 'none'} />
                    </div>
                  ) : (
                    <div className="w-13 h-17 rounded-xl border border-dashed border-white/10 opacity-35" />
                  )}

                  {!scene1State.heronDone ? (
                    <div className="relative">
                      <motion.div
                        animate={
                          scene1State.heronMatching
                            ? { scale: [1, 1.15, 0.7], opacity: [1, 1, 0.15] }
                            : scene1State.heronTap2
                              ? { scale: 0.9, y: 2 }
                              : { scale: 1, y: 0 }
                        }
                        className={`w-13 h-17 rounded-xl border-2 p-1 shadow-[3px_3px_0_#C8D6DC] ${
                          scene1State.heronMatching
                            ? 'bg-[#FEF9C3] border-[#34D399]'
                            : scene1State.heronInTray
                              ? 'bg-[#FDFBF4] border-[#34D399]'
                              : 'bg-[#FDFBF4] border-[#E2EAEB]'
                        }`}
                      >
                        <TileArtwork face={FACE_HERON} inkPrimary="#111827" />
                      </motion.div>
                      <TouchIndicator touch={scene1State.heronTap2 ? 'tap' : 'none'} />
                    </div>
                  ) : (
                    <div className="w-13 h-17 flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-[#34D399]/25 border-2 border-[#34D399] flex items-center justify-center text-[#6EE7B7]">
                        <Check className="w-5 h-5 stroke-[3]" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {scene === 2 && (
              <div className="flex flex-col items-center gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/8 border border-white/15 text-xs font-mono-tabular text-[#D5E9DE]">
                  <Clock className="w-3.5 h-3.5 text-[#F5C451]" />
                  <span>
                    {scene2State.peekOpen
                      ? `${(scene2State.peekRemaining * 2).toFixed(1)}s`
                      : '2.0s'}
                  </span>
                  <RotateCw
                    className={`w-3.5 h-3.5 text-[#34D399] ${
                      scene2State.peekOpen && !reducedMotion ? 'animate-spin' : ''
                    }`}
                  />
                </div>

                {!scene2State.matched ? (
                  <div className="flex items-center justify-center gap-4">
                    {!scene2State.trayReady ? (
                      <div className="relative">
                        <motion.div
                          animate={scene2State.leftTap ? { scale: 0.9, y: 2 } : { scale: 1, y: 0 }}
                          className={`w-16 h-21 rounded-xl bg-[#FDFBF4] border-2 p-1.5 shadow-[4px_4px_0_#C8D6DC] ${
                            scene2State.peekOpen
                              ? 'border-[#F5C451] shadow-[4px_4px_0_#C8D6DC,0_0_20px_rgba(245,196,81,0.45)]'
                              : 'border-[#E2EAEB]'
                          }`}
                        >
                          <TileArtwork face={FACE_HERON} inkPrimary="#111827" />
                        </motion.div>
                        <TouchIndicator touch={scene2State.leftTap ? 'tap' : 'none'} />
                      </div>
                    ) : (
                      <div className="w-16 h-21 rounded-xl border border-dashed border-white/10 bg-white/[0.02] opacity-40" />
                    )}

                    <div className="relative">
                      <motion.div
                        animate={
                          scene2State.matching
                            ? { scale: [1, 1.15, 0.7], opacity: [1, 1, 0.15] }
                            : scene2State.peekTap || scene2State.rightTap
                              ? { scale: 0.9, y: 2 }
                              : { scale: 1, y: 0 }
                        }
                        transition={{ duration: scene2State.matching ? 0.35 : 0.16 }}
                        className={`relative w-16 h-21 rounded-xl border-2 p-1.5 flex items-center justify-center transition-colors ${
                          scene2State.matching
                            ? 'bg-[#FEF9C3] border-[#34D399] shadow-[0_0_24px_rgba(52,211,153,0.9)]'
                            : scene2State.peekOpen || scene2State.trayReady
                              ? 'bg-[#FDFBF4] border-[#34D399] shadow-[4px_4px_0_#C8D6DC,0_0_22px_rgba(52,211,153,0.55)]'
                              : 'bg-gradient-to-br from-[#134F39] via-[#0C3828] to-[#08261B] border-[#F5C451]/65 shadow-[4px_4px_0_#041810,0_0_16px_rgba(245,196,81,0.3)]'
                        }`}
                      >
                        {scene2State.peekOpen || scene2State.trayReady ? (
                          <>
                            <TileArtwork face={FACE_HERON} inkPrimary="#111827" />
                            {scene2State.peekOpen && !scene2State.matching && (
                              <div className="absolute bottom-1 inset-x-1.5 h-1 rounded-full bg-black/15 overflow-hidden">
                                <div
                                  className="h-full bg-[#10B981]"
                                  style={{
                                    width: `${Math.round(scene2State.peekRemaining * 100)}%`,
                                  }}
                                />
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="w-10 h-14 rounded-lg border border-[#F5C451]/45 flex items-center justify-center">
                            <svg viewBox="0 0 32 32" className="w-6 h-6 text-[#F5C451]/85">
                              <polygon
                                points="16,3 29,16 16,29 3,16"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                              />
                              <circle cx="16" cy="16" r="4" fill="currentColor" />
                            </svg>
                          </div>
                        )}
                      </motion.div>
                      <TouchIndicator
                        touch={scene2State.peekTap || scene2State.rightTap ? 'tap' : 'none'}
                      />
                    </div>
                  </div>
                ) : (
                  <motion.div
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1.15, opacity: 1 }}
                    className="w-14 h-14 rounded-full bg-[#34D399]/25 border-2 border-[#34D399] flex items-center justify-center text-[#6EE7B7]"
                  >
                    <Check className="w-7 h-7 stroke-[3]" />
                  </motion.div>
                )}
              </div>
            )}
          </div>

          {/* Concise Synced Video Subtitle */}
          <div className="w-full rounded-xl bg-black/45 border border-white/10 px-3 py-2 text-center min-h-[42px] flex items-center justify-center">
            <p className="text-xs text-[#F4EFE4] leading-snug font-medium">
              {activeCaption}
            </p>
          </div>
        </div>

        {/* Bottom Action Row: Redo Part + Next Step / Continue */}
        <div className="w-full grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleRedoCurrentPart}
            className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-[#F4EFE4] font-semibold text-sm transition whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 text-[#F5C451]" />
            <span>{t.tutorialRedoPartBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleNextOrContinue}
            className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-b from-[#F9D26B] via-[#F5C451] to-[#E5AF37] text-[#09291B] font-bold text-sm shadow-lg hover:brightness-105 transition whitespace-nowrap"
          >
            {scene < 2 ? (
              <>
                <span>{t.tutorialNextStepBtn}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>{t.tutorialContinueBtn}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

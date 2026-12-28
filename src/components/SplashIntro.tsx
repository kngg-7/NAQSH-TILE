import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Translations } from '../data/i18n.ts';
import { TileFace } from '../engine/types.ts';
import { soundEngine } from '../store/audio.ts';
import { TileArtwork } from './TileArtwork.tsx';

type SplashStage = 'mist' | 'lantern' | 'reveal' | 'ready' | 'scatter';

interface SplashIntroProps {
  t: Translations;
  reducedMotion: boolean;
  isReady: boolean;
  onComplete: () => void;
}

const VELVET_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const GENTLE_EASE: [number, number, number, number] = [0.33, 0, 0.2, 1];

const GARDEN_TILES: Array<{
  id: string;
  face: TileFace;
  x: number;
  y: number;
  rot: number;
  partX: number;
  partY: number;
  partRot: number;
  lightDelay: number;
}> = [
  {
    id: 'lotus',
    face: {
      id: 'FLOWER_1',
      suit: 'FLOWER',
      rank: 1,
      matchGroup: 'FLOWER_1',
      labelEn: 'Water Lotus',
      labelAr: 'زهرة اللوتس',
      cornerCode: 'LT',
    },
    x: -94,
    y: 48,
    rot: -8,
    partX: -152,
    partY: 36,
    partRot: -14,
    lightDelay: 0.14,
  },
  {
    id: 'bamboo',
    face: {
      id: 'BAMBOO_3',
      suit: 'BAMBOO',
      rank: 3,
      matchGroup: 'BAMBOO_3',
      labelEn: 'Jade Bamboo',
      labelAr: 'خيزران اليشم',
      cornerCode: 'B3',
    },
    x: 0,
    y: 34,
    rot: 0,
    partX: 0,
    partY: -126,
    partRot: 0,
    lightDelay: 0.52,
  },
  {
    id: 'heron',
    face: {
      id: 'DRAGON_G',
      suit: 'DRAGON',
      rank: 'G',
      matchGroup: 'DRAGON_G',
      labelEn: 'Emerald Heron',
      labelAr: 'مالك الحزين',
      cornerCode: 'HR',
    },
    x: 94,
    y: 48,
    rot: 8,
    partX: 152,
    partY: 36,
    partRot: 14,
    lightDelay: 0.9,
  },
];

// Lightweight, GPU-composited drifting petals & bamboo leaves (no box-shadow/blur)
const DRIFTING_PETALS = Array.from({ length: 8 }, (_, i) => {
  const isLeaf = i % 3 === 0;
  return {
    id: i,
    leftPct: 10 + i * 11,
    swayX: (i % 2 === 0 ? 1 : -1) * (20 + (i % 3) * 12),
    size: isLeaf ? 13 : 9,
    delay: i * 0.75,
    duration: 8.5 + (i % 3) * 1.6,
    rotStart: (i * 45) % 360,
    isLeaf,
    color: isLeaf ? 'rgba(52, 211, 153, 0.55)' : 'rgba(255, 224, 150, 0.62)',
  };
});

// Calm floating amber fireflies using pure radial gradients (zero repaint overhead)
const FIREFLIES = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2 + 0.3;
  const dist = 76 + (i % 3) * 28;
  return {
    id: i,
    x: Math.round(Math.cos(angle) * dist),
    y: Math.round(Math.sin(angle) * dist) - 8,
    driftY: -18 - (i % 3) * 8,
    size: 10 + (i % 3) * 4,
    delay: i * 0.32,
    duration: 3.8 + (i % 3) * 0.9,
    isJade: i % 3 === 0,
  };
});

const BambooStalk: React.FC<{ side: 'left' | 'right'; reducedMotion: boolean; stage: SplashStage }> = ({
  side,
  reducedMotion,
  stage,
}) => {
  const isLeft = side === 'left';
  return (
    <motion.svg
      viewBox="0 0 180 640"
      className={`pointer-events-none absolute bottom-0 will-change-transform ${
        isLeft ? 'left-0' : 'right-0 -scale-x-100'
      } h-[86%] w-[142px] sm:w-[196px]`}
      fill="none"
      aria-hidden="true"
      initial={{ opacity: 0.22, rotate: isLeft ? -1 : 1 }}
      animate={
        stage === 'scatter'
          ? { opacity: 0, x: isLeft ? -36 : 36 }
          : reducedMotion
            ? { opacity: 0.4, rotate: 0 }
            : {
                opacity: stage === 'mist' ? 0.3 : 0.44,
                rotate: [isLeft ? -0.9 : 0.9, isLeft ? 1.1 : -1.1, isLeft ? -0.9 : 0.9],
              }
      }
      style={{ transformOrigin: isLeft ? '0% 100%' : '100% 100%' }}
      transition={
        stage === 'scatter'
          ? { duration: 0.85, ease: VELVET_EASE }
          : {
              opacity: { duration: 1.4, ease: GENTLE_EASE },
              rotate: { duration: 9.5, repeat: Infinity, ease: 'easeInOut' },
            }
      }
    >
      <path d="M28 640 L34 500 L31 360 L37 220 L33 90 L35 0" stroke="#0B3B34" strokeWidth="11" strokeLinecap="round" />
      <path d="M74 640 L70 490 L76 340 L68 190 L74 40" stroke="#082E2D" strokeWidth="7" strokeLinecap="round" />
      {[500, 360, 220, 90].map((y) => (
        <line key={`n1-${y}`} x1="25" y1={y} x2="43" y2={y + 2} stroke="#1B5E4B" strokeWidth="3.5" strokeLinecap="round" />
      ))}
      {[490, 340, 190].map((y) => (
        <line key={`n2-${y}`} x1="65" y1={y} x2="81" y2={y - 1} stroke="#164E43" strokeWidth="2.8" strokeLinecap="round" />
      ))}
      <path d="M35 220 C68 206 96 196 122 182 C96 206 72 222 35 220 Z" fill="#114C42" />
      <path d="M36 220 C66 228 96 244 118 264 C88 250 62 238 36 220 Z" fill="#0D3C36" />
      <path d="M32 360 C68 340 104 328 138 320 C104 344 74 358 32 360 Z" fill="#0F473E" />
      <path d="M74 190 C108 168 136 154 166 138 C136 170 108 186 74 190 Z" fill="#135648" />
      <path d="M72 340 C104 344 134 358 158 378 C126 368 98 358 72 340 Z" fill="#0B3532" />
      <path d="M34 90 C68 78 96 64 124 44 C98 76 68 90 34 90 Z" fill="#14584A" />
    </motion.svg>
  );
};

export const SplashIntro: React.FC<SplashIntroProps> = ({
  t,
  reducedMotion,
  isReady,
  onComplete,
}) => {
  const [stage, setStage] = useState<SplashStage>(reducedMotion ? 'reveal' : 'mist');
  const [loadProgress, setLoadProgress] = useState<number>(reducedMotion ? 100 : 0);
  const isReadyRef = useRef<boolean>(isReady);
  const completedRef = useRef(false);
  const audioTriggeredRef = useRef(false);
  const startedOnceRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  isReadyRef.current = isReady;

  const clearScheduled = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    if (startedOnceRef.current) return;
    startedOnceRef.current = true;
    completedRef.current = false;
    clearScheduled();

    if (reducedMotion) {
      setStage('reveal');
      setLoadProgress(100);
      timersRef.current.push(
        window.setTimeout(() => {
          setStage('ready');
        }, 320)
      );
      return clearScheduled;
    }

    setStage('mist');
    setLoadProgress(0);
    // Single cohesive natural acoustic track (includes cushioned temple chime synced at ~1.45s)
    soundEngine.playCardGather();

    // Act 1 -> Act 2: Shoji sanctuary doors glide gracefully open & lantern descends
    timersRef.current.push(
      window.setTimeout(() => {
        setStage((prev) => (prev === 'mist' ? 'lantern' : prev));
      }, 1350)
    );

    // Act 2 -> Act 3: Illuminated tiles softly drift aside to reveal the jade-bamboo medallion
    timersRef.current.push(
      window.setTimeout(() => {
        setStage((prev) => (prev === 'mist' || prev === 'lantern' ? 'reveal' : prev));
      }, 3350)
    );

    return clearScheduled;
  }, [reducedMotion]);

  useEffect(() => {
    if (stage !== 'reveal' || reducedMotion) return;

    const startTime = performance.now();
    const minFillMs = 1500;
    let frameId = 0;
    let lastEmitAt = 0;
    let lastPct = -1;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const rawRatio = Math.min(1, elapsed / minFillMs);
      const eased = 1 - Math.pow(1 - rawRatio, 2.2);
      const cap = isReadyRef.current ? 100 : 94;
      const pct = Math.min(cap, Math.round(eased * 100));

      if (pct >= 100 && isReadyRef.current) {
        setLoadProgress(100);
        setStage('ready');
        return;
      }

      if (now - lastEmitAt >= 50 && pct !== lastPct) {
        lastEmitAt = now;
        lastPct = pct;
        setLoadProgress(pct);
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [stage, reducedMotion]);

  const handleSurfacePointer = () => {
    soundEngine.unlock();
    if (!audioTriggeredRef.current && stage !== 'ready' && stage !== 'scatter') {
      audioTriggeredRef.current = true;
      soundEngine.playIntroPairClick();
    }
    if (stage === 'mist' || stage === 'lantern') {
      clearScheduled();
      setStage('reveal');
      setLoadProgress((prev) => Math.max(prev, 42));
    }
  };

  const handleTapStart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (stage !== 'ready') return;
    soundEngine.unlock();
    soundEngine.playButtonTap();
    setStage('scatter');

    timersRef.current.push(
      window.setTimeout(
        () => {
          if (!completedRef.current) {
            completedRef.current = true;
            onComplete();
          }
        },
        reducedMotion ? 180 : 900
      )
    );
  };

  const showCrest = stage === 'reveal' || stage === 'ready' || stage === 'scatter';
  const showLockup = stage === 'reveal' || stage === 'ready';
  const showDoorsClosed = stage === 'mist';

  return (
    <motion.div
      key="marmar-lantern-splash-root"
      className="fixed inset-0 z-50 flex flex-col items-center justify-between py-12 px-6 overflow-hidden select-none will-change-[opacity]"
      style={{
        backgroundColor: '#071426',
        backgroundImage:
          'radial-gradient(circle at 50% 38%, #0F4B4B 0%, #092538 42%, #050F1E 100%)',
      }}
      initial={{ opacity: 1 }}
      animate={{ opacity: stage === 'scatter' ? 0 : 1 }}
      transition={{ duration: reducedMotion ? 0.2 : 0.88, ease: VELVET_EASE }}
      onPointerDown={handleSurfacePointer}
    >
      {/* Lightweight GPU-Composited Twilight Garden Atmosphere */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Soft warm amber radial light (pure gradient, zero blur filter repaint) */}
        <motion.div
          className="absolute left-1/2 top-[12%] -translate-x-1/2 w-[560px] h-[560px] rounded-full will-change-transform"
          style={{
            background:
              'radial-gradient(circle, rgba(255,204,108,0.28) 0%, rgba(28,181,130,0.12) 40%, rgba(9,37,56,0) 70%)',
          }}
          initial={{ opacity: 0.15, scale: 0.82 }}
          animate={{
            opacity:
              stage === 'mist'
                ? 0.28
                : stage === 'lantern'
                  ? 0.92
                  : stage === 'scatter'
                    ? 1
                    : 0.68,
            scale: stage === 'scatter' ? 1.32 : stage === 'lantern' ? 1.08 : 1,
          }}
          transition={{ duration: 1.5, ease: VELVET_EASE }}
        />

        {/* Framing gently swaying bamboo silhouettes */}
        <BambooStalk side="left" reducedMotion={reducedMotion} stage={stage} />
        <BambooStalk side="right" reducedMotion={reducedMotion} stage={stage} />

        {/* Subtle drifting petals & leaves (transform + opacity only) */}
        {!reducedMotion &&
          DRIFTING_PETALS.map((p) => (
            <motion.span
              key={p.id}
              className="absolute will-change-transform"
              style={{
                left: `${p.leftPct}%`,
                top: '-24px',
                width: p.size,
                height: p.isLeaf ? p.size * 0.42 : p.size * 0.68,
                backgroundColor: p.color,
                borderRadius: p.isLeaf ? '90% 10% 90% 10%' : '80% 20% 80% 40%',
              }}
              initial={{ y: 0, x: 0, rotate: p.rotStart, opacity: 0 }}
              animate={{
                y: '110vh',
                x: [0, p.swayX, -p.swayX * 0.5, p.swayX * 0.3],
                rotate: p.rotStart + 180,
                opacity: stage === 'scatter' ? 0 : [0, 0.72, 0.58, 0],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          ))}
      </div>

      {/* Act 1: Smooth Sliding Cedar & Jade Shoji Doors */}
      {!reducedMotion && (
        <div className="pointer-events-none fixed inset-0 z-20 flex overflow-hidden" aria-hidden="true">
          {(['left', 'right'] as const).map((side) => {
            const isLeft = side === 'left';
            return (
              <motion.div
                key={side}
                className={`relative w-1/2 h-full will-change-transform ${
                  isLeft
                    ? 'border-r-[2px] border-[#E8B85C]/65'
                    : 'border-l-[2px] border-[#E8B85C]/65'
                }`}
                style={{
                  backgroundColor: '#091E2D',
                  backgroundImage: isLeft
                    ? 'linear-gradient(135deg, #081726 0%, #0D3338 62%, #071924 100%)'
                    : 'linear-gradient(225deg, #081726 0%, #0D3338 62%, #071924 100%)',
                }}
                initial={{ x: 0, opacity: 1 }}
                animate={
                  showDoorsClosed
                    ? { x: isLeft ? '-1.5%' : '1.5%', opacity: 0.96 }
                    : { x: isLeft ? '-104%' : '104%', opacity: 0.2 }
                }
                transition={{
                  duration: showDoorsClosed ? 0.9 : 1.55,
                  ease: VELVET_EASE,
                }}
              >
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(232,184,92,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(232,184,92,0.4) 1px, transparent 1px)',
                    backgroundSize: '72px 104px',
                  }}
                />
                <div
                  className={`absolute inset-y-0 ${isLeft ? 'right-0' : 'left-0'} w-14`}
                  style={{
                    background: isLeft
                      ? 'linear-gradient(to left, rgba(255,198,92,0.2), transparent)'
                      : 'linear-gradient(to right, rgba(255,198,92,0.2), transparent)',
                  }}
                />
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Top Hanging Warm Amber Lantern */}
      <div className="relative z-10 h-14 flex items-start justify-center shrink-0">
        {!reducedMotion && (
          <motion.div
            className="relative flex flex-col items-center -mt-12 will-change-transform"
            initial={{ y: -56, opacity: 0, rotate: -2.5 }}
            animate={
              stage === 'mist'
                ? { y: -40, opacity: 0, rotate: -1.5 }
                : stage === 'scatter'
                  ? { y: -80, opacity: 0 }
                  : {
                      y: stage === 'lantern' ? 0 : -12,
                      opacity: stage === 'lantern' ? 1 : 0.72,
                      rotate: [-1.8, 1.8, -1.8],
                    }
            }
            transition={{
              y: { duration: 1.25, ease: VELVET_EASE },
              opacity: { duration: 1.0, ease: GENTLE_EASE },
              rotate: { duration: 6.4, repeat: Infinity, ease: 'easeInOut' },
            }}
          >
            {/* Static radial lantern aura (only opacity/scale animate — zero boxShadow repaint) */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute top-8 w-36 h-36 rounded-full will-change-transform"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,212,110,0.48) 0%, rgba(255,180,64,0.18) 45%, rgba(255,180,64,0) 72%)',
              }}
              animate={
                stage === 'lantern'
                  ? { opacity: [0.65, 1, 0.65], scale: [0.95, 1.08, 0.95] }
                  : { opacity: 0.55, scale: 0.95 }
              }
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <div className="w-[2px] h-10 bg-gradient-to-b from-[#E8B85C]/35 to-[#D49A3A]" />
            <div className="w-12 h-2.5 rounded-t-full bg-gradient-to-b from-[#5D3C24] to-[#2B190E] border-b border-[#E8B85C]/60" />
            <div
              className="relative w-9 h-12 rounded-[10px] border border-[#F5C451]/85 flex items-center justify-center"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, #FFF8D1 0%, #FFC75C 48%, #D97724 100%)',
              }}
            >
              <div className="w-[1px] h-full bg-[#B45D18]/40" />
            </div>
            <div className="w-8 h-1.5 rounded-b-sm bg-[#2B190E] border-t border-[#E8B85C]/45" />
            <div className="w-[2px] h-4 bg-gradient-to-b from-[#E8B85C] to-[#99661E]" />
          </motion.div>
        )}
      </div>

      {/* Center Stage */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-6 text-center">
        <div className="relative flex items-center justify-center w-68 h-56 sm:w-76 sm:h-60">
          {/* Gentle lantern ripple rings */}
          {!reducedMotion && (stage === 'lantern' || stage === 'reveal' || stage === 'scatter') && (
            <motion.div
              key={`glow-ring-${stage === 'scatter' ? 'out' : 'in'}`}
              className="pointer-events-none absolute w-36 h-36 rounded-full border border-[#FFD97D]/60 will-change-transform"
              initial={{ scale: 0.6, opacity: 0.72 }}
              animate={{
                scale: stage === 'scatter' ? 2.4 : 1.85,
                opacity: 0,
              }}
              transition={{ duration: stage === 'scatter' ? 0.85 : 1.65, ease: VELVET_EASE }}
            />
          )}

          {/* Calm glowing fireflies (radial gradient — zero box-shadow cost) */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
            {FIREFLIES.map((mote) => (
              <motion.span
                key={mote.id}
                className="absolute rounded-full will-change-transform"
                style={{
                  width: mote.size,
                  height: mote.size,
                  background: mote.isJade
                    ? 'radial-gradient(circle, rgba(167,243,208,0.95) 0%, rgba(52,211,153,0.3) 45%, rgba(52,211,153,0) 75%)'
                    : 'radial-gradient(circle, rgba(255,238,175,0.98) 0%, rgba(255,198,92,0.32) 45%, rgba(255,198,92,0) 75%)',
                }}
                initial={
                  reducedMotion
                    ? { x: mote.x, y: mote.y, opacity: 0.35 }
                    : { x: mote.x * 0.7, y: mote.y * 0.7, opacity: 0 }
                }
                animate={
                  stage === 'scatter'
                    ? { x: mote.x * 2.1, y: mote.y * 2.1, opacity: 0 }
                    : {
                        x: mote.x,
                        y: [mote.y, mote.y + mote.driftY, mote.y],
                        opacity: reducedMotion ? 0.35 : [0.22, 0.9, 0.22],
                      }
                }
                transition={{
                  duration: stage === 'scatter' ? 0.82 : mote.duration,
                  delay: stage === 'scatter' ? 0 : mote.delay,
                  ease: 'easeInOut',
                  repeat: stage === 'scatter' || reducedMotion ? 0 : Infinity,
                }}
              />
            ))}
          </div>

          {/* Act 2: Three Sculpted MarMar Tiles Rising Calmly One By One */}
          {!reducedMotion &&
            GARDEN_TILES.map((tile) => {
              const target =
                stage === 'mist'
                  ? { x: tile.x, y: tile.y + 38, rotate: tile.rot, opacity: 0, scale: 0.82 }
                  : stage === 'lantern'
                    ? { x: tile.x, y: tile.y, rotate: tile.rot, opacity: 1, scale: 1 }
                    : stage === 'reveal' || stage === 'ready'
                      ? { x: tile.partX, y: tile.partY, rotate: tile.partRot, opacity: 0.26, scale: 0.76 }
                      : { x: tile.partX * 1.45, y: tile.partY * 1.3, rotate: tile.partRot, opacity: 0, scale: 0.64 };

              return (
                <motion.div
                  key={tile.id}
                  aria-hidden="true"
                  className="pointer-events-none absolute w-[68px] h-[90px] sm:w-[76px] sm:h-[100px] rounded-[14px] p-1.5 border border-[#FFD97D]/85 flex items-center justify-center will-change-transform"
                  style={{
                    backgroundColor: '#FAFBF7',
                    backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #F7F3E7 74%, #E3D9C3 100%)',
                    boxShadow: '0 10px 22px rgba(0,0,0,0.45), 0 4px 0 #0D5740, 0 6px 0 #062C22',
                  }}
                  initial={{ x: tile.x, y: tile.y + 42, rotate: tile.rot, opacity: 0, scale: 0.82 }}
                  animate={target}
                  transition={{
                    duration: stage === 'lantern' ? 0.92 : 1.08,
                    delay: stage === 'lantern' ? tile.lightDelay : 0,
                    ease: VELVET_EASE,
                  }}
                >
                  <div className="w-[90%] h-[90%] flex items-center justify-center">
                    <TileArtwork face={tile.face} inkPrimary="#164A3D" />
                  </div>
                </motion.div>
              );
            })}

          {/* Act 3: Emerald Garden Lantern Jade-and-Bamboo Medallion Crest */}
          <motion.div
            className="relative z-10 w-38 h-38 sm:w-44 sm:h-44 rounded-full p-[3.5px] bg-gradient-to-br from-[#FFE9A8] via-[#4FB485] to-[#B88424] shadow-[0_20px_48px_rgba(3,12,24,0.68)] will-change-transform"
            initial={reducedMotion ? { scale: 1, opacity: 1 } : { scale: 0.72, opacity: 0, y: 16 }}
            animate={
              stage === 'scatter'
                ? { scale: 1.16, opacity: 0, y: -12 }
                : showCrest
                  ? { scale: 1, opacity: 1, y: 0 }
                  : { scale: 0.72, opacity: 0, y: 16 }
            }
            transition={{
              duration: reducedMotion ? 0.18 : stage === 'scatter' ? 0.78 : 1.15,
              ease: VELVET_EASE,
            }}
          >
            {/* Outer serene breathing halo ring */}
            <motion.div
              className="pointer-events-none absolute -inset-3 rounded-full border border-[#FFD97D]/45 will-change-transform"
              initial={false}
              animate={
                stage === 'ready' && !reducedMotion
                  ? { opacity: [0.3, 0.72, 0.3], scale: [1, 1.04, 1] }
                  : { opacity: showCrest ? 0.45 : 0, scale: 1 }
              }
              transition={
                stage === 'ready' && !reducedMotion
                  ? { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.6 }
              }
            />
            <div className="relative w-full h-full rounded-full overflow-hidden bg-[#091D33]">
              <img
                src="/marmar-icon-512.png"
                alt={t.brandName}
                decoding="sync"
                loading="eager"
                className="w-full h-full object-cover scale-[1.06]"
              />
              {/* Soft unhurried diagonal sheen sweep */}
              {!reducedMotion && showCrest && stage !== 'scatter' && (
                <motion.div
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 skew-x-[-22deg] bg-gradient-to-r from-transparent via-[#FFF3C4]/38 to-transparent will-change-transform"
                  initial={{ x: '-30%', opacity: 0 }}
                  animate={{ x: '380%', opacity: [0, 0.85, 0] }}
                  transition={{ duration: 1.65, delay: 0.45, ease: 'easeInOut' }}
                />
              )}
            </div>
          </motion.div>
        </div>

        {/* Sculpted Game Title & Tagline */}
        <motion.div
          className="flex flex-col items-center gap-2.5 will-change-transform"
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={
            stage === 'scatter'
              ? { opacity: 0, y: -10 }
              : showLockup
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 14 }
          }
          transition={{
            duration: reducedMotion ? 0.14 : 0.92,
            delay: showLockup ? 0.22 : 0,
            ease: VELVET_EASE,
          }}
        >
          <div className="space-y-1.5">
            <h1 className="font-display text-5xl sm:text-6xl font-semibold tracking-tight text-[#FDFBF4] drop-shadow-[0_6px_20px_rgba(3,12,24,0.75)]">
              {t.brandName}
            </h1>
            <p className="text-[11px] tracking-[0.26em] text-[#9EE8C8] font-medium">
              {t.tagline}
            </p>
          </div>
          <span
            dir="ltr"
            className="font-mono-tabular text-[11px] tracking-[0.28em] text-[#FFD470]/80"
          >
            kngg.7.hq
          </span>
        </motion.div>
      </div>

      {/* Bottom Fixed Slot: Smooth Loading Bar -> Gentle Breathing "Start" Button */}
      <div className="relative z-10 w-full max-w-[260px] h-16 flex flex-col items-center justify-center shrink-0">
        <AnimatePresence mode="wait">
          {stage === 'reveal' && (
            <motion.div
              key="splash-loading-bar"
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: reducedMotion ? 0.12 : 0.42, ease: VELVET_EASE }}
              className="w-full"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={loadProgress}
            >
              <div className="w-full h-2.5 rounded-full bg-[#061322]/90 border border-[#FFD470]/40 p-[2px] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#1FA87B] via-[#F2BC4D] to-[#FFF2BD] transition-[width] duration-100 ease-out"
                  style={{ width: `${loadProgress}%` }}
                />
              </div>
            </motion.div>
          )}

          {stage === 'ready' && (
            <motion.button
              key="splash-start-btn"
              type="button"
              data-no-press-css="true"
              initial={reducedMotion ? false : { opacity: 0, scale: 0.92, y: 6 }}
              animate={
                reducedMotion
                  ? { opacity: 1, scale: 1, y: 0 }
                  : { opacity: 1, scale: [1, 1.028, 1], y: 0 }
              }
              exit={{ opacity: 0, scale: 1.05 }}
              whileHover={reducedMotion ? undefined : { scale: 1.04, y: -1 }}
              whileTap={reducedMotion ? undefined : { scale: 0.96, y: 1 }}
              transition={
                reducedMotion
                  ? { duration: 0.14 }
                  : {
                      opacity: { duration: 0.45, ease: VELVET_EASE },
                      y: { duration: 0.45, ease: VELVET_EASE },
                      scale: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
                    }
              }
              onClick={handleTapStart}
              className="min-w-[196px] h-12 px-9 rounded-2xl bg-gradient-to-b from-[#FFF0B8] via-[#F6BE4D] to-[#C9851E] text-[#071C24] font-display text-2xl font-bold tracking-wide shadow-[0_12px_28px_rgba(3,12,24,0.62),inset_0_1px_0_rgba(255,255,255,0.75)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFE394] will-change-transform"
            >
              {t.splashStart}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

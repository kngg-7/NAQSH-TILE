import React, { useMemo } from 'react';

import type { GraphicsQuality } from '../store/persistence.ts';

interface AmbientParticlesProps {
  variant?: 'emerald' | 'neon';
  reducedMotion?: boolean;
  density?: 'home' | 'board';
  graphicsQuality?: GraphicsQuality;
  targetFps?: number;
}

interface ParticleSpec {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftXPx: number;
  driftYPx: number;
  maxOpacity: number;
  shape: 'leaf' | 'mote' | 'spark';
  color: string;
}

const LEAF_COLORS = [
  'rgba(52, 211, 153, 0.38)',
  'rgba(110, 231, 183, 0.28)',
  'rgba(16, 185, 129, 0.34)',
];

const GOLD_COLORS = [
  'rgba(253, 224, 71, 0.5)',
  'rgba(245, 196, 81, 0.44)',
  'rgba(254, 240, 138, 0.4)',
];

const NEON_COLORS = [
  'rgba(34, 211, 238, 0.52)',
  'rgba(232, 121, 249, 0.46)',
  'rgba(125, 211, 252, 0.42)',
];

const AmbientParticlesImpl: React.FC<AmbientParticlesProps> = ({
  variant = 'emerald',
  reducedMotion = false,
  density = 'home',
  graphicsQuality = 'HIGH',
  targetFps = 60,
}) => {
  const particles = useMemo<ParticleSpec[]>(() => {
    if (graphicsQuality === 'LOW') return [];
    const countByQuality =
      graphicsQuality === 'MEDIUM'
        ? density === 'home'
          ? 4
          : 3
        : graphicsQuality === 'ULTRA'
          ? density === 'home'
            ? 16
            : 10
          : density === 'home'
            ? 10
            : 6;
    const count = countByQuality;
    const list: ParticleSpec[] = [];
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random spread so re-renders stay silky smooth
      const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 78.233 + 4.56) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 39.425 + 7.89) * 43758.5453;
      const r3 = s3 - Math.floor(s3);

      const isLeaf = variant === 'emerald' && i % 3 === 0;
      const palette =
        variant === 'neon'
          ? NEON_COLORS
          : isLeaf
            ? LEAF_COLORS
            : GOLD_COLORS;

      list.push({
        id: i,
        leftPct: Math.round(r1 * 96) + 2,
        topPct: Math.round(r2 * 92) + 4,
        sizePx: isLeaf
          ? Math.round(7 + r3 * 6)
          : variant === 'neon'
            ? Math.round(3 + r3 * 3)
            : Math.round(2.5 + r3 * 3.5),
        durationSec: Number((12 + r3 * 11).toFixed(1)),
        delaySec: Number((-r2 * 14).toFixed(1)),
        driftXPx: Math.round((r1 - 0.5) * 60),
        driftYPx: Math.round(-65 - r2 * 70),
        maxOpacity: variant === 'neon' ? 0.58 : isLeaf ? 0.42 : 0.48,
        shape: variant === 'neon' ? 'spark' : isLeaf ? 'leaf' : 'mote',
        color: palette[i % palette.length],
      });
    }
    return list;
  }, [variant, density, graphicsQuality]);

  if (reducedMotion || graphicsQuality === 'LOW' || particles.length === 0) {
    return null;
  }

  const timingFn =
    targetFps <= 30
      ? 'steps(18, end)'
      : targetFps <= 45
        ? 'steps(28, end)'
        : 'ease-in-out';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[1] overflow-hidden pointer-events-none select-none"
      style={{ contain: 'strict', transform: 'translateZ(0)' }}
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute animate-ambient-drift"
          style={
            {
              left: `${p.leftPct}%`,
              top: `${p.topPct}%`,
              width: p.shape === 'leaf' ? `${p.sizePx * 1.45}px` : `${p.sizePx}px`,
              height: `${p.sizePx}px`,
              borderRadius:
                p.shape === 'leaf'
                  ? '90% 10% 90% 10%'
                  : '9999px',
              backgroundColor: p.color,
              '--p-dx': `${p.driftXPx}px`,
              '--p-dy': `${p.driftYPx}px`,
              '--p-op': String(p.maxOpacity),
              animationDuration: `${p.durationSec}s`,
              animationDelay: `${p.delaySec}s`,
              animationTimingFunction: timingFn,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};

export const AmbientParticles = React.memo(AmbientParticlesImpl);

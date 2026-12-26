import React from 'react';
import { Language } from '../data/i18n.ts';
import { BoardTile, SpecialRewardKind } from '../engine/types.ts';
import { TileArtwork } from './TileArtwork.tsx';

export interface TileScreenRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ScoreFlightParticle {
  id: string;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  pointsLabel: string;
  badgeLabel?: string;
  isDouble: boolean;
  isLarge: boolean;
  specialKind?: SpecialRewardKind;
}

export interface MatchCollisionEffect {
  id: string;
  tileA: BoardTile;
  tileB: BoardTile;
  rectA: TileScreenRect;
  rectB: TileScreenRect;
  effectColor: string;
  particleColor?: string;
  particleShape?: 'SPARK' | 'FIREFLY' | 'CRYSTAL' | 'NOVA' | 'PETAL' | 'LEAF';
  tileFaceBg: string;
  tileSideBg: string;
  tileBorderColor: string;
  tileInkPrimary: string;
  isDefaultIvory: boolean;
  comboCount?: number;
  specialKind?: SpecialRewardKind;
}

export interface ComboPraiseParticle {
  id: string;
  xPx: number;
  yPx: number;
  rotateDeg: number;
  word: string;
  hitLabel: string;
  textColor: string;
  glowColor: string;
}

interface MatchCollisionOverlayProps {
  lang?: Language;
  collisions: MatchCollisionEffect[];
  scoreFlights: ScoreFlightParticle[];
  comboPraises?: ComboPraiseParticle[];
  jackpotWaveOrigin?: { x: number; y: number } | null;
}

const SHARD_POLYGONS = [
  'polygon(10% 5%, 92% 18%, 68% 95%, 4% 72%)',
  'polygon(18% 0%, 100% 35%, 58% 100%, 0% 62%)',
  'polygon(0% 15%, 85% 0%, 96% 82%, 22% 94%)',
  'polygon(24% 8%, 95% 28%, 48% 100%, 2% 48%)',
  'polygon(6% 24%, 76% 4%, 100% 68%, 30% 96%)',
  'polygon(14% 0%, 90% 22%, 72% 88%, 0% 78%)',
];

function getSuitSplashColors(
  tile: BoardTile,
  effectColor: string,
  specialKind?: SpecialRewardKind
): string[] {
  if (specialKind === 'JACKPOT') return ['#FDE047', '#F59E0B', '#EF4444'];
  if (specialKind === 'RARE_TREASURE') return ['#38BDF8', '#A855F7', '#F5C451'];
  if (specialKind === 'ASSIST_REWARD') return ['#34D399', '#FEF08A', '#10B981'];
  if (specialKind === 'BONUS_POINTS') return ['#F59E0B', '#FDE047', '#FFFFFF'];

  switch (tile.face.suit) {
    case 'BAMBOO':
      return ['#15803D', '#D92D20', effectColor];
    case 'CIRCLE':
      return ['#1E3A8A', '#D92D20', '#15803D'];
    case 'CHARACTER':
      return ['#111827', '#D92D20', effectColor];
    case 'WIND':
      return ['#0F766E', '#7C3AED', '#EA580C'];
    case 'DRAGON':
      return ['#D92D20', '#15803D', effectColor];
    case 'AQUATIC':
      return ['#0284C7', '#F97316', '#14B8A6'];
    case 'GEOMETRIC':
      return ['#10B981', '#F59E0B', '#6366F1'];
    default:
      return ['#EC4899', '#EA580C', effectColor];
  }
}

export const MatchCollisionOverlay: React.FC<MatchCollisionOverlayProps> = ({
  lang = 'en',
  collisions,
  scoreFlights,
  comboPraises = [],
  jackpotWaveOrigin,
}) => {
  if (
    collisions.length === 0 &&
    scoreFlights.length === 0 &&
    comboPraises.length === 0 &&
    !jackpotWaveOrigin
  ) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[80] pointer-events-none overflow-hidden">
      {/* Jackpot Full-Board Expanding Shockwave */}
      {jackpotWaveOrigin && (
        <>
          <div
            className="fixed rounded-full border-4 border-[#FDE047] animate-jackpot-wave"
            style={{
              left: `${jackpotWaveOrigin.x}px`,
              top: `${jackpotWaveOrigin.y}px`,
              width: '120px',
              height: '120px',
              background:
                'radial-gradient(circle, rgba(254,240,138,0.55) 0%, rgba(245,158,11,0.35) 50%, rgba(220,38,38,0) 80%)',
              boxShadow: '0 0 60px rgba(253,224,71,0.85)',
            }}
          />
          <div
            className="fixed rounded-full border-4 border-[#EF4444] animate-jackpot-wave"
            style={{
              left: `${jackpotWaveOrigin.x}px`,
              top: `${jackpotWaveOrigin.y}px`,
              width: '92px',
              height: '92px',
              animationDelay: '180ms',
            }}
          />
        </>
      )}

      {/* >= 1000ms Collisions & Shard Shatter */}
      {collisions.map((c) => {
        const ax = c.rectA.left + c.rectA.width / 2;
        const ay = c.rectA.top + c.rectA.height / 2;
        const bx = c.rectB.left + c.rectB.width / 2;
        const by = c.rectB.top + c.rectB.height / 2;

        const midX = (ax + bx) / 2;
        const midY = (ay + by) / 2;

        const signA = ax <= bx ? -1 : 1;
        const impactOffset = Math.max(8, Math.round(c.rectB.width * 0.16));

        const impactAX = midX + signA * impactOffset - ax;
        const impactAY = midY - ay;
        const impactBX = midX - signA * impactOffset - bx;
        const impactBY = midY - by;

        const flyAX = impactAX * 0.88;
        const flyAY = impactAY * 0.88;
        const flyBX = impactBX * 0.88;
        const flyBY = impactBY * 0.88;

        const scaleA =
          c.rectA.width > 0
            ? Math.max(1.05, Math.min(1.45, c.rectB.width / c.rectA.width))
            : 1.15;

        const suitColors = getSuitSplashColors(c.tileB, c.effectColor, c.specialKind);
        const isHighCombo = (c.comboCount ?? 0) >= 3;
        const shardTotal = isHighCombo || c.specialKind ? 22 : 18;

        const shards = Array.from({ length: shardTotal }, (_, idx) => {
          const angle = (Math.PI * 2 * idx) / shardTotal + (idx % 2 === 0 ? 0.14 : -0.14);
          const dist = (isHighCombo ? 74 : 58) + ((idx * 39) % 98);
          const sx0 = Math.round(Math.cos(angle) * 6);
          const sy0 = Math.round(Math.sin(angle) * 6);
          const sx = Math.round(Math.cos(angle) * dist);
          const sy = Math.round(Math.sin(angle) * dist + 54);
          const srot = (idx % 2 === 0 ? 1 : -1) * (180 + ((idx * 53) % 240));
          const size = idx < shardTotal - 7 ? 14 + (idx % 4) * 4 : 9 + (idx % 3) * 3;
          const isInkShard = idx >= shardTotal - 7;
          const inkColor = suitColors[idx % suitColors.length];

          return {
            idx,
            sx0,
            sy0,
            sx,
            sy,
            srot,
            size,
            isInkShard,
            inkColor,
            clipPath: SHARD_POLYGONS[idx % SHARD_POLYGONS.length],
          };
        });

        const tileBg = c.isDefaultIvory
          ? 'linear-gradient(180deg, #FFFFFF 0%, #F9FBFA 78%, #EDF2F1 100%)'
          : c.tileFaceBg;
        const midBevel = c.isDefaultIvory ? '#D1DCE0' : c.tileSideBg;
        const outerEdge = c.isDefaultIvory ? '#1E6B43' : c.tileSideBg;

        const activeFlashColor =
          c.specialKind === 'JACKPOT'
            ? '#FDE047'
            : c.specialKind === 'RARE_TREASURE'
              ? '#38BDF8'
              : c.specialKind === 'ASSIST_REWARD'
                ? '#34D399'
                : isHighCombo
                  ? '#F5C451'
                  : c.effectColor;

        return (
          <React.Fragment key={c.id}>
            {/* Flying Tile A (from 4-slot Match Tray) */}
            <div
              className="fixed rounded-[9px] border-[1.5px] p-1 flex items-center justify-center animate-tile-collide will-change-transform"
              style={
                {
                  left: `${c.rectA.left}px`,
                  top: `${c.rectA.top}px`,
                  width: `${c.rectA.width}px`,
                  height: `${c.rectA.height}px`,
                  background: tileBg,
                  borderColor: c.tileBorderColor,
                  boxShadow: `inset 0 1px 0 #ffffff, 0px 4px 0 ${midBevel}, 0px 7px 0 ${outerEdge}, 0 12px 24px rgba(2,24,19,0.55)`,
                  '--fly-x': `${flyAX}px`,
                  '--fly-y': `${flyAY}px`,
                  '--impact-x': `${impactAX}px`,
                  '--impact-y': `${impactAY}px`,
                  '--fly-rot': `${signA * 9}deg`,
                  '--fly-scale': `${scaleA}`,
                } as React.CSSProperties
              }
            >
              <div className="w-[88%] h-[88%]">
                <TileArtwork face={c.tileA.face} inkPrimary={c.tileInkPrimary} />
              </div>
            </div>

            {/* Flying Tile B (from Board) */}
            <div
              className="fixed rounded-[9px] border-[1.5px] p-1 flex items-center justify-center animate-tile-collide will-change-transform"
              style={
                {
                  left: `${c.rectB.left}px`,
                  top: `${c.rectB.top}px`,
                  width: `${c.rectB.width}px`,
                  height: `${c.rectB.height}px`,
                  background: tileBg,
                  borderColor: c.tileBorderColor,
                  boxShadow: `inset 0 1px 0 #ffffff, 0px 4px 0 ${midBevel}, 0px 7px 0 ${outerEdge}, 0 12px 24px rgba(2,24,19,0.55)`,
                  '--fly-x': `${flyBX}px`,
                  '--fly-y': `${flyBY}px`,
                  '--impact-x': `${impactBX}px`,
                  '--impact-y': `${impactBY}px`,
                  '--fly-rot': `${-signA * 9}deg`,
                  '--fly-scale': '1.08',
                } as React.CSSProperties
              }
            >
              <div className="w-[88%] h-[88%]">
                <TileArtwork face={c.tileB.face} inkPrimary={c.tileInkPrimary} />
              </div>
            </div>

            {/* Collision Impact Flash + Twin Shockwaves */}
            <div
              className="fixed rounded-full animate-collision-flash"
              style={{
                left: `${midX}px`,
                top: `${midY}px`,
                width: `${Math.max(82, c.rectB.width * 1.55)}px`,
                height: `${Math.max(82, c.rectB.width * 1.55)}px`,
                background: `radial-gradient(circle, #FFFFFF 0%, ${activeFlashColor} 45%, rgba(255,255,255,0) 76%)`,
              }}
            />

            <div
              className="fixed rounded-full border-2 border-white/95 animate-shockwave-ring"
              style={{
                left: `${midX}px`,
                top: `${midY}px`,
                width: `${Math.max(52, c.rectB.width * 1.0)}px`,
                height: `${Math.max(52, c.rectB.width * 1.0)}px`,
              }}
            />

            <div
              className="fixed rounded-full border-2 animate-shockwave-ring"
              style={{
                left: `${midX}px`,
                top: `${midY}px`,
                width: `${Math.max(38, c.rectB.width * 0.72)}px`,
                height: `${Math.max(38, c.rectB.width * 0.72)}px`,
                borderColor: activeFlashColor,
              }}
            />

            {/* Equipped Particle System (SPARK / FIREFLY / CRYSTAL / NOVA) */}
            {(isHighCombo || c.specialKind || c.particleShape) &&
              Array.from({ length: c.particleShape === 'NOVA' ? 12 : 8 }, (_, gIdx) => {
                const count = c.particleShape === 'NOVA' ? 12 : 8;
                const ga = (Math.PI * 2 * gIdx) / count + 0.3;
                const gd =
                  c.particleShape === 'FIREFLY'
                    ? 56 + ((gIdx * 29) % 52)
                    : 68 + ((gIdx * 23) % 48);
                const pColor =
                  c.specialKind
                    ? activeFlashColor
                    : c.particleColor ?? activeFlashColor;
                const shape = c.particleShape ?? 'SPARK';
                const clipPath =
                  shape === 'CRYSTAL'
                    ? 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)'
                    : shape === 'SPARK'
                      ? 'polygon(50% 0%, 63% 37%, 100% 50%, 63% 63%, 50% 100%, 37% 63%, 0% 50%, 37% 37%)'
                      : shape === 'NOVA'
                        ? 'polygon(20% 0%, 80% 0%, 100% 50%, 80% 100%, 20% 100%, 0% 50%)'
                        : shape === 'PETAL'
                          ? 'polygon(50% 0%, 85% 22%, 96% 62%, 70% 100%, 30% 100%, 4% 62%, 15% 22%)'
                          : shape === 'LEAF'
                            ? 'polygon(50% 0%, 88% 35%, 72% 85%, 50% 100%, 28% 85%, 12% 35%)'
                            : undefined;
                const sizePx =
                  shape === 'FIREFLY'
                    ? 9
                    : shape === 'CRYSTAL' || shape === 'LEAF'
                      ? 12
                      : shape === 'NOVA' || shape === 'PETAL'
                        ? 11
                        : 9;

                return (
                  <div
                    key={`gp_${gIdx}`}
                    className={`fixed animate-shard-shatter will-change-transform ${
                      shape === 'FIREFLY' ? 'rounded-full' : ''
                    }`}
                    style={
                      {
                        left: `${midX}px`,
                        top: `${midY}px`,
                        width: `${sizePx}px`,
                        height: `${sizePx}px`,
                        clipPath,
                        background: gIdx % 2 === 0 ? pColor : '#FDE047',
                        boxShadow: `0 0 12px ${pColor}`,
                        '--sx0': '0px',
                        '--sy0': '0px',
                        '--sx': `${Math.round(Math.cos(ga) * gd)}px`,
                        '--sy': `${Math.round(
                          Math.sin(ga) * gd - (shape === 'FIREFLY' ? 28 : 12)
                        )}px`,
                        '--srot': shape === 'CRYSTAL' || shape === 'NOVA' ? '180deg' : '45deg',
                      } as React.CSSProperties
                    }
                  />
                );
              })}

            {/* Shatter Shards (>= 1000ms shatter duration) */}
            {shards.map((s) => (
              <div
                key={s.idx}
                className="fixed animate-shard-shatter will-change-transform"
                style={
                  {
                    left: `${midX}px`,
                    top: `${midY}px`,
                    width: `${s.size}px`,
                    height: `${Math.round(s.size * 1.1)}px`,
                    clipPath: s.clipPath,
                    background: s.isInkShard
                      ? s.inkColor
                      : 'linear-gradient(155deg, #FFFFFF 0%, #E7EFF2 68%, #709AA6 100%)',
                    boxShadow: s.isInkShard
                      ? '0 2px 6px rgba(0,0,0,0.4)'
                      : 'inset 0 1px 0 #FFFFFF, 0 3px 7px rgba(2,24,19,0.48)',
                    '--sx0': `${s.sx0}px`,
                    '--sy0': `${s.sy0}px`,
                    '--sx': `${s.sx}px`,
                    '--sy': `${s.sy}px`,
                    '--srot': `${s.srot}deg`,
                  } as React.CSSProperties
                }
              />
            ))}
          </React.Fragment>
        );
      })}

      {/* Glowing Medium-Sized Combo Praise Words at Varied Positions Above Tiles */}
      {comboPraises.map((cp) => (
        <div
          key={cp.id}
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="fixed z-[90] animate-combo-word-pop will-change-transform flex items-baseline gap-2 whitespace-nowrap select-none pointer-events-none"
          style={
            {
              left: `${cp.xPx}px`,
              top: `${cp.yPx}px`,
              '--word-rot': `${cp.rotateDeg}deg`,
              color: cp.textColor,
              textShadow: `0 2px 6px rgba(2, 18, 11, 0.96), 0 0 14px ${cp.glowColor}, 0 0 30px ${cp.glowColor}`,
            } as React.CSSProperties
          }
        >
          <span className="font-display text-3xl sm:text-4xl font-extrabold tracking-wide leading-none">
            {cp.word}!
          </span>
          <span className="font-mono-tabular text-xl sm:text-2xl font-black leading-none text-white">
            {cp.hitLabel}
          </span>
        </div>
      ))}

      {/* Score Numbers Flying Toward the HUD Score Counter */}
      {scoreFlights.map((sf) => (
        <div
          key={sf.id}
          className="fixed animate-score-fly will-change-transform flex flex-col items-center gap-0.5"
          style={
            {
              left: `${sf.startX}px`,
              top: `${sf.startY}px`,
              '--hud-dx': `${sf.dx}px`,
              '--hud-dy': `${sf.dy}px`,
            } as React.CSSProperties
          }
        >
          {sf.badgeLabel && (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase shadow-md ${
                sf.specialKind === 'JACKPOT'
                  ? 'bg-[#EF4444] text-white'
                  : 'bg-[#F59E0B] text-[#141310]'
              }`}
            >
              {sf.badgeLabel}
            </span>
          )}
          <span
            className={`font-mono-tabular font-extrabold px-2.5 py-0.5 rounded-full shadow-lg border ${
              sf.isLarge || sf.specialKind
                ? 'bg-[#072216]/95 text-[#FDE047] border-[#F5C451]/70 text-base'
                : 'bg-[#072216]/90 text-white border-white/30 text-sm'
            }`}
          >
            {sf.pointsLabel}
          </span>
        </div>
      ))}
    </div>
  );
};

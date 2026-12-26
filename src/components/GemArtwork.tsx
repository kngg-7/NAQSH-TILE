import React from 'react';
import { GemClusterFormation, ShopSurfaceKind } from '../store/economy.ts';

export type GemCutShape =
  | 'ROUND_BRILLIANT'
  | 'EMERALD_OCTAGON'
  | 'PEAR_TEARDROP'
  | 'MARQUISE_OVAL'
  | 'CUSHION_HEX';

interface FacetedGemSvgProps {
  cut: GemCutShape;
  size?: number;
  palette?: 'emerald' | 'amber' | 'sapphire' | 'ruby' | 'citrine';
  className?: string;
}

const PALETTES = {
  emerald: {
    deep: '#0E4B35',
    mid: '#1E825C',
    light: '#44B889',
    table: '#6FD8AA',
    spec: '#E8FFF5',
    rim: '#093424',
  },
  amber: {
    deep: '#8C5312',
    mid: '#C78223',
    light: '#E8AE4C',
    table: '#F7D07B',
    spec: '#FFF7DF',
    rim: '#5F3507',
  },
  sapphire: {
    deep: '#173A6B',
    mid: '#2C63AB',
    light: '#5A95DB',
    table: '#94C0F2',
    spec: '#EFF7FF',
    rim: '#0E2445',
  },
  ruby: {
    deep: '#7A1B2E',
    mid: '#B4324B',
    light: '#DC5C75',
    table: '#F093A5',
    spec: '#FFF0F3',
    rim: '#51101D',
  },
  citrine: {
    deep: '#8A6714',
    mid: '#C59A29',
    light: '#E6C151',
    table: '#F5DB86',
    spec: '#FFFBEA',
    rim: '#5B4309',
  },
};

export const FacetedGemSvg: React.FC<FacetedGemSvgProps> = ({
  cut,
  size = 34,
  palette = 'emerald',
  className = '',
}) => {
  const c = PALETTES[palette];
  const uid = `${cut}_${palette}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      style={{ filter: 'drop-shadow(0 4px 5px rgba(0, 0, 0, 0.36))' }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`grad_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c.light} />
          <stop offset="55%" stopColor={c.mid} />
          <stop offset="100%" stopColor={c.deep} />
        </linearGradient>
      </defs>

      {cut === 'ROUND_BRILLIANT' && (
        <g>
          <circle cx="32" cy="32" r="26" fill={`url(#grad_${uid})`} stroke={c.rim} strokeWidth="1.6" />
          <polygon points="32,6 42,16 32,20 22,16" fill={c.light} opacity="0.88" />
          <polygon points="58,32 48,42 44,32 48,22" fill={c.deep} opacity="0.82" />
          <polygon points="32,58 22,48 32,44 42,48" fill={c.mid} opacity="0.9" />
          <polygon points="6,32 16,22 20,32 16,42" fill={c.light} opacity="0.72" />
          <polygon points="32,16 44,21 48,32 44,43 32,48 20,43 16,32 20,21" fill={c.table} opacity="0.9" stroke={c.spec} strokeWidth="0.7" strokeOpacity="0.65" />
          <polygon points="24,22 32,18 39,22 31,30" fill={c.spec} opacity="0.55" />
        </g>
      )}

      {cut === 'EMERALD_OCTAGON' && (
        <g>
          <polygon
            points="18,6 46,6 58,18 58,46 46,58 18,58 6,46 6,18"
            fill={`url(#grad_${uid})`}
            stroke={c.rim}
            strokeWidth="1.6"
          />
          <polygon points="18,6 46,6 40,14 24,14" fill={c.light} opacity="0.85" />
          <polygon points="46,6 58,18 50,24 40,14" fill={c.mid} opacity="0.9" />
          <polygon points="58,18 58,46 50,40 50,24" fill={c.deep} opacity="0.85" />
          <polygon points="18,58 46,58 40,50 24,50" fill={c.deep} opacity="0.9" />
          <polygon points="6,18 18,6 24,14 14,24" fill={c.spec} opacity="0.45" />
          <polygon
            points="22,14 42,14 50,22 50,42 42,50 22,50 14,42 14,22"
            fill={c.table}
            opacity="0.92"
            stroke={c.spec}
            strokeWidth="0.8"
            strokeOpacity="0.7"
          />
          <polygon points="24,17 38,17 44,23 26,31 18,24" fill={c.spec} opacity="0.42" />
        </g>
      )}

      {cut === 'PEAR_TEARDROP' && (
        <g>
          <path
            d="M32 5 C39 17 53 28 53 40 C53 51.5 43.6 59 32 59 C20.4 59 11 51.5 11 40 C11 28 25 17 32 5 Z"
            fill={`url(#grad_${uid})`}
            stroke={c.rim}
            strokeWidth="1.6"
          />
          <polygon points="32,7 41,25 32,29 23,25" fill={c.light} opacity="0.85" />
          <polygon points="23,25 32,29 26,45 14,41" fill={c.mid} opacity="0.82" />
          <polygon points="41,25 50,41 38,45 32,29" fill={c.deep} opacity="0.78" />
          <polygon
            points="32,20 42,34 39,48 32,52 25,48 22,34"
            fill={c.table}
            opacity="0.92"
            stroke={c.spec}
            strokeWidth="0.75"
            strokeOpacity="0.65"
          />
          <polygon points="27,27 32,22 36,28 29,36" fill={c.spec} opacity="0.52" />
        </g>
      )}

      {cut === 'MARQUISE_OVAL' && (
        <g>
          <path
            d="M32 4 C45 15 51 25 51 32 C51 39 45 49 32 60 C19 49 13 39 13 32 C13 25 19 15 32 4 Z"
            fill={`url(#grad_${uid})`}
            stroke={c.rim}
            strokeWidth="1.6"
          />
          <polygon points="32,6 42,20 32,24 22,20" fill={c.light} opacity="0.85" />
          <polygon points="42,20 49,32 42,44 38,32" fill={c.deep} opacity="0.82" />
          <polygon points="22,20 26,32 22,44 15,32" fill={c.light} opacity="0.65" />
          <polygon
            points="32,16 40,26 40,38 32,48 24,38 24,26"
            fill={c.table}
            opacity="0.92"
            stroke={c.spec}
            strokeWidth="0.75"
            strokeOpacity="0.68"
          />
          <polygon points="26,25 32,18 37,25 29,33" fill={c.spec} opacity="0.52" />
        </g>
      )}

      {cut === 'CUSHION_HEX' && (
        <g>
          <path
            d="M14 10 C22 7 42 7 50 10 C55 18 55 46 50 54 C42 57 22 57 14 54 C9 46 9 18 14 10 Z"
            fill={`url(#grad_${uid})`}
            stroke={c.rim}
            strokeWidth="1.6"
          />
          <polygon points="15,11 49,11 41,19 23,19" fill={c.light} opacity="0.85" />
          <polygon points="49,11 53,32 45,32 41,19" fill={c.mid} opacity="0.86" />
          <polygon points="15,53 49,53 41,45 23,45" fill={c.deep} opacity="0.88" />
          <polygon
            points="22,18 42,18 46,32 42,46 22,46 18,32"
            fill={c.table}
            opacity="0.92"
            stroke={c.spec}
            strokeWidth="0.8"
            strokeOpacity="0.68"
          />
          <polygon points="21,22 31,19 36,24 25,31" fill={c.spec} opacity="0.5" />
        </g>
      )}
    </svg>
  );
};

interface GemArrangementVisualProps {
  formation: GemClusterFormation;
  surface: ShopSurfaceKind;
}

const SURFACE_STYLES: Record<ShopSurfaceKind, { bg: string; texture: string; border: string }> = {
  linen: {
    bg: 'radial-gradient(circle at 50% 42%, #3D3B36 0%, #24221F 86%)',
    texture:
      'repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0 1px, transparent 1px 4px)',
    border: 'rgba(220, 210, 190, 0.22)',
  },
  travertine: {
    bg: 'radial-gradient(circle at 46% 40%, #4E463B 0%, #2A241E 88%)',
    texture:
      'linear-gradient(125deg, rgba(255,244,225,0.05) 0%, transparent 45%, rgba(0,0,0,0.12) 100%)',
    border: 'rgba(218, 199, 168, 0.28)',
  },
  walnut: {
    bg: 'radial-gradient(circle at 50% 42%, #402C1E 0%, #1C120C 90%)',
    texture:
      'repeating-linear-gradient(14deg, rgba(255,215,175,0.025) 0 2px, transparent 2px 9px)',
    border: 'rgba(205, 161, 108, 0.3)',
  },
  slate: {
    bg: 'radial-gradient(circle at 50% 40%, #27332D 0%, #121815 90%)',
    texture:
      'linear-gradient(135deg, rgba(167,243,208,0.04) 0%, transparent 55%, rgba(0,0,0,0.18) 100%)',
    border: 'rgba(130, 175, 150, 0.28)',
  },
};

export const GemArrangementVisual: React.FC<GemArrangementVisualProps> = ({
  formation,
  surface,
}) => {
  const s = SURFACE_STYLES[surface];

  return (
    <div
      className="relative w-full h-36 rounded-xl overflow-hidden flex items-center justify-center border"
      style={{
        backgroundImage: `${s.texture}, ${s.bg}`,
        borderColor: s.border,
      }}
    >
      {/* Grounded Matte Display Coaster / Dish */}
      <div
        aria-hidden="true"
        className="absolute w-32 h-24 rounded-2xl border border-white/10 shadow-[inset_0_2px_10px_rgba(0,0,0,0.45)]"
        style={{
          background:
            surface === 'linen'
              ? 'rgba(245, 240, 230, 0.06)'
              : surface === 'travertine'
                ? 'rgba(225, 208, 182, 0.08)'
                : surface === 'walnut'
                  ? 'rgba(24, 15, 9, 0.38)'
                  : 'rgba(12, 18, 15, 0.45)',
        }}
      />

      {formation === 'pouch_3' && (
        <div className="relative z-10 flex items-center justify-center gap-3">
          <FacetedGemSvg cut="PEAR_TEARDROP" palette="citrine" size={30} className="-rotate-12 translate-y-1" />
          <FacetedGemSvg cut="ROUND_BRILLIANT" palette="emerald" size={36} />
          <FacetedGemSvg cut="MARQUISE_OVAL" palette="sapphire" size={30} className="rotate-12 translate-y-1" />
        </div>
      )}

      {formation === 'tray_5' && (
        <div className="relative z-10 flex flex-col items-center gap-1">
          <div className="flex items-center gap-3">
            <FacetedGemSvg cut="PEAR_TEARDROP" palette="ruby" size={26} className="-rotate-6" />
            <FacetedGemSvg cut="EMERALD_OCTAGON" palette="emerald" size={30} />
            <FacetedGemSvg cut="PEAR_TEARDROP" palette="sapphire" size={26} className="rotate-6" />
          </div>
          <div className="flex items-center gap-5 -mt-1">
            <FacetedGemSvg cut="ROUND_BRILLIANT" palette="amber" size={25} />
            <FacetedGemSvg cut="CUSHION_HEX" palette="citrine" size={25} />
          </div>
        </div>
      )}

      {formation === 'rosette_7' && (
        <div className="relative z-10 w-32 h-24 flex items-center justify-center">
          <FacetedGemSvg cut="EMERALD_OCTAGON" palette="emerald" size={34} className="relative z-20" />
          {[
            { cut: 'ROUND_BRILLIANT' as GemCutShape, pal: 'amber' as const, x: -34, y: 0 },
            { cut: 'ROUND_BRILLIANT' as GemCutShape, pal: 'amber' as const, x: 34, y: 0 },
            { cut: 'PEAR_TEARDROP' as GemCutShape, pal: 'sapphire' as const, x: -19, y: -24 },
            { cut: 'PEAR_TEARDROP' as GemCutShape, pal: 'sapphire' as const, x: 19, y: -24 },
            { cut: 'MARQUISE_OVAL' as GemCutShape, pal: 'ruby' as const, x: -19, y: 24 },
            { cut: 'MARQUISE_OVAL' as GemCutShape, pal: 'ruby' as const, x: 19, y: 24 },
          ].map((g, idx) => (
            <div
              key={idx}
              className="absolute"
              style={{ transform: `translate(${g.x}px, ${g.y}px)` }}
            >
              <FacetedGemSvg cut={g.cut} palette={g.pal} size={23} />
            </div>
          ))}
        </div>
      )}

      {formation === 'mandala_9' && (
        <div className="relative z-10 w-36 h-24 flex items-center justify-center">
          <FacetedGemSvg cut="CUSHION_HEX" palette="emerald" size={34} className="relative z-20" />
          {Array.from({ length: 8 }, (_, idx) => {
            const angle = (Math.PI * 2 * idx) / 8;
            const dx = Math.round(Math.cos(angle) * 38);
            const dy = Math.round(Math.sin(angle) * 26);
            const cuts: GemCutShape[] = [
              'MARQUISE_OVAL',
              'ROUND_BRILLIANT',
              'PEAR_TEARDROP',
              'EMERALD_OCTAGON',
            ];
            const pals = ['citrine', 'sapphire', 'ruby', 'emerald'] as const;
            return (
              <div
                key={idx}
                className="absolute"
                style={{ transform: `translate(${dx}px, ${dy}px)` }}
              >
                <FacetedGemSvg
                  cut={cuts[idx % cuts.length]}
                  palette={pals[idx % pals.length]}
                  size={21}
                />
              </div>
            );
          })}
        </div>
      )}

      {formation === 'gift_box' && (
        <div className="relative z-10 flex items-center justify-center gap-2.5">
          <FacetedGemSvg cut="PEAR_TEARDROP" palette="ruby" size={26} className="-rotate-12" />
          <div className="w-12 h-12 rounded-xl bg-[#113325] border border-[#D4AF37]/65 shadow-lg flex items-center justify-center relative">
            <div className="w-full h-1.5 bg-[#D4AF37]/75 absolute" />
            <div className="h-full w-1.5 bg-[#D4AF37]/75 absolute" />
            <FacetedGemSvg cut="EMERALD_OCTAGON" palette="emerald" size={26} className="relative z-10" />
          </div>
          <FacetedGemSvg cut="CUSHION_HEX" palette="amber" size={26} className="rotate-12" />
        </div>
      )}
    </div>
  );
};

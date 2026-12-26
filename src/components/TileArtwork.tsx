import React from 'react';
import { TileFace } from '../engine/types.ts';

interface TileArtworkProps {
  face: TileFace;
  inkPrimary?: string;
  isDarkFace?: boolean;
}

function BlossomPip({
  cx,
  cy,
  r,
  color,
}: {
  cx: number;
  cy: number;
  r: number;
  color: string;
}) {
  const p = r * 0.48;
  return (
    <g>
      <circle cx={cx} cy={cy - p} r={r * 0.45} fill={color} />
      <circle cx={cx + p} cy={cy} r={r * 0.45} fill={color} />
      <circle cx={cx} cy={cy + p} r={r * 0.45} fill={color} />
      <circle cx={cx - p} cy={cy} r={r * 0.45} fill={color} />
      <circle cx={cx} cy={cy} r={r * 0.36} fill="#FEF3C7" stroke={color} strokeWidth={1.1} />
    </g>
  );
}

function BotanicalStalk({
  x,
  y,
  h,
  color,
}: {
  x: number;
  y: number;
  h: number;
  color: string;
}) {
  return (
    <g>
      <rect x={x - 2.4} y={y} width={4.8} height={h} rx={2.2} fill={color} />
      <path
        d={`M${x} ${y + h * 0.35} Q${x + 8} ${y + h * 0.15} ${x + 7} ${y + h * 0.42} Q${x + 2} ${y + h * 0.44} ${x} ${y + h * 0.35} Z`}
        fill={color}
      />
      <line
        x1={x - 3.6}
        y1={y + h * 0.54}
        x2={x + 3.6}
        y2={y + h * 0.54}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <line
        x1={x - 3.2}
        y1={y + 1.4}
        x2={x + 3.2}
        y2={y + 1.4}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <line
        x1={x - 3.2}
        y1={y + h - 1.4}
        x2={x + 3.2}
        y2={y + h - 1.4}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </g>
  );
}

function renderAnimalGlyph(
  rank: number,
  inkPrimary: string,
  eyePupil: string,
  red: string,
  green: string,
  blue: string,
  teal: string,
  purple: string,
  orange: string,
  amber: string
) {
  switch (rank) {
    case 1: // Gazelle
      return (
        <g>
          <path
            d="M36 22 Q41 12 46 10 M33 22 Q36 11 40 9"
            fill="none"
            stroke={amber}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M21 56 L22 40 C22 33 27 29 33 29 L38 22 L44 25 L41 33 C42 38 41 44 37 46 L39 56 M26 45 L25 56"
            fill="none"
            stroke={amber}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx="30" cy="39" rx="9.5" ry="6" fill={amber} />
          <circle cx="40.5" cy="24.5" r="4.2" fill={amber} />
          <circle cx="42" cy="24" r="1" fill="#FFFFFF" />
        </g>
      );
    case 2: // Red Fox
      return (
        <g>
          <polygon points="17,18 26,28 19,35" fill={orange} />
          <polygon points="47,18 38,28 45,35" fill={orange} />
          <polygon points="19,21 24,27 20,31" fill="#FEF3C7" />
          <polygon points="45,21 40,27 44,31" fill="#FEF3C7" />
          <path d="M18 31 Q32 23 46 31 L32 54 Z" fill={orange} />
          <path d="M23 40 L32 54 L41 40 Q32 43 23 40 Z" fill="#FFFBEB" />
          <circle cx="26.5" cy="34.5" r="2.1" fill={eyePupil} />
          <circle cx="37.5" cy="34.5" r="2.1" fill={eyePupil} />
          <circle cx="32" cy="52" r="2.6" fill={eyePupil} />
        </g>
      );
    case 3: // Night Owl
      return (
        <g>
          <path d="M20 23 L26 28 L38 28 L44 23 L43 44 C43 53 38 58 32 58 C26 58 21 53 21 44 Z" fill={teal} />
          <circle cx="26.5" cy="33" r="5.4" fill="#FFFFFF" />
          <circle cx="37.5" cy="33" r="5.4" fill="#FFFFFF" />
          <circle cx="26.5" cy="33" r="2.4" fill={eyePupil} />
          <circle cx="37.5" cy="33" r="2.4" fill={eyePupil} />
          <polygon points="32,37 29.5,41 34.5,41" fill="#F59E0B" />
          <path d="M25 46 Q32 52 39 46" fill="none" stroke="#CCFBF1" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 4: // Forest Stag
      return (
        <g>
          <path
            d="M27 27 L20 14 M22 19 L16 18 M24 23 L17 24 M37 27 L44 14 M42 19 L48 18 M40 23 L47 24"
            fill="none"
            stroke={green}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path d="M25 29 L39 29 L37 47 L32 54 L27 47 Z" fill={green} />
          <ellipse cx="22" cy="31" rx="4.2" ry="2.2" transform="rotate(-18 22 31)" fill={green} />
          <ellipse cx="42" cy="31" rx="4.2" ry="2.2" transform="rotate(18 42 31)" fill={green} />
          <circle cx="28.5" cy="36" r="1.7" fill="#FFFFFF" />
          <circle cx="35.5" cy="36" r="1.7" fill="#FFFFFF" />
          <circle cx="32" cy="49" r="2.2" fill="#ECFDF5" />
        </g>
      );
    case 5: // Golden Falcon
      return (
        <g>
          <path d="M12 24 C22 20 29 25 32 32 C35 25 42 20 52 24 C46 34 39 39 35 42 L38 56 L32 51 L26 56 L29 42 C25 39 18 34 12 24 Z" fill={blue} />
          <circle cx="32" cy="24" r="5" fill={blue} />
          <polygon points="32,26 36,29 31,30" fill="#F59E0B" />
          <circle cx="30.5" cy="23.5" r="1.3" fill="#FFFFFF" />
        </g>
      );
    case 6: // Monarch Butterfly
      return (
        <g>
          <path d="M31 35 C20 14 10 20 12 34 C14 42 24 41 31 38 Z" fill={purple} />
          <path d="M33 35 C44 14 54 20 52 34 C50 42 40 41 33 38 Z" fill={purple} />
          <path d="M31 39 C20 40 14 50 20 56 C26 60 30 50 31 41 Z" fill={orange} />
          <path d="M33 39 C44 40 50 50 44 56 C38 60 34 50 33 41 Z" fill={orange} />
          <rect x="30.5" y="24" width="3" height="28" rx="1.5" fill={inkPrimary} />
          <path d="M31 24 Q26 17 23 18 M33 24 Q38 17 41 18" fill="none" stroke={inkPrimary} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 7: // Sea Turtle
      return (
        <g>
          <ellipse cx="20" cy="27" rx="5.5" ry="3" transform="rotate(-35 20 27)" fill={teal} />
          <ellipse cx="44" cy="27" rx="5.5" ry="3" transform="rotate(35 44 27)" fill={teal} />
          <ellipse cx="22" cy="52" rx="4.5" ry="2.6" transform="rotate(30 22 52)" fill={teal} />
          <ellipse cx="42" cy="52" rx="4.5" ry="2.6" transform="rotate(-30 42 52)" fill={teal} />
          <circle cx="32" cy="18.5" r="5" fill={teal} />
          <ellipse cx="32" cy="39" rx="12" ry="15" fill={green} stroke="#0F766E" strokeWidth="2" />
          <polygon points="32,29 39,35 37,45 27,45 25,35" fill="none" stroke="#CCFBF1" strokeWidth="1.8" />
        </g>
      );
    case 8: // River Koi
      return (
        <g>
          <path d="M18 46 C18 28 32 18 42 24 C47 28 45 43 32 49 C26 52 20 51 18 46 Z" fill={red} />
          <polygon points="19,46 11,57 24,54" fill={orange} />
          <path d="M29 29 Q35 31 38 38" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="39" cy="26.5" r="1.8" fill="#FFFFFF" />
          <circle cx="39" cy="26.5" r="0.9" fill={eyePupil} />
          <path d="M15 58 Q32 53 49 58" fill="none" stroke={blue} strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
        </g>
      );
    default: // Atlas Lion
      return (
        <g>
          <circle cx="32" cy="36" r="18" fill={orange} />
          <polygon points="22,22 26,28 19,28" fill="#B45309" />
          <polygon points="42,22 38,28 45,28" fill="#B45309" />
          <circle cx="32" cy="37" r="11.5" fill="#FDE68A" />
          <circle cx="27.5" cy="34.5" r="1.9" fill={eyePupil} />
          <circle cx="36.5" cy="34.5" r="1.9" fill={eyePupil} />
          <polygon points="32,42 29,38.5 35,38.5" fill="#78350F" />
          <path d="M28 45 Q32 48 36 45" fill="none" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
  }
}

const TileArtworkImpl: React.FC<TileArtworkProps> = ({
  face,
  inkPrimary = '#111827',
  isDarkFace = false,
}) => {
  const red = isDarkFace ? '#FB7185' : '#D92D20';
  const green = isDarkFace ? '#4ADE80' : '#15803D';
  const blue = isDarkFace ? '#60A5FA' : '#1E3A8A';
  const teal = isDarkFace ? '#2DD4BF' : '#0F766E';
  const purple = isDarkFace ? '#C084FC' : '#7C3AED';
  const orange = isDarkFace ? '#FB923C' : '#EA580C';
  const amber = isDarkFace ? '#FBBF24' : '#B45309';
  const ink = isDarkFace ? '#F8FAFC' : inkPrimary;
  const eyePupil = '#0F172A';
  const engravedStyle: React.CSSProperties | undefined = undefined;

  // Special Reward Tile Artwork — jewel & crown emblems
  if (face.specialReward) {
    const { kind, assistType } = face.specialReward;
    if (kind === 'JACKPOT') {
      return (
        <svg viewBox="0 0 64 80" className="w-full h-full select-none">
          <defs>
            <linearGradient id="jpGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          <rect x="6" y="7" width="52" height="66" rx="8" fill="url(#jpGrad)" />
          <rect x="10" y="11" width="44" height="58" rx="6" fill="none" stroke="#FFFBEB" strokeWidth="1.8" />
          <path
            d="M16 48 L18 28 L26 36 L32 23 L38 36 L46 28 L48 48 Z"
            fill="#FFFBEB"
            stroke="#92400E"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <rect x="16" y="50" width="32" height="6" rx="2.5" fill="#FFFBEB" />
          <circle cx="32" cy="19" r="3" fill="#FFFBEB" />
          <text
            x="32"
            y="65"
            textAnchor="middle"
            direction="ltr"
            fill="#FFFBEB"
            fontSize="6.8"
            fontWeight="900"
            letterSpacing="0.5"
            style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
          >
            JACKPOT
          </text>
        </svg>
      );
    }

    if (kind === 'RARE_TREASURE') {
      return (
        <svg viewBox="0 0 64 80" className="w-full h-full select-none">
          <rect x="7" y="8" width="50" height="64" rx="8" fill="#5B21B6" />
          <rect x="11" y="12" width="42" height="56" rx="5" fill="none" stroke="#DDD6FE" strokeWidth="1.4" />
          <polygon points="32,19 47,33 32,54 17,33" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="32,19 40,33 32,54 24,33" fill="#BAE6FD" opacity="0.7" />
          <line x1="17" y1="33" x2="47" y2="33" stroke="#FFFFFF" strokeWidth="1.4" />
          <text
            x="32"
            y="65"
            textAnchor="middle"
            direction="ltr"
            fill="#FDE68A"
            fontSize="6.4"
            fontWeight="800"
            letterSpacing="0.3"
            style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
          >
            +5 GEMS
          </text>
        </svg>
      );
    }

    if (kind === 'ASSIST_REWARD') {
      const normalized = assistType ?? 'HINT';

      if (normalized === 'HINT') {
        // Distinct Royal Sapphire card with glowing Lightbulb icon
        return (
          <svg viewBox="0 0 64 80" className="w-full h-full select-none">
            <rect x="7" y="8" width="50" height="64" rx="8" fill="#1E3A8A" />
            <rect x="11" y="12" width="42" height="56" rx="5" fill="none" stroke="#93C5FD" strokeWidth="1.6" />
            {/* Corner +1 badge */}
            <rect x="37" y="14" width="14" height="10" rx="5" fill="#FDE047" />
            <text
              x="44"
              y="21.5"
              textAnchor="middle"
              direction="ltr"
              fill="#1E3A8A"
              fontSize="6.5"
              fontWeight="900"
              style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
            >
              +1
            </text>
            {/* Glowing circle + Lightbulb icon */}
            <circle cx="32" cy="39" r="15" fill="#2563EB" stroke="#DBEAFE" strokeWidth="1.8" />
            <g stroke="#FEF08A" strokeWidth="2.1" strokeLinecap="round">
              <line x1="32" y1="21" x2="32" y2="24" />
              <line x1="19" y1="30" x2="21.5" y2="32" />
              <line x1="45" y1="30" x2="42.5" y2="32" />
            </g>
            <path
              d="M32 28 C27 28 24 31.6 24 36 C24 39.2 26 41.6 27.8 43.2 C28.5 43.8 28.8 44.6 28.8 45.4 H35.2 C35.2 44.6 35.5 43.8 36.2 43.2 C38 41.6 40 39.2 40 36 C40 31.6 37 28 32 28 Z"
              fill="#FEF08A"
              stroke="#B45309"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <rect x="28.6" y="46.2" width="6.8" height="2.4" rx="1" fill="#E0F2FE" />
            <rect x="29.6" y="49.4" width="4.8" height="2.2" rx="1" fill="#93C5FD" />
            <text
              x="32"
              y="64.5"
              textAnchor="middle"
              direction="ltr"
              fill="#EFF6FF"
              fontSize="7.4"
              fontWeight="900"
              letterSpacing="0.8"
              style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
            >
              HINT
            </text>
          </svg>
        );
      }

      if (normalized === 'UNDO') {
        // Distinct Crimson Rose card with curved Undo Return Arrow icon
        return (
          <svg viewBox="0 0 64 80" className="w-full h-full select-none">
            <rect x="7" y="8" width="50" height="64" rx="8" fill="#881337" />
            <rect x="11" y="12" width="42" height="56" rx="5" fill="none" stroke="#FDA4AF" strokeWidth="1.6" />
            {/* Corner +1 badge */}
            <rect x="37" y="14" width="14" height="10" rx="5" fill="#FDE047" />
            <text
              x="44"
              y="21.5"
              textAnchor="middle"
              direction="ltr"
              fill="#881337"
              fontSize="6.5"
              fontWeight="900"
              style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
            >
              +1
            </text>
            {/* Diamond medallion + Curved Undo Arrow */}
            <rect
              x="20"
              y="27"
              width="24"
              height="24"
              rx="6"
              transform="rotate(45 32 39)"
              fill="#E11D48"
              stroke="#FFE4E6"
              strokeWidth="1.8"
            />
            <path
              d="M27 33 L21 38 L27 43"
              fill="none"
              stroke="#FFF1F2"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M22.5 38 H34.5 C38.5 38 41.5 41 41.5 44.5 C41.5 46.5 40.5 48 39 48.8"
              fill="none"
              stroke="#FFF1F2"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <text
              x="32"
              y="64.5"
              textAnchor="middle"
              direction="ltr"
              fill="#FFF1F2"
              fontSize="7.4"
              fontWeight="900"
              letterSpacing="0.8"
              style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
            >
              UNDO
            </text>
          </svg>
        );
      }

      // SHUFFLE — Distinct Emerald Teal card with bold Crossing Arrows icon
      return (
        <svg viewBox="0 0 64 80" className="w-full h-full select-none">
          <rect x="7" y="8" width="50" height="64" rx="8" fill="#065F46" />
          <rect x="11" y="12" width="42" height="56" rx="5" fill="none" stroke="#6EE7B7" strokeWidth="1.6" />
          {/* Corner +1 badge */}
          <rect x="37" y="14" width="14" height="10" rx="5" fill="#FDE047" />
          <text
            x="44"
            y="21.5"
            textAnchor="middle"
            direction="ltr"
            fill="#065F46"
            fontSize="6.5"
            fontWeight="900"
            style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
          >
            +1
          </text>
          {/* Rounded Hexagon badge + Crossing Shuffle Arrows */}
          <polygon
            points="32,23 46,31 46,47 32,55 18,47 18,31"
            fill="#059669"
            stroke="#D1FAE5"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <g fill="none" stroke="#ECFDF5" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 33 H27 L36 45 H42" />
            <path d="M39 42 L42.5 45 L39 48" />
            <path d="M22 45 H27 L36 33 H42" />
            <path d="M39 30 L42.5 33 L39 36" />
          </g>
          <text
            x="32"
            y="64.5"
            textAnchor="middle"
            direction="ltr"
            fill="#ECFDF5"
            fontSize="6.2"
            fontWeight="900"
            letterSpacing="0.4"
            style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
          >
            SHUFFLE
          </text>
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 64 80" className="w-full h-full select-none">
        <rect x="7" y="8" width="50" height="64" rx="8" fill="#B45309" />
        <rect x="11" y="12" width="42" height="56" rx="5" fill="none" stroke="#FDE68A" strokeWidth="1.5" />
        <circle cx="32" cy="35" r="15" fill="#F59E0B" stroke="#FFFBEB" strokeWidth="2" />
        <text
          x="32"
          y="40"
          textAnchor="middle"
          direction="ltr"
          fill="#FFFBEB"
          fontSize="14"
          fontWeight="900"
          style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
        >
          ★2
        </text>
        <text
          x="32"
          y="64"
          textAnchor="middle"
          direction="ltr"
          fill="#FEF3C7"
          fontSize="6.3"
          fontWeight="800"
          letterSpacing="0.3"
          style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
        >
          +250 PTS
        </text>
      </svg>
    );
  }

  // FAUNA SUIT (Symbolic Animals 1..9 — Pure Shapes Without Names)
  if (face.suit === 'CHARACTER') {
    const rank = Number(face.rank) || 1;
    return (
      <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
        <rect
          x="8"
          y="8"
          width="48"
          height="64"
          rx="8"
          fill="none"
          stroke={ink}
          strokeOpacity={isDarkFace ? '0.26' : '0.14'}
          strokeWidth="1.4"
        />
        <g transform="translate(0, 4)">
          {renderAnimalGlyph(rank, ink, eyePupil, red, green, blue, teal, purple, orange, amber)}
        </g>
      </svg>
    );
  }

  // BOTANICAL BLOSSOMS SUIT (1..9)
  if (face.suit === 'CIRCLE') {
    const rank = Number(face.rank) || 1;
    const coords: Record<number, Array<[number, number, number, string]>> = {
      1: [[32, 40, 17, blue]],
      2: [[32, 23, 10, green], [32, 57, 10, blue]],
      3: [[19, 20, 8, blue], [32, 40, 8, red], [45, 60, 8, green]],
      4: [[20, 24, 8.8, green], [44, 24, 8.8, green], [20, 56, 8.8, red], [44, 56, 8.8, red]],
      5: [[19, 21, 7.6, blue], [45, 21, 7.6, green], [32, 40, 7.6, red], [19, 59, 7.6, green], [45, 59, 7.6, blue]],
      6: [[21, 19, 7.4, green], [43, 19, 7.4, green], [21, 40, 7.4, red], [43, 40, 7.4, red], [21, 61, 7.4, red], [43, 61, 7.4, red]],
      7: [[18, 17, 6, green], [32, 22, 6, green], [46, 27, 6, green], [21, 44, 6.6, red], [43, 44, 6.6, red], [21, 62, 6.6, red], [43, 62, 6.6, red]],
      8: [[21, 15, 6.2, blue], [43, 15, 6.2, blue], [21, 31, 6.2, blue], [43, 31, 6.2, blue], [21, 48, 6.2, blue], [43, 48, 6.2, blue], [21, 64, 6.2, blue], [43, 64, 6.2, blue]],
      9: [
        [17, 18, 6.2, blue], [32, 18, 6.2, blue], [47, 18, 6.2, blue],
        [17, 40, 6.2, red], [32, 40, 6.2, red], [47, 40, 6.2, red],
        [17, 62, 6.2, green], [32, 62, 6.2, green], [47, 62, 6.2, green],
      ],
    };
    const pips = coords[rank] ?? coords[1];
    return (
      <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
        {rank === 1 ? (
          <g>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <ellipse
                key={deg}
                cx="32"
                cy="25"
                rx="5.2"
                ry="11"
                fill={deg % 90 === 0 ? blue : teal}
                transform={`rotate(${deg} 32 40)`}
              />
            ))}
            <circle cx="32" cy="40" r="7.5" fill="#FDE047" stroke={blue} strokeWidth="1.8" />
          </g>
        ) : (
          pips.map(([cx, cy, r, color], idx) => (
            <BlossomPip key={idx} cx={cx} cy={cy} r={r} color={color} />
          ))
        )}
      </svg>
    );
  }

  // BOTANICAL BAMBOO & SONGBIRD SUIT (1..9)
  if (face.suit === 'BAMBOO') {
    const rank = Number(face.rank) || 1;
    if (rank === 1) {
      return (
        <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
          <rect x="8" y="10" width="48" height="60" rx="8" fill={isDarkFace ? 'rgba(168,85,247,0.28)' : purple} stroke={purple} strokeWidth={isDarkFace ? '2' : '0'} />
          <rect x="12" y="14" width="40" height="52" rx="5" fill="none" stroke="#FFFFFF" strokeOpacity={isDarkFace ? '0.6' : '1'} strokeWidth="1.4" />
          {/* Sanctuary Songbird */}
          <path d="M18 48 C25 36, 36 33, 45 24 C43 34, 41 43, 35 48 L42 54 L25 51 Z" fill="#FFFFFF" />
          <path d="M27 36 L19 26 L33 31 Z" fill="#FEF08A" />
          <circle cx="40.5" cy="28" r="1.4" fill={isDarkFace ? eyePupil : purple} />
        </svg>
      );
    }

    const stalks: Record<number, Array<{ x: number; y: number; h: number; color: string }>> = {
      2: [{ x: 32, y: 14, h: 23, color: green }, { x: 32, y: 43, h: 23, color: green }],
      3: [{ x: 32, y: 13, h: 23, color: blue }, { x: 20, y: 43, h: 23, color: green }, { x: 44, y: 43, h: 23, color: green }],
      4: [
        { x: 21, y: 14, h: 23, color: green }, { x: 43, y: 14, h: 23, color: green },
        { x: 21, y: 43, h: 23, color: green }, { x: 43, y: 43, h: 23, color: green },
      ],
      5: [
        { x: 17, y: 14, h: 23, color: green }, { x: 47, y: 14, h: 23, color: blue },
        { x: 32, y: 29, h: 22, color: red },
        { x: 17, y: 44, h: 23, color: blue }, { x: 47, y: 44, h: 23, color: green },
      ],
      6: [
        { x: 18, y: 14, h: 23, color: green }, { x: 32, y: 14, h: 23, color: green }, { x: 46, y: 14, h: 23, color: green },
        { x: 18, y: 43, h: 23, color: green }, { x: 32, y: 43, h: 23, color: green }, { x: 46, y: 43, h: 23, color: green },
      ],
      7: [
        { x: 32, y: 11, h: 17, color: red },
        { x: 18, y: 32, h: 17, color: green }, { x: 32, y: 32, h: 17, color: red }, { x: 46, y: 32, h: 17, color: green },
        { x: 18, y: 54, h: 17, color: green }, { x: 32, y: 54, h: 17, color: green }, { x: 46, y: 54, h: 17, color: green },
      ],
      8: [
        { x: 17, y: 13, h: 19, color: green }, { x: 32, y: 13, h: 19, color: red }, { x: 47, y: 13, h: 19, color: green },
        { x: 24, y: 34, h: 14, color: blue }, { x: 40, y: 34, h: 14, color: blue },
        { x: 17, y: 49, h: 19, color: green }, { x: 32, y: 49, h: 19, color: red }, { x: 47, y: 49, h: 19, color: green },
      ],
      9: [
        { x: 17, y: 11, h: 16, color: red }, { x: 32, y: 11, h: 16, color: blue }, { x: 47, y: 11, h: 16, color: green },
        { x: 17, y: 32, h: 16, color: red }, { x: 32, y: 32, h: 16, color: blue }, { x: 47, y: 32, h: 16, color: green },
        { x: 17, y: 53, h: 16, color: red }, { x: 32, y: 53, h: 16, color: blue }, { x: 47, y: 53, h: 16, color: green },
      ],
    };

    const items = stalks[rank] ?? stalks[2];
    return (
      <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
        {items.map((s, i) => (
          <BotanicalStalk key={i} x={s.x} y={s.y} h={s.h} color={s.color} />
        ))}
      </svg>
    );
  }

  // BOTANICAL TREE & LEAF SUIT ('WIND')
  if (face.suit === 'WIND') {
    const r = String(face.rank);
    if (r === 'E') {
      // Olive Branch
      return (
        <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
          <path d="M16 62 C26 48 36 32 48 16" fill="none" stroke={teal} strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="26" cy="40" rx="8" ry="3.8" transform="rotate(-32 26 40)" fill={green} />
          <ellipse cx="37" cy="46" rx="8" ry="3.8" transform="rotate(24 37 46)" fill={green} />
          <ellipse cx="36" cy="27" rx="8" ry="3.8" transform="rotate(-38 36 27)" fill={green} />
          <ellipse cx="45" cy="31" rx="7.5" ry="3.5" transform="rotate(18 45 31)" fill={green} />
          <circle cx="29" cy="51" r="3.6" fill={isDarkFace ? '#FDE68A' : '#1E293B'} />
          <circle cx="42" cy="21" r="3.2" fill={isDarkFace ? '#FDE68A' : '#1E293B'} />
        </svg>
      );
    }
    if (r === 'S') {
      // Cedar / Evergreen Tree
      return (
        <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
          <polygon points="32,12 45,30 19,30" fill={green} />
          <polygon points="32,23 49,44 15,44" fill={teal} />
          <polygon points="32,35 53,56 11,56" fill={green} />
          <rect x="29" y="56" width="6" height="11" rx="2" fill={amber} />
        </svg>
      );
    }
    if (r === 'W') {
      // Maple / Ginkgo Leaf
      return (
        <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
          <path
            d="M32 14 L38 26 L51 24 L43 36 L52 46 L36 47 L32 58 L28 47 L12 46 L21 36 L13 24 L26 26 Z"
            fill={red}
          />
          <path d="M32 58 V68" stroke={amber} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M32 22 V52 M22 36 L32 43 L42 36" fill="none" stroke="#FEE2E2" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    }
    // Oasis Palm Tree ('N')
    return (
      <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
        <path d="M32 64 Q36 46 31 28" fill="none" stroke={amber} strokeWidth="5" strokeLinecap="round" />
        <path d="M31 28 Q16 20 12 30 Q22 30 31 28 Z" fill={green} />
        <path d="M31 28 Q46 20 52 30 Q40 30 31 28 Z" fill={green} />
        <path d="M31 28 Q19 11 26 14 Q31 20 31 28 Z" fill={teal} />
        <path d="M31 28 Q44 11 37 14 Q32 20 31 28 Z" fill={teal} />
        <path d="M22 65 H42" stroke={blue} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      </svg>
    );
  }

  // ROYAL SANCTUARY ANIMALS ('DRAGON' — Zero CJK Characters)
  if (face.suit === 'DRAGON') {
    if (face.rank === 'W') {
      // Ivory Dove
      return (
        <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
          <circle cx="32" cy="40" r="22" fill={isDarkFace ? 'rgba(59,130,246,0.28)' : blue} stroke={blue} strokeWidth={isDarkFace ? '2' : '0'} />
          <path
            d="M17 44 C22 44 26 40 28 33 C25 27 29 22 35 23 C40 24 41 29 39 33 C44 33 48 30 50 26 C49 36 43 44 34 47 L26 55 L27 48 C22 48 18 47 17 44 Z"
            fill="#FFFFFF"
          />
          <polygon points="39,27 45,28 39,30" fill="#FDE047" />
          <circle cx="36" cy="26.5" r="1.2" fill={isDarkFace ? eyePupil : blue} />
        </svg>
      );
    }

    const isRed = face.rank === 'R';
    if (isRed) {
      // Crimson Phoenix
      return (
        <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
          <rect x="10" y="12" width="44" height="56" rx="8" fill={isDarkFace ? 'rgba(225,29,72,0.28)' : red} stroke={red} strokeWidth={isDarkFace ? '2' : '0'} />
          <rect x="14" y="16" width="36" height="48" rx="5" fill="none" stroke="#FEF3C7" strokeOpacity={isDarkFace ? '0.65' : '1'} strokeWidth="1.4" />
          <path
            d="M32 21 C36 21 37 26 34 29 C40 26 46 27 48 33 C42 36 37 38 35 42 C39 46 43 52 40 58 C36 53 34 49 32 46 C30 49 28 53 24 58 C21 52 25 46 29 42 C27 38 22 36 16 33 C18 27 24 26 30 29 C27 26 28 21 32 21 Z"
            fill="#FFFBEB"
          />
          <circle cx="32" cy="24.5" r="1.3" fill={isDarkFace ? eyePupil : red} />
        </svg>
      );
    }

    // Emerald Heron ('G')
    return (
      <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
        <rect x="10" y="12" width="44" height="56" rx="8" fill={isDarkFace ? 'rgba(16,185,129,0.26)' : green} stroke={green} strokeWidth={isDarkFace ? '2' : '0'} />
        <rect x="14" y="16" width="36" height="48" rx="5" fill="none" stroke="#ECFDF5" strokeOpacity={isDarkFace ? '0.65' : '1'} strokeWidth="1.4" />
        <path
          d="M37 22 C41 22 41 27 37 29 C32 32 34 39 39 43 C42 46 39 51 33 52 L22 50 C25 44 29 38 29 32 C29 26 33 22 37 22 Z"
          fill="#ECFDF5"
        />
        <polygon points="40,24 47,25 40,27" fill="#FDE047" />
        <path d="M32 52 V60 M36 51 V60" stroke="#ECFDF5" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  // COLORFUL FISH & AQUATIC LIFE ('AQUATIC')
  if (face.suit === 'AQUATIC') {
    const r = Number(face.rank) || 1;
    return (
      <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
        <rect
          x="7"
          y="9"
          width="50"
          height="62"
          rx="10"
          fill={isDarkFace ? 'rgba(8, 47, 73, 0.45)' : '#ECFEFF'}
          stroke={isDarkFace ? '#38BDF8' : '#0891B2'}
          strokeOpacity={isDarkFace ? '0.68' : '1'}
          strokeWidth="1.8"
        />
        <path
          d="M12 61 Q22 57 32 61 T52 61"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />
        {r === 1 && (
          <g>
            {/* Coral Clownfish */}
            <polygon points="15,40 8,32 8,48" fill="#F97316" />
            <ellipse cx="33" cy="40" rx="16" ry="10.5" fill="#EA580C" />
            <path d="M27 30.5 Q30 40 27 49.5" fill="none" stroke="#FFFFFF" strokeWidth="4" />
            <path d="M38 30.8 Q41 40 38 49.2" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
            <path d="M26 29 Q32 21 38 30 Z" fill="#FB923C" />
            <circle cx="43.5" cy="37.5" r="2.2" fill="#FFFFFF" />
            <circle cx="44" cy="37.5" r="1.1" fill={eyePupil} />
          </g>
        )}
        {r === 2 && (
          <g>
            {/* Sapphire Angelfish */}
            <polygon points="14,40 8,33 10,47" fill="#0284C7" />
            <polygon points="34,15 47,40 34,63 14,40" fill="#2563EB" />
            <path d="M25 26 V52 M34 19 V59" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
            <circle cx="41" cy="38" r="2.1" fill="#FFFFFF" />
            <circle cx="41.4" cy="38" r="1" fill={eyePupil} />
          </g>
        )}
        {r === 3 && (
          <g>
            {/* Crimson Betta */}
            <path d="M26 38 C14 22 10 34 12 40 C10 46 14 58 26 42 Z" fill="#FB7185" />
            <path d="M24 31 C26 19 36 22 36 33 Z" fill="#E11D48" />
            <ellipse cx="36" cy="40" rx="12" ry="7.5" fill="#BE123C" />
            <circle cx="43" cy="38.5" r="2" fill="#FFFFFF" />
            <circle cx="43.3" cy="38.5" r="1" fill={eyePupil} />
          </g>
        )}
        {r === 4 && (
          <g>
            {/* Twin Golden Koi */}
            <path d="M20 26 C26 20 38 22 44 28 C38 34 28 33 20 26 Z" fill="#F59E0B" />
            <polygon points="20,26 13,21 15,31" fill="#FBBF24" />
            <circle cx="39.5" cy="27" r="1.5" fill={eyePupil} />
            <path d="M44 48 C38 54 26 52 20 46 C26 40 36 41 44 48 Z" fill="#EF4444" />
            <polygon points="44,48 51,43 49,53" fill="#F97316" />
            <circle cx="24.5" cy="47" r="1.5" fill={eyePupil} />
          </g>
        )}
        {r === 5 && (
          <g>
            {/* Amber Seahorse */}
            <path
              d="M34 21 C40 21 41 28 36 31 C33 33 41 37 39 45 C37 52 29 55 29 49 C29 46 33 46 33 48"
              fill="none"
              stroke="#D97706"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <polygon points="39,24 47,26 39,29" fill="#F59E0B" />
            <path d="M29 33 L22 36 L27 42 Z" fill="#FDE047" />
            <circle cx="35.5" cy="24.5" r="1.4" fill="#FFFFFF" />
          </g>
        )}
        {r === 6 && (
          <g>
            {/* Tropical Reef Tang */}
            <ellipse cx="34" cy="40" rx="15" ry="11" fill="#06B6D4" />
            <polygon points="19,40 10,32 10,48" fill="#FACC15" />
            <path d="M26 32 C33 34 39 36 45 36" fill="none" stroke={isDarkFace ? '#0F172A' : '#1E293B'} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="43" cy="38" r="2" fill="#FFFFFF" />
            <circle cx="43.3" cy="38" r="1" fill={eyePupil} />
          </g>
        )}
        {r === 7 && (
          <g>
            {/* Emerald Nautilus */}
            <circle cx="32" cy="39" r="16" fill="#10B981" stroke="#047857" strokeWidth="2.2" />
            <path
              d="M32 39 C32 35 37 35 37 39 C37 45 28 46 27 39 C26 30 39 28 43 37"
              fill="none"
              stroke="#ECFDF5"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <circle cx="32" cy="39" r="2.2" fill="#FEF08A" />
          </g>
        )}
        {r === 8 && (
          <g>
            {/* Starlight Sea Star */}
            <polygon
              points="32,18 37,31 51,32 40,41 44,55 32,47 20,55 24,41 13,32 27,31"
              fill="#F43F5E"
              stroke="#BE123C"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="38" r="3" fill="#FEF08A" />
            <circle cx="32" cy="28" r="1.4" fill="#FFE4E6" />
            <circle cx="41" cy="35" r="1.4" fill="#FFE4E6" />
            <circle cx="23" cy="35" r="1.4" fill="#FFE4E6" />
          </g>
        )}
      </svg>
    );
  }

  // COLORFUL GEOMETRIC SHAPES ('GEOMETRIC')
  if (face.suit === 'GEOMETRIC') {
    const r = Number(face.rank) || 1;
    return (
      <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
        <rect
          x="7"
          y="9"
          width="50"
          height="62"
          rx="10"
          fill={isDarkFace ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC'}
          stroke={isDarkFace ? '#E2E8F0' : '#475569'}
          strokeOpacity="0.35"
          strokeWidth="1.6"
        />
        {r === 1 && (
          <g>
            {/* Nested Emerald Squares */}
            <rect x="13" y="21" width="38" height="38" rx="4" fill="#059669" />
            <rect x="20" y="28" width="24" height="24" rx="3" fill="#34D399" />
            <rect x="26.5" y="34.5" width="11" height="11" rx="2" fill="#FEF08A" />
          </g>
        )}
        {r === 2 && (
          <g>
            {/* Checkered Mosaic Square */}
            <rect x="14" y="22" width="17" height="17" rx="3" fill="#2563EB" />
            <rect x="33" y="22" width="17" height="17" rx="3" fill="#F59E0B" />
            <rect x="14" y="41" width="17" height="17" rx="3" fill="#EC4899" />
            <rect x="33" y="41" width="17" height="17" rx="3" fill="#10B981" />
          </g>
        )}
        {r === 3 && (
          <g>
            {/* Jade Hexagon Crest */}
            <polygon
              points="32,18 50,28.5 50,49.5 32,60 14,49.5 14,28.5"
              fill="#0D9488"
              stroke="#115E59"
              strokeWidth="2"
            />
            <polygon
              points="32,26 43,32.5 43,45.5 32,52 21,45.5 21,32.5"
              fill="#5EEAD4"
            />
            <circle cx="32" cy="39" r="5" fill="#0F766E" />
          </g>
        )}
        {r === 4 && (
          <g>
            {/* Ruby Triangle Prism */}
            <polygon points="32,18 52,56 12,56" fill="#E11D48" stroke="#9F1239" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="32,29 43,50 21,50" fill="#FDA4AF" />
            <polygon points="32,37 37,46 27,46" fill="#FFF1F2" />
          </g>
        )}
        {r === 5 && (
          <g>
            {/* Golden Diamond Rhombus */}
            <polygon points="32,16 52,40 32,64 12,40" fill="#D97706" />
            <polygon points="32,24 44,40 32,56 20,40" fill="#FBBF24" />
            <polygon points="32,32 38,40 32,48 26,40" fill="#FEF3C7" />
          </g>
        )}
        {r === 6 && (
          <g>
            {/* Eight-Point Octagram */}
            <rect x="17" y="25" width="30" height="30" rx="2" fill="#7C3AED" />
            <rect x="17" y="25" width="30" height="30" rx="2" fill="#A855F7" transform="rotate(45 32 40)" />
            <circle cx="32" cy="40" r="7" fill="#FDE047" />
          </g>
        )}
        {r === 7 && (
          <g>
            {/* Spectrum Concentric Rings */}
            <circle cx="32" cy="40" r="19" fill="#1D4ED8" />
            <circle cx="32" cy="40" r="13.5" fill="#14B8A6" />
            <circle cx="32" cy="40" r="8" fill="#F59E0B" />
            <circle cx="32" cy="40" r="3.5" fill="#FFFFFF" />
          </g>
        )}
        {r === 8 && (
          <g>
            {/* Isometric Cube Tile */}
            <polygon points="32,18 50,28 32,38 14,28" fill="#FBBF24" />
            <polygon points="14,28 32,38 32,59 14,49" fill="#0EA5E9" />
            <polygon points="50,28 32,38 32,59 50,49" fill="#0369A1" />
          </g>
        )}
      </svg>
    );
  }

  // SEASONAL PLANTS & BOTANICAL FLOWERS — Pure Shapes Without Names
  const isSeason = face.suit === 'SEASON';
  const r = Number(face.rank) || 1;

  if (isSeason) {
    return (
      <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
        <g transform="translate(0, 2)">
          <circle cx="32" cy="38" r="23" fill={isDarkFace ? 'rgba(59, 130, 246, 0.16)' : '#EFF6FF'} stroke={blue} strokeWidth="2.2" />
          {r === 1 && (
            <g>
              <path d="M32 54 V34" stroke={green} strokeWidth="3.8" strokeLinecap="round" />
              <ellipse cx="24" cy="34" rx="8.2" ry="4.6" transform="rotate(-25 24 34)" fill={green} />
              <ellipse cx="40" cy="30" rx="8.2" ry="4.6" transform="rotate(25 40 30)" fill={teal} />
            </g>
          )}
          {r === 2 && (
            <g>
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <ellipse
                  key={deg}
                  cx="32"
                  cy="24.5"
                  rx="4"
                  ry="8.8"
                  fill="#F59E0B"
                  transform={`rotate(${deg} 32 38)`}
                />
              ))}
              <circle cx="32" cy="38" r="6.8" fill={amber} />
            </g>
          )}
          {r === 3 && (
            <g>
              <path d="M22 44 C22 30 42 30 42 44 C42 52 36 55 32 56 C28 55 22 52 22 44 Z" fill={orange} />
              <path d="M20 35 C20 26 44 26 44 35 Z" fill={amber} />
              <line x1="32" y1="26" x2="32" y2="21" stroke={amber} strokeWidth="2.8" strokeLinecap="round" />
            </g>
          )}
          {r === 4 && (
            <g>
              <polygon points="32,20 42,36 22,36" fill={teal} />
              <polygon points="32,28 45,48 19,48" fill={green} />
              <rect x="29.5" y="48" width="5" height="7" fill={amber} />
              <circle cx="24" cy="24" r="2" fill="#93C5FD" />
              <circle cx="42" cy="26" r="2" fill="#93C5FD" />
            </g>
          )}
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 80" className="w-full h-full select-none" style={engravedStyle}>
      <g transform="translate(0, 2)">
        <circle cx="32" cy="38" r="23" fill={isDarkFace ? 'rgba(244, 63, 94, 0.16)' : '#FFF1F2'} stroke={red} strokeWidth="2.2" />
        {r === 1 && (
          <g>
            {/* Water Lotus */}
            <ellipse cx="32" cy="35" rx="6" ry="13" fill="#F43F5E" />
            <ellipse cx="23" cy="39" rx="5.5" ry="11" transform="rotate(-28 23 39)" fill="#FB7185" />
            <ellipse cx="41" cy="39" rx="5.5" ry="11" transform="rotate(28 41 39)" fill="#FB7185" />
            <path d="M20 50 Q32 55 44 50" fill="none" stroke={green} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}
        {r === 2 && (
          <g>
            {/* Wild Orchid */}
            <ellipse cx="32" cy="26" rx="5.5" ry="8" fill={purple} />
            <ellipse cx="22" cy="38" rx="8" ry="5" fill="#A855F7" />
            <ellipse cx="42" cy="38" rx="8" ry="5" fill="#A855F7" />
            <ellipse cx="32" cy="47" rx="7" ry="6" fill="#EC4899" />
            <circle cx="32" cy="38" r="3.6" fill="#FDE047" />
          </g>
        )}
        {r === 3 && (
          <g>
            {/* Desert Rose */}
            <circle cx="32" cy="36" r="12" fill={red} />
            <path d="M26 34 C28 28 38 28 38 36 C38 42 29 43 28 37" fill="none" stroke="#FFE4E6" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M32 48 V56" stroke={green} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}
        {r === 4 && (
          <g>
            {/* Royal Tulip */}
            <path d="M22 25 L27 32 L32 23 L37 32 L42 25 C43 39 39 47 32 47 C25 47 21 39 22 25 Z" fill={orange} />
            <path d="M32 47 V56 M32 53 Q24 50 22 45" fill="none" stroke={green} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}
        {r === 5 && (
          <g>
            {/* Coral Hibiscus */}
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="32"
                cy="25"
                rx="6.2"
                ry="10"
                fill="#F97316"
                transform={`rotate(${deg} 32 38)`}
              />
            ))}
            <circle cx="32" cy="38" r="5" fill="#FEF08A" />
            <line x1="32" y1="38" x2="38" y2="29" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}
        {r === 6 && (
          <g>
            {/* Velvet Peony */}
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={deg}
                cx="32"
                cy="27"
                r="7.5"
                fill={deg % 120 === 0 ? '#DB2777' : '#F472B6'}
                transform={`rotate(${deg} 32 38)`}
              />
            ))}
            <circle cx="32" cy="38" r="6" fill="#FDE047" />
          </g>
        )}
        {r === 7 && (
          <g>
            {/* Azure Bluebell */}
            <path d="M25 27 Q32 22 39 27 C40 37 44 43 44 46 L20 46 C20 43 24 37 25 27 Z" fill="#2563EB" />
            <path d="M32 24 V19 M26 52 Q32 47 38 52" fill="none" stroke={green} strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="32" cy="47" r="2.6" fill="#FDE047" />
          </g>
        )}
        {r === 8 && (
          <g>
            {/* Spring Camellia */}
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M32 38 C24 27 28 20 32 23 C36 20 40 27 32 38 Z"
                fill="#EC4899"
                transform={`rotate(${deg} 32 38)`}
              />
            ))}
            <circle cx="32" cy="38" r="4.5" fill="#FEF08A" />
          </g>
        )}
      </g>
    </svg>
  );
};

export const TileArtwork = React.memo(TileArtworkImpl);

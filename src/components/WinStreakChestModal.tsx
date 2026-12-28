import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Flame,
  Gem,
  Lightbulb,
  Palette,
  Shuffle,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import { Language, Translations, formatLocalizedNumber } from '../data/i18n.ts';
import type { CosmeticCategory } from '../data/themes.ts';
import type { WinStreakChestReward, WinStreakChestTier } from '../store/economy.ts';
import { soundEngine } from '../store/audio.ts';

interface WinStreakChestModalProps {
  t: Translations;
  lang: Language;
  variant?: 'WIN_STREAK' | 'LUCKY_CHEST';
  winStreakCount: number;
  pendingCount: number;
  reward: WinStreakChestReward | null;
  /** Pre-rolled reward sealed inside a Store Lucky Chest until the player taps to open it. */
  sealedReward?: WinStreakChestReward | null;
  headerBadgeText?: string;
  modalTitle?: string;
  modalSubtitle?: string;
  openedTitle?: string;
  reducedMotion?: boolean;
  onOpen: () => WinStreakChestReward | null;
  onEquipCosmetic?: (cosmeticId: string) => void;
  onNextChest?: () => void;
  onClose: () => void;
}

type ChestStage = 'SEALED' | 'CRACKED' | 'BURSTING' | 'OPENED';

const TIER_STYLES: Record<
  WinStreakChestTier,
  {
    badgeBg: string;
    badgeBorder: string;
    badgeText: string;
    glow: string;
    rayColor: string;
    labelAr: string;
    labelEn: string;
    labelKu: string;
    labelTr: string;
    labelDe: string;
  }
> = {
  RARE: {
    badgeBg: 'rgba(16, 185, 129, 0.2)',
    badgeBorder: 'rgba(52, 211, 153, 0.65)',
    badgeText: '#6EE7B7',
    glow: 'rgba(52, 211, 153, 0.45)',
    rayColor: 'rgba(52, 211, 153, 0.28)',
    labelAr: 'نادر',
    labelEn: 'Rare',
    labelKu: 'دەگمەن',
    labelTr: 'Nadir',
    labelDe: 'Selten',
  },
  EPIC: {
    badgeBg: 'rgba(168, 85, 247, 0.22)',
    badgeBorder: 'rgba(192, 132, 252, 0.7)',
    badgeText: '#E9D5FF',
    glow: 'rgba(192, 132, 252, 0.48)',
    rayColor: 'rgba(192, 132, 252, 0.3)',
    labelAr: 'ملحمي',
    labelEn: 'Epic',
    labelKu: 'ئەفسانەی نایاب',
    labelTr: 'Epik',
    labelDe: 'Episch',
  },
  LEGENDARY: {
    badgeBg: 'rgba(245, 196, 81, 0.25)',
    badgeBorder: 'rgba(253, 224, 71, 0.85)',
    badgeText: '#FDE047',
    glow: 'rgba(245, 196, 81, 0.62)',
    rayColor: 'rgba(253, 224, 71, 0.38)',
    labelAr: 'أسطوري',
    labelEn: 'Legendary',
    labelKu: 'ئەفسانەیی',
    labelTr: 'Efsanevi',
    labelDe: 'Legendär',
  },
};

function getCategoryLabel(category: CosmeticCategory | undefined, lang: Language): string {
  switch (category) {
    case 'TILE':
      return lang === 'ar'
        ? 'مظهر بلاطات جديد'
        : lang === 'ku'
          ? 'ڕووکاری نوێی کاشی'
          : lang === 'tr'
            ? 'Yeni Taş Görünümü'
            : lang === 'de'
              ? 'Neuer Stein-Look'
              : 'New Tile Skin';
    case 'BOARD':
      return lang === 'ar'
        ? 'طاولة لعب جديدة'
        : lang === 'ku'
          ? 'تەختەی نوێی یاری'
          : lang === 'tr'
            ? 'Yeni Masa'
            : lang === 'de'
              ? 'Neues Brett'
              : 'New Board Table';
    case 'BACKGROUND':
      return lang === 'ar'
        ? 'خلفية لعب جديدة'
        : lang === 'ku'
          ? 'پاشبنەمای نوێ'
          : lang === 'tr'
            ? 'Yeni Arka Plan'
            : lang === 'de'
              ? 'Neuer Hintergrund'
              : 'New Backdrop';
    case 'MATCH_EFFECT':
      return lang === 'ar'
        ? 'تأثير تطابق جديد'
        : lang === 'ku'
          ? 'کاریگەریی هاوتابوونی نوێ'
          : lang === 'tr'
            ? 'Yeni Eşleşme Efekti'
            : lang === 'de'
              ? 'Neuer Treffer-Effekt'
              : 'New Match Effect';
    case 'PARTICLE_EFFECT':
      return lang === 'ar'
        ? 'جزيئات احتفال جديدة'
        : lang === 'ku'
          ? 'پڕیشکی نوێ'
          : lang === 'tr'
            ? 'Yeni Parçacık Efekti'
            : lang === 'de'
              ? 'Neue Partikel'
              : 'New Particle Effect';
    default:
      return lang === 'ar' ? 'مظهر حصري' : 'Exclusive Cosmetic';
  }
}

function getTierLabel(tier: WinStreakChestTier, lang: Language): string {
  const s = TIER_STYLES[tier];
  if (lang === 'ar') return s.labelAr;
  if (lang === 'ku') return s.labelKu;
  if (lang === 'tr') return s.labelTr;
  if (lang === 'de') return s.labelDe;
  return s.labelEn;
}

const BURST_PARTICLES = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2 + ((i % 3) - 1) * 0.08;
  const dist = 76 + (i % 4) * 28;
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist - 22,
    size: i % 3 === 0 ? 10 : i % 2 === 0 ? 7 : 5,
    color: i % 4 === 0 ? '#FDE047' : i % 4 === 1 ? '#34D399' : i % 4 === 2 ? '#FFFFFF' : '#F59E0B',
    shape: i % 3 === 0 ? 'diamond' : 'circle',
    delay: (i % 5) * 0.02,
    duration: 0.72 + (i % 3) * 0.14,
  };
});

/**
 * Custom illustrated Emerald & Gold sanctuary treasure chest with articulated lid,
 * glowing seam, gem clasp, and dynamic open state.
 */
const SanctuaryChestSvg: React.FC<{
  stage: ChestStage;
  accentHex: string;
  reducedMotion: boolean;
}> = ({ stage, accentHex, reducedMotion }) => {
  const isOpen = stage === 'OPENED' || stage === 'BURSTING';
  const isCracked = stage === 'CRACKED';

  return (
    <div className="relative w-44 h-40 sm:w-48 sm:h-44 mx-auto select-none">
      {/* Ground contact shadow */}
      <motion.div
        animate={{
          scaleX: isOpen ? 1.18 : isCracked ? 1.08 : [0.92, 1.02, 0.92],
          opacity: isOpen ? 0.55 : 0.42,
        }}
        transition={
          reducedMotion
            ? { duration: 0.1 }
            : isOpen || isCracked
              ? { duration: 0.25 }
              : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
        }
        className="absolute bottom-2 left-1/2 -translate-x-1/2 w-36 h-6 rounded-full bg-black/70"
      />

      {/* Inner light shaft spilling out when cracked or open */}
      <AnimatePresence>
        {(isCracked || isOpen) && (
          <motion.div
            key="chest-light-well"
            initial={{ opacity: 0, scaleY: 0.2 }}
            animate={{ opacity: isOpen ? 0.95 : 0.58, scaleY: isOpen ? 1 : 0.45 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            style={{
              background: `radial-gradient(ellipse at 50% 90%, #FEF9C3 0%, ${accentHex} 45%, transparent 78%)`,
              transformOrigin: 'bottom center',
            }}
            className="absolute bottom-14 left-1/2 -translate-x-1/2 w-40 h-28 rounded-t-full pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Chest base + articulated lid */}
      <svg
        viewBox="0 0 200 175"
        className="relative z-10 w-full h-full overflow-visible drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="chestEmeraldBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#146348" />
            <stop offset="52%" stopColor="#0B3E2D" />
            <stop offset="100%" stopColor="#062218" />
          </linearGradient>
          <linearGradient id="chestGoldTrim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="35%" stopColor="#F5C451" />
            <stop offset="72%" stopColor="#D99422" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id="chestLidGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D7A5A" />
            <stop offset="65%" stopColor="#0E4B36" />
            <stop offset="100%" stopColor="#07281C" />
          </linearGradient>
          <linearGradient id="chestInnerGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="65%" stopColor="#F5C451" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
        </defs>

        {/* Interior cavity visible when open */}
        {isOpen && (
          <path
            d="M36 90 L164 90 L158 76 Q100 66 42 76 Z"
            fill="url(#chestInnerGlow)"
            opacity="0.96"
          />
        )}

        {/* Base chest body */}
        <g>
          <path
            d="M32 90 L168 90 L162 148 Q161 156 153 156 L47 156 Q39 156 38 148 Z"
            fill="url(#chestEmeraldBody)"
            stroke="url(#chestGoldTrim)"
            strokeWidth="4.5"
          />
          {/* Subtle wood/marble diagonal sheen */}
          <path
            d="M42 98 L68 98 L56 148 L44 148 Z"
            fill="#FFFFFF"
            opacity="0.06"
          />
          {/* Center vertical gold strap */}
          <rect x="92" y="90" width="16" height="66" rx="2" fill="url(#chestGoldTrim)" opacity="0.92" />
          {/* Side vertical straps */}
          <rect x="46" y="91" width="9" height="64" rx="2" fill="url(#chestGoldTrim)" opacity="0.88" />
          <rect x="145" y="91" width="9" height="64" rx="2" fill="url(#chestGoldTrim)" opacity="0.88" />
          {/* Corner studs */}
          <circle cx="50.5" cy="108" r="2.2" fill="#FEF9C3" />
          <circle cx="50.5" cy="140" r="2.2" fill="#FEF9C3" />
          <circle cx="149.5" cy="108" r="2.2" fill="#FEF9C3" />
          <circle cx="149.5" cy="140" r="2.2" fill="#FEF9C3" />
          {/* Bottom gold rail */}
          <rect x="38" y="146" width="124" height="10" rx="4" fill="url(#chestGoldTrim)" />
        </g>

        {/* Glowing crack seam when charged once */}
        {isCracked && (
          <motion.rect
            x="34"
            y="86"
            width="132"
            height="6"
            rx="3"
            fill="#FEF08A"
            initial={{ opacity: 0.4 }}
            animate={{ opacity: [0.55, 1, 0.55] }}
            transition={{ duration: 0.7, repeat: Infinity }}
          />
        )}

        {/* Articulated Chest Lid */}
        <motion.g
          style={{ transformOrigin: '100px 88px' }}
          initial={false}
          animate={
            isOpen
              ? { y: -28, scaleY: 0.58, rotate: -6, opacity: 0.92 }
              : isCracked
                ? { y: -7, rotate: -3, scaleY: 1, opacity: 1 }
                : { y: 0, rotate: 0, scaleY: 1, opacity: 1 }
          }
          transition={
            reducedMotion
              ? { duration: 0.1 }
              : isOpen
                ? { type: 'spring', stiffness: 260, damping: 16 }
                : { type: 'spring', stiffness: 360, damping: 18 }
          }
        >
          <path
            d="M28 88 L35 52 Q39 36 56 34 Q100 28 144 34 Q161 36 165 52 L172 88 Z"
            fill="url(#chestLidGrad)"
            stroke="url(#chestGoldTrim)"
            strokeWidth="4.5"
          />
          {/* Curved highlight */}
          <path
            d="M46 46 Q100 38 154 46"
            fill="none"
            stroke="#FEF9C3"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.32"
          />
          {/* Lid gold straps */}
          <path d="M46 37 L42 88 L52 88 L55 36 Z" fill="url(#chestGoldTrim)" opacity="0.9" />
          <path d="M154 37 L158 88 L148 88 L145 36 Z" fill="url(#chestGoldTrim)" opacity="0.9" />
          <path d="M91 31 L90 88 L110 88 L109 31 Z" fill="url(#chestGoldTrim)" opacity="0.96" />
          {/* Rim */}
          <rect x="27" y="81" width="146" height="10" rx="4" fill="url(#chestGoldTrim)" />
        </motion.g>

        {/* Emerald diamond clasp lock (pops off when opened) */}
        <motion.g
          style={{ transformOrigin: '100px 95px' }}
          animate={
            isOpen
              ? { y: 42, scale: 0, opacity: 0, rotate: 45 }
              : isCracked
                ? { scale: [1, 1.18, 1.06], rotate: [-6, 6, -3, 0], opacity: 1 }
                : { scale: 1, rotate: 0, opacity: 1 }
          }
          transition={{ duration: 0.35 }}
        >
          <rect
            x="83"
            y="80"
            width="34"
            height="32"
            rx="8"
            fill="url(#chestGoldTrim)"
            stroke="#78350F"
            strokeWidth="2.5"
          />
          <polygon
            points="100,85 110,96 100,107 90,96"
            fill={isCracked ? '#FDE047' : '#34D399'}
            stroke="#064E3B"
            strokeWidth="2"
          />
          <polygon points="100,87 106,95 100,96 94,95" fill="#FFFFFF" opacity="0.55" />
        </motion.g>
      </svg>
    </div>
  );
};

/**
 * Distinct ornate Royal Sapphire & Amethyst octagonal fortune coffer for Store Luck Chests.
 * Shares the exact same interactive crack/burst animation hooks as SanctuaryChestSvg
 * with a totally different silhouette, scalloped dome, compass crest, and star-gem clasp.
 */
const FortuneChestSvg: React.FC<{
  stage: ChestStage;
  accentHex: string;
  reducedMotion: boolean;
}> = ({ stage, accentHex, reducedMotion }) => {
  const isOpen = stage === 'OPENED' || stage === 'BURSTING';
  const isCracked = stage === 'CRACKED';

  return (
    <div className="relative w-44 h-40 sm:w-48 sm:h-44 mx-auto select-none">
      {/* Ground contact shadow */}
      <motion.div
        animate={{
          scaleX: isOpen ? 1.2 : isCracked ? 1.1 : [0.9, 1.03, 0.9],
          opacity: isOpen ? 0.58 : 0.44,
        }}
        transition={
          reducedMotion
            ? { duration: 0.1 }
            : isOpen || isCracked
              ? { duration: 0.25 }
              : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
        }
        className="absolute bottom-2 left-1/2 -translate-x-1/2 w-36 h-6 rounded-full bg-black/75"
      />

      {/* Inner radiant aura spilling out when cracked or open */}
      <AnimatePresence>
        {(isCracked || isOpen) && (
          <motion.div
            key="fortune-light-well"
            initial={{ opacity: 0, scaleY: 0.2 }}
            animate={{ opacity: isOpen ? 0.98 : 0.62, scaleY: isOpen ? 1 : 0.48 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            style={{
              background: `radial-gradient(ellipse at 50% 90%, #F5F3FF 0%, ${accentHex} 42%, rgba(56,189,248,0.22) 68%, transparent 82%)`,
              transformOrigin: 'bottom center',
            }}
            className="absolute bottom-14 left-1/2 -translate-x-1/2 w-44 h-30 rounded-t-full pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Octagonal Fortune Coffer SVG */}
      <svg
        viewBox="0 0 200 178"
        className="relative z-10 w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="fortuneSapphireBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D5C8A" />
            <stop offset="50%" stopColor="#16325C" />
            <stop offset="100%" stopColor="#0B1630" />
          </linearGradient>
          <linearGradient id="fortuneSideFacet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B2667" />
            <stop offset="100%" stopColor="#141838" />
          </linearGradient>
          <linearGradient id="fortuneRoseGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="32%" stopColor="#F5C451" />
            <stop offset="68%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id="fortuneDomeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="48%" stopColor="#1E4B7A" />
            <stop offset="100%" stopColor="#102145" />
          </linearGradient>
          <linearGradient id="fortuneInnerGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="48%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#312E81" />
          </linearGradient>
          <radialGradient id="fortuneStarGem" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#F5D0FE" />
            <stop offset="45%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#3B0764" />
          </radialGradient>
        </defs>

        {/* Interior cavity glow visible when open */}
        {isOpen && (
          <path
            d="M36 92 L164 92 L152 72 Q100 60 48 72 Z"
            fill="url(#fortuneInnerGlow)"
            opacity="0.98"
          />
        )}

        {/* Base sculpted octagonal pedestal + faceted coffer body */}
        <g>
          {/* Decorative claw feet */}
          <path d="M40 150 L54 150 L50 162 L38 162 Z" fill="url(#fortuneRoseGold)" />
          <path d="M146 150 L160 150 L162 162 L150 162 Z" fill="url(#fortuneRoseGold)" />

          {/* Chamfered left & right bevel facets */}
          <polygon
            points="28,92 48,92 48,151 36,144"
            fill="url(#fortuneSideFacet)"
            stroke="url(#fortuneRoseGold)"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polygon
            points="172,92 152,92 152,151 164,144"
            fill="url(#fortuneSideFacet)"
            stroke="url(#fortuneRoseGold)"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Main center octagonal front panel */}
          <path
            d="M46 92 L154 92 L152 150 Q100 158 48 150 Z"
            fill="url(#fortuneSapphireBody)"
            stroke="url(#fortuneRoseGold)"
            strokeWidth="4.2"
          />

          {/* Subtle engraved diagonal sheen */}
          <polygon points="56,98 84,98 68,146 54,146" fill="#38BDF8" opacity="0.1" />

          {/* Etched golden fortune compass / quatrefoil motif on front */}
          <g opacity="0.78">
            <circle
              cx="100"
              cy="126"
              r="18"
              fill="#0B1936"
              stroke="url(#fortuneRoseGold)"
              strokeWidth="2.5"
            />
            <path
              d="M100 110 L104 122 L116 126 L104 130 L100 142 L96 130 L84 126 L96 122 Z"
              fill={isCracked ? '#67E8F9' : '#FDE047'}
            />
          </g>

          {/* Side decorative diamond rivets */}
          <polygon points="39,114 43,120 39,126 35,120" fill="#67E8F9" />
          <polygon points="161,114 165,120 161,126 157,120" fill="#67E8F9" />

          {/* Bottom contoured gold plinth */}
          <path
            d="M34 146 Q100 156 166 146 L160 157 Q100 166 40 157 Z"
            fill="url(#fortuneRoseGold)"
          />
        </g>

        {/* Glowing cyan/gold fortune crack seam when tapped once */}
        {isCracked && (
          <motion.rect
            x="28"
            y="87"
            width="144"
            height="6.5"
            rx="3.2"
            fill="#67E8F9"
            initial={{ opacity: 0.45 }}
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 0.65, repeat: Infinity }}
          />
        )}

        {/* Articulated Scalloped Dome Lid */}
        <motion.g
          style={{ transformOrigin: '100px 88px' }}
          initial={false}
          animate={
            isOpen
              ? { y: -32, scaleY: 0.56, rotate: -7, opacity: 0.92 }
              : isCracked
                ? { y: -8, rotate: -3, scaleY: 1, opacity: 1 }
                : { y: 0, rotate: 0, scaleY: 1, opacity: 1 }
          }
          transition={
            reducedMotion
              ? { duration: 0.1 }
              : isOpen
                ? { type: 'spring', stiffness: 260, damping: 16 }
                : { type: 'spring', stiffness: 360, damping: 18 }
          }
        >
          {/* Crown finial at top of fortune dome */}
          <path
            d="M90 28 Q100 12 110 28 Z"
            fill="url(#fortuneRoseGold)"
            stroke="#78350F"
            strokeWidth="2"
          />
          <circle cx="100" cy="18" r="5" fill={isCracked ? '#67E8F9' : '#F5D0FE'} stroke="url(#fortuneRoseGold)" strokeWidth="2" />

          {/* Pointed scalloped dome */}
          <path
            d="M24 90 L38 56 Q62 28 100 26 Q138 28 162 56 L176 90 Z"
            fill="url(#fortuneDomeGrad)"
            stroke="url(#fortuneRoseGold)"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />

          {/* Dome curved ribbing */}
          <path d="M100 26 Q100 58 100 88" stroke="url(#fortuneRoseGold)" strokeWidth="6" />
          <path d="M68 35 Q58 60 54 88" stroke="url(#fortuneRoseGold)" strokeWidth="4" fill="none" opacity="0.9" />
          <path d="M132 35 Q142 60 146 88" stroke="url(#fortuneRoseGold)" strokeWidth="4" fill="none" opacity="0.9" />

          {/* Highlight arc */}
          <path
            d="M52 50 Q100 38 148 50"
            fill="none"
            stroke="#E0F2FE"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.35"
          />

          {/* Ornate scalloped lower rim */}
          <rect x="22" y="83" width="156" height="11" rx="5.5" fill="url(#fortuneRoseGold)" />
        </motion.g>

        {/* Star-Cut Amethyst Fortune Clasp (pops off on open) */}
        <motion.g
          style={{ transformOrigin: '100px 93px' }}
          animate={
            isOpen
              ? { y: 46, scale: 0, opacity: 0, rotate: 60 }
              : isCracked
                ? { scale: [1, 1.22, 1.08], rotate: [-8, 8, -4, 0], opacity: 1 }
                : { scale: 1, rotate: 0, opacity: 1 }
          }
          transition={{ duration: 0.35 }}
        >
          <circle
            cx="100"
            cy="92"
            r="18"
            fill="url(#fortuneRoseGold)"
            stroke="#78350F"
            strokeWidth="2.4"
          />
          <path
            d="M100 77 L105 87 L115 92 L105 97 L100 107 L95 97 L85 92 L95 87 Z"
            fill={isCracked ? '#67E8F9' : 'url(#fortuneStarGem)'}
            stroke="#FDF4FF"
            strokeWidth="1.4"
          />
          <circle cx="100" cy="92" r="3" fill="#FFFFFF" opacity="0.85" />
        </motion.g>
      </svg>
    </div>
  );
};

export const WinStreakChestModal: React.FC<WinStreakChestModalProps> = ({
  t,
  lang,
  variant = 'WIN_STREAK',
  winStreakCount,
  pendingCount,
  reward,
  sealedReward = null,
  headerBadgeText,
  modalTitle,
  modalSubtitle,
  openedTitle,
  reducedMotion = false,
  onOpen,
  onEquipCosmetic,
  onNextChest,
  onClose,
}) => {
  const isLucky = variant === 'LUCKY_CHEST';
  const isAr = lang === 'ar' || lang === 'ku';
  const [stage, setStage] = useState<ChestStage>(reward ? 'OPENED' : 'SEALED');
  const [localReward, setLocalReward] = useState<WinStreakChestReward | null>(reward);
  const [equippedId, setEquippedId] = useState<string | null>(null);
  const [shakeTick, setShakeTick] = useState(0);
  const burstTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (reward) {
      setLocalReward(reward);
      setStage('OPENED');
    } else {
      setLocalReward(null);
      setStage('SEALED');
      setEquippedId(null);
    }
  }, [reward]);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, []);

  const tier = localReward?.tier ?? 'RARE';
  const tierStyle = TIER_STYLES[tier];
  const accentHex = localReward?.unlockedCosmeticAccent || (tier === 'LEGENDARY' ? '#FDE047' : tier === 'EPIC' ? '#C084FC' : '#34D399');

  const rayIndices = useMemo(() => [0, 1, 2, 3, 4, 5, 6, 7], []);

  const handleStageTap = () => {
    if (stage === 'OPENED' || stage === 'BURSTING') return;

    soundEngine.unlock();

    if (reducedMotion) {
      const granted = sealedReward ?? onOpen();
      if (granted) {
        setLocalReward(granted);
        setStage('OPENED');
        soundEngine.playGemDrop();
      }
      return;
    }

    if (stage === 'SEALED') {
      // First interactive tap cracks the golden seal with spring rattle + chime
      setShakeTick((n) => n + 1);
      setStage('CRACKED');
      soundEngine.playStarPop(1);
      return;
    }

    if (stage === 'CRACKED') {
      // Second tap bursts the lid open with golden rays & radial confetti
      setShakeTick((n) => n + 1);
      setStage('BURSTING');
      soundEngine.playJackpotExplosion();
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
      burstTimerRef.current = window.setTimeout(() => {
        const granted = sealedReward ?? onOpen();
        if (granted) {
          setLocalReward(granted);
        }
        setStage('OPENED');
        soundEngine.playGemDrop();
      }, 360);
    }
  };

  const handleEquipNow = (cosmeticId: string) => {
    if (!onEquipCosmetic) return;
    soundEngine.unlock();
    soundEngine.playAchievement();
    onEquipCosmetic(cosmeticId);
    setEquippedId(cosmeticId);
  };

  const handleOpenAnother = () => {
    if (!onNextChest) return;
    soundEngine.unlock();
    soundEngine.playButtonTap();
    setLocalReward(null);
    setEquippedId(null);
    setStage('SEALED');
    onNextChest();
  };

  const assistItems = useMemo(() => {
    if (!localReward) return [];
    const list: { key: string; label: string; count: number; color: string; icon: React.ReactNode }[] = [];
    if (localReward.hints > 0) {
      list.push({
        key: 'hints',
        label: t.hint,
        count: localReward.hints,
        color: '#38BDF8',
        icon: <Lightbulb className="w-4 h-4 text-[#7DD3FC]" />,
      });
    }
    if (localReward.undos > 0) {
      list.push({
        key: 'undos',
        label: t.undo,
        count: localReward.undos,
        color: '#FB7185',
        icon: <Undo2 className="w-4 h-4 text-[#FDA4AF]" />,
      });
    }
    if (localReward.shuffles > 0) {
      list.push({
        key: 'shuffles',
        label: t.shuffle,
        count: localReward.shuffles,
        color: '#34D399',
        icon: <Shuffle className="w-4 h-4 text-[#6EE7B7]" />,
      });
    }
    return list;
  }, [localReward, t.hint, t.undo, t.shuffle]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[110] bg-black/86 flex items-center justify-center p-4 overflow-hidden select-none"
      onClick={stage === 'SEALED' || stage === 'CRACKED' ? handleStageTap : undefined}
    >
      {/* Expanding rotating golden light rays behind the chest */}
      {(stage === 'BURSTING' || stage === 'OPENED') && !reducedMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1, rotate: 360 }}
          transition={{
            opacity: { duration: 0.4 },
            scale: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
            rotate: { duration: 24, repeat: Infinity, ease: 'linear' },
          }}
          className="pointer-events-none absolute w-[540px] h-[540px] flex items-center justify-center"
        >
          {rayIndices.map((idx) => (
            <div
              key={idx}
              style={{
                transform: `rotate(${idx * 45}deg)`,
                background: `linear-gradient(to top, transparent 48%, ${tierStyle.rayColor} 100%)`,
              }}
              className="absolute w-14 h-[270px] origin-bottom bottom-1/2 rounded-t-full opacity-70"
            />
          ))}
        </motion.div>
      )}

      {/* Radial celebration burst particles */}
      {(stage === 'BURSTING' || stage === 'OPENED') && !reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          {BURST_PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              initial={{ x: 0, y: 12, scale: 0.4, opacity: 1 }}
              animate={{ x: p.x * 1.45, y: p.y * 1.45, scale: 0, opacity: 0, rotate: p.id * 35 }}
              transition={{ duration: p.duration, delay: p.delay, ease: [0.22, 1, 0.36, 1] }}
              style={{
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                borderRadius: p.shape === 'diamond' ? '2px' : '9999px',
                transform: p.shape === 'diamond' ? 'rotate(45deg)' : undefined,
              }}
              className="absolute"
            />
          ))}
        </div>
      )}

      {/* Modal container */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, scale: 0.88, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => {
          if (stage === 'SEALED' || stage === 'CRACKED') {
            e.stopPropagation();
            handleStageTap();
          }
        }}
        className={`relative w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#16422F] via-[#0C291C] to-[#061810] border-2 p-5 sm:p-6 text-center space-y-4 shadow-[0_28px_72px_rgba(0,0,0,0.82)] ${
          stage === 'SEALED' || stage === 'CRACKED' ? 'cursor-pointer' : ''
        }`}
        style={{
          borderColor: stage === 'OPENED' ? tierStyle.badgeBorder : 'rgba(245, 196, 81, 0.65)',
          boxShadow:
            stage === 'OPENED' || stage === 'BURSTING'
              ? `0 0 56px ${tierStyle.glow}, 0 24px 64px rgba(0,0,0,0.8)`
              : '0 24px 64px rgba(0,0,0,0.8)',
        }}
      >
        {/* Close button (allows saving chest for later) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label={t.skip}
          className="absolute top-3.5 end-3.5 z-20 w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 inline-flex items-center justify-center text-[#B4DEC7] hover:text-[#FDFBF4] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top streak / lucky header */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#071D13]/90 border border-[#F5C451]/45 text-xs font-mono-tabular font-semibold text-[#FDE68A]">
            {isLucky ? (
              <Sparkles className="w-3.5 h-3.5 text-[#67E8F9]" />
            ) : (
              <Flame className="w-3.5 h-3.5 text-[#F97316]" />
            )}
            <span>
              {headerBadgeText ??
                `${t.winStreakLabel}: ${formatLocalizedNumber(winStreakCount, lang)}`}
            </span>
          </div>

          {stage === 'OPENED' && localReward && (
            <motion.div
              initial={reducedMotion ? false : { scale: 0.6, opacity: 0, y: -6 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 20 }}
              style={{
                backgroundColor: tierStyle.badgeBg,
                borderColor: tierStyle.badgeBorder,
                color: tierStyle.badgeText,
              }}
              className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border text-[11px] font-bold tracking-wide"
            >
              <Sparkles className="w-3 h-3" />
              <span>{getTierLabel(tier, lang)}</span>
            </motion.div>
          )}
        </div>

        {/* Interactive animated Sanctuary Chest */}
        <motion.div
          key={`chest-shake-${shakeTick}`}
          animate={
            reducedMotion
              ? undefined
              : stage === 'BURSTING'
                ? {
                    y: [0, -24, 2, -8, 0],
                    scale: [1, 1.14, 0.94, 1.06, 1],
                    rotate: [0, -7, 7, -4, 4, 0],
                  }
                : stage === 'CRACKED'
                  ? {
                      y: [0, -10, 0],
                      rotate: [0, -6, 6, -4, 4, 0],
                      scale: [1, 1.08, 1.02],
                    }
                  : stage === 'SEALED'
                    ? { y: [0, -6, 0] }
                    : { y: 0, scale: 0.92 }
          }
          transition={
            stage === 'SEALED' && !reducedMotion
              ? { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
              : { duration: stage === 'BURSTING' ? 0.42 : 0.36, ease: [0.22, 1, 0.36, 1] }
          }
          className={stage === 'OPENED' ? '-my-2' : 'py-1'}
        >
          {isLucky ? (
            <FortuneChestSvg stage={stage} accentHex={accentHex} reducedMotion={reducedMotion} />
          ) : (
            <SanctuaryChestSvg stage={stage} accentHex={accentHex} reducedMotion={reducedMotion} />
          )}
        </motion.div>

        {/* Titles */}
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-[#FDFBF4]">
            {stage === 'OPENED'
              ? (openedTitle ?? t.winStreakChestOpenedTitle)
              : (modalTitle ?? t.winStreakChestModalTitle)}
          </h2>
          {stage !== 'OPENED' && (
            <p className="text-xs sm:text-sm text-[#D1E8DC] leading-relaxed">
              {stage === 'CRACKED'
                ? isAr
                  ? 'انفتح الختم قليلاً! اضغط مرة أخرى لكشف الجائزة!'
                  : 'The seal is cracking! Tap once more to reveal your prize!'
                : stage === 'BURSTING'
                  ? isAr
                    ? 'جاري فتح الصندوق...'
                    : 'Opening your treasure...'
                  : (modalSubtitle ?? t.winStreakChestModalSubtitle)}
            </p>
          )}
        </div>

        {/* Interactive tap-to-open cue & seal progress pips */}
        {(stage === 'SEALED' || stage === 'CRACKED') && (
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-center gap-2">
              <span
                className={`w-8 h-2 rounded-full transition-all duration-300 ${
                  stage === 'CRACKED'
                    ? 'bg-[#FDE047] shadow-[0_0_12px_rgba(253,224,71,0.8)]'
                    : 'bg-white/20'
                }`}
              />
              <span className="w-8 h-2 rounded-full bg-white/20" />
            </div>

            <motion.button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleStageTap();
              }}
              animate={reducedMotion ? undefined : { scale: [1, 1.03, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              className="w-full py-3 rounded-2xl bg-gradient-to-b from-[#FCE084] via-[#F5C451] to-[#D99D26] text-[#09291B] font-extrabold text-sm shadow-[0_12px_28px_rgba(2,18,11,0.55)] active:scale-[0.98]"
            >
              {stage === 'CRACKED'
                ? isAr
                  ? 'اضغط لكسر القفل!'
                  : 'Tap to Break the Seal!'
                : isAr
                  ? 'اضغط في أي مكان للفتح'
                  : 'Tap Anywhere to Open'}
            </motion.button>
          </div>
        )}

        {/* Reward Reveal Cards */}
        {stage === 'OPENED' && localReward && (
          <div className="space-y-3 pt-1">
            {/* Unlocked Cosmetic Spotlight */}
            {localReward.unlockedCosmeticId && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 16, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                className="rounded-2xl bg-[#071D13]/92 border border-[#F5C451]/60 p-3 flex items-center gap-3 text-start shadow-lg"
              >
                <div
                  className="w-14 h-14 rounded-xl shrink-0 border-2 shadow-inner flex items-center justify-center"
                  style={{
                    background: localReward.unlockedCosmeticBg || '#0F3D2B',
                    borderColor: localReward.unlockedCosmeticAccent || '#F5C451',
                  }}
                >
                  <Palette
                    className="w-6 h-6"
                    style={{
                      color:
                        localReward.unlockedCosmeticCategory === 'TILE'
                          ? '#0F172A'
                          : '#FDFBF4',
                      opacity: 0.9,
                    }}
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#FDE68A]">
                    {getCategoryLabel(localReward.unlockedCosmeticCategory, lang)}
                  </div>
                  <div className="text-sm font-bold text-[#FDFBF4] truncate">
                    {isAr
                      ? localReward.unlockedCosmeticNameAr
                      : localReward.unlockedCosmeticNameEn}
                  </div>
                </div>
                {onEquipCosmetic && (
                  <button
                    type="button"
                    onClick={() => handleEquipNow(localReward.unlockedCosmeticId!)}
                    disabled={equippedId === localReward.unlockedCosmeticId}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 transition-all ${
                      equippedId === localReward.unlockedCosmeticId
                        ? 'bg-[#10B981]/25 text-[#6EE7B7] border border-[#34D399]/50'
                        : 'bg-[#F5C451] text-[#09291B] hover:bg-[#FCE084] active:scale-95'
                    }`}
                  >
                    {equippedId === localReward.unlockedCosmeticId ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{isAr ? 'مُجهَّز' : 'Equipped'}</span>
                      </>
                    ) : (
                      <span>{isAr ? 'تجهيز' : 'Equip'}</span>
                    )}
                  </button>
                )}
              </motion.div>
            )}

            {/* Converted bonus note if player owns all cosmetics */}
            {localReward.bonusConvertedFromOwned && (
              <div className="text-[11px] text-[#FDE68A] font-medium">
                {isAr
                  ? 'تملك جميع المظاهر! حُوّلت الجائزة إلى خزنة جواهر أسطورية.'
                  : 'You own every cosmetic! Upgraded to a Legendary Gem Vault.'}
              </div>
            )}

            {/* Gems & Assists Loot Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, scale: 0.78, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.08, type: 'spring', stiffness: 380, damping: 22 }}
                className={`${
                  assistItems.length === 0 ? 'col-span-2' : ''
                } rounded-2xl bg-[#071F15]/92 border border-[#F5C451]/50 p-3 flex flex-col items-center justify-center gap-0.5`}
              >
                <div className="inline-flex items-center gap-1.5 text-lg font-mono-tabular font-extrabold text-[#FDE047]">
                  <Gem className="w-5 h-5" />
                  <span>+{formatLocalizedNumber(localReward.gems, lang)}</span>
                </div>
                <span className="text-[11px] font-semibold text-[#D1E8DC]">{t.gems}</span>
              </motion.div>

              {assistItems.map((item, idx) => (
                <motion.div
                  key={item.key}
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.78, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: 0.14 + idx * 0.06, type: 'spring', stiffness: 380, damping: 22 }}
                  className="rounded-2xl bg-[#071F15]/92 border border-[#34D399]/35 p-3 flex flex-col items-center justify-center gap-0.5"
                >
                  <div className="inline-flex items-center gap-1.5 text-lg font-mono-tabular font-extrabold text-[#6EE7B7]">
                    {item.icon}
                    <span>+{formatLocalizedNumber(item.count, lang)}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#D1E8DC]">{item.label}</span>
                </motion.div>
              ))}
            </div>

            {/* Action buttons */}
            <div className="space-y-2 pt-1">
              {pendingCount > 0 && onNextChest && (
                <button
                  type="button"
                  onClick={handleOpenAnother}
                  className="w-full py-2.5 rounded-2xl bg-[#114A35] hover:bg-[#165E44] border border-[#34D399]/50 text-[#FDFBF4] font-bold text-sm transition-colors"
                >
                  {isAr
                    ? `افتح الصندوق التالي (${formatLocalizedNumber(pendingCount, lang)})`
                    : `Open Next Chest (${formatLocalizedNumber(pendingCount, lang)})`}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-2xl bg-gradient-to-b from-[#FCE084] via-[#F5C451] to-[#D99D26] text-[#09291B] font-extrabold text-sm shadow-lg active:scale-[0.98]"
              >
                {t.dailyGiftContinue}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

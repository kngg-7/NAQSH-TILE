import React, { useEffect, useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  Cloud,
  Coins,
  Compass,
  Crown,
  Download,
  Eye,
  Flame,
  Gauge,
  Gem,
  Gift,
  Globe,
  Layers,
  Lightbulb,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Minus,
  Music,
  Palette,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  ScrollText,
  Shield,
  Shuffle,
  Smartphone,
  Sparkles,
  Target,
  Timer,
  Trash2,
  Trophy,
  Tv,
  Undo2,
  Upload,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import {
  formatLocalizedDate,
  formatLocalizedNumber,
  isRtlLanguage,
  Language,
  SUPPORTED_LANGUAGES,
  Translations,
} from '../data/i18n.ts';
import { BackButton } from './BackButton.tsx';
import { MonthlyChallengeCard } from './MonthlyChallengeCard.tsx';
import { PWAInstallButton } from './PWAInstallBanner.tsx';
import {
  ACHIEVEMENTS,
  getNextTaskReplacementMs,
  getRotatingTimedMissions,
  MissionDefinition,
  MissionIconKey,
  WEEKLY_MISSIONS,
} from '../data/missions.ts';
import {
  BoardPatternId,
  COSMETICS_CATALOG,
  CosmeticCategory,
  CosmeticItem,
  getCosmeticById,
  ParticleShapeId,
} from '../data/themes.ts';
import {
  isHexColorDark,
  TILE_MATERIAL_PACKS,
  TileMaterialPack,
} from '../data/tilePacks.ts';
import { TilePacksPanel } from './TilePacksModal.tsx';
import { WinStreakChestModal } from './WinStreakChestModal.tsx';
import { validateLayoutSlots } from '../engine/layouts.ts';
import {
  DifficultyTier,
  LayoutBlueprint,
  StagePlanId,
  TileFace,
} from '../engine/types.ts';
import { admobService, RewardedAdPhase } from '../store/admob.ts';
import {
  CRUSH_SFX_PACKS,
  HAPTIC_PROFILES,
  HapticProfileId,
  MUSIC_CATEGORIES,
  MUSIC_TRACKS,
  MusicCategoryId,
  normalizeMusicTrackId,
  previewHapticProfile,
  resolveMatchHapticPattern,
  soundEngine,
  SpecialTriggerSoundKind,
  TOUCH_SFX_PACKS,
  triggerSpecialEventHaptic,
} from '../store/audio.ts';
import { playBillingService } from '../store/billing.ts';
import {
  COSMETIC_AD_UNLOCK_TARGET,
  DAILY_AID_SHOP_ITEMS,
  DailyAidShopItem,
  getCosmeticUnlockPricing,
  getNextDailyGiftRemainingMs,
  getRemainingDailySpecialAllowance,
  getStreakRepairGemCost,
  isDailyGiftAvailable,
  REAL_MONEY_GEM_PACKS,
  SHOP_GIFT_BOXES,
  ShopGiftBoxItem,
  STREAK_MILESTONE_PRIZES,
  WinStreakChestReward,
  WinStreakChestTier,
} from '../store/economy.ts';
import {
  CrushSfxPackId,
  evaluateAchievementProgress,
  getCraftRankTitle,
  getMissionMetricValue,
  getStreakMilestoneInfo,
  GraphicsQuality,
  PlayerState,
  TargetFps,
  TouchSfxPackId,
  VALID_GRAPHICS_QUALITIES,
  VALID_TARGET_FPS,
} from '../store/persistence.ts';
import { GemArrangementVisual } from './GemArtwork.tsx';
import { StageGuideClip, StageGuideVideoStage } from './StageGuideVideoStage.tsx';
import { TileArtwork } from './TileArtwork.tsx';

/* ---------------- SMART STAGE GENERATOR MODAL ---------------- */
interface LevelMapModalProps {
  t: Translations;
  lang: Language;
  player: PlayerState;
  onSelectLevel: (levelNumber: number, customBlueprint?: LayoutBlueprint) => void;
  onClose: () => void;
}

export const LevelMapModal: React.FC<LevelMapModalProps> = ({
  t,
  lang,
  player,
  onSelectLevel,
  onClose,
}) => {
  const [aiPrompt, setAiPrompt] = useState('Lanterns over a geometric courtyard');
  const [aiDifficulty, setAiDifficulty] = useState<DifficultyTier>('BALANCED');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleGenerateAi = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai-layout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt, difficulty: aiDifficulty }),
      });
      const data = await res.json();
      if (!res.ok || !data?.blueprint) {
        throw new Error(data?.error || 'Smart stage generation failed');
      }
      const bp = data.blueprint as LayoutBlueprint;
      const check = validateLayoutSlots(bp.slots);
      if (!check.valid) {
        throw new Error(check.reason || 'Generated slots invalid');
      }
      onSelectLevel(player.currentLevelNumber, bp);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate smart stage');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#16181E]/95 border border-[#D4AF37]/35 flex flex-col overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.68)]"
      >
        <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex items-center gap-3">
          <BackButton
            lang={lang}
            label={t.backBtnLabel}
            onClick={onClose}
            size="sm"
            tone="neutral"
          />
          <div className="flex items-center gap-2 text-[#F5C451] min-w-0">
            <Sparkles className="w-4 h-4 shrink-0" />
            <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F4EFE4] truncate">
              {t.aiStudioTitle}
            </h2>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-[#C4BCB0] leading-relaxed">{t.aiStudioDesc}</p>

          <div className="space-y-2.5">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              maxLength={100}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1C1F26] border border-white/15 text-sm text-[#F4EFE4] focus:outline-none focus:border-[#D4AF37]"
            />
            <div className="flex flex-col sm:flex-row gap-2.5">
              <select
                value={aiDifficulty}
                onChange={(e) => setAiDifficulty(e.target.value as DifficultyTier)}
                className="flex-1 px-3 py-2.5 rounded-xl bg-[#1C1F26] border border-white/15 text-sm text-[#F4EFE4]"
              >
                <option value="SERENE">{t.difficultySerene}</option>
                <option value="BALANCED">{t.difficultyBalanced}</option>
                <option value="STRATEGIC">{t.difficultyStrategic}</option>
                <option value="MASTER">{t.difficultyMaster}</option>
              </select>
              <button
                type="button"
                onClick={handleGenerateAi}
                disabled={aiLoading}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-50 text-[#141310] font-semibold text-sm whitespace-nowrap shrink-0 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>{aiLoading ? t.generating : t.generateAiBoard}</span>
              </button>
            </div>
          </div>

          {aiError && <p className="text-xs text-[#F28B82]">{aiError}</p>}
          <p className="text-[11px] text-[#8D8578] leading-relaxed">{t.aiFallbackNote}</p>
        </div>
      </div>
    </div>
  );
};

/* ---------------- UNIFIED TILE PACKS & ORNAMENTS STORE MODAL ---------------- */
export type StoreSectionTab =
  | 'TILE_PACKS'
  | 'COSMETICS'
  | 'AIDS_GIFTS'
  | 'GEM_PACKS';
type StoreFilter = 'ALL' | CosmeticCategory;

const NEW_STORE_ITEM_IDS = new Set<string>([
  'tile_turquoise_mosaic',
  'tile_plum_velvet',
  'board_desert_oasis',
  'board_obsidian_prism',
  'effect_turquoise_ripple',
  'effect_molten_amber',
  'particle_moonlight_dust',
]);

const PREVIEW_FACE_HERON: TileFace = {
  id: 'DRAGON_G',
  suit: 'DRAGON',
  rank: 'G',
  matchGroup: 'DRAGON_G',
  labelEn: 'Emerald Heron',
  labelAr: 'مالك الحزين',
  cornerCode: 'HR',
};

const PREVIEW_FACE_LOTUS: TileFace = {
  id: 'FLOWER_1',
  suit: 'FLOWER',
  rank: 1,
  matchGroup: 'FLOWER_1',
  labelEn: 'Water Lotus',
  labelAr: 'زهرة اللوتس',
  cornerCode: 'LT',
};

const PREVIEW_FACE_OWL: TileFace = {
  id: 'CHAR_3',
  suit: 'CHARACTER',
  rank: 3,
  matchGroup: 'CHAR_3',
  labelEn: 'Night Owl',
  labelAr: 'بومة',
  cornerCode: '3A',
};

const PREVIEW_FACE_PHOENIX: TileFace = {
  id: 'DRAGON_R',
  suit: 'DRAGON',
  rank: 'R',
  matchGroup: 'DRAGON_R',
  labelEn: 'Crimson Phoenix',
  labelAr: 'طائر العنقاء',
  cornerCode: 'PX',
};

function ParticleShapeSvg({
  shape,
  color,
  size,
  angleDeg = 0,
}: {
  shape: ParticleShapeId;
  color: string;
  size: number;
  angleDeg?: number;
}) {
  if (shape === 'FIREFLY') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill={color} fillOpacity="0.22" />
        <circle cx="12" cy="12" r="5.5" fill={color} />
        <circle cx="12" cy="12" r="2.3" fill="#FFFFFF" />
      </svg>
    );
  }
  if (shape === 'CRYSTAL') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        style={{ transform: `rotate(${angleDeg}deg)` }}
        aria-hidden="true"
      >
        <polygon
          points="12,1 21,12 12,23 3,12"
          fill={color}
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeOpacity="0.7"
        />
        <polygon points="12,4 16,12 12,20 8,12" fill="#FFFFFF" fillOpacity="0.35" />
      </svg>
    );
  }
  if (shape === 'NOVA') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        style={{ transform: `rotate(${angleDeg}deg)` }}
        aria-hidden="true"
      >
        <polygon
          points="12,0.5 14.3,7.6 20.5,3.5 16.4,9.7 23.5,12 16.4,14.3 20.5,20.5 14.3,16.4 12,23.5 9.7,16.4 3.5,20.5 7.6,14.3 0.5,12 7.6,9.7 3.5,3.5 9.7,7.6"
          fill={color}
          stroke="#FFF7D6"
          strokeWidth="0.7"
        />
        <circle cx="12" cy="12" r="3" fill="#FFFFFF" />
      </svg>
    );
  }
  if (shape === 'PETAL') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        style={{ transform: `rotate(${angleDeg}deg)` }}
        aria-hidden="true"
      >
        <path
          d="M12 2 C16.5 6.5 19 11 17 16.5 C15.2 20.5 13 21.5 12 21.5 C11 21.5 8.8 20.5 7 16.5 C5 11 7.5 6.5 12 2 Z"
          fill={color}
          stroke="#FFE4F2"
          strokeWidth="1"
        />
        <path
          d="M12 6 C13.5 9.5 14 13 12 18"
          stroke="#FFFFFF"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (shape === 'LEAF') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        style={{ transform: `rotate(${angleDeg}deg)` }}
        aria-hidden="true"
      >
        <path
          d="M20 3 C11 4 5 10 4 20 C14 19 20 13 20 3 Z"
          fill={color}
          stroke="#FEF3C7"
          strokeWidth="1"
        />
        <path
          d="M6 18 L17 6"
          stroke="#FFFFFF"
          strokeOpacity="0.65"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  // SPARK (4-point crisp star)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{ transform: `rotate(${angleDeg}deg)` }}
      aria-hidden="true"
    >
      <polygon
        points="12,1 14.7,9.3 23,12 14.7,14.7 12,23 9.3,14.7 1,12 9.3,9.3"
        fill={color}
        stroke="#FFFFFF"
        strokeWidth="0.9"
        strokeOpacity="0.7"
      />
      <circle cx="12" cy="12" r="2.1" fill="#FFFFFF" />
    </svg>
  );
}

function renderParticleBurstVisual(
  shape: CosmeticItem['particleShape'] = 'SPARK',
  color: string,
  pulseKey: number,
  large = false
) {
  const safeShape: ParticleShapeId = shape ?? 'SPARK';
  const count = safeShape === 'NOVA' ? 10 : safeShape === 'FIREFLY' ? 7 : 8;
  const rx = large ? 54 : 38;
  const ry = large ? 36 : 25;
  const itemSize = large ? 22 : 16;

  return (
    <div
      key={pulseKey}
      className="relative flex items-center justify-center"
      style={{ width: large ? 154 : 118, height: large ? 112 : 84 }}
    >
      <div
        className={`rounded-full ${pulseKey > 0 ? 'animate-pulse' : ''}`}
        style={{
          width: large ? 48 : 34,
          height: large ? 48 : 34,
          background: `radial-gradient(circle, #FFFFFF 0%, ${color}75 45%, transparent 100%)`,
        }}
      />
      {Array.from({ length: count }, (_, i) => {
        const angleRad = (Math.PI * 2 * i) / count;
        const dx = Math.round(Math.cos(angleRad) * rx);
        const dy = Math.round(Math.sin(angleRad) * ry);
        const angleDeg = Math.round((angleRad * 180) / Math.PI) + 90;
        const particleColor =
          safeShape === 'FIREFLY'
            ? i % 2 === 0
              ? color
              : '#A7F3D0'
            : safeShape === 'NOVA'
              ? i % 2 === 0
                ? '#FDE047'
                : '#FB7185'
              : i % 2 === 0
                ? color
                : '#FFF7ED';
        return (
          <span
            key={i}
            className="absolute flex items-center justify-center"
            style={{
              transform: `translate3d(${dx}px, ${dy}px, 0)`,
            }}
          >
            <ParticleShapeSvg
              shape={safeShape}
              color={particleColor}
              size={i % 2 === 0 ? itemSize : Math.round(itemSize * 0.8)}
              angleDeg={safeShape === 'PETAL' || safeShape === 'LEAF' ? angleDeg : (i * 22) % 45}
            />
          </span>
        );
      })}
    </div>
  );
}

const BoardPatternSvg = React.memo(function BoardPatternSvg({
  patternId,
  accent,
}: {
  patternId?: BoardPatternId;
  accent: string;
}) {
  if (!patternId) return null;
  if (patternId === 'COMPASS') {
    return (
      <svg
        viewBox="0 0 240 160"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
        aria-hidden="true"
      >
        <circle cx="120" cy="80" r="54" fill="none" stroke={accent} strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="120" cy="80" r="34" fill="none" stroke={accent} strokeWidth="0.9" />
        <polygon points="120,18 128,72 182,80 128,88 120,142 112,88 58,80 112,72" fill="none" stroke={accent} strokeWidth="0.85" strokeOpacity="0.65" />
        <path d="M12 24 L12 10 L26 10 M214 10 L228 10 L228 24 M12 136 L12 150 L26 150 M214 150 L228 150 L228 136" fill="none" stroke="#F5C451" strokeWidth="1.5" strokeOpacity="0.7" />
      </svg>
    );
  }
  if (patternId === 'TEMPLE_CLOUDS') {
    return (
      <svg
        viewBox="0 0 240 160"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-75"
        aria-hidden="true"
      >
        <rect x="8" y="8" width="224" height="144" rx="8" fill="none" stroke="#F5C451" strokeWidth="1.5" strokeOpacity="0.65" />
        <rect x="13" y="13" width="214" height="134" rx="6" fill="none" stroke="#F5C451" strokeWidth="0.7" strokeOpacity="0.45" />
        <path d="M18 32 C28 20 40 28 46 18 M222 32 C212 20 200 28 194 18 M18 128 C28 140 40 132 46 142 M222 128 C212 140 200 132 194 142" fill="none" stroke="#F5C451" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (patternId === 'CONSTELLATION') {
    return (
      <svg
        viewBox="0 0 240 160"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-80"
        aria-hidden="true"
      >
        <ellipse cx="120" cy="80" rx="90" ry="52" fill="none" stroke="#A5B4FC" strokeWidth="0.8" strokeDasharray="2 4" />
        <polyline points="28,36 72,22 104,50 156,34 205,54" fill="none" stroke="#C7D2FE" strokeWidth="0.9" strokeOpacity="0.55" />
        <polyline points="35,126 88,110 144,132 198,118" fill="none" stroke="#C7D2FE" strokeWidth="0.9" strokeOpacity="0.55" />
        {[
          [28, 36], [72, 22], [104, 50], [156, 34], [205, 54],
          [35, 126], [88, 110], [144, 132], [198, 118],
        ].map(([x, y], idx) => (
          <circle key={idx} cx={x} cy={y} r={idx % 2 === 0 ? 2.1 : 1.5} fill="#E0E7FF" />
        ))}
      </svg>
    );
  }
  if (patternId === 'ZEN_WAVES') {
    return (
      <svg
        viewBox="0 0 240 160"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-55"
        aria-hidden="true"
      >
        <path d="M0 32 Q60 18 120 32 T240 32 M0 46 Q60 32 120 46 T240 46 M0 116 Q60 130 120 116 T240 116 M0 130 Q60 144 120 130 T240 130" fill="none" stroke={accent} strokeWidth="1" />
        <circle cx="38" cy="120" r="18" fill="none" stroke={accent} strokeWidth="0.9" strokeDasharray="4 2" />
      </svg>
    );
  }
  if (patternId === 'MARQUETRY') {
    return (
      <svg
        viewBox="0 0 240 160"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
        aria-hidden="true"
      >
        <rect x="10" y="10" width="220" height="140" rx="6" fill="none" stroke="#E2B857" strokeWidth="1.2" />
        <polygon points="120,24 148,52 176,80 148,108 120,136 92,108 64,80 92,52" fill="none" stroke="#E2B857" strokeWidth="0.85" />
        <rect x="86" y="46" width="68" height="68" fill="none" stroke="#E2B857" strokeWidth="0.85" />
      </svg>
    );
  }
  if (patternId === 'BLOSSOM') {
    return (
      <svg
        viewBox="0 0 240 160"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-75"
        aria-hidden="true"
      >
        <path d="M0 28 C44 38 72 16 105 24" fill="none" stroke="#9D6B7C" strokeWidth="1.6" />
        {[
          [32, 26], [64, 22], [198, 128], [214, 108], [46, 134],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="4.2" fill="#F9A8D4" fillOpacity="0.65" />
        ))}
      </svg>
    );
  }
  if (patternId === 'MIST_STALKS') {
    return (
      <svg
        viewBox="0 0 240 160"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-55"
        aria-hidden="true"
      >
        <line x1="22" y1="0" x2="22" y2="160" stroke={accent} strokeWidth="2.5" strokeOpacity="0.5" />
        <line x1="34" y1="0" x2="32" y2="160" stroke={accent} strokeWidth="1.5" strokeOpacity="0.4" />
        <line x1="210" y1="0" x2="210" y2="160" stroke={accent} strokeWidth="2.5" strokeOpacity="0.5" />
      </svg>
    );
  }
  // BOTANICAL
  return (
    <svg
      viewBox="0 0 240 160"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full pointer-events-none opacity-55"
      aria-hidden="true"
    >
      <circle cx="24" cy="136" r="34" fill="none" stroke="#34D399" strokeWidth="1" />
      <circle cx="216" cy="24" r="30" fill="none" stroke="#34D399" strokeWidth="1" />
    </svg>
  );
});

const MatchEffectArt = React.memo(function MatchEffectArt({
  effectId,
  color,
  pulseKey,
  large = false,
}: {
  effectId: string;
  color: string;
  pulseKey: number;
  large?: boolean;
}) {
  const size = large ? 74 : 58;
  return (
    <div
      key={`${effectId}-${pulseKey}`}
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <div
        className={`absolute inset-0 rounded-full ${pulseKey > 0 ? 'animate-pulse' : ''}`}
        style={{
          background: `radial-gradient(circle, ${color}55 0%, transparent 72%)`,
        }}
      />
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        className="relative z-10"
        aria-hidden="true"
      >
        {effectId === 'effect_jade_starburst' ? (
          <>
            <circle cx="32" cy="32" r="26" fill="none" stroke={color} strokeWidth="1.6" strokeDasharray="5 3" />
            <circle cx="32" cy="32" r="17" fill={color} fillOpacity="0.22" stroke="#A7F3D0" strokeWidth="1.5" />
            {Array.from({ length: 8 }, (_, idx) => {
              const a = (idx * Math.PI) / 4;
              const x1 = 32 + Math.cos(a) * 10;
              const y1 = 32 + Math.sin(a) * 10;
              const x2 = 32 + Math.cos(a) * 28;
              const y2 = 32 + Math.sin(a) * 28;
              return <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="1.8" strokeLinecap="round" />;
            })}
            <circle cx="32" cy="32" r="6" fill="#FFFFFF" />
          </>
        ) : effectId === 'effect_sakura_petals' ? (
          <>
            <circle cx="32" cy="32" r="24" fill="none" stroke={color} strokeWidth="1.2" strokeOpacity="0.65" />
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="32"
                cy="16"
                rx="5"
                ry="10"
                fill={color}
                fillOpacity="0.82"
                stroke="#FFE4F2"
                strokeWidth="0.9"
                transform={`rotate(${deg} 32 32)`}
              />
            ))}
            <circle cx="32" cy="32" r="5" fill="#FFF1F2" />
          </>
        ) : effectId === 'effect_jade_lightning' ? (
          <>
            <circle cx="32" cy="32" r="25" fill="none" stroke={color} strokeWidth="1.8" />
            <polyline points="35,7 22,31 33,31 27,57" fill="none" stroke="#E0F2FE" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" />
            <polyline points="12,24 27,29 19,43" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
            <polyline points="52,20 39,34 49,44" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          </>
        ) : effectId === 'effect_amethyst_halo' ? (
          <>
            <circle cx="32" cy="32" r="26" fill="none" stroke={color} strokeWidth="1.5" />
            <polygon points="32,8 56,32 32,56 8,32" fill={color} fillOpacity="0.2" stroke="#E9D5FF" strokeWidth="1.4" />
            <polygon points="32,14 50,32 32,50 14,32" fill="none" stroke={color} strokeWidth="1.2" transform="rotate(45 32 32)" />
            <circle cx="32" cy="32" r="5.5" fill="#F5F3FF" />
          </>
        ) : effectId === 'effect_solar_crimson' ? (
          <>
            <circle cx="32" cy="32" r="14" fill={color} fillOpacity="0.85" stroke="#FFE4E6" strokeWidth="1.4" />
            {Array.from({ length: 12 }, (_, idx) => (
              <polygon
                key={idx}
                points="32,3 35,14 29,14"
                fill={idx % 2 === 0 ? color : '#FDBA74'}
                transform={`rotate(${idx * 30} 32 32)`}
              />
            ))}
            <circle cx="32" cy="32" r="5.5" fill="#FFF7ED" />
          </>
        ) : (
          /* effect_gold_ember */
          <>
            <circle cx="32" cy="32" r="25" fill="none" stroke={color} strokeWidth="1.8" />
            <circle cx="32" cy="32" r="18" fill={color} fillOpacity="0.2" stroke="#FEF08A" strokeWidth="1.2" />
            <polygon points="32,14 35.5,28.5 50,32 35.5,35.5 32,50 28.5,35.5 14,32 28.5,28.5" fill="#FEF08A" />
            <circle cx="15" cy="17" r="2.2" fill="#FEF08A" />
            <circle cx="49" cy="46" r="2" fill={color} />
          </>
        )}
      </svg>
    </div>
  );
});

interface StoreCardVisualProps {
  item: CosmeticItem;
  imgBroken: boolean;
  onImgError: (itemId: string) => void;
  lang: Language;
  pulseKey?: number;
  compact?: boolean;
}

const StoreCardVisual: React.FC<StoreCardVisualProps> = React.memo(({
  item,
  imgBroken,
  onImgError,
  lang,
  pulseKey = 0,
  compact = false,
}) => {
  const accentColor = item.effectColor ?? item.previewAccent;
  const hClass = compact ? 'h-28 sm:h-36' : 'h-44';
  const hAltClass = compact ? 'h-28 sm:h-36' : 'h-40';

  if (item.category === 'TILE') {
    const faceBg = item.tileFaceBg ?? '#FDFBF4';
    const sideBg = item.tileSideBg ?? '#BAC8D0';
    const borderCol = item.tileBorderColor ?? '#E2EAEB';
    const inkCol = item.tileInkPrimary ?? '#111827';
    return (
      <div
        className={`relative ${hClass} w-full rounded-xl border border-white/10 ${compact ? 'p-2.5 gap-2.5' : 'p-4 gap-4'} flex items-center justify-center overflow-hidden`}
        style={{ background: item.boardGradient }}
      >
        {[PREVIEW_FACE_HERON, PREVIEW_FACE_LOTUS].map((face, idx) => (
          <div
            key={face.id}
            className={`relative ${compact ? 'w-12 h-[66px] sm:w-14 sm:h-[78px]' : 'w-16 h-[88px]'} rounded-xl border-[1.5px] p-1 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 ${
              idx === 0 ? '-rotate-3' : 'rotate-3'
            }`}
            style={{
              backgroundColor: faceBg,
              borderColor: borderCol,
              boxShadow: `5px 5px 0 ${sideBg}, 0 10px 20px rgba(0,0,0,0.45)`,
            }}
          >
            <div className="w-full h-full">
              <TileArtwork
                face={face}
                inkPrimary={inkCol}
                isDarkFace={isHexColorDark(faceBg)}
              />
            </div>
          </div>
        ))}
        {/* Material color swatch indicator bottom-right */}
        <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between text-[10px] text-white/75 pointer-events-none">
          <div className="inline-flex items-center gap-1 bg-black/45 px-2 py-0.5 rounded-md">
            <span className="w-2.5 h-2.5 rounded-full border border-white/40" style={{ backgroundColor: faceBg }} />
            <span className="w-2.5 h-2.5 rounded-full border border-white/40" style={{ backgroundColor: sideBg }} />
            <span className="w-2.5 h-2.5 rounded-full border border-white/40" style={{ backgroundColor: borderCol }} />
          </div>
        </div>
      </div>
    );
  }

  if (item.category === 'BOARD') {
    return (
      <div className={`${hAltClass} w-full rounded-xl border border-white/12 bg-[#081A13] p-2 flex items-center justify-center overflow-hidden`}>
        <div
          className="relative w-full h-full rounded-lg border-2 overflow-hidden flex items-center justify-center shadow-inner"
          style={{
            background: item.boardGradient,
            borderColor: `${item.previewAccent}77`,
          }}
        >
          {item.boardImage && !imgBroken && (
            <img
              src={item.boardImage}
              alt={lang === 'ar' ? item.nameAr : item.nameEn}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => onImgError(item.id)}
              className="absolute inset-0 w-full h-full object-cover opacity-85"
            />
          )}
          <BoardPatternSvg patternId={item.boardPatternId} accent={item.previewAccent} />
          {/* Two smaller tiles tucked in corner so board cloth & pattern remain clear */}
          <div className="relative z-10 flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-black/25">
            {[PREVIEW_FACE_OWL, PREVIEW_FACE_PHOENIX].map((face) => (
              <div
                key={face.id}
                className="w-8 h-10 rounded-md border border-[#E2EAEB] bg-[#FDFBF4] p-0.5 flex items-center justify-center shadow"
                style={{ boxShadow: '2px 2px 0 #94A3B8' }}
              >
                <TileArtwork face={face} inkPrimary="#111827" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (item.category === 'HOME_WALLPAPER') {
    return (
      <div className={`${hAltClass} w-full rounded-xl border border-white/12 p-2 flex items-center justify-center bg-[#071913] overflow-hidden`}>
        <div
          className="relative w-full h-full rounded-lg border border-white/15 overflow-hidden flex flex-col items-center justify-between py-2.5 px-3"
          style={{ background: item.boardGradient }}
        >
          {item.boardImage && !imgBroken && (
            <img
              src={item.boardImage}
              alt={lang === 'ar' ? item.nameAr : item.nameEn}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => onImgError(item.id)}
              className="absolute inset-0 w-full h-full object-cover opacity-95"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/60 pointer-events-none" />
          <div className="relative z-10 w-full flex items-center justify-between text-[9px] text-white/80">
            <span className="w-4 h-4 rounded bg-black/45 border border-white/20" />
            <span className="px-2 py-0.5 rounded bg-black/45 border border-white/20 font-medium">
              {lang === 'ar' ? 'الرئيسية' : 'HOME'}
            </span>
          </div>
          <div className="relative z-10 flex flex-col items-center gap-1">
            <div className="flex items-center justify-center -space-x-1.5">
              <div className="w-5 h-7 rounded bg-[#FDFBF4] p-0.5 shadow -rotate-6">
                <TileArtwork face={PREVIEW_FACE_LOTUS} inkPrimary="#111827" />
              </div>
              <div className="w-5 h-7 rounded bg-[#FDFBF4] p-0.5 shadow rotate-6">
                <TileArtwork face={PREVIEW_FACE_HERON} inkPrimary="#111827" />
              </div>
            </div>
            <div className="px-3.5 py-0.5 rounded-full bg-[#F5C451] text-[#09291B] text-[9px] font-bold shadow">
              {t_play_hint(lang)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (item.category === 'BACKGROUND') {
    return (
      <div className={`${hClass} w-full rounded-xl border border-white/10 p-2 flex items-center justify-center bg-[#090B0F] overflow-hidden`}>
        <div
          className="relative w-full h-full rounded-lg border border-white/15 overflow-hidden flex items-center justify-center"
          style={{ background: item.boardGradient }}
        >
          {item.boardImage && !imgBroken && (
            <img
              src={item.boardImage}
              alt={lang === 'ar' ? item.nameAr : item.nameEn}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => onImgError(item.id)}
              className={`absolute inset-0 w-full h-full object-cover opacity-95 ${
                item.id === 'bg_dark_moss_slate' ? 'scale-105' : ''
              }`}
            />
          )}
          <div className="relative z-10 w-24 h-16 rounded-lg border border-[#D4AF37]/75 bg-[#082218]/86 flex items-center justify-center gap-1.5 shadow-xl">
            <div className="w-6 h-8 rounded bg-[#FDFBF4] p-0.5 shadow">
              <TileArtwork face={PREVIEW_FACE_HERON} inkPrimary="#111827" />
            </div>
            <div className="w-6 h-8 rounded bg-[#FDFBF4] p-0.5 shadow">
              <TileArtwork face={PREVIEW_FACE_LOTUS} inkPrimary="#111827" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (item.category === 'MATCH_EFFECT') {
    return (
      <div
        className={`relative ${hClass} w-full rounded-xl border border-white/10 ${compact ? 'p-2' : 'p-3'} flex items-center justify-center gap-1.5 overflow-hidden`}
        style={{ background: item.boardGradient }}
      >
        <div
          className={`w-11 h-15 rounded-lg border border-[#E2EAEB] bg-[#FDFBF4] p-1 flex items-center justify-center -rotate-6 transition-transform duration-200 ${
            pulseKey > 0 ? 'scale-105' : 'group-hover:scale-105'
          }`}
          style={{
            boxShadow: `3px 3px 0 #BAC8D0, 0 0 18px ${accentColor}77`,
          }}
        >
          <TileArtwork face={PREVIEW_FACE_OWL} inkPrimary="#111827" />
        </div>
        <MatchEffectArt effectId={item.id} color={accentColor} pulseKey={pulseKey} large={false} />
        <div
          className={`w-11 h-15 rounded-lg border border-[#E2EAEB] bg-[#FDFBF4] p-1 flex items-center justify-center rotate-6 transition-transform duration-200 ${
            pulseKey > 0 ? 'scale-105' : 'group-hover:scale-105'
          }`}
          style={{
            boxShadow: `3px 3px 0 #BAC8D0, 0 0 18px ${accentColor}77`,
          }}
        >
          <TileArtwork face={PREVIEW_FACE_OWL} inkPrimary="#111827" />
        </div>
        <span className="pointer-events-none absolute bottom-2 inset-x-0 text-center text-[9px] font-semibold text-white/75 tracking-wide">
          {lang === 'ar' || lang === 'ku' ? 'اضغط للمعاينة الحية' : 'Tap to preview burst'}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative ${hClass} w-full rounded-xl border border-white/10 ${compact ? 'p-2.5' : 'p-4'} flex items-center justify-center overflow-hidden`}
      style={{ background: item.boardGradient }}
    >
      {renderParticleBurstVisual(item.particleShape, accentColor, pulseKey, false)}
      <span className="pointer-events-none absolute bottom-1.5 inset-x-0 text-center text-[9px] font-semibold text-white/75 tracking-wide">
        {lang === 'ar' || lang === 'ku' ? 'اضغط للمعاينة' : 'Tap to preview'}
      </span>
    </div>
  );
});

function t_play_hint(lang: Language) {
  return lang === 'ar' ? 'ابدأ اللعب' : 'PLAY';
}

const PREVIEW_SHARD_CLIPS = [
  'polygon(10% 5%, 92% 18%, 68% 95%, 4% 72%)',
  'polygon(18% 0%, 100% 35%, 58% 100%, 0% 62%)',
  'polygon(0% 15%, 85% 0%, 96% 82%, 22% 94%)',
  'polygon(24% 8%, 95% 28%, 48% 100%, 2% 48%)',
];

interface AnimatedPreviewStageProps {
  stageBg: CosmeticItem;
  stageBoard: CosmeticItem;
  stageTile: CosmeticItem;
  stageEffect: CosmeticItem;
  stageParticle: CosmeticItem;
  focusedCategory: CosmeticCategory;
  pulseKey: number;
  onReplay: () => void;
  compact?: boolean;
}

const AnimatedPreviewStage: React.FC<AnimatedPreviewStageProps> = ({
  stageBg,
  stageBoard,
  stageTile,
  stageEffect,
  stageParticle,
  focusedCategory,
  pulseKey,
  onReplay,
  compact = false,
}) => {
  const [bgImgError, setBgImgError] = useState(false);
  const [boardImgError, setBoardImgError] = useState(false);

  useEffect(() => {
    setBgImgError(false);
  }, [stageBg.id]);

  useEffect(() => {
    setBoardImgError(false);
  }, [stageBoard.id]);

  const tileFaceBg = stageTile.tileFaceBg ?? '#FDFBF4';
  const tileSideBg = stageTile.tileSideBg ?? '#C8BEA7';
  const tileBorderColor = stageTile.tileBorderColor ?? '#E8E1D0';
  const tileInkPrimary = stageTile.tileInkPrimary ?? '#111827';
  const effectColor = stageEffect.effectColor ?? '#F5C451';
  const particleColor = stageParticle.effectColor ?? '#FDE047';
  const particleShape: ParticleShapeId = stageParticle.particleShape ?? 'SPARK';
  const isAnimating = pulseKey > 0;
  const particleCount = particleShape === 'NOVA' ? 12 : 10;

  return (
    <div
      onClick={onReplay}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onReplay();
        }
      }}
      className={`relative w-full overflow-hidden flex items-center justify-center cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451] ${
        compact ? 'min-h-[215px] rounded-xl p-4 sm:p-5' : 'min-h-[275px] sm:min-h-[305px] p-4 sm:p-6'
      }`}
      style={{ background: stageBg.boardGradient }}
    >
      {/* Layer 1: Game Screen Wallpaper */}
      {stageBg.boardImage && !bgImgError && (
        <img
          src={stageBg.boardImage}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setBgImgError(true)}
          className={`absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none ${
            stageBg.id === 'bg_dark_moss_slate' ? 'scale-105' : ''
          }`}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/20 pointer-events-none" />

      {/* Layer 2: Framed Mahjong Board Surface */}
      <div
        className={`relative z-10 w-full max-w-md rounded-2xl border-2 overflow-hidden flex items-center justify-center shadow-[0_18px_40px_rgba(0,0,0,0.65)] ${
          compact ? 'min-h-[168px] p-4' : 'min-h-[212px] p-5'
        }`}
        style={{
          background: stageBoard.boardGradient,
          borderColor: `${stageBoard.previewAccent || '#D4AF37'}88`,
        }}
      >
        {stageBoard.boardImage && !boardImgError && (
          <img
            src={stageBoard.boardImage}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setBoardImgError(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-78 pointer-events-none"
          />
        )}
        <BoardPatternSvg
          patternId={stageBoard.boardPatternId}
          accent={stageBoard.previewAccent}
        />

        {/* Ambient flanking board tiles for depth (visible when inspecting tiles, boards, or backgrounds) */}
        {(focusedCategory === 'TILE' ||
          focusedCategory === 'BOARD' ||
          focusedCategory === 'BACKGROUND') && (
          <>
            <div
              className="hidden sm:flex absolute start-5 top-1/2 -translate-y-1/2 w-11 h-14 rounded-lg border p-1 items-center justify-center opacity-55 -rotate-6 pointer-events-none"
              style={{
                backgroundColor: tileFaceBg,
                borderColor: tileBorderColor,
                boxShadow: `3px 3px 0 ${tileSideBg}`,
              }}
            >
              <TileArtwork face={PREVIEW_FACE_OWL} inkPrimary={tileInkPrimary} />
            </div>
            <div
              className="hidden sm:flex absolute end-5 top-1/2 -translate-y-1/2 w-11 h-14 rounded-lg border p-1 items-center justify-center opacity-55 rotate-6 pointer-events-none"
              style={{
                backgroundColor: tileFaceBg,
                borderColor: tileBorderColor,
                boxShadow: `3px 3px 0 ${tileSideBg}`,
              }}
            >
              <TileArtwork face={PREVIEW_FACE_PHOENIX} inkPrimary={tileInkPrimary} />
            </div>
          </>
        )}

        {/* Layer 3: Active Tile Collision + Match Effect + Particle Burst Stage */}
        <div className="relative z-10 w-60 h-32 flex items-center justify-center pointer-events-none">
          {/* Idle / Static resting aura before first trigger */}
          {!isAnimating && (
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full opacity-55"
              style={{
                background: `radial-gradient(circle, ${effectColor}45 0%, transparent 72%)`,
              }}
            />
          )}

          {/* Active Collision Flash, Shockwaves, Match Effect Halo & Flying Particles */}
          {isAnimating && (
            <div key={`fx-${pulseKey}`} className="absolute inset-0">
              {/* Impact Core Flash */}
              <div
                className="absolute left-1/2 top-1/2 w-28 h-28 rounded-full animate-collision-flash"
                style={{
                  background: `radial-gradient(circle, #FFFFFF 0%, ${effectColor} 46%, rgba(255,255,255,0) 76%)`,
                }}
              />

              {/* Twin Expanding Shockwaves */}
              <div
                className="absolute left-1/2 top-1/2 w-20 h-20 rounded-full border-2 border-white/95 animate-shockwave-ring"
              />
              <div
                className="absolute left-1/2 top-1/2 w-14 h-14 rounded-full border-2 animate-shockwave-ring"
                style={{ borderColor: effectColor }}
              />

              {/* Effect-specific Motif Expanding Outward */}
              <div className="absolute left-1/2 top-1/2 w-24 h-24 animate-preview-effect-burst flex items-center justify-center">
                <MatchEffectArt
                  effectId={stageEffect.id}
                  color={effectColor}
                  pulseKey={pulseKey}
                  large
                />
              </div>

              {/* 8 Tile Shatter Shards */}
              {Array.from({ length: 8 }, (_, sIdx) => {
                const sa = (Math.PI * 2 * sIdx) / 8 + 0.2;
                const sd = 52 + ((sIdx * 19) % 44);
                const sx = Math.round(Math.cos(sa) * sd);
                const sy = Math.round(Math.sin(sa) * sd + 30);
                const srot = (sIdx % 2 === 0 ? 1 : -1) * (160 + sIdx * 35);
                return (
                  <div
                    key={`pshard-${sIdx}`}
                    className="absolute left-1/2 top-1/2 animate-shard-shatter will-change-transform"
                    style={
                      {
                        width: 11 + (sIdx % 3) * 3,
                        height: 12 + (sIdx % 3) * 3,
                        clipPath: PREVIEW_SHARD_CLIPS[sIdx % PREVIEW_SHARD_CLIPS.length],
                        background:
                          sIdx >= 5
                            ? effectColor
                            : `linear-gradient(155deg, #FFFFFF 0%, ${tileFaceBg} 75%, ${tileSideBg} 100%)`,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.45)',
                        '--sx0': '0px',
                        '--sy0': '0px',
                        '--sx': `${sx}px`,
                        '--sy': `${sy}px`,
                        '--srot': `${srot}deg`,
                      } as React.CSSProperties
                    }
                  />
                );
              })}

              {/* Real Flying Particle Shapes (SPARK / FIREFLY / CRYSTAL / NOVA / PETAL / LEAF) */}
              {Array.from({ length: particleCount }, (_, pIdx) => {
                const pa = (Math.PI * 2 * pIdx) / particleCount + 0.12;
                const pd =
                  particleShape === 'FIREFLY'
                    ? 56 + ((pIdx * 17) % 36)
                    : 64 + ((pIdx * 21) % 42);
                const px = Math.round(Math.cos(pa) * pd);
                const py = Math.round(
                  Math.sin(pa) * pd - (particleShape === 'FIREFLY' ? 20 : 8)
                );
                const deg = Math.round((pa * 180) / Math.PI) + 90;
                const col =
                  particleShape === 'NOVA'
                    ? pIdx % 2 === 0
                      ? particleColor
                      : '#FDE047'
                    : pIdx % 2 === 0
                      ? particleColor
                      : '#FFF7ED';
                return (
                  <div
                    key={`ppart-${pIdx}`}
                    className="absolute left-1/2 top-1/2 animate-shard-shatter will-change-transform flex items-center justify-center"
                    style={
                      {
                        width: 22,
                        height: 22,
                        '--sx0': '0px',
                        '--sy0': '0px',
                        '--sx': `${px}px`,
                        '--sy': `${py}px`,
                        '--srot':
                          particleShape === 'CRYSTAL' || particleShape === 'NOVA'
                            ? '180deg'
                            : '60deg',
                      } as React.CSSProperties
                    }
                  >
                    <ParticleShapeSvg
                      shape={particleShape}
                      color={col}
                      size={pIdx % 2 === 0 ? 19 : 15}
                      angleDeg={
                        particleShape === 'PETAL' || particleShape === 'LEAF'
                          ? deg
                          : (pIdx * 25) % 45
                      }
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Matching Pair of Sample Tiles (Slide & Collide when pulseKey > 0) */}
          <div
            key={`tiles-${pulseKey}`}
            className="relative flex items-center justify-center"
          >
            <div
              className={`w-14 h-[78px] sm:w-16 sm:h-[88px] rounded-xl border-[1.5px] p-1.5 flex items-center justify-center ${
                isAnimating ? 'animate-preview-collide-left' : '-translate-x-12 -rotate-3'
              }`}
              style={{
                backgroundColor: tileFaceBg,
                borderColor: tileBorderColor,
                boxShadow: `4px 4px 0 ${tileSideBg}, 0 10px 20px rgba(0,0,0,0.48), 0 0 16px ${effectColor}44`,
              }}
            >
              <TileArtwork
                face={
                  focusedCategory === 'MATCH_EFFECT' || focusedCategory === 'PARTICLE_EFFECT'
                    ? PREVIEW_FACE_LOTUS
                    : PREVIEW_FACE_HERON
                }
                inkPrimary={tileInkPrimary}
              />
            </div>

            <div
              className={`w-14 h-[78px] sm:w-16 sm:h-[88px] rounded-xl border-[1.5px] p-1.5 flex items-center justify-center ${
                isAnimating ? 'animate-preview-collide-right' : 'translate-x-12 rotate-3'
              }`}
              style={{
                backgroundColor: tileFaceBg,
                borderColor: tileBorderColor,
                boxShadow: `4px 4px 0 ${tileSideBg}, 0 10px 20px rgba(0,0,0,0.48), 0 0 16px ${effectColor}44`,
              }}
            >
              <TileArtwork
                face={PREVIEW_FACE_LOTUS}
                inkPrimary={tileInkPrimary}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface CosmeticDetailModalProps {
  item: CosmeticItem;
  t: Translations;
  lang: Language;
  player: PlayerState;
  isLivePreviewing: boolean;
  onToggleLivePreview: () => void;
  onPurchase: (itemId: string) => void;
  onEquip: (itemId: string) => void;
  onAdProgressCosmetic: (itemId: string, adNonce: string) => void;
  onClose: () => void;
}

const CosmeticDetailModal: React.FC<CosmeticDetailModalProps> = ({
  item,
  t,
  lang,
  player,
  isLivePreviewing,
  onToggleLivePreview,
  onPurchase,
  onEquip,
  onAdProgressCosmetic,
  onClose,
}) => {
  const [pulseKey, setPulseKey] = useState(
    item.category === 'MATCH_EFFECT' || item.category === 'PARTICLE_EFFECT' ? 1 : 0
  );
  const [adBusy, setAdBusy] = useState(false);
  const [adPhase, setAdPhase] = useState<RewardedAdPhase>('IDLE');
  const [detailNotice, setDetailNotice] = useState<{
    tone: 'ERROR' | 'SUCCESS';
    text: string;
  } | null>(null);

  useEffect(() => {
    return admobService.subscribePhase((next) => setAdPhase(next));
  }, []);

  const owned = player.economy.ownedCosmetics.includes(item.id);
  const equipped =
    player.economy.equippedBoardId === item.id ||
    player.economy.equippedHomeBackgroundId === item.id ||
    player.economy.equippedBackgroundId === item.id ||
    player.economy.equippedTileId === item.id ||
    player.economy.equippedEffectId === item.id ||
    player.economy.equippedParticleId === item.id;

  const pricing = getCosmeticUnlockPricing(item, player.economy);
  const canAfford = player.economy.gems >= pricing.remainingPrice;
  const isBrowserEnv = admobService.getEnvironment() === 'BROWSER_PREVIEW';

  // Composite live board showcase mixing equipped player choices with the inspected cosmetic
  const stageBg =
    item.category === 'BACKGROUND' || item.category === 'HOME_WALLPAPER'
      ? item
      : getCosmeticById(player.economy.equippedBackgroundId);
  const stageBoard =
    item.category === 'BOARD' ? item : getCosmeticById(player.economy.equippedBoardId);
  const stageTile =
    item.category === 'TILE' ? item : getCosmeticById(player.economy.equippedTileId);
  const stageEffect =
    item.category === 'MATCH_EFFECT'
      ? item
      : getCosmeticById(player.economy.equippedEffectId);
  const stageParticle =
    item.category === 'PARTICLE_EFFECT'
      ? item
      : getCosmeticById(player.economy.equippedParticleId);

  const categoryLabel =
    item.category === 'TILE'
      ? t.catTileDesigns
      : item.category === 'BOARD'
        ? t.catBoardThemes
        : item.category === 'HOME_WALLPAPER'
          ? t.catHomeWallpapers
          : item.category === 'BACKGROUND'
            ? t.catGameWallpapers
            : item.category === 'MATCH_EFFECT'
              ? t.catMatchEffects
              : t.catParticleEffects;

  const rarityLabel =
    item.rarity === 'LEGENDARY'
      ? t.rarityLegend
      : item.rarity === 'EPIC'
        ? t.rarityEpic
        : item.rarity === 'RARE'
          ? t.rarityRare
          : t.rarityCommon;

  const handleWatchVerifiedAd = async () => {
    if (adBusy || owned) return;
    setAdBusy(true);
    setDetailNotice(null);
    const result = await admobService.requestAndShowRewardedAd({
      kind: 'COSMETIC_AD',
      cosmeticId: item.id,
    });
    setAdBusy(false);

    if (
      result.earned &&
      result.status === 'REWARD_EARNED' &&
      result.target?.kind === 'COSMETIC_AD' &&
      result.target?.cosmeticId === item.id
    ) {
      onAdProgressCosmetic(item.id, result.nonce);
      setDetailNotice({
        tone: 'SUCCESS',
        text:
          pricing.adsWatched + 1 >= COSMETIC_AD_UNLOCK_TARGET
            ? t.unlockCelebration
            : t.adUnlockProgressMsg,
      });
      return;
    }

    setDetailNotice({
      tone: 'ERROR',
      text: lang === 'ar' ? result.messageAr : result.messageEn,
    });
  };

  const handleAttemptPurchase = () => {
    if (owned) return;
    if (!canAfford) {
      soundEngine.playBlocked();
      setDetailNotice({ tone: 'ERROR', text: t.insufficientGemsNotice });
      return;
    }
    setDetailNotice({ tone: 'SUCCESS', text: t.unlockCelebration });
    onPurchase(item.id);
  };

  const adPhaseLabel =
    adPhase === 'CHECKING'
      ? t.checkingAdStatus
      : adPhase === 'LOADING'
        ? t.adLoading
        : t.adPresentingNow;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[60] bg-black/84 flex items-center justify-center p-3 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] rounded-3xl bg-gradient-to-b from-[#112620]/98 via-[#0B1B17]/98 to-[#07120F]/99 border border-[#F5C451]/45 flex flex-col overflow-hidden shadow-[0_28px_72px_rgba(0,0,0,0.82)]"
      >
        {/* Top bar */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 bg-gradient-to-r from-[#133329]/85 via-[#0E261F]/85 to-[#133329]/85 flex items-center justify-between gap-3 shrink-0">
          <BackButton
            lang={lang}
            label={t.closePreview}
            onClick={onClose}
            tone="emerald"
            showLabel
            size="sm"
          />

          <div className="inline-flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#071913]/90 border border-[#F5C451]/45 text-xs font-mono-tabular font-bold text-[#FDE68A] inline-flex items-center gap-1.5">
              <Gem className="w-3.5 h-3.5 text-[#FDE047]" />
              {formatLocalizedNumber(player.economy.gems, lang)}
            </span>
          </div>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Large Interactive Full-Asset Showcase */}
          <div className="relative rounded-2xl border border-white/15 overflow-hidden bg-[#081A13]">
            {item.category === 'HOME_WALLPAPER' ? (
              <div
                className="relative p-6 flex flex-col items-center justify-center min-h-[220px]"
                style={{ background: stageBg.boardGradient }}
              >
                {stageBg.boardImage && (
                  <img
                    src={stageBg.boardImage}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none allow-modal-anim ${
                      !player.preferences.reducedMotion && stageBg.motionEffect === 'ROTATE_180'
                        ? 'animate-bg-rotate-180'
                        : !player.preferences.reducedMotion && stageBg.motionEffect === 'PAN_SWAY'
                          ? 'animate-bg-pan-sway'
                          : !player.preferences.reducedMotion && stageBg.motionEffect === 'BREATHE_DRIFT'
                            ? 'animate-bg-breathe-drift'
                            : ''
                    }`}
                  />
                )}
                <div className="relative z-10 w-full max-w-xs rounded-2xl border border-[#F5C451]/45 bg-[#061D15]/90 p-5 flex flex-col items-center gap-3 shadow-2xl">
                  <div className="flex items-center justify-center -space-x-2">
                    <div className="w-11 h-14 rounded-lg border border-[#E2EAEB] bg-[#FDFBF4] p-1 shadow -rotate-6">
                      <TileArtwork face={PREVIEW_FACE_LOTUS} inkPrimary="#111827" />
                    </div>
                    <div className="w-11 h-14 rounded-lg border border-[#E2EAEB] bg-[#FDFBF4] p-1 shadow rotate-6">
                      <TileArtwork face={PREVIEW_FACE_HERON} inkPrimary="#111827" />
                    </div>
                  </div>
                  <div className="font-display text-xl font-bold text-[#F4EFE4]">
                    {t.brandName}
                  </div>
                  <div className="px-6 py-1.5 rounded-full bg-gradient-to-b from-[#F9D26B] to-[#E5AF37] text-[#09291B] text-xs font-bold shadow">
                    {t.startGame}
                  </div>
                </div>
              </div>
            ) : (
              <AnimatedPreviewStage
                stageBg={stageBg}
                stageBoard={stageBoard}
                stageTile={stageTile}
                stageEffect={stageEffect}
                stageParticle={stageParticle}
                focusedCategory={item.category}
                pulseKey={pulseKey}
                compact
                onReplay={() => {
                  soundEngine.playMatch(3);
                  setPulseKey((k) => k + 1);
                }}
              />
            )}

            <div className="px-4 py-3 bg-[#0E1713] border-t border-white/10 flex flex-wrap items-center justify-center gap-2.5">
              {item.category !== 'HOME_WALLPAPER' && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMatch(3);
                    setPulseKey((k) => k + 1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1A2D24] hover:bg-[#233D31] border border-white/15 text-xs font-medium text-[#F4EFE4]"
                >
                  <Play className="w-3.5 h-3.5 text-[#F5C451]" />
                  <span>{t.triggerEffectPreview}</span>
                </button>
              )}

              {!equipped && (
                <button
                  type="button"
                  onClick={onToggleLivePreview}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    isLivePreviewing
                      ? 'bg-[#F5C451]/20 border-[#FDE047]/75 text-[#FDE047]'
                      : 'bg-[#1A2D24] hover:bg-[#233D31] border-white/15 text-[#F4EFE4]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 text-[#F5C451]" />
                  <span>{isLivePreviewing ? t.storeStopLivePreviewBtn : t.storePreviewLiveBtn}</span>
                </button>
              )}
            </div>
          </div>

          {/* Item Metadata */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-white/8 border border-white/12 text-[11px] font-semibold text-[#A7F3D0]">
                {categoryLabel}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F5C451]/18 border border-[#F5C451]/50 text-[11px] font-bold text-[#FDE047]">
                {rarityLabel}
              </span>
              {equipped ? (
                <span className="px-2.5 py-0.5 rounded-full bg-[#133A29] border border-[#34D399]/55 text-[11px] font-semibold text-[#6EE7B7]">
                  {t.equipped}
                </span>
              ) : owned ? (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/18 border border-emerald-400/40 text-[11px] font-semibold text-emerald-300">
                  {t.owned}
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-white/6 border border-white/12 text-[11px] text-[#B8D8C8]">
                  {t.availableToUnlock}
                </span>
              )}
            </div>

            <h3 className="font-display text-2xl font-bold text-[#FDFBF4]">
              {lang === 'ar' ? item.nameAr : item.nameEn}
            </h3>
            <p className="text-sm text-[#C7E2D4] leading-relaxed">
              {lang === 'ar' ? item.descAr : item.descEn}
            </p>
          </div>

          {detailNotice && (
            <div
              className={`rounded-2xl border p-3.5 text-xs flex items-start gap-2.5 ${
                detailNotice.tone === 'SUCCESS'
                  ? 'bg-[#103326] border-[#34D399]/55 text-[#A7F3D0]'
                  : 'bg-[#2B1717] border-[#EF4444]/50 text-[#FCA5A5]'
              }`}
            >
              {detailNotice.tone === 'SUCCESS' ? (
                <Check className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{detailNotice.text}</span>
            </div>
          )}

          {/* Action Area */}
          {equipped ? (
            <div className="rounded-2xl bg-[#133A29]/90 border border-[#34D399]/50 py-3 px-4 text-center text-sm font-bold text-[#6EE7B7]">
              {t.equipped}
            </div>
          ) : owned ? (
            <button
              type="button"
              onClick={() => onEquip(item.id)}
              className="w-full py-3 rounded-2xl bg-gradient-to-b from-[#FDE047] via-[#F5C451] to-[#D97706] hover:brightness-105 text-[#141310] font-bold text-sm transition"
            >
              {t.equip}
            </button>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* METHOD A: Watch 3 Verified Rewarded Ads */}
              {item.adUnlockable && (
                <div className="rounded-2xl bg-gradient-to-br from-[#142922]/95 to-[#0B1915]/98 border border-[#F5C451]/35 p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#F5C451]">
                      <span>{t.methodATitle}</span>
                      <span className="font-mono-tabular">
                        {formatLocalizedNumber(pricing.adsWatched, lang)} /{' '}
                        {formatLocalizedNumber(pricing.adsRequired, lang)}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#34D399] to-[#F5C451] transition-all duration-300"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((pricing.adsWatched / pricing.adsRequired) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={adBusy}
                    onClick={() => void handleWatchVerifiedAd()}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#134E5E]/90 hover:brightness-110 disabled:opacity-50 border border-[#67E8F9]/50 text-xs font-semibold text-[#ECFEFF] transition"
                  >
                    {adBusy ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#67E8F9]" />
                        <span>{adPhaseLabel}</span>
                      </>
                    ) : (
                      <>
                        <Tv className="w-4 h-4 text-[#67E8F9]" />
                        <span>
                          {t.watchAdProgress} ({formatLocalizedNumber(pricing.adsWatched, lang)}/
                          {formatLocalizedNumber(pricing.adsRequired, lang)})
                        </span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* METHOD B: 100 Gems with Verified-Ad Discount Formula */}
              <div className="rounded-2xl bg-gradient-to-br from-[#142922]/95 to-[#0B1915]/98 border border-white/12 p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5 text-xs">
                  <div className="font-bold text-[#FEF3C7]">{t.methodBTitle}</div>
                  <div className="flex items-center justify-between text-[#A8D5BD]">
                    <span>{t.originalPrice}</span>
                    <span
                      className={`font-mono-tabular ${
                        pricing.discountGems > 0 ? 'line-through opacity-65' : 'text-[#F4EFE4]'
                      }`}
                    >
                      {formatLocalizedNumber(pricing.originalPrice, lang)} {t.gems}
                    </span>
                  </div>
                  {pricing.discountGems > 0 && (
                    <div className="flex items-center justify-between text-[#8CE0B8]">
                      <span>{t.discountAppliedLabel}</span>
                      <span className="font-mono-tabular">
                        -{formatLocalizedNumber(pricing.discountGems, lang)} {t.gems}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-1 border-t border-white/10 font-semibold text-[#FDE047]">
                    <span>{t.discountedPrice}</span>
                    <span className="font-mono-tabular">
                      {pricing.remainingPrice === 0
                        ? t.freeWithDiscount
                        : `${formatLocalizedNumber(pricing.remainingPrice, lang)} ${t.gems}`}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={adBusy}
                  onClick={handleAttemptPurchase}
                  className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
                    pricing.remainingPrice === 0 || canAfford
                      ? 'bg-gradient-to-b from-[#FDE047] to-[#D97706] hover:brightness-105 text-[#141310]'
                      : 'bg-white/8 hover:bg-white/14 border border-white/15 text-[#D6CEC0]'
                  }`}
                >
                  {pricing.remainingPrice > 0 && !canAfford && (
                    <Lock className="w-3.5 h-3.5 text-[#F5C451]" />
                  )}
                  <Gem className="w-3.5 h-3.5" />
                  <span>
                    {pricing.remainingPrice === 0
                      ? t.unlockFreeNow
                      : `${t.unlockWithGems} · ${formatLocalizedNumber(pricing.remainingPrice, lang)} ${t.gems}`}
                  </span>
                </button>
              </div>
            </div>
          )}

          {isBrowserEnv && !owned && (
            <p className="text-[11px] text-[#8D8578] text-center leading-relaxed">
              {t.adEnvironmentBrowserNote}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

interface StoreModalProps {
  t: Translations;
  lang: Language;
  player: PlayerState;
  initialTab?: StoreSectionTab;
  inGameplayScreen?: boolean;
  previewItemId: string | null;
  onPreview: (itemId: string | null) => void;
  onTriggerPreviewEffect?: (item: CosmeticItem) => void;
  onPurchase: (itemId: string) => void;
  onEquip: (itemId: string) => void;
  onSelectSoundPack?: (
    kind: 'TOUCH' | 'CRUSH' | 'BOTH',
    touchId: TouchSfxPackId,
    crushId: CrushSfxPackId
  ) => void;
  onAdProgressCosmetic: (itemId: string, adNonce: string) => void;
  onRewardedAdGems: (adNonce: string) => void;
  onRewardedAdAssist?: (adNonce: string, assistType: 'HINT' | 'UNDO' | 'SHUFFLE') => void;
  onPurchaseDailyAid: (skuId: string) => { success: boolean; reason?: string };
  onPurchaseGemGiftBox: (giftId: string) => {
    success: boolean;
    gemsWon: number;
    item?: ShopGiftBoxItem;
    reason?: string;
  };
  onVerifiedBillingPurchase: (productId: string, txId: string) => void;
  reducedMotion?: boolean;
  onApplyTilePack?: (pack: TileMaterialPack) => void;
  onUpdateCustomColor?: (hex: string | null) => void;
  onClose: () => void;
}

const COSMETIC_CATEGORY_ORDER: CosmeticCategory[] = [
  'TILE',
  'BOARD',
  'HOME_WALLPAPER',
  'BACKGROUND',
  'MATCH_EFFECT',
  'PARTICLE_EFFECT',
];

export const StoreModal: React.FC<StoreModalProps> = ({
  t,
  lang,
  player,
  initialTab = 'TILE_PACKS',
  inGameplayScreen = false,
  previewItemId,
  onPreview,
  onTriggerPreviewEffect,
  onPurchase,
  onEquip,
  onSelectSoundPack,
  onAdProgressCosmetic,
  onRewardedAdGems,
  onRewardedAdAssist,
  onPurchaseDailyAid,
  onPurchaseGemGiftBox,
  onVerifiedBillingPurchase,
  reducedMotion = false,
  onApplyTilePack,
  onUpdateCustomColor,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<StoreSectionTab>(initialTab);
  const [filter, setFilter] = useState<StoreFilter>('ALL');
  const [previewPulseMap, setPreviewPulseMap] = useState<Record<string, number>>({});
  const [watchingGemAd, setWatchingGemAd] = useState(false);
  const [watchingAssistAd, setWatchingAssistAd] = useState<'HINT' | 'UNDO' | 'SHUFFLE' | null>(null);
  const [previewPack, setPreviewPack] = useState<TileMaterialPack | null>(null);
  const [previewPackPulse, setPreviewPackPulse] = useState(1);
  const [luckyChestState, setLuckyChestState] = useState<{
    reward: WinStreakChestReward;
    gift: ShopGiftBoxItem;
  } | null>(null);
  const [billingBusyId, setBillingBusyId] = useState<string | null>(null);
  const [storeNotice, setStoreNotice] = useState<{
    tone: 'ERROR' | 'SUCCESS';
    text: string;
  } | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const handleCardImgError = React.useCallback((id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);
  const ownedCosmeticsSet = useMemo(
    () => new Set(player.economy.ownedCosmetics),
    [player.economy.ownedCosmetics]
  );
  const groupedCosmetics = useMemo(() => {
    const map = new Map<CosmeticCategory, CosmeticItem[]>();
    for (const cat of COSMETIC_CATEGORY_ORDER) {
      map.set(
        cat,
        COSMETICS_CATALOG.filter((c) => c.category === cat)
      );
    }
    return map;
  }, []);
  const [detailItemId, setDetailItemId] = useState<string | null>(null);
  const [heroBurstKey, setHeroBurstKey] = useState(0);
  const [livePulseKey, setLivePulseKey] = useState(0);
  const [shopPreviewEnabled, setShopPreviewEnabled] = useState(false);
  const [selectedShopBgId, setSelectedShopBgId] = useState<string>(
    () =>
      player.economy.equippedBackgroundId ||
      player.economy.equippedHomeBackgroundId ||
      'bg_emerald_canopy'
  );
  const [selectedShopBoardId, setSelectedShopBoardId] = useState<string>(
    () => player.economy.equippedBoardId || 'board_emerald_botanical'
  );

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const detailItem = detailItemId ? getCosmeticById(detailItemId) : null;
  const livePreviewItem = previewItemId ? getCosmeticById(previewItemId) : null;
  const activeShopBgItem = getCosmeticById(selectedShopBgId);
  const activeShopBoardItem = getCosmeticById(selectedShopBoardId);
  const isBrowserEnv = admobService.getEnvironment() === 'BROWSER_PREVIEW';
  const isBillingBrowserEnv = playBillingService.getEnvironment() === 'BROWSER_PREVIEW';

  const triggerPreviewRef = React.useRef(onTriggerPreviewEffect);
  triggerPreviewRef.current = onTriggerPreviewEffect;

  useEffect(() => {
    if (!previewItemId) return;
    const item = getCosmeticById(previewItemId);
    if (
      item.category === 'MATCH_EFFECT' ||
      item.category === 'PARTICLE_EFFECT'
    ) {
      if (inGameplayScreen) {
        triggerPreviewRef.current?.(item);
      } else {
        setLivePulseKey((k) => k + 1);
      }
    } else {
      setLivePulseKey(0);
    }
  }, [inGameplayScreen, previewItemId]);

  useEffect(() => {
    if (!storeNotice) return;
    const timer = window.setTimeout(() => setStoreNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [storeNotice]);

  const isEquipped = (item: CosmeticItem) =>
    player.economy.equippedBoardId === item.id ||
    player.economy.equippedHomeBackgroundId === item.id ||
    player.economy.equippedBackgroundId === item.id ||
    player.economy.equippedTileId === item.id ||
    player.economy.equippedEffectId === item.id ||
    player.economy.equippedParticleId === item.id;

  const rarityText = (r: CosmeticItem['rarity']) => {
    if (r === 'RARE') return t.rarityRare;
    if (r === 'EPIC') return t.rarityEpic;
    if (r === 'LEGENDARY') return t.rarityLegend;
    return t.rarityCommon;
  };

  const categoryBadgeText = (c: CosmeticCategory) => {
    switch (c) {
      case 'TILE':
        return t.catTileDesigns;
      case 'BOARD':
        return t.catBoardThemes;
      case 'HOME_WALLPAPER':
        return t.catHomeWallpapers;
      case 'BACKGROUND':
        return t.catGameWallpapers;
      case 'MATCH_EFFECT':
        return t.catMatchEffects;
      case 'PARTICLE_EFFECT':
        return t.catParticleEffects;
    }
  };

  const categorySectionDesc = (c: CosmeticCategory) => {
    switch (c) {
      case 'TILE':
        return t.storeSectionTilesDesc;
      case 'BOARD':
        return t.storeSectionBoardsDesc;
      case 'HOME_WALLPAPER':
        return t.storeSectionHomeBgDesc;
      case 'BACKGROUND':
        return t.storeSectionGameBgDesc;
      case 'MATCH_EFFECT':
        return t.storeSectionMatchFxDesc;
      case 'PARTICLE_EFFECT':
        return t.storeSectionParticlesDesc;
    }
  };

  const handleWatchRewardedGems = async () => {
    if (watchingGemAd) return;
    setWatchingGemAd(true);
    setStoreNotice(null);
    const result = await admobService.requestAndShowRewardedAd({
      kind: 'STORE_GEMS',
    });
    setWatchingGemAd(false);

    if (
      result.earned &&
      result.status === 'REWARD_EARNED' &&
      result.target?.kind === 'STORE_GEMS'
    ) {
      onRewardedAdGems(result.nonce);
      setStoreNotice({
        tone: 'SUCCESS',
        text: `${t.adVerifiedBanner} (+6 ${t.gems})`,
      });
      return;
    }

    setStoreNotice({
      tone: 'ERROR',
      text: lang === 'ar' ? result.messageAr : result.messageEn,
    });
  };

  const handleWatchRewardedAssist = async (assistType: 'HINT' | 'UNDO' | 'SHUFFLE') => {
    if (watchingAssistAd || watchingGemAd || !onRewardedAdAssist) return;
    setWatchingAssistAd(assistType);
    setStoreNotice(null);
    const result = await admobService.requestAndShowRewardedAd({
      kind: 'ASSIST_REFILL',
      assistType,
    });
    setWatchingAssistAd(null);

    if (
      result.earned &&
      result.status === 'REWARD_EARNED' &&
      result.target?.kind === 'ASSIST_REFILL' &&
      result.target?.assistType === assistType
    ) {
      onRewardedAdAssist(result.nonce, assistType);
      const assistName =
        assistType === 'HINT' ? t.hint : assistType === 'UNDO' ? t.undo : t.shuffle;
      setStoreNotice({
        tone: 'SUCCESS',
        text: `${t.adVerifiedBanner} (+1 ${assistName})`,
      });
      return;
    }

    setStoreNotice({
      tone: 'ERROR',
      text: lang === 'ar' ? result.messageAr : result.messageEn,
    });
  };

  const handleQuickPurchase = (item: CosmeticItem) => {
    const pricing = getCosmeticUnlockPricing(item, player.economy);
    if (player.economy.gems < pricing.remainingPrice) {
      soundEngine.playBlocked();
      setStoreNotice({ tone: 'ERROR', text: t.insufficientGemsNotice });
      return;
    }
    setStoreNotice({ tone: 'SUCCESS', text: t.unlockCelebration });
    onPurchase(item.id);
  };

  const handleBuyDailyAid = (aid: DailyAidShopItem) => {
    if (player.economy.gems < aid.priceGems) {
      soundEngine.playBlocked();
      setStoreNotice({ tone: 'ERROR', text: t.insufficientGemsNotice });
      return;
    }
    const res = onPurchaseDailyAid(aid.id);
    if (res.success) {
      soundEngine.playGemDrop();
      setStoreNotice({ tone: 'SUCCESS', text: t.aidRefillPurchased });
    } else {
      soundEngine.playBlocked();
      setStoreNotice({ tone: 'ERROR', text: res.reason || t.insufficientGemsNotice });
    }
  };

  const handleBuyGemGift = (gift: ShopGiftBoxItem) => {
    if (gift.currency === 'GEMS') {
      if (player.economy.gems < (gift.priceGems ?? 0)) {
        soundEngine.playBlocked();
        setStoreNotice({ tone: 'ERROR', text: t.insufficientGemsNotice });
        return;
      }
      const res = onPurchaseGemGiftBox(gift.id);
      if (res.success) {
        if (gift.isMysteryGemRoll) {
          soundEngine.playButtonTap();
          const tier: WinStreakChestTier =
            res.gemsWon >= 65 ? 'LEGENDARY' : res.gemsWon >= 55 ? 'EPIC' : 'RARE';
          setStoreNotice(null);
          setLuckyChestState({
            gift,
            reward: {
              id: `lucky_${gift.id}_${Date.now()}`,
              tier,
              kind: 'GEMS_JACKPOT',
              gems: res.gemsWon,
              hints: gift.hints,
              undos: gift.undos,
              shuffles: gift.shuffles,
            },
          });
          return;
        }
        soundEngine.playGemDrop();
        setStoreNotice({
          tone: 'SUCCESS',
          text:
            res.gemsWon > 0
              ? `${t.giftBoxOpened} (+${formatLocalizedNumber(res.gemsWon, lang)} ${t.gems})`
              : t.giftBoxOpened,
        });
      } else {
        soundEngine.playBlocked();
        setStoreNotice({ tone: 'ERROR', text: res.reason || t.insufficientGemsNotice });
      }
      return;
    }
    if (gift.productId) {
      void handleStartRealMoneyPurchase(gift.productId, gift.id);
    }
  };

  const handleStartRealMoneyPurchase = async (productId: string, busyKey: string) => {
    if (billingBusyId) return;
    setBillingBusyId(busyKey);
    setStoreNotice(null);
    const outcome = await playBillingService.purchaseProduct(productId);
    setBillingBusyId(null);

    if (outcome.purchased) {
      soundEngine.playGemDrop();
      onVerifiedBillingPurchase(outcome.productId, outcome.transactionId);
      setStoreNotice({
        tone: 'SUCCESS',
        text: lang === 'ar' ? outcome.messageAr : outcome.messageEn,
      });
      return;
    }

    soundEngine.playBlocked();
    setStoreNotice({
      tone: 'ERROR',
      text: lang === 'ar' ? outcome.messageAr : outcome.messageEn,
    });
  };

  // LIVE PREVIEW MODE:
  // 1) Home Wallpaper from Home Screen or any item during active Gameplay -> slim non-intrusive bottom bar (zero top overlap)
  // 2) Tile / Board / Game Wallpaper / Match Effect / Particle Effect from Home Screen -> centered clean Sanctuary Table Showcase Modal with real tile collision + burst physics
  if (livePreviewItem) {
    const owned = player.economy.ownedCosmetics.includes(livePreviewItem.id);
    const equipped = isEquipped(livePreviewItem);
    const pricing = getCosmeticUnlockPricing(livePreviewItem, player.economy);
    const canAfford = player.economy.gems >= pricing.remainingPrice;
    const isEffectCategory =
      livePreviewItem.category === 'MATCH_EFFECT' ||
      livePreviewItem.category === 'PARTICLE_EFFECT' ||
      livePreviewItem.category === 'TILE';
    const useCenteredTablePreview =
      !inGameplayScreen && livePreviewItem.category !== 'HOME_WALLPAPER';

    const previewBg =
      livePreviewItem.category === 'BACKGROUND'
        ? livePreviewItem
        : getCosmeticById(player.economy.equippedBackgroundId);
    const previewBoard =
      livePreviewItem.category === 'BOARD'
        ? livePreviewItem
        : getCosmeticById(player.economy.equippedBoardId);
    const previewTile =
      livePreviewItem.category === 'TILE'
        ? livePreviewItem
        : getCosmeticById(player.economy.equippedTileId);
    const previewEffect =
      livePreviewItem.category === 'MATCH_EFFECT'
        ? livePreviewItem
        : getCosmeticById(player.economy.equippedEffectId);
    const previewParticle =
      livePreviewItem.category === 'PARTICLE_EFFECT'
        ? livePreviewItem
        : getCosmeticById(player.economy.equippedParticleId);

    const handleTriggerReplay = () => {
      soundEngine.unlock();
      soundEngine.playMatch(3);
      if (inGameplayScreen) {
        onTriggerPreviewEffect?.(livePreviewItem);
      } else {
        setLivePulseKey((k) => k + 1);
      }
    };

    const actionControls = (
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {isEffectCategory && (
          <button
            type="button"
            onClick={handleTriggerReplay}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#163829] hover:bg-[#1E4A36] border border-[#34D399]/35 text-xs font-semibold text-[#F4EFE4] transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 text-[#F5C451]" />
            <span>{t.triggerEffectPreview}</span>
          </button>
        )}

        {equipped ? (
          <span className="px-3.5 py-2 rounded-xl bg-[#1A2822] border border-[#2E8B6E]/45 text-xs font-semibold text-[#8CE0B8] whitespace-nowrap">
            {t.equipped}
          </span>
        ) : owned ? (
          <button
            type="button"
            onClick={() => {
              onEquip(livePreviewItem.id);
              onPreview(null);
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-b from-[#FDE047] to-[#D97706] hover:brightness-105 text-xs font-bold text-[#141310] transition-all whitespace-nowrap"
          >
            {t.equip}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleQuickPurchase(livePreviewItem)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              pricing.remainingPrice === 0 || canAfford
                ? 'bg-gradient-to-b from-[#FDE047] to-[#D97706] hover:brightness-105 text-[#141310]'
                : 'bg-white/10 border border-white/15 text-[#D6CEC0]'
            }`}
          >
            <Gem className="w-3.5 h-3.5" />
            <span>
              {pricing.remainingPrice === 0
                ? t.unlockFreeNow
                : `${formatLocalizedNumber(pricing.remainingPrice, lang)} ${t.gems}`}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onPreview(null)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-semibold text-[#F4EFE4] transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t.storeBackToStore}</span>
        </button>
      </div>
    );

    if (useCenteredTablePreview) {
      return (
        <div
          onClick={() => onPreview(null)}
          className="fixed inset-0 z-50 bg-black/84 flex items-center justify-center p-3 sm:p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl bg-gradient-to-b from-[#112620]/98 via-[#0B1B17]/98 to-[#07120F]/99 border border-[#F5C451]/45 shadow-[0_24px_64px_rgba(0,0,0,0.78)] overflow-hidden flex flex-col"
          >
            {/* Clean Modal Header */}
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-[#F5C451] truncate">
                  {categoryBadgeText(livePreviewItem.category)} · {t.storePreviewingBanner}
                </div>
                <h3 className="font-display text-lg sm:text-xl font-semibold text-[#FDFBF4] truncate">
                  {lang === 'ar' ? livePreviewItem.nameAr : livePreviewItem.nameEn}
                </h3>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-mono-tabular font-semibold text-[#F5C451]">
                  <Gem className="w-3.5 h-3.5" />
                  <span>{formatLocalizedNumber(player.economy.gems, lang)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onPreview(null)}
                  aria-label={t.storeBackToStore}
                  className="w-9 h-9 rounded-lg hover:bg-white/10 inline-flex items-center justify-center text-[#C4BCB0]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Real Full-Width Interactive Table & Animated Collision Stage */}
            <AnimatedPreviewStage
              stageBg={previewBg}
              stageBoard={previewBoard}
              stageTile={previewTile}
              stageEffect={previewEffect}
              stageParticle={previewParticle}
              focusedCategory={livePreviewItem.category}
              pulseKey={livePulseKey}
              onReplay={handleTriggerReplay}
            />

            {/* Description + Footer Controls */}
            <div className="px-5 py-4 bg-[#081912] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#B4DEC7] leading-relaxed sm:max-w-[230px]">
                {lang === 'ar' ? livePreviewItem.descAr : livePreviewItem.descEn}
              </p>
              {actionControls}
            </div>
          </div>
        </div>
      );
    }

    // Slim bottom-only control bar for HOME_WALLPAPER (full Home backdrop visible) or active Gameplay Board
    return (
      <div className="fixed inset-x-0 bottom-0 z-50 pointer-events-none p-4 pb-5 flex justify-center">
        <div className="pointer-events-auto w-full max-w-2xl rounded-2xl bg-[#0B1B17]/97 border border-[#F5C451]/45 p-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3 shadow-2xl">
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-[#F5C451]">
              {categoryBadgeText(livePreviewItem.category)} · {t.storePreviewingBanner}
            </div>
            <div className="text-sm font-semibold text-[#F4EFE4] truncate">
              {lang === 'ar' ? livePreviewItem.nameAr : livePreviewItem.nameEn}
            </div>
          </div>
          {actionControls}
        </div>
      </div>
    );
  }

  const renderCosmeticCard = (item: CosmeticItem) => {
    const owned = ownedCosmeticsSet.has(item.id);
    const equipped = isEquipped(item);
    const pricing = getCosmeticUnlockPricing(item, player.economy);
    const canAfford = player.economy.gems >= pricing.remainingPrice;
    const imgBroken = Boolean(failedImages[item.id]);

    const isShopBgCategory =
      item.category === 'BACKGROUND' || item.category === 'HOME_WALLPAPER';
    const isShopBoardCategory = item.category === 'BOARD';
    const isShopOverlayCategory = isShopBgCategory || isShopBoardCategory;
    const isSelectedForShopOverlay =
      shopPreviewEnabled &&
      ((isShopBgCategory && selectedShopBgId === item.id) ||
        (isShopBoardCategory && selectedShopBoardId === item.id));

    const selectForShopOverlay = (enableOverlay: boolean) => {
      if (isShopBgCategory) setSelectedShopBgId(item.id);
      if (isShopBoardCategory) setSelectedShopBoardId(item.id);
      if (enableOverlay) setShopPreviewEnabled(true);
    };

    return (
      <div
        key={item.id}
        className={`store-card-cv group rounded-2xl border p-2.5 sm:p-3 flex flex-col justify-between gap-2 transition-colors duration-150 ${
          isSelectedForShopOverlay
            ? 'bg-gradient-to-br from-[#F5C451]/18 via-[#14372B]/92 to-[#0B221B]/96 border-[#FDE047] ring-1 ring-[#FDE047]/60'
            : equipped
              ? 'bg-gradient-to-br from-[#F5C451]/16 via-[#14372B]/90 to-[#0B221B]/95 border-[#FDE047]/75'
              : 'bg-gradient-to-br from-[#142922]/90 to-[#0B1915]/94 hover:from-[#1B382F]/95 border-white/12 hover:border-[#34D399]/50'
        }`}
      >
        {/* Minimalist Top Bar: Rarity / NEW + Status or Price */}
        <div className="flex items-center justify-between gap-1 text-[10px] px-0.5 min-w-0">
          <span className="inline-flex items-center gap-1 min-w-0">
            <span className="text-[#A8D5BD] font-semibold truncate">
              {rarityText(item.rarity)}
            </span>
            {NEW_STORE_ITEM_IDS.has(item.id) && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#10B981]/25 border border-[#34D399]/60 text-[8px] font-extrabold text-[#6EE7B7] shrink-0 leading-none">
                {lang === 'ar' || lang === 'ku' ? 'جديد' : 'NEW'}
              </span>
            )}
          </span>
          {equipped ? (
            <span className="px-1.5 py-0.5 rounded-full bg-[#F5C451]/18 border border-[#F5C451]/50 text-[9px] font-bold text-[#FDE047] shrink-0">
              {t.equipped}
            </span>
          ) : owned ? (
            <span className="px-1.5 py-0.5 rounded-full bg-white/8 text-[9px] font-semibold text-[#A7F3D0] shrink-0">
              {t.owned}
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5 font-mono-tabular text-[#FDE68A] font-bold shrink-0">
              <Gem className="w-2.5 h-2.5 text-[#FDE047]" />
              {pricing.remainingPrice === 0
                ? t.freeWithDiscount
                : formatLocalizedNumber(pricing.remainingPrice, lang)}
            </span>
          )}
        </div>

        {/* Clickable Artwork -> Updates Live Shop Overlay / Triggers Burst Preview / Opens Details */}
        <button
          type="button"
          onClick={() => {
            if (item.category === 'MATCH_EFFECT' || item.category === 'PARTICLE_EFFECT') {
              soundEngine.unlock();
              soundEngine.playStarPop(2);
              setPreviewPulseMap((prev) => ({
                ...prev,
                [item.id]: (prev[item.id] ?? 0) + 1,
              }));
            } else if (isShopOverlayCategory && shopPreviewEnabled) {
              soundEngine.playButtonTap();
              selectForShopOverlay(true);
            } else {
              setDetailItemId(item.id);
            }
          }}
          onMouseEnter={() => {
            if (
              (item.category === 'MATCH_EFFECT' || item.category === 'PARTICLE_EFFECT') &&
              typeof window !== 'undefined' &&
              window.matchMedia?.('(hover: hover)').matches
            ) {
              setPreviewPulseMap((prev) => ({
                ...prev,
                [item.id]: (prev[item.id] ?? 0) + 1,
              }));
            }
          }}
          className="text-start focus:outline-none"
          aria-label={`${t.inspectDesign}: ${lang === 'ar' ? item.nameAr : item.nameEn}`}
        >
          <StoreCardVisual
            item={item}
            imgBroken={imgBroken}
            onImgError={handleCardImgError}
            lang={lang}
            pulseKey={previewPulseMap[item.id] ?? 0}
            compact
          />
        </button>

        {/* Clean Single-Line Title (full description lives in Inspect modal) */}
        <button
          type="button"
          onClick={() => {
            if (isShopOverlayCategory && shopPreviewEnabled) {
              soundEngine.playButtonTap();
              selectForShopOverlay(true);
            } else {
              setDetailItemId(item.id);
            }
          }}
          className="text-start font-bold text-xs sm:text-[13px] text-[#FDFBF4] hover:text-[#FDE047] transition-colors truncate px-0.5 w-full"
        >
          {lang === 'ar' ? item.nameAr : item.nameEn}
        </button>

        {/* Slim Ad Progress Bar if unowned */}
        {!owned && item.adUnlockable && (
          <div className="flex items-center gap-1.5 px-0.5">
            <div className="flex-1 h-1 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#34D399] to-[#F5C451] transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((pricing.adsWatched / pricing.adsRequired) * 100)
                  )}%`,
                }}
              />
            </div>
            <span className="text-[9px] font-mono-tabular text-[#6EE7B7] shrink-0">
              {formatLocalizedNumber(pricing.adsWatched, lang)}/{formatLocalizedNumber(pricing.adsRequired, lang)}
            </span>
          </div>
        )}

        {/* One-Hand-Friendly Compact Footer */}
        <div className="flex items-center gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={() => {
              setDetailItemId(null);
              if (isShopOverlayCategory) {
                soundEngine.playButtonTap();
                selectForShopOverlay(true);
              } else {
                onPreview(item.id);
              }
            }}
            className={`w-8 h-8 sm:w-auto sm:px-2.5 rounded-xl inline-flex items-center justify-center gap-1 text-[10px] font-semibold transition-colors shrink-0 ${
              isSelectedForShopOverlay
                ? 'bg-[#F5C451]/22 border border-[#FDE047] text-[#FDE047]'
                : 'bg-white/8 hover:bg-white/14 border border-white/12 text-[#D1FAE5]'
            }`}
            title={t.storePreviewLiveBtn}
            aria-label={t.storePreviewLiveBtn}
          >
            <Eye className="w-3.5 h-3.5 text-[#FDE047]" />
            <span className="hidden sm:inline">{t.storePreviewLiveBtn}</span>
          </button>

          {equipped ? (
            <span className="flex-1 h-8 inline-flex items-center justify-center gap-1 rounded-xl bg-[#133A29] border border-[#34D399]/50 text-[10px] sm:text-[11px] font-bold text-[#6EE7B7]">
              <Check className="w-3.5 h-3.5 stroke-[2.8]" />
              <span>{t.equipped}</span>
            </span>
          ) : owned ? (
            <button
              type="button"
              onClick={() => onEquip(item.id)}
              className="flex-1 h-8 rounded-xl bg-gradient-to-b from-[#FDE047] to-[#D97706] hover:brightness-105 text-[10px] sm:text-[11px] font-bold text-[#141310] transition"
            >
              {t.equip}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleQuickPurchase(item)}
              className={`flex-1 h-8 inline-flex items-center justify-center gap-1 px-2 rounded-xl text-[10px] sm:text-[11px] font-bold transition whitespace-nowrap ${
                pricing.remainingPrice === 0 || canAfford
                  ? 'bg-gradient-to-b from-[#FDE047] to-[#D97706] hover:brightness-105 text-[#141310]'
                  : 'bg-white/8 hover:bg-white/14 border border-white/15 text-[#D1FAE5]'
              }`}
            >
              {pricing.remainingPrice > 0 && !canAfford && (
                <Lock className="w-3 h-3 text-[#FDE047]" />
              )}
              <span>
                {pricing.remainingPrice === 0
                  ? t.unlockFreeNow
                  : formatLocalizedNumber(pricing.remainingPrice, lang)}
              </span>
            </button>
          )}
        </div>
      </div>
    );
  };

  const equippedSummaryChips: { category: CosmeticCategory; item: CosmeticItem }[] = [
    { category: 'TILE', item: getCosmeticById(player.economy.equippedTileId) },
    { category: 'BOARD', item: getCosmeticById(player.economy.equippedBoardId) },
    {
      category: 'HOME_WALLPAPER',
      item: getCosmeticById(
        player.economy.equippedHomeBackgroundId || 'home_bg_bamboo_habitat'
      ),
    },
    {
      category: 'BACKGROUND',
      item: getCosmeticById(player.economy.equippedBackgroundId),
    },
    { category: 'MATCH_EFFECT', item: getCosmeticById(player.economy.equippedEffectId) },
    {
      category: 'PARTICLE_EFFECT',
      item: getCosmeticById(player.economy.equippedParticleId),
    },
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-5 overflow-hidden"
      style={
        shopPreviewEnabled && activeTab === 'COSMETICS'
          ? { background: activeShopBgItem.boardGradient }
          : undefined
      }
    >
      {/* Real-Time Full-Backdrop Selected Background Overlay */}
      {shopPreviewEnabled && activeTab === 'COSMETICS' && activeShopBgItem.boardImage && (
        <div
          aria-hidden="true"
          className="fixed inset-0 overflow-hidden pointer-events-none"
        >
          <img
            decoding="async"
            loading="lazy"
            src={activeShopBgItem.boardImage}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-black/35" />
        </div>
      )}

      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className={`relative z-10 w-full max-w-2xl max-h-[90vh] rounded-3xl border flex flex-col overflow-hidden shadow-[0_24px_56px_rgba(0,0,0,0.78)] transition-colors ${
          shopPreviewEnabled && activeTab === 'COSMETICS'
            ? 'bg-[#0B1B17]/90'
            : 'bg-gradient-to-b from-[#112620]/98 via-[#0B1B17]/98 to-[#07120F]/99 border-[#F5C451]/45'
        }`}
        style={
          shopPreviewEnabled && activeTab === 'COSMETICS'
            ? {
                borderColor: `${activeShopBoardItem.previewAccent}AA`,
                boxShadow: `0 24px 64px rgba(0,0,0,0.75), inset 0 0 0 1px ${activeShopBoardItem.previewAccent}33`,
              }
            : undefined
        }
      >
        {/* Real-Time Overlaid Background + Board Theme Layer Inside the Shop Itself */}
        {shopPreviewEnabled && activeTab === 'COSMETICS' && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none overflow-hidden"
            style={{ background: activeShopBgItem.boardGradient }}
          >
            {activeShopBgItem.boardImage && (
              <img
                decoding="async"
                loading="lazy"
                src={activeShopBgItem.boardImage}
                alt=""
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-40"
              />
            )}
            <div
              className="absolute inset-3 sm:inset-5 rounded-2xl border-2 overflow-hidden opacity-70"
              style={{
                background: activeShopBoardItem.boardGradient,
                borderColor: `${activeShopBoardItem.previewAccent}77`,
              }}
            >
              {activeShopBoardItem.boardImage && (
                <img
                  decoding="async"
                  loading="lazy"
                  src={activeShopBoardItem.boardImage}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
              )}
              <BoardPatternSvg
                patternId={activeShopBoardItem.boardPatternId}
                accent={activeShopBoardItem.previewAccent}
              />
            </div>
            <div className="absolute inset-0 bg-[#071913]/60" />
          </div>
        )}

        {/* Standardized Header matching TilePacksModal exactly */}
        <header className="relative z-10 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-gradient-to-r from-[#133329]/85 via-[#0E261F]/85 to-[#133329]/85 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <BackButton
              lang={lang}
              label={t.backBtnLabel}
              onClick={onClose}
              tone="emerald"
            />
            <div className="w-10 h-10 rounded-full bg-gradient-to-b from-[#9333EA]/45 to-[#581C87]/75 border border-[#E879F9]/60 text-[#F5D0FE] inline-flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(232,121,249,0.28),inset_0_1.5px_0_rgba(255,255,255,0.3)]">
              <Palette className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#FDFBF4] truncate">
                {activeTab === 'TILE_PACKS' ? t.tilePacksTitle : t.store}
              </h2>
              <p className="text-[11px] text-[#A8D5BD] truncate">
                {activeTab === 'TILE_PACKS'
                  ? t.tilePacksSubtitle
                  : shopPreviewEnabled && activeTab === 'COSMETICS'
                    ? `${t.storeShopPreviewBg}: ${lang === 'ar' ? activeShopBgItem.nameAr : activeShopBgItem.nameEn}`
                    : isBrowserEnv
                      ? t.adEnvironmentBrowserNote
                      : t.adEnvironmentAndroidNote}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#071913]/90 border border-[#F5C451]/45 text-xs sm:text-sm font-mono-tabular font-bold text-[#FDE68A] shrink-0">
            <Gem className="w-4 h-4 text-[#FDE047]" />
            {formatLocalizedNumber(player.economy.gems, lang)}
          </span>
        </header>

        {/* Unified Always-Visible Tab Navigation (Tile Packs + Store Sections) */}
        <nav
          aria-label={t.store}
          className="relative z-10 px-3.5 sm:px-5 py-2.5 border-b border-[#34D399]/20 bg-[#081A14] grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0"
        >
          {(
            [
              { id: 'TILE_PACKS' as const, label: t.settingsTabTilePacks, icon: Layers },
              { id: 'COSMETICS' as const, label: t.storeTabCosmetics, icon: Palette },
              { id: 'AIDS_GIFTS' as const, label: t.storeTabAidsGifts, icon: Gift },
              { id: 'GEM_PACKS' as const, label: t.storeTabGemPacks, icon: Gem },
            ]
          ).map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playButtonTap();
                  setActiveTab(tab.id);
                }}
                className={`min-h-[44px] sm:min-h-[46px] px-2.5 py-2 rounded-xl flex items-center justify-center gap-2 text-center text-[13px] sm:text-[13.5px] font-extrabold leading-tight transition border ${
                  selected
                    ? 'bg-gradient-to-b from-[#FDE047] via-[#F5C451] to-[#D97706] border-[#FEF08A] text-[#11130F] shadow-[0_4px_14px_rgba(245,196,81,0.3)]'
                    : 'bg-[#123127] hover:bg-[#194235] border-[#34D399]/28 hover:border-[#F5C451]/45 text-[#EEFBF4]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${selected ? 'text-[#11130F]' : 'text-[#FDE047]'}`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sub-filter bar + Live Preview & Ad Gems toolbar when browsing Cosmetics */}
        {activeTab === 'COSMETICS' && (
          <div className="relative z-10 px-3.5 sm:px-5 py-2.5 border-b border-white/12 bg-[#0C211A] space-y-2 shrink-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs font-semibold text-[#C6E8D5] flex-1 min-w-[140px]">
                {filter === 'ALL' ? t.storeTapCardHint : categorySectionDesc(filter)}
              </p>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  role="switch"
                  aria-checked={shopPreviewEnabled}
                  onClick={() => {
                    soundEngine.playButtonTap();
                    setShopPreviewEnabled((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition whitespace-nowrap ${
                    shopPreviewEnabled
                      ? 'bg-gradient-to-b from-[#FDE047] to-[#D97706] border-[#FEF08A]/70 text-[#141310]'
                      : 'bg-white/10 hover:bg-white/16 border-white/18 text-[#E2F7EC]'
                  }`}
                >
                  <Eye className={`w-3.5 h-3.5 ${shopPreviewEnabled ? 'text-[#141310]' : 'text-[#FDE047]'}`} />
                  <span>{t.storeShopPreviewToggle}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleWatchRewardedGems()}
                  disabled={watchingGemAd}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#134E5E] hover:brightness-110 disabled:opacity-50 border border-[#67E8F9]/55 text-[11px] font-bold text-[#ECFEFF] transition whitespace-nowrap"
                >
                  {watchingGemAd ? (
                    <Loader2 className="w-3 h-3 animate-spin text-[#67E8F9]" />
                  ) : (
                    <Tv className="w-3 h-3 text-[#67E8F9]" />
                  )}
                  <span>{watchingGemAd ? t.adLoading : `+6 ${t.gems}`}</span>
                </button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {(
                [
                  'ALL',
                  ...COSMETIC_CATEGORY_ORDER,
                ] as StoreFilter[]
              ).map((cat) => {
                const count =
                  cat === 'ALL'
                    ? COSMETICS_CATALOG.length
                    : COSMETICS_CATALOG.filter((c) => c.category === cat).length;
                const active = filter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      soundEngine.playButtonTap();
                      setFilter(cat);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition inline-flex items-center gap-1.5 border ${
                      active
                        ? 'bg-[#F5C451] border-[#FEF08A] text-[#141310] shadow-[0_2px_10px_rgba(245,196,81,0.28)]'
                        : 'bg-[#102C22] hover:bg-[#173D30] border-white/18 hover:border-[#FDE047]/45 text-[#E5F7EE]'
                    }`}
                  >
                    <span>{cat === 'ALL' ? t.storeAllTypes : categoryBadgeText(cat)}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10.5px] font-mono-tabular font-bold leading-none ${
                        active ? 'bg-[#141310]/18 text-[#141310]' : 'bg-white/12 text-[#FDE68A]'
                      }`}
                    >
                      {formatLocalizedNumber(count, lang)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {storeNotice && (
          <div
            className={`relative z-10 mx-4 sm:mx-5 mt-3 px-4 py-2.5 rounded-2xl border text-xs flex items-center gap-2 shrink-0 ${
              storeNotice.tone === 'SUCCESS'
                ? 'bg-[#103326] border-[#34D399]/55 text-[#A7F3D0]'
                : 'bg-[#2B1717] border-[#EF4444]/50 text-[#FCA5A5]'
            }`}
          >
            {storeNotice.tone === 'SUCCESS' ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{storeNotice.text}</span>
          </div>
        )}

        {/* TAB 0: PRESERVED INTEGRATED TILE PACKS (100% EXACT DESIGN) */}
        {activeTab === 'TILE_PACKS' && onApplyTilePack && onUpdateCustomColor && (
          <TilePacksPanel
            t={t}
            lang={lang}
            preferences={player.preferences}
            reducedMotion={reducedMotion}
            onApplyTilePack={onApplyTilePack}
            onUpdateCustomColor={onUpdateCustomColor}
          />
        )}

        {/* TAB 1: COSMETICS (Hero Showcase + Complete Sets Carousel + Clean 2-Column Grid) */}
        {activeTab === 'COSMETICS' && (
          <div className="relative z-10 p-3.5 sm:p-5 overflow-y-auto overscroll-contain flex-1 space-y-5">
            {/* A) Royal Gem Gallery Hero Showcase (Equipped Setup) */}
            {filter === 'ALL' && (() => {
              const eqTile = getCosmeticById(player.economy.equippedTileId);
              const eqBoard = getCosmeticById(player.economy.equippedBoardId);
              const eqEffect = getCosmeticById(player.economy.equippedEffectId);
              const eqParticle = getCosmeticById(player.economy.equippedParticleId);
              const eqTileFace = eqTile.tileFaceBg ?? '#FDFBF4';
              const eqTileSide = eqTile.tileSideBg ?? '#BAC8D0';
              const eqTileBorder = eqTile.tileBorderColor ?? '#E2EAEB';
              const eqTileInk = eqTile.tileInkPrimary ?? '#111827';
              const heroAccent = eqEffect.effectColor ?? '#F5C451';

              return (
                <div
                  className="relative rounded-2xl border border-[#F5C451]/45 overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
                  style={{ background: eqBoard.boardGradient }}
                >
                  <BoardPatternSvg patternId={eqBoard.boardPatternId} accent={eqBoard.previewAccent} />
                  <div className="relative z-10 p-3.5 sm:p-4 bg-gradient-to-t from-[#06150F]/92 via-[#071A13]/65 to-[#071A13]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative flex items-center justify-center shrink-0 w-24 h-16">
                        <div
                          className="w-10 h-14 rounded-lg border p-1 -rotate-6 flex items-center justify-center"
                          style={{
                            backgroundColor: eqTileFace,
                            borderColor: eqTileBorder,
                            boxShadow: `3px 3px 0 ${eqTileSide}, 0 6px 14px rgba(0,0,0,0.5)`,
                          }}
                        >
                          <TileArtwork face={PREVIEW_FACE_HERON} inkPrimary={eqTileInk} isDarkFace={isHexColorDark(eqTileFace)} />
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <MatchEffectArt effectId={eqEffect.id} color={heroAccent} pulseKey={heroBurstKey} large={false} />
                        </div>
                        <div
                          className="w-10 h-14 rounded-lg border p-1 rotate-6 -ms-2 flex items-center justify-center"
                          style={{
                            backgroundColor: eqTileFace,
                            borderColor: eqTileBorder,
                            boxShadow: `3px 3px 0 ${eqTileSide}, 0 6px 14px rgba(0,0,0,0.5)`,
                          }}
                        >
                          <TileArtwork face={PREVIEW_FACE_LOTUS} inkPrimary={eqTileInk} isDarkFace={isHexColorDark(eqTileFace)} />
                        </div>
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#FDE047]">
                          <Crown className="w-3.5 h-3.5" />
                          <span>{lang === 'ar' || lang === 'ku' ? 'طقمك المفعّل حالياً' : 'Your Active Setup'}</span>
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-[#FDFBF4] truncate">
                          {lang === 'ar' ? eqTile.nameAr : eqTile.nameEn}
                          <span className="text-[#9FD6B9] font-normal"> · {lang === 'ar' ? eqBoard.nameAr : eqBoard.nameEn}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[#C7E2D4]">
                          <button
                            type="button"
                            onClick={() => setFilter('MATCH_EFFECT')}
                            className="px-2 py-0.5 rounded-full bg-black/45 hover:bg-black/65 border border-white/15 truncate max-w-[140px]"
                          >
                            {lang === 'ar' ? eqEffect.nameAr : eqEffect.nameEn}
                          </button>
                          <button
                            type="button"
                            onClick={() => setFilter('PARTICLE_EFFECT')}
                            className="px-2 py-0.5 rounded-full bg-black/45 hover:bg-black/65 border border-white/15 truncate max-w-[140px]"
                          >
                            {lang === 'ar' ? eqParticle.nameAr : eqParticle.nameEn}
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playStarPop(2);
                        setHeroBurstKey((k) => k + 1);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#FDE047] via-[#F5C451] to-[#D97706] hover:brightness-105 text-[#141310] text-xs font-extrabold shadow-[0_6px_16px_rgba(245,196,81,0.3)] shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' || lang === 'ku' ? 'تجربة التأثير' : 'Test Burst'}</span>
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* B) Complete Sets Horizontal Carousel */}
            {filter === 'ALL' && onApplyTilePack && (
              <section className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[#FDE047]" />
                    <h3 className="text-sm font-bold text-[#FEF3C7]">
                      {lang === 'ar' || lang === 'ku' ? 'مجموعات متكاملة' : 'Complete Sets'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('TILE_PACKS')}
                    className="text-[11px] font-semibold text-[#6EE7B7] hover:text-[#A7F3D0]"
                  >
                    {lang === 'ar' || lang === 'ku' ? 'عرض الكل ←' : 'View all →'}
                  </button>
                </div>

                <div className="flex items-stretch gap-2.5 overflow-x-auto pb-1.5 snap-x">
                  {[
                    ...TILE_MATERIAL_PACKS.filter(
                      (p) => p.id === 'pack_turquoise_oasis' || p.id === 'pack_royal_plum'
                    ),
                    ...TILE_MATERIAL_PACKS.filter(
                      (p) => p.id !== 'pack_turquoise_oasis' && p.id !== 'pack_royal_plum'
                    ),
                  ].map((pack) => {
                    const isNewPack =
                      pack.id === 'pack_turquoise_oasis' || pack.id === 'pack_royal_plum';
                    const isActivePack = player.preferences.activeTilePackId === pack.id;
                    return (
                      <div
                        key={pack.id}
                        className={`snap-start w-[168px] sm:w-[184px] shrink-0 rounded-2xl border p-2.5 flex flex-col justify-between gap-2 transition ${
                          isActivePack
                            ? 'bg-gradient-to-br from-[#F5C451]/18 via-[#14372B]/94 to-[#0B221B]/96 border-[#FDE047]/80'
                            : 'bg-gradient-to-br from-[#142922]/92 to-[#0B1915]/96 border-white/12 hover:border-[#34D399]/55'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            soundEngine.playButtonTap();
                            setPreviewPackPulse((n) => n + 1);
                            setPreviewPack(pack);
                          }}
                          className="w-full flex items-center justify-between gap-1.5 text-start"
                        >
                          <div className="flex items-center -space-x-1.5">
                            {pack.previewSwatches.map((hex, idx) => (
                              <span
                                key={`${pack.id}-sw-${idx}`}
                                className="w-5 h-5 rounded-full border border-white/45 shadow"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                          {isNewPack && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#10B981]/25 border border-[#34D399]/60 text-[8px] font-extrabold text-[#6EE7B7]">
                              {lang === 'ar' || lang === 'ku' ? 'جديد' : 'NEW'}
                            </span>
                          )}
                        </button>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#FDFBF4] truncate">
                            {lang === 'ar' ? pack.nameAr : pack.nameEn}
                          </div>
                          <div className="text-[10px] text-[#A8D5BD] truncate">
                            {lang === 'ar' ? pack.materialLabelAr : pack.materialLabelEn}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.unlock();
                              soundEngine.playButtonTap();
                              setPreviewPackPulse((n) => n + 1);
                              setPreviewPack(pack);
                            }}
                            title={lang === 'ar' || lang === 'ku' ? 'معاينة الطقم' : 'Preview Set'}
                            aria-label={lang === 'ar' || lang === 'ku' ? 'معاينة الطقم' : 'Preview Set'}
                            className="h-7 px-2 rounded-xl bg-white/10 hover:bg-white/18 border border-white/18 text-[#E5F7EE] inline-flex items-center justify-center gap-1 text-[10px] font-bold transition shrink-0"
                          >
                            <Eye className="w-3 h-3 text-[#FDE047]" />
                            <span>{lang === 'ar' || lang === 'ku' ? 'معاينة' : 'Preview'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.unlock();
                              soundEngine.playButtonTap();
                              onApplyTilePack(pack);
                              setStoreNotice({
                                tone: 'SUCCESS',
                                text:
                                  lang === 'ar' || lang === 'ku'
                                    ? `تم تجهيز طقم ${pack.nameAr}`
                                    : `Applied ${pack.nameEn}`,
                              });
                            }}
                            className={`flex-1 h-7 px-2 rounded-xl text-[10px] font-bold transition truncate ${
                              isActivePack
                                ? 'bg-[#133A29] border border-[#34D399]/55 text-[#6EE7B7]'
                                : 'bg-gradient-to-b from-[#FDE047] to-[#D97706] hover:brightness-105 text-[#141310]'
                            }`}
                          >
                            {isActivePack
                              ? t.equipped
                              : lang === 'ar' || lang === 'ku'
                                ? 'تجهيز'
                                : 'Apply'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* C) Clean Minimalist 2-Column Cosmetic Card Grid */}
            {filter === 'ALL' ? (
              COSMETIC_CATEGORY_ORDER.map((cat) => {
                const sectionItems = groupedCosmetics.get(cat) ?? [];
                return (
                  <section key={cat} className="space-y-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1.5 border-b border-white/10">
                      <div>
                        <h3 className="text-sm font-bold text-[#FEF3C7]">
                          {categoryBadgeText(cat)}
                        </h3>
                        <p className="text-[11px] text-[#A8D5BD] mt-0.5">
                          {categorySectionDesc(cat)}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-white/8 text-[10px] font-mono-tabular font-bold text-[#A7F3D0]">
                        {formatLocalizedNumber(sectionItems.length, lang)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                      {sectionItems.map(renderCosmeticCard)}
                    </div>
                  </section>
                );
              })
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {(groupedCosmetics.get(filter) ?? []).map(renderCosmeticCard)}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DAILY AIDS & GIFT BOXES */}
        {activeTab === 'AIDS_GIFTS' && (
          <div className="relative z-10 p-4 sm:p-5 overflow-y-auto flex-1 space-y-5">
            {/* Current Stock Strip */}
            <div className="rounded-2xl bg-gradient-to-r from-[#10261F]/95 to-[#081612]/98 border border-[#F5C451]/30 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-bold text-[#FDE047]">{t.dailyAssistReset}</span>
              <div className="flex flex-wrap items-center gap-4 font-mono-tabular text-[#D1FAE5]">
                <span className="inline-flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-[#FDE047]" />
                  {t.hint}: {formatLocalizedNumber(player.economy.assistance.hintsRemaining, lang)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Undo2 className="w-3.5 h-3.5 text-[#6EE7B7]" />
                  {t.undo}: {formatLocalizedNumber(player.economy.assistance.undosRemaining, lang)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Shuffle className="w-3.5 h-3.5 text-[#67E8F9]" />
                  {t.shuffle}: {formatLocalizedNumber(player.economy.assistance.shufflesRemaining, lang)}
                </span>
              </div>
            </div>

            {/* Free Assists via Rewarded Ad */}
            {onRewardedAdAssist && (
              <section className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#FEF3C7] inline-flex items-center gap-1.5">
                    <Tv className="w-4 h-4 text-[#67E8F9]" />
                    <span>
                      {lang === 'ar' || lang === 'ku'
                        ? 'احصل على مساعدات مجانية بمشاهدة إعلان'
                        : 'Free Assists via Rewarded Ad'}
                    </span>
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {(
                    [
                      {
                        type: 'HINT' as const,
                        label: t.hint,
                        icon: Lightbulb,
                        accent: 'text-[#FDE047]',
                        border: 'border-[#FDE047]/35',
                      },
                      {
                        type: 'UNDO' as const,
                        label: t.undo,
                        icon: Undo2,
                        accent: 'text-[#FDA4AF]',
                        border: 'border-[#FB7185]/35',
                      },
                      {
                        type: 'SHUFFLE' as const,
                        label: t.shuffle,
                        icon: Shuffle,
                        accent: 'text-[#6EE7B7]',
                        border: 'border-[#34D399]/35',
                      },
                    ]
                  ).map((entry) => {
                    const EntryIcon = entry.icon;
                    const busy = watchingAssistAd === entry.type;
                    return (
                      <button
                        key={entry.type}
                        type="button"
                        disabled={watchingAssistAd !== null || watchingGemAd}
                        onClick={() => void handleWatchRewardedAssist(entry.type)}
                        className={`rounded-2xl bg-[#0E2822] hover:bg-[#13382F] disabled:opacity-55 border ${entry.border} p-2.5 sm:p-3 flex flex-col items-center gap-1.5 transition text-center`}
                      >
                        <EntryIcon className={`w-5 h-5 ${entry.accent}`} />
                        <span className="text-xs font-extrabold text-[#FDFBF4] leading-tight">
                          +1 {entry.label}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#134E5E] border border-[#67E8F9]/55 text-[10px] font-bold text-[#ECFEFF]">
                          {busy ? (
                            <Loader2 className="w-3 h-3 animate-spin text-[#67E8F9]" />
                          ) : (
                            <Tv className="w-3 h-3 text-[#67E8F9]" />
                          )}
                          <span>
                            {busy
                              ? t.adLoading
                              : lang === 'ar' || lang === 'ku'
                                ? 'إعلان'
                                : 'Ad'}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Daily Aids Section (Gem-priced) */}
            <section className="space-y-3">
              <h3 className="text-sm font-bold text-[#FEF3C7]">
                {t.dailyAidsSectionTitle}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DAILY_AID_SHOP_ITEMS.map((aid) => {
                  const canAfford = player.economy.gems >= aid.priceGems;
                  const AidIcon =
                    aid.assistType === 'HINT'
                      ? Lightbulb
                      : aid.assistType === 'UNDO'
                        ? Undo2
                        : aid.assistType === 'SHUFFLE'
                          ? Shuffle
                          : Sparkles;
                  return (
                    <div
                      key={aid.id}
                      className="rounded-2xl bg-gradient-to-br from-[#142922]/90 to-[#0B1915]/94 border border-white/12 hover:border-[#34D399]/50 p-3.5 flex flex-col justify-between gap-3.5 shadow-[0_6px_16px_rgba(0,0,0,0.34)] transition-all"
                    >
                      <div className="space-y-2.5">
                        <div className="w-11 h-11 rounded-xl bg-[#0D2E20] border border-[#34D399]/35 text-[#F5C451] flex items-center justify-center">
                          <AidIcon className="w-5 h-5" />
                        </div>
                        <div className="font-semibold text-sm text-[#F4EFE4]">
                          {lang === 'ar' ? aid.titleAr : aid.titleEn}
                        </div>
                        <p className="text-xs text-[#A8A092] leading-relaxed">
                          {lang === 'ar' ? aid.descAr : aid.descEn}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleBuyDailyAid(aid)}
                        className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors ${
                          canAfford
                            ? 'bg-gradient-to-b from-[#FDE047] to-[#D97706] hover:brightness-105 text-[#141310]'
                            : 'bg-white/8 hover:bg-white/14 border border-white/12 text-[#D6CEC0]'
                        }`}
                      >
                        <Gem className="w-3.5 h-3.5" />
                        <span>
                          {formatLocalizedNumber(aid.priceGems, lang)} {t.gems}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Curated Gifts & Chests (Gem & Real-Money $0.99 / $2.99) */}
            <section className="space-y-3">
              <h3 className="text-sm font-bold text-[#FEF3C7]">
                {t.shopGiftsSectionTitle}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SHOP_GIFT_BOXES.map((gift) => {
                  const isGemGift = gift.currency === 'GEMS';
                  const canAffordGems =
                    isGemGift && player.economy.gems >= (gift.priceGems ?? 0);
                  const isBusy = billingBusyId === gift.id;

                  return (
                    <div
                      key={gift.id}
                      className="rounded-2xl bg-gradient-to-br from-[#142922]/90 to-[#0B1915]/94 border border-white/12 hover:border-[#F5C451]/55 p-3.5 flex flex-col justify-between gap-3 shadow-[0_6px_16px_rgba(0,0,0,0.34)] transition-all"
                    >
                      <GemArrangementVisual
                        formation={gift.cluster}
                        surface={gift.surface}
                      />
                      <div className="space-y-1 flex-1">
                        <div className="font-semibold text-sm text-[#F4EFE4]">
                          {lang === 'ar' ? gift.titleAr : gift.titleEn}
                        </div>
                        <p className="text-xs text-[#A8A092] leading-relaxed">
                          {lang === 'ar' ? gift.descAr : gift.descEn}
                        </p>
                      </div>

                      {isGemGift ? (
                        <button
                          type="button"
                          onClick={() => handleBuyGemGift(gift)}
                          className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors ${
                            canAffordGems
                              ? 'bg-[#173D2B] hover:bg-[#1E5038] border border-[#34D399]/50 text-[#E6F8EE]'
                              : 'bg-white/8 hover:bg-white/14 border border-white/12 text-[#D6CEC0]'
                          }`}
                        >
                          <Gem className="w-3.5 h-3.5 text-[#F5C451]" />
                          <span>
                            {t.buyWithGems} · {formatLocalizedNumber(gift.priceGems ?? 0, lang)}
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleBuyGemGift(gift)}
                          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#FDE047] to-[#D97706] hover:brightness-105 disabled:opacity-50 text-[#141310] text-xs font-bold transition-all"
                        >
                          {isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Gift className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {t.buyRealMoney} · {gift.priceUsd}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: GEM PACKS ($0.99 – $9.99 WITH FACETED SHAPED GEMS) */}
        {activeTab === 'GEM_PACKS' && (
          <div className="relative z-10 p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#10261F]/95 to-[#081612]/98 border border-[#F5C451]/35 px-4 py-3">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-[#FEF3C7]">
                  {t.gemPacksSectionTitle}
                </h3>
                <p className="text-[11px] text-[#A8D5BD]">{t.gemPacksSubtitle}</p>
              </div>
              {isBillingBrowserEnv && (
                <span className="text-[11px] text-[#A7F3D0] bg-[#103326] border border-[#34D399]/45 px-2.5 py-1 rounded-full">
                  {t.iapEnvironmentNote}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {REAL_MONEY_GEM_PACKS.map((pack) => {
                const isBusy = billingBusyId === pack.id;
                return (
                  <div
                    key={pack.id}
                    className="rounded-2xl bg-gradient-to-br from-[#142922]/90 to-[#0B1915]/94 border border-white/12 hover:border-[#F5C451]/60 p-3.5 flex flex-col justify-between gap-3 shadow-[0_6px_18px_rgba(0,0,0,0.38)] transition-all"
                  >
                    <GemArrangementVisual
                      formation={pack.cluster}
                      surface={pack.surface}
                    />

                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#F4EFE4]">
                          {lang === 'ar' ? pack.titleAr : pack.titleEn}
                        </span>
                        <span className="font-mono-tabular text-xs font-bold text-[#F5C451] shrink-0">
                          +{formatLocalizedNumber(pack.gems, lang)}
                        </span>
                      </div>
                      <p className="text-xs text-[#A8A092] leading-relaxed">
                        {lang === 'ar' ? pack.descAr : pack.descEn}
                      </p>

                      {(pack.bonusHints > 0 ||
                        pack.bonusUndos > 0 ||
                        pack.bonusShuffles > 0) && (
                        <div className="pt-1 flex flex-wrap items-center gap-1.5 text-[10px] font-mono-tabular text-[#8CE0B8]">
                          {pack.bonusHints > 0 && (
                            <span className="px-2 py-0.5 rounded bg-[#14291F] border border-[#2E8B6E]/40">
                              +{formatLocalizedNumber(pack.bonusHints, lang)} {t.hint}
                            </span>
                          )}
                          {pack.bonusUndos > 0 && (
                            <span className="px-2 py-0.5 rounded bg-[#14291F] border border-[#2E8B6E]/40">
                              +{formatLocalizedNumber(pack.bonusUndos, lang)} {t.undo}
                            </span>
                          )}
                          {pack.bonusShuffles > 0 && (
                            <span className="px-2 py-0.5 rounded bg-[#14291F] border border-[#2E8B6E]/40">
                              +{formatLocalizedNumber(pack.bonusShuffles, lang)} {t.shuffle}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void handleStartRealMoneyPurchase(pack.productId, pack.id)
                      }
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#FDE047] to-[#D97706] hover:brightness-105 disabled:opacity-50 text-[#141310] text-xs font-bold transition-all shadow"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Gem className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {t.buyRealMoney} · {pack.priceUsd}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {/* Bottom Active Setup Summary Footer */}
        {activeTab === 'COSMETICS' && (
          <div className="relative z-10 px-4 sm:px-5 py-2.5 border-t border-white/10 bg-[#0A1C16]/95 flex items-center gap-2 overflow-x-auto shrink-0">
            <span className="text-[11px] font-bold text-[#A8D5BD] whitespace-nowrap shrink-0">
              {t.storeActiveSetupLabel}:
            </span>
            {equippedSummaryChips.map(({ category, item: eqItem }) => (
              <button
                key={category}
                type="button"
                onClick={() => setFilter(category)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] whitespace-nowrap shrink-0 transition-colors ${
                  filter === category
                    ? 'bg-[#F5C451]/20 border-[#FDE047]/70 text-[#FDE047]'
                    : 'bg-[#112A22]/85 border-white/12 hover:border-[#34D399]/50 text-[#E6F8EE]'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: eqItem.effectColor ?? eqItem.previewAccent }}
                />
                <span className="text-[#9E9689]">{categoryBadgeText(category)}:</span>
                <span className="font-medium truncate max-w-[115px]">
                  {lang === 'ar' ? eqItem.nameAr : eqItem.nameEn}
                </span>
              </button>
            ))}
          </div>
        )}
      </motion.div>

      {detailItem && (
        <CosmeticDetailModal
          item={detailItem}
          t={t}
          lang={lang}
          player={player}
          isLivePreviewing={previewItemId === detailItem.id}
          onToggleLivePreview={() => {
            const nextId = previewItemId === detailItem.id ? null : detailItem.id;
            setDetailItemId(null);
            onPreview(nextId);
          }}
          onPurchase={onPurchase}
          onEquip={onEquip}
          onAdProgressCosmetic={onAdProgressCosmetic}
          onClose={() => setDetailItemId(null)}
        />
      )}

      {/* Full Live Complete Set Preview Modal */}
      {previewPack && (() => {
        const packBg = getCosmeticById(player.economy.equippedBackgroundId);
        const packBoard = getCosmeticById(
          previewPack.boardThemeId ?? player.economy.equippedBoardId
        );
        const packTile = getCosmeticById(previewPack.tileThemeId);
        const packEffect = getCosmeticById(previewPack.effectThemeId);
        const packParticle = getCosmeticById(previewPack.particleThemeId);
        const isActivePack = player.preferences.activeTilePackId === previewPack.id;
        return (
          <div
            onClick={() => setPreviewPack(null)}
            className="fixed inset-0 z-[90] bg-black/84 flex items-center justify-center p-3 sm:p-5"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-3xl bg-gradient-to-b from-[#112620] via-[#0B1B17] to-[#07120F] border border-[#F5C451]/50 shadow-[0_24px_64px_rgba(0,0,0,0.82)] overflow-hidden flex flex-col"
            >
              <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[#FDE047] truncate">
                    {lang === 'ar' || lang === 'ku' ? 'معاينة الطقم المتكامل' : 'Complete Set Preview'}
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#FDFBF4] truncate">
                    {lang === 'ar' ? previewPack.nameAr : previewPack.nameEn}
                  </h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center -space-x-1.5">
                    {previewPack.previewSwatches.map((hex, idx) => (
                      <span
                        key={`${previewPack.id}-pv-${idx}`}
                        className="w-5 h-5 rounded-full border border-white/55 shadow"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewPack(null)}
                    aria-label={t.storeBackToStore}
                    className="w-9 h-9 rounded-lg hover:bg-white/10 inline-flex items-center justify-center text-[#C4BCB0]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <AnimatedPreviewStage
                stageBg={packBg}
                stageBoard={packBoard}
                stageTile={packTile}
                stageEffect={packEffect}
                stageParticle={packParticle}
                focusedCategory="TILE"
                pulseKey={previewPackPulse}
                onReplay={() => {
                  soundEngine.unlock();
                  soundEngine.playStarPop(2);
                  setPreviewPackPulse((n) => n + 1);
                }}
              />

              <div className="px-4 sm:px-5 py-3.5 bg-[#081912] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-[#B4DEC7] leading-relaxed">
                  {lang === 'ar' ? previewPack.descAr : previewPack.descEn}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewPack(null)}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/16 text-xs font-bold text-[#F4EFE4] whitespace-nowrap"
                  >
                    {t.storeBackToStore}
                  </button>
                  {onApplyTilePack && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playButtonTap();
                        onApplyTilePack(previewPack);
                        setStoreNotice({
                          tone: 'SUCCESS',
                          text:
                            lang === 'ar' || lang === 'ku'
                              ? `تم تجهيز طقم ${previewPack.nameAr}`
                              : `Applied ${previewPack.nameEn}`,
                        });
                        setPreviewPack(null);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                        isActivePack
                          ? 'bg-[#133A29] border border-[#34D399]/60 text-[#6EE7B7]'
                          : 'bg-gradient-to-b from-[#FDE047] to-[#D97706] hover:brightness-105 text-[#141310]'
                      }`}
                    >
                      {isActivePack
                        ? t.equipped
                        : lang === 'ar' || lang === 'ku'
                          ? 'تجهيز الطقم الآن'
                          : 'Apply Set Now'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Interactive Lucky Chest Opening Modal (distinct Fortune Coffer artwork, identical ceremony) */}
      {luckyChestState && (
        <WinStreakChestModal
          t={t}
          lang={lang}
          variant="LUCKY_CHEST"
          winStreakCount={0}
          pendingCount={0}
          reward={null}
          sealedReward={luckyChestState.reward}
          headerBadgeText={
            lang === 'ar' || lang === 'ku'
              ? luckyChestState.gift.titleAr
              : luckyChestState.gift.titleEn
          }
          modalTitle={
            lang === 'ar' || lang === 'ku'
              ? luckyChestState.gift.titleAr
              : luckyChestState.gift.titleEn
          }
          modalSubtitle={
            lang === 'ar' || lang === 'ku'
              ? 'اضغط مرتين لكسر الختم السحري وكشف جائزتك من الجواهر والمساعدات!'
              : 'Tap twice to crack the magic seal and reveal your surprise Gems and assists!'
          }
          openedTitle={t.giftBoxOpened}
          reducedMotion={reducedMotion}
          onOpen={() => luckyChestState.reward}
          onClose={() => setLuckyChestState(null)}
        />
      )}
    </div>
  );
};

/* ---------------- MISSIONS & ACHIEVEMENTS MODAL ---------------- */
function renderMissionBadgeIcon(iconKey?: MissionIconKey) {
  switch (iconKey) {
    case 'trophy':
      return Trophy;
    case 'layers':
      return Layers;
    case 'flame':
      return Flame;
    case 'coins':
      return Coins;
    case 'lightbulb':
      return Lightbulb;
    case 'shield':
      return Shield;
    case 'gem':
      return Gem;
    case 'timer':
      return Timer;
    default:
      return Award;
  }
}

interface MissionsModalProps {
  t: Translations;
  lang: Language;
  player: PlayerState;
  initialTab?: 'DAILY' | 'WEEKLY' | 'ACHIEVEMENTS';
  onOpenDailyGift?: () => void;
  onClaimMission: (mission: MissionDefinition) => void;
  onClaimAchievement: (achievementId: string) => void;
  onClose: () => void;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({
  t,
  lang,
  player,
  initialTab = 'DAILY',
  onOpenDailyGift,
  onClaimMission,
  onClaimAchievement,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'DAILY' | 'WEEKLY' | 'ACHIEVEMENTS'>(initialTab);
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const timedMissions = getRotatingTimedMissions(nowMs, 4);
  const timedBucket = player.timedTasks ?? player.dailyProgress;
  const remainingMs = getNextTaskReplacementMs(nowMs);
  const totalSec = Math.max(0, Math.floor(remainingMs / 1000));
  const countdownText = `${String(Math.floor(totalSec / 3600)).padStart(2, '0')}:${String(
    Math.floor((totalSec % 3600) / 60)
  ).padStart(2, '0')}:${String(totalSec % 60).padStart(2, '0')}`;

  const specialQuota = getRemainingDailySpecialAllowance(player.economy);
  const totalSpecialRemaining =
    specialQuota.BONUS_POINTS +
    specialQuota.ASSIST_REWARD +
    specialQuota.RARE_TREASURE +
    specialQuota.JACKPOT;

  const dailyGiftReady = isDailyGiftAvailable(player.economy, nowMs);
  const giftNextMs = getNextDailyGiftRemainingMs(player.economy, nowMs);
  const giftSec = Math.max(0, Math.floor(giftNextMs / 1000));
  const giftCountdownText = `${String(Math.floor(giftSec / 3600)).padStart(2, '0')}:${String(
    Math.floor((giftSec % 3600) / 60)
  ).padStart(2, '0')}:${String(giftSec % 60).padStart(2, '0')}`;
  const lastGift = player.economy.dailyGift?.lastReward ?? null;

  const dailyReadyCount = timedMissions.filter(
    (m) =>
      !timedBucket.claimedIds.includes(m.id) &&
      getMissionMetricValue(m, timedBucket) >= m.target
  ).length;
  const weeklyReadyCount = WEEKLY_MISSIONS.filter(
    (m) =>
      !player.weeklyProgress.claimedIds.includes(m.id) &&
      getMissionMetricValue(m, player.weeklyProgress) >= m.target
  ).length;
  const achReadyCount = ACHIEVEMENTS.filter(
    (ach) =>
      !player.claimedAchievements.includes(ach.id) &&
      evaluateAchievementProgress(ach, player).done
  ).length;

  const tabs: {
    id: 'DAILY' | 'WEEKLY' | 'ACHIEVEMENTS';
    label: string;
    icon: React.FC<{ className?: string }>;
    readyCount: number;
  }[] = [
    { id: 'DAILY', label: t.tasksTabDaily, icon: ScrollText, readyCount: dailyReadyCount },
    { id: 'WEEKLY', label: t.tasksTabWeekly, icon: Calendar, readyCount: weeklyReadyCount },
    { id: 'ACHIEVEMENTS', label: t.tasksTabAchievements, icon: Award, readyCount: achReadyCount },
  ];

  const renderMissionCard = (m: MissionDefinition, bucket: typeof timedBucket) => {
    const Icon = renderMissionBadgeIcon(m.iconKey);
    const curr = Math.min(m.target, getMissionMetricValue(m, bucket));
    const completed = curr >= m.target;
    const claimed = bucket.claimedIds.includes(m.id);
    const pct = Math.min(100, Math.round((curr / m.target) * 100));
    const desc = lang === 'ar' ? m.descAr : m.descEn;

    return (
      <div
        key={m.id}
        className={`rounded-2xl border p-3.5 transition-colors flex items-center gap-3.5 ${
          claimed
            ? 'bg-[#081F15]/85 border-[#34D399]/30 opacity-90'
            : completed
              ? 'bg-[#133A29]/95 border-[#F5C451]/65 shadow-[0_8px_20px_rgba(245,196,81,0.12)]'
              : 'bg-[#0B261B]/92 border-white/10'
        }`}
      >
        <div
          className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
            claimed
              ? 'bg-[#34D399]/15 border-[#34D399]/40 text-[#6EE7B7]'
              : completed
                ? 'bg-[#F5C451]/20 border-[#F5C451] text-[#FDE047]'
                : 'bg-[#071A12] border-[#F5C451]/25 text-[#F5C451]'
          }`}
        >
          {claimed ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#FDFBF4] truncate">
                {lang === 'ar' ? m.titleAr : m.titleEn}
              </div>
              {desc && (
                <p className="text-[11px] text-[#9AC2AD] leading-snug mt-0.5 line-clamp-2">
                  {desc}
                </p>
              )}
            </div>
            <span className="font-mono-tabular text-[11px] font-semibold text-[#B4DEC7] shrink-0">
              {formatLocalizedNumber(curr, lang)}/{formatLocalizedNumber(m.target, lang)}
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                claimed
                  ? 'bg-[#34D399]'
                  : 'bg-gradient-to-r from-[#34D399] via-[#F5C451] to-[#FBBF24]'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-tabular">
              <span className="inline-flex items-center gap-1 text-[#F5C451] font-semibold">
                <Gem className="w-3.5 h-3.5" />
                +{formatLocalizedNumber(m.rewardGems, lang)}
              </span>
              <span className="inline-flex items-center gap-1 text-[#A7F3D0]">
                <Sparkles className="w-3 h-3" />
                +{formatLocalizedNumber(m.rewardXp, lang)} XP
              </span>
              {m.rewardAssist && (
                <span className="inline-flex items-center gap-1 text-[#BAE6FD]">
                  +{formatLocalizedNumber(m.rewardAssist.amount, lang)}{' '}
                  {m.rewardAssist.type === 'HINT'
                    ? t.hint
                    : m.rewardAssist.type === 'UNDO'
                      ? t.undo
                      : t.shuffle}
                </span>
              )}
            </div>

            {claimed ? (
              <span className="text-[11px] font-semibold text-[#6EE7B7] shrink-0">
                {t.claimed}
              </span>
            ) : completed ? (
              <button
                type="button"
                onClick={() => onClaimMission(m)}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#F9D26B] to-[#E5AF37] text-[#09291B] text-xs font-bold shadow hover:brightness-105 transition whitespace-nowrap shrink-0"
              >
                {t.claimReward}
              </button>
            ) : (
              <span className="text-[11px] font-mono-tabular text-[#8FB7A2] shrink-0">
                {formatLocalizedNumber(pct, lang)}%
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/72 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[78vh] rounded-2xl bg-gradient-to-b from-[#0E2B20]/96 to-[#071811]/97 border border-[#F5C451]/40 flex flex-col overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.72)]"
      >
        {/* Emerald Sanctuary Header with Standardized Top-Start BackButton */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex items-center gap-3">
          <BackButton
            lang={lang}
            label={t.backBtnLabel}
            onClick={onClose}
            size="sm"
            tone="emerald"
          />
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-full bg-gradient-to-b from-[#F5C451]/30 to-[#78350F]/60 border border-[#FDE047]/55 inline-flex items-center justify-center text-[#FEF08A] shrink-0">
              <ScrollText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#FDFBF4] truncate">
                {t.missions}
              </h2>
              <p className="text-[11px] text-[#9AC2AD] truncate">
                {t.dailyMissions} · {t.weeklyMissions} · {t.achievements}
              </p>
            </div>
          </div>
        </div>

        {/* Clean 2-Card Top Sanctuary Summary (Daily Assists + Daily Gift) */}
        <div className="px-4 sm:px-5 pt-3.5 pb-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-[#092017]/90 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#B4DEC7]">
                {t.dailyAssistReset}
              </div>
              <div className="flex items-center gap-3 mt-1 text-xs font-mono-tabular text-[#FDFBF4]">
                <span className="inline-flex items-center gap-1" title={t.hint}>
                  <Lightbulb className="w-3.5 h-3.5 text-[#FDE047]" />
                  {formatLocalizedNumber(player.economy.assistance.hintsRemaining, lang)}
                </span>
                <span className="inline-flex items-center gap-1" title={t.undo}>
                  <Undo2 className="w-3.5 h-3.5 text-[#7DD3FC]" />
                  {formatLocalizedNumber(player.economy.assistance.undosRemaining, lang)}
                </span>
                <span className="inline-flex items-center gap-1" title={t.shuffle}>
                  <Shuffle className="w-3.5 h-3.5 text-[#6EE7B7]" />
                  {formatLocalizedNumber(player.economy.assistance.shufflesRemaining, lang)}
                </span>
              </div>
            </div>
            <div className="text-end shrink-0">
              <div className="text-[10px] text-[#8FB7A2]">{t.tasksSpecialQuotaShort}</div>
              <div className="text-xs font-mono-tabular font-semibold text-[#F5C451] mt-0.5">
                ✦ {formatLocalizedNumber(totalSpecialRemaining, lang)}
              </div>
            </div>
          </div>

          <div
            className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 ${
              dailyGiftReady
                ? 'bg-[#173A2B] border-[#F5C451]/60'
                : 'bg-[#092017]/90 border-white/10'
            }`}
          >
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#FDE047]">
                <Gift className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.dailyGiftTitle}</span>
              </div>
              <div className="text-[11px] text-[#9AC2AD] font-mono-tabular truncate mt-0.5">
                {dailyGiftReady
                  ? t.dailyGiftReadyBadge
                  : lastGift
                    ? lang === 'ar'
                      ? lastGift.titleAr
                      : lastGift.titleEn
                    : `${t.dailyGiftNextIn} ${giftCountdownText}`}
              </div>
            </div>
            {dailyGiftReady && onOpenDailyGift ? (
              <button
                type="button"
                onClick={onOpenDailyGift}
                className="px-3 py-1.5 rounded-lg bg-gradient-to-b from-[#F9D26B] to-[#E5AF37] text-[#09291B] text-xs font-bold shadow shrink-0"
              >
                {t.claimReward}
              </button>
            ) : (
              <span className="text-[11px] font-mono-tabular text-[#6EE7B7] shrink-0">
                {giftCountdownText}
              </span>
            )}
          </div>
        </div>

        {/* Clean 3-Tab Switcher (Daily · Weekly · Milestones) */}
        <div className="px-4 sm:px-5 pt-1 pb-2.5 border-b border-white/10 grid grid-cols-3 gap-2">
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative min-h-[40px] px-2.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  selected
                    ? 'bg-gradient-to-b from-[#F9D26B] to-[#E5AF37] text-[#09291B] shadow'
                    : 'bg-[#081C14] hover:bg-[#0D2B1F] text-[#B4DEC7] border border-white/10'
                }`}
              >
                <TabIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
                {tab.readyCount > 0 && (
                  <span
                    className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-mono-tabular font-bold inline-flex items-center justify-center ${
                      selected
                        ? 'bg-[#09291B] text-[#F5C451]'
                        : 'bg-[#F5C451] text-[#09291B]'
                    }`}
                  >
                    {formatLocalizedNumber(tab.readyCount, lang)}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Focused Scrollable Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3 flex-1">
          {player.economy.clockTamperDetected && (
            <div className="p-3 rounded-xl bg-[#2B1B1B] border border-[#C93B2B]/50 text-xs text-[#F5B5B0]">
              {t.clockTamperWarning}
            </div>
          )}

          {activeTab === 'DAILY' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#F5C451]">{t.dailyMissions}</span>
                <span className="font-mono-tabular text-[#8CE0B8]">
                  {t.nextTaskInLabel} {countdownText}
                </span>
              </div>
              <div className="space-y-2.5">
                {timedMissions.map((m) => renderMissionCard(m, timedBucket))}
              </div>
              <MonthlyChallengeCard
                lang={lang}
                t={t}
                dailyScoresByDate={player.stats.dailyChallengeBestScoreByDate}
              />
            </div>
          )}

          {activeTab === 'WEEKLY' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#F5C451]">{t.weeklyMissions}</span>
                <span className="text-[#9AC2AD]">{t.tasksWeeklySubtitle}</span>
              </div>
              <div className="space-y-2.5">
                {WEEKLY_MISSIONS.map((m) => renderMissionCard(m, player.weeklyProgress))}
              </div>
            </div>
          )}

          {activeTab === 'ACHIEVEMENTS' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#F5C451]">{t.achievements}</span>
                <span className="text-[#9AC2AD]">{t.tasksAchievementsSubtitle}</span>
              </div>
              <div className="space-y-2.5">
                {ACHIEVEMENTS.map((ach) => {
                  const evalRes = evaluateAchievementProgress(ach, player);
                  const done = evalRes.done;
                  const claimed = player.claimedAchievements.includes(ach.id);
                  const pct = evalRes.isTimeLte
                    ? done
                      ? 100
                      : evalRes.hasBest
                        ? Math.min(95, Math.round((ach.target / Math.max(1, evalRes.displayCurr)) * 100))
                        : 0
                    : Math.min(100, Math.round((evalRes.displayCurr / Math.max(1, ach.target)) * 100));
                  const progressText = evalRes.isTimeLte
                    ? `${
                        evalRes.hasBest
                          ? `${formatLocalizedNumber(evalRes.displayCurr, lang)}s`
                          : '—'
                      } / ≤ ${formatLocalizedNumber(ach.target, lang)}s`
                    : `${formatLocalizedNumber(evalRes.displayCurr, lang)} / ${formatLocalizedNumber(ach.target, lang)}`;

                  return (
                    <div
                      key={ach.id}
                      className={`rounded-2xl border p-3.5 transition-colors flex items-center gap-3.5 ${
                        claimed
                          ? 'bg-[#081F15]/85 border-[#34D399]/30 opacity-90'
                          : done
                            ? 'bg-[#133A29]/95 border-[#F5C451]/65 shadow-[0_8px_20px_rgba(245,196,81,0.12)]'
                            : 'bg-[#0B261B]/92 border-white/10'
                      }`}
                    >
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
                          claimed
                            ? 'bg-[#34D399]/15 border-[#34D399]/40 text-[#6EE7B7]'
                            : done
                              ? 'bg-[#F5C451]/20 border-[#F5C451] text-[#FDE047]'
                              : 'bg-[#071A12] border-[#F5C451]/25 text-[#F5C451]'
                        }`}
                      >
                        {claimed ? <Check className="w-5 h-5" /> : <Trophy className="w-5 h-5" />}
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#FDFBF4] truncate">
                              {lang === 'ar' ? ach.titleAr : ach.titleEn}
                            </div>
                            <p className="text-[11px] text-[#9AC2AD] leading-snug mt-0.5">
                              {lang === 'ar' ? ach.descAr : ach.descEn}
                            </p>
                          </div>
                          <span className="font-mono-tabular text-[11px] font-semibold text-[#B4DEC7] shrink-0">
                            {progressText}
                          </span>
                        </div>

                        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              claimed
                                ? 'bg-[#34D399]'
                                : 'bg-gradient-to-r from-[#34D399] via-[#F5C451] to-[#FBBF24]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <div className="flex items-center gap-3 text-[11px] font-mono-tabular">
                            <span className="inline-flex items-center gap-1 text-[#F5C451] font-semibold">
                              <Gem className="w-3.5 h-3.5" />
                              +{formatLocalizedNumber(ach.rewardGems, lang)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#A7F3D0]">
                              <Sparkles className="w-3 h-3" />
                              +{formatLocalizedNumber(ach.rewardXp, lang)} XP
                            </span>
                          </div>

                          {claimed ? (
                            <span className="text-[11px] font-semibold text-[#6EE7B7] shrink-0">
                              {t.claimed}
                            </span>
                          ) : done ? (
                            <button
                              type="button"
                              onClick={() => onClaimAchievement(ach.id)}
                              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-b from-[#F9D26B] to-[#E5AF37] text-[#09291B] text-xs font-bold shadow hover:brightness-105 transition whitespace-nowrap shrink-0"
                            >
                              {t.claimReward}
                            </button>
                          ) : (
                            <span className="text-[11px] font-mono-tabular text-[#8FB7A2] shrink-0">
                              {formatLocalizedNumber(pct, lang)}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------- PROFILE, STATS, LEDGER & PRIVACY MODAL ---------------- */
interface ProfileStatsModalProps {
  t: Translations;
  lang: Language;
  player: PlayerState;
  cloudUser: User | null;
  cloudSyncing: boolean;
  cloudStatusMessage: string | null;
  reducedMotion?: boolean;
  onSignInGoogle: () => Promise<void>;
  onSignOutGoogle: () => Promise<void>;
  onCloudSyncNow: () => Promise<void>;
  onSyncLedger: () => Promise<void>;
  onResetSave: () => void;
  onClose: () => void;
}

export const ProfileStatsModal: React.FC<ProfileStatsModalProps> = ({
  t,
  lang,
  player,
  cloudUser,
  cloudSyncing,
  cloudStatusMessage,
  reducedMotion = false,
  onSignInGoogle,
  onSignOutGoogle,
  onCloudSyncNow,
  onSyncLedger,
  onResetSave,
  onClose,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const rank = getCraftRankTitle(player.stats.xp);
  const winRate =
    player.stats.levelsAttempted > 0
      ? Math.round((player.stats.levelsCleared / player.stats.levelsAttempted) * 100)
      : 100;

  const [animStats, setAnimStats] = useState(() =>
    reducedMotion
      ? {
          xp: player.stats.xp,
          score: player.stats.cumulativeScore,
          cleared: player.stats.levelsCleared,
          matches: player.stats.totalMatchesMade,
          combo: player.stats.bestComboEver,
          winRate,
          streak: player.stats.streakDays,
        }
      : { xp: 0, score: 0, cleared: 0, matches: 0, combo: 0, winRate: 0, streak: 0 }
  );

  useEffect(() => {
    if (reducedMotion) {
      setAnimStats({
        xp: player.stats.xp,
        score: player.stats.cumulativeScore,
        cleared: player.stats.levelsCleared,
        matches: player.stats.totalMatchesMade,
        combo: player.stats.bestComboEver,
        winRate,
        streak: player.stats.streakDays,
      });
      return;
    }

    const duration = 2000;
    const startTs = performance.now();
    const minFrameMs = 1000 / Math.max(30, Math.min(120, player.preferences.targetFps ?? 60));
    let lastTickTs = 0;
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTs) / duration);
      if (p >= 1 || now - lastTickTs >= minFrameMs) {
        lastTickTs = now;
        const ease = 1 - Math.pow(1 - p, 3);
        setAnimStats({
          xp: Math.round(player.stats.xp * ease),
          score: Math.round(player.stats.cumulativeScore * ease),
          cleared: Math.round(player.stats.levelsCleared * ease),
          matches: Math.round(player.stats.totalMatchesMade * ease),
          combo: Math.round(player.stats.bestComboEver * ease),
          winRate: Math.round(winRate * ease),
          streak: Math.round(player.stats.streakDays * ease),
        });
      }
      if (p < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    player.stats.xp,
    player.stats.cumulativeScore,
    player.stats.levelsCleared,
    player.stats.totalMatchesMade,
    player.stats.bestComboEver,
    player.stats.streakDays,
    player.preferences.targetFps,
    winRate,
    reducedMotion,
  ]);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(player, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `marmar-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[66vh] rounded-2xl bg-[#16181E]/95 border border-[#D4AF37]/35 flex flex-col overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.68)]"
      >
        <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex items-center gap-3">
          <BackButton
            lang={lang}
            label={t.backBtnLabel}
            onClick={onClose}
            size="sm"
            tone="neutral"
          />
          <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F4EFE4] truncate">
            {t.playerProfile}
          </h2>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-5">
          {/* Google Account Cloud Save Section */}
          <section className="p-4 rounded-lg bg-[#1A2029] border border-[#D4AF37]/30 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#D4AF37]">
                  <Cloud className="w-4 h-4" />
                  <span>{t.cloudSaveTitle}</span>
                </div>
                <p className="text-xs text-[#C4BCB0]">{t.cloudSaveDesc}</p>
              </div>
            </div>

            {cloudUser ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 text-xs bg-[#12161C] rounded-lg px-3.5 py-2.5 border border-white/10">
                  <div className="min-w-0">
                    <div className="text-[#9E9689]">{t.cloudSignedInAs}</div>
                    <div className="text-[#F4EFE4] font-medium truncate">
                      {cloudUser.displayName || cloudUser.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onSignOutGoogle}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs text-[#F28B82] whitespace-nowrap shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t.signOutGoogle}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={cloudSyncing}
                    onClick={onCloudSyncNow}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-50 text-[#141310] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${cloudSyncing ? 'animate-spin' : ''}`} />
                    <span>{t.cloudSyncNow}</span>
                  </button>
                  {cloudStatusMessage && (
                    <span className="text-xs text-[#8CE0B8]">{cloudStatusMessage}</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={cloudSyncing}
                  onClick={onSignInGoogle}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-50 text-[#141310] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{t.signInGoogle}</span>
                </button>
                {cloudStatusMessage && (
                  <span className="text-xs text-[#F28B82]">{cloudStatusMessage}</span>
                )}
              </div>
            )}

            <p className="text-[11px] text-[#8D8578] leading-relaxed">
              {t.googlePlayWebNote}
            </p>
          </section>

          {/* Rank & XP (2.0s fill & count) */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.6 }}
            className="relative overflow-hidden p-4 rounded-lg bg-[#1D2028] border border-white/10 flex items-center justify-between gap-4"
          >
            <div>
              <div className="text-xs text-[#D4AF37]">{t.playerRank}</div>
              <div className="font-display text-xl font-semibold text-[#F4EFE4]">
                {lang === 'ar' ? rank.titleAr : rank.titleEn}
              </div>
            </div>
            <div className="text-end font-mono-tabular text-sm text-[#C7BFA9]">
              {formatLocalizedNumber(animStats.xp, lang)} XP
            </div>
            {!reducedMotion && (
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2, ease: 'easeOut' }}
                style={{ transformOrigin: 'left center' }}
                className="absolute bottom-0 inset-x-0 h-0.5 bg-gradient-to-r from-[#34D399] via-[#F5C451] to-[#D4AF37]"
              />
            )}
          </motion.div>

          {/* Statistics Grid (2.0s staggered reveal & count-up) */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-[#D4AF37]">
              {t.statistics}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 tabular-nums">
              {[
                {
                  label: t.totalScore,
                  value: formatLocalizedNumber(animStats.score, lang),
                  accent: false,
                },
                {
                  label: t.levelsCleared,
                  value: formatLocalizedNumber(animStats.cleared, lang),
                  accent: false,
                },
                {
                  label: t.matchesMade,
                  value: formatLocalizedNumber(animStats.matches, lang),
                  accent: false,
                },
                {
                  label: t.bestComboRecord,
                  value: `${formatLocalizedNumber(animStats.combo, lang)}×`,
                  accent: true,
                },
                {
                  label: t.winRate,
                  value: `${formatLocalizedNumber(animStats.winRate, lang)}%`,
                  accent: false,
                },
                {
                  label: t.dailyStreak,
                  value: `${formatLocalizedNumber(animStats.streak, lang)} ${t.days}`,
                  accent: false,
                },
              ].map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.6,
                    delay: reducedMotion ? 0 : idx * 0.16,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="p-3.5 rounded-lg bg-[#1D2028] border border-white/10"
                >
                  <div className="text-xs text-[#9E9689]">{stat.label}</div>
                  <div
                    className={`text-lg font-mono-tabular font-semibold ${
                      stat.accent ? 'text-[#D4AF37]' : 'text-[#F4EFE4]'
                    }`}
                  >
                    {stat.value}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Gem Transaction Ledger */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#D4AF37]">
                {t.transactions}
              </h3>
              <button
                type="button"
                onClick={async () => {
                  await onSyncLedger();
                  setSyncMessage(t.syncedOk);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-xs text-[#F4EFE4]"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{syncMessage ?? t.syncLedger}</span>
              </button>
            </div>

            {player.economy.transactions.length === 0 ? (
              <p className="text-xs text-[#9E9689]">{t.emptyTransactions}</p>
            ) : (
              <div className="divide-y divide-white/8 rounded-lg bg-[#1D2028] border border-white/10 max-h-48 overflow-y-auto">
                {player.economy.transactions.slice(0, 20).map((tx) => (
                  <div
                    key={tx.id}
                    className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="text-[#F4EFE4] truncate">
                        {lang === 'ar' ? tx.labelAr : tx.labelEn}
                      </div>
                      <div className="text-[10px] text-[#8D8578]">
                        {formatLocalizedDate(tx.timestampMs, lang)}
                      </div>
                    </div>
                    <div
                      className={`font-mono-tabular font-semibold shrink-0 ${
                        tx.amount >= 0 ? 'text-[#6CD4A0]' : 'text-[#E89B93]'
                      }`}
                    >
                      {tx.amount >= 0 ? '+' : ''}
                      {formatLocalizedNumber(tx.amount, lang)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Storage, Privacy & Runtime Scope */}
          <section className="space-y-3 pt-2 border-t border-white/10">
            <h3 className="text-sm font-semibold text-[#D4AF37]">
              {t.privacyData}
            </h3>
            <p className="text-xs text-[#A8A092] leading-relaxed">
              {t.nativeScopeBody}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/8 hover:bg-white/14 border border-white/10 text-xs text-[#F4EFE4]"
              >
                <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{t.exportSave}</span>
              </button>

              {!confirmingReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-transparent hover:bg-[#C93B2B]/15 border border-[#C93B2B]/35 text-xs text-[#F28B82]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.resetProgress}</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetSave();
                      setConfirmingReset(false);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#C93B2B] text-xs font-semibold text-white"
                  >
                    {t.confirmReset}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="px-3 py-2 rounded-lg bg-white/8 text-xs text-[#C4BCB0]"
                  >
                    {t.cancel}
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

/* ---------------- SETTINGS & AUDIO STUDIO MODAL ---------------- */
interface SettingsModalProps {
  t: Translations;
  lang: Language;
  preferences: PlayerState['preferences'];
  customTrackName: string | null;
  onUpdatePreferences: (patch: Partial<PlayerState['preferences']>) => void;
  onUploadCustomMusic: (file: File) => Promise<void>;
  onRemoveCustomMusic: () => Promise<void>;
  onOpenOnboarding?: () => void;
  onOpenHighlightsTips?: () => void;
  onToggleNeonTiles?: () => void;
  equippedTileId?: string;
  initialTab?: SettingsTabKey;
  onClose: () => void;
}

type SettingsTabKey = 'GENERAL' | 'AUDIO' | 'TILE_SFX' | 'MUSIC';

const QualityFpsPreview: React.FC<{
  quality: GraphicsQuality;
  targetFps: TargetFps;
  lang: Language;
}> = ({ quality, targetFps, lang }) => {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    const minInterval = 1000 / Math.max(30, Math.min(120, targetFps));
    let lastDraw = 0;
    const start = performance.now();

    const step = (now: number) => {
      if (now - lastDraw >= minInterval) {
        lastDraw = now;
        const phase = ((now - start) / 1400) % 2;
        const pct = phase <= 1 ? phase : 2 - phase;
        if (dotRef.current) {
          dotRef.current.style.transform = `translate3d(${(pct * 100).toFixed(2)}%, -50%, 0)`;
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [targetFps]);

  const tileShadow =
    quality === 'LOW'
      ? '2px 2px 0 #1B4332'
      : quality === 'MEDIUM'
        ? '3px 3px 0 #1B4332, 0 4px 8px rgba(0,0,0,0.35)'
        : quality === 'ULTRA'
          ? '4px 5px 0 #0F3526, 0 8px 16px rgba(0,0,0,0.5), 0 0 12px rgba(253,224,71,0.48)'
          : '3.5px 4px 0 #123D2B, 0 6px 12px rgba(0,0,0,0.42)';

  const sparkleCount =
    quality === 'LOW' ? 0 : quality === 'MEDIUM' ? 2 : quality === 'HIGH' ? 4 : 7;

  return (
    <div className="rounded-xl bg-[#0D1A15] border border-white/10 p-3 flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2 text-[10px] text-[#A8D5BD]">
        <span className="font-semibold">
          {lang === 'ar' ? 'معاينة فورية للجودة والسلاسة' : 'Live Quality & Motion Preview'}
        </span>
        <span className="font-mono-tabular font-bold text-[#6EE7B7]">
          {formatLocalizedNumber(targetFps, lang)} FPS
        </span>
      </div>

      <div className="flex items-center gap-3">
        {/* Mini tile pair reflecting GraphicsQuality depth & glow */}
        <div
          className="relative w-24 h-12 rounded-lg border border-white/10 flex items-center justify-center gap-1 overflow-hidden shrink-0"
          style={{
            background:
              quality === 'LOW'
                ? '#0D261D'
                : quality === 'ULTRA'
                  ? 'radial-gradient(circle at 50% 45%, #1E5A43 0%, #091E16 100%)'
                  : 'radial-gradient(circle at 50% 45%, #174534 0%, #0B2219 100%)',
          }}
        >
          {Array.from({ length: sparkleCount }, (_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="absolute rounded-full pointer-events-none"
              style={{
                width: quality === 'ULTRA' ? 4 : 2.5,
                height: quality === 'ULTRA' ? 4 : 2.5,
                left: `${12 + ((i * 23) % 76)}%`,
                top: `${16 + ((i * 31) % 68)}%`,
                backgroundColor: i % 2 === 0 ? '#FDE047' : '#6EE7B7',
                opacity: quality === 'ULTRA' ? 0.95 : 0.65,
                boxShadow:
                  quality === 'ULTRA' ? '0 0 6px rgba(253,224,71,0.9)' : undefined,
              }}
            />
          ))}
          {[PREVIEW_FACE_HERON, PREVIEW_FACE_LOTUS].map((face, idx) => (
            <div
              key={face.id}
              className={`relative z-10 w-7 h-9 rounded-md bg-[#FDFBF4] border p-0.5 flex items-center justify-center ${
                idx === 0 ? '-rotate-3' : 'rotate-3'
              }`}
              style={{
                borderColor: quality === 'ULTRA' ? '#FDE047' : '#D8E3E1',
                boxShadow: tileShadow,
              }}
            >
              <TileArtwork face={face} inkPrimary="#111827" />
            </div>
          ))}
        </div>

        {/* Live RAF-paced gliding bar demonstrating targetFps smoothness */}
        <div className="flex-1 min-w-0 space-y-1">
          <div dir="ltr" className="relative h-6 rounded-full bg-black/45 border border-white/10 overflow-hidden px-1">
            <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 h-px bg-white/15" />
            <div
              ref={dotRef}
              className="absolute top-1/2 left-1 w-[calc(100%-24px)]"
              style={{ transform: 'translate3d(0%, -50%, 0)' }}
            >
              <span
                className="block w-4 h-4 rounded-full bg-gradient-to-b from-[#6EE7B7] to-[#10B981]"
                style={{
                  boxShadow:
                    quality === 'LOW'
                      ? undefined
                      : '0 0 10px rgba(52,211,153,0.75)',
                }}
              />
            </div>
          </div>
          <div className="flex items-center justify-between text-[9px] text-[#8FA89B]">
            <span>{lang === 'ar' ? 'تقطيع أقل' : 'Stepped'}</span>
            <span>{lang === 'ar' ? 'سلاسة قصوى' : 'Fluid'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SettingsModal: React.FC<SettingsModalProps> = ({
  t,
  lang,
  preferences,
  customTrackName,
  onUpdatePreferences,
  onUploadCustomMusic,
  onRemoveCustomMusic,
  onOpenOnboarding,
  onOpenHighlightsTips,
  onToggleNeonTiles,
  equippedTileId,
  initialTab = 'GENERAL',
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<SettingsTabKey>(initialTab);
  const [tileSfxTab, setTileSfxTab] = useState<'PRESS' | 'COLLISION'>('PRESS');
  const [musicTargetTab, setMusicTargetTab] = useState<'HOME' | 'GAME'>('GAME');
  const [musicCategoryFilter, setMusicCategoryFilter] = useState<'ALL' | MusicCategoryId>('ALL');

  const gameplayToggles: Array<{
    key:
      | 'hapticsEnabled'
      | 'highlightFreeTiles'
      | 'highFocusMode'
      | 'largeHighContrastTiles'
      | 'showTileCodes'
      | 'reducedMotion';
    label: string;
  }> = [
    { key: 'highFocusMode', label: t.highFocusModeLabel },
    { key: 'largeHighContrastTiles', label: t.largeTilesModeLabel },
    { key: 'highlightFreeTiles', label: t.highlightFreeTiles },
    { key: 'hapticsEnabled', label: t.hapticFeedback },
    { key: 'showTileCodes', label: t.showTileCodes },
    { key: 'reducedMotion', label: t.reducedMotion },
  ];

  const filteredTracks =
    musicCategoryFilter === 'ALL'
      ? MUSIC_TRACKS
      : MUSIC_TRACKS.filter((tr) => tr.categoryId === musicCategoryFilter);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await onUploadCustomMusic(file);
    e.target.value = '';
  };

  const activeTouchPack =
    TOUCH_SFX_PACKS.find((pk) => pk.id === (preferences.touchSfxPack ?? 'wood')) ??
    TOUCH_SFX_PACKS[0];
  const activeCrushPack =
    CRUSH_SFX_PACKS.find(
      (pk) => pk.id === (preferences.crushSfxPack ?? 'porcelain_shatter')
    ) ?? CRUSH_SFX_PACKS[0];
  const activeHapticProfile = (preferences.hapticProfile ??
    'balanced') as HapticProfileId;
  const normalizedHomeTrackId = normalizeMusicTrackId(
    preferences.menuTrackId,
    'peaceful_nature'
  );
  const normalizedGameTrackId = normalizeMusicTrackId(
    preferences.musicTrackId,
    'forest_stream'
  );
  const activeHomeTrack = MUSIC_TRACKS.find(
    (tr) => tr.id === normalizedHomeTrackId
  );
  const activeGameTrack = MUSIC_TRACKS.find(
    (tr) => tr.id === normalizedGameTrackId
  );
  const formatTrackDuration = (sec?: number) => {
    if (!sec) return '';
    const m = Math.floor(sec / 60);
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const renderToggleSwitch = (
    itemKey:
      | 'soundEnabled'
      | 'musicEnabled'
      | 'musicShuffle'
      | 'musicRepeat'
      | 'hapticsEnabled'
      | 'highlightFreeTiles'
      | 'highFocusMode'
      | 'largeHighContrastTiles'
      | 'showTileCodes'
      | 'reducedMotion',
    label: string
  ) => {
    const active = Boolean(preferences[itemKey]);
    return (
      <div
        key={itemKey}
        className="flex items-center justify-between gap-4 py-2.5"
      >
        <span className="text-xs sm:text-sm text-[#E6DFD1]">{label}</span>
        <button
          type="button"
          role="switch"
          aria-label={label}
          aria-checked={active}
          onClick={() => {
            soundEngine.unlock();
            const nextVal = !active;
            if (
              itemKey === 'hapticsEnabled' &&
              typeof navigator !== 'undefined' &&
              typeof navigator.vibrate === 'function'
            ) {
              navigator.vibrate(nextVal ? 15 : 0);
            }
            onUpdatePreferences({ [itemKey]: nextVal });
          }}
          className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
            active ? 'bg-[#D4AF37]' : 'bg-white/15'
          }`}
        >
          <span
            className={`block w-5 h-5 rounded-full bg-[#121316] transition-transform ${
              active
                ? isRtlLanguage(lang)
                  ? '-translate-x-5'
                  : 'translate-x-5'
                : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    );
  };

  const settingsTabs: Array<{
    id: SettingsTabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'GENERAL', label: t.settingsTabGeneral, icon: Globe },
    { id: 'AUDIO', label: t.settingsTabAudio, icon: Volume2 },
    { id: 'TILE_SFX', label: t.settingsTabTileSfx, icon: Sparkles },
    { id: 'MUSIC', label: t.settingsTabMusic, icon: Music },
  ];

  const isNeonActive = equippedTileId === 'tile_neon_cyber';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-2xl max-h-[90vh] rounded-2xl bg-[#16181E] border border-[#D4AF37]/30 flex flex-col overflow-hidden shadow-2xl">
        {/* Clean Header with Standardized Top-Start BackButton */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-white/10 flex items-center gap-3 shrink-0">
          <BackButton
            lang={lang}
            label={t.backBtnLabel}
            onClick={onClose}
            size="sm"
            tone="neutral"
          />
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F4EFE4] truncate">
            {t.settings}
          </h2>
        </div>

        {/* Organized 4-Tab Navigation Strip (Tile Packs moved to standalone modal) */}
        <div className="px-3 sm:px-5 py-2.5 border-b border-white/10 bg-[#101217] grid grid-cols-4 gap-1.5 shrink-0">
          {settingsTabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playButtonTap();
                  setActiveTab(tab.id);
                }}
                className={`min-h-[42px] px-1.5 sm:px-2 py-2 rounded-xl text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                  selected
                    ? 'bg-[#D4AF37] text-[#141310] shadow'
                    : 'bg-[#1A1D25] text-[#C4BCB0] hover:text-[#F4EFE4] border border-white/8'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* TAB 1: GENERAL (5 Languages, Gameplay, Interactive Guide) */}
          {activeTab === 'GENERAL' && (
            <div className="space-y-5">
              <section className="space-y-2.5">
                <h3 className="text-xs font-semibold text-[#D4AF37]">{t.language}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SUPPORTED_LANGUAGES.map((opt) => {
                    const selected = lang === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.playButtonTap();
                          onUpdatePreferences({ language: opt.code });
                        }}
                        className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all ${
                          selected
                            ? 'bg-gradient-to-b from-[#FDE047] to-[#D4AF37] border-[#FEF08A] text-[#141310] shadow'
                            : 'bg-[#1A1D25] border-white/10 text-[#C4BCB0] hover:text-[#F4EFE4] hover:border-white/25'
                        }`}
                      >
                        <span className={`text-[10px] font-mono-tabular px-1.5 py-0.5 rounded-full ${selected ? 'bg-black/15 text-[#141310]' : 'bg-white/10 text-[#D4AF37]'}`}>
                          {opt.shortLabel}
                        </span>
                        <span>{opt.nativeLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-2.5 pt-2 border-t border-white/8">
                <h3 className="text-xs font-semibold text-[#D4AF37] pb-1">
                  {t.settingsGameplayMenu}
                </h3>
                <div className="rounded-xl bg-[#1A1D25] border border-white/10 px-4 divide-y divide-white/6">
                  {onToggleNeonTiles && (
                    <div className="flex items-center justify-between gap-4 py-2.5">
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-medium text-[#E6DFD1]">
                          {t.neonTileStyleLabel}
                        </div>
                        <div className="text-[11px] text-[#A8A092]">
                          {t.neonTileStyleDesc}
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-label={t.neonTileStyleLabel}
                        aria-checked={isNeonActive}
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.playButtonTap();
                          onToggleNeonTiles();
                        }}
                        className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                          isNeonActive ? 'bg-[#22D3EE]' : 'bg-white/15'
                        }`}
                      >
                        <span
                          className={`block w-5 h-5 rounded-full bg-[#121316] transition-transform ${
                            isNeonActive
                              ? isRtlLanguage(lang)
                                ? '-translate-x-5'
                                : 'translate-x-5'
                              : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  )}
                  {gameplayToggles.map((item) =>
                    renderToggleSwitch(item.key, item.label)
                  )}
                </div>
                <div className="rounded-xl bg-[#11151B]/80 border border-white/6 px-3.5 py-2.5 space-y-1">
                  <p className="text-[11px] text-[#A8A092] leading-snug">
                    {t.highFocusModeDesc}
                  </p>
                  <p className="text-[11px] text-[#A8A092] leading-snug">
                    {t.largeTilesModeDesc}
                  </p>
                </div>
                <div className="pt-1">
                  <PWAInstallButton t={t} />
                </div>

                {/* Haptic Feedback Profiles */}
                <div className="pt-2 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37]">
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>{t.hapticProfileTitle}</span>
                    </span>
                  </div>
                  <p className="text-[11px] text-[#9E9689] leading-snug">
                    {t.hapticProfileDesc}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {HAPTIC_PROFILES.map((profile) => {
                      const selected = activeHapticProfile === profile.id;
                      return (
                        <button
                          key={profile.id}
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            soundEngine.playButtonTap();
                            previewHapticProfile(profile.id);
                            onUpdatePreferences({
                              hapticProfile: profile.id,
                              hapticsEnabled: true,
                            });
                          }}
                          className={`text-start p-3 rounded-xl border transition-colors ${
                            selected
                              ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F4EFE4]'
                              : 'bg-[#1A1D25] hover:bg-[#232732] border-white/10 text-[#C4BCB0]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold truncate">
                              {lang === 'ar' ? profile.nameAr : profile.nameEn}
                            </span>
                            {selected && (
                              <Check className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                            )}
                          </div>
                          <p className="text-[10px] opacity-75 leading-tight mt-0.5 line-clamp-2">
                            {lang === 'ar' ? profile.descAr : profile.descEn}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Graphics Quality & Target FPS Cap Controls */}
                {(() => {
                  const currentQuality: GraphicsQuality =
                    preferences.graphicsQuality ?? 'HIGH';
                  const qIdx = Math.max(0, VALID_GRAPHICS_QUALITIES.indexOf(currentQuality));
                  const qualityLabels: Record<GraphicsQuality, { ar: string; en: string; descAr: string; descEn: string }> = {
                    LOW: {
                      ar: 'منخفضة',
                      en: 'Low',
                      descAr: 'أعلى كفاءة وأقل استهلاك للبطارية — بدون جزيئات خلفية أو حركات ثقيلة.',
                      descEn: 'Max battery & speed — disables ambient particles and heavy backdrop motion.',
                    },
                    MEDIUM: {
                      ar: 'متوسطة',
                      en: 'Medium',
                      descAr: 'أداء سلس للأجهزة المتوسطة مع جزيئات وحركة خفيفة.',
                      descEn: 'Balanced for mid-range devices with light particles and calmer motion.',
                    },
                    HIGH: {
                      ar: 'عالية',
                      en: 'High',
                      descAr: 'الإعداد الافتراضي المتوازن بين الجمال البصري والسرعة.',
                      descEn: 'Default crisp balance of rich visuals and responsive smoothness.',
                    },
                    ULTRA: {
                      ar: 'فائقة',
                      en: 'Ultra',
                      descAr: 'أقصى كثافة جزيئات وتفاصيل بصرية متوهجة للأجهزة القوية.',
                      descEn: 'Maximum particle richness and luminous glow for flagship devices.',
                    },
                  };

                  const currentFps: TargetFps = (preferences.targetFps ?? 60) as TargetFps;
                  const fIdx = Math.max(0, VALID_TARGET_FPS.indexOf(currentFps));
                  const fpsHint =
                    currentFps <= 45
                      ? lang === 'ar'
                        ? 'توفير البطارية وخفض حرارة الجهاز.'
                        : 'Saves battery and keeps device cooler.'
                      : currentFps === 60
                        ? lang === 'ar'
                          ? 'معدل متوازن ومناسب لمعظم الشاشات.'
                          : 'Balanced pacing for most displays.'
                        : lang === 'ar'
                          ? 'سلاسة فائقة للشاشات عالية التردد.'
                          : 'Ultra-fluid pacing for high-refresh screens.';

                  const setQualityByIndex = (nextIdx: number) => {
                    const clamped = Math.max(0, Math.min(VALID_GRAPHICS_QUALITIES.length - 1, nextIdx));
                    soundEngine.unlock();
                    soundEngine.playButtonTap();
                    onUpdatePreferences({ graphicsQuality: VALID_GRAPHICS_QUALITIES[clamped] });
                  };

                  const setFpsByIndex = (nextIdx: number) => {
                    const clamped = Math.max(0, Math.min(VALID_TARGET_FPS.length - 1, nextIdx));
                    soundEngine.unlock();
                    soundEngine.playButtonTap();
                    onUpdatePreferences({ targetFps: VALID_TARGET_FPS[clamped] });
                  };

                  return (
                    <div className="pt-3 space-y-3 border-t border-white/8">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37]">
                        <Gauge className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'ar'
                            ? 'دقة الرسوميات ومعدل الإطارات (FPS)'
                            : 'Graphics Quality & FPS Cap'}
                        </span>
                      </div>

                      <div className="rounded-xl bg-[#1A1D25] border border-white/10 p-3.5 space-y-4">
                        {/* Quality Stepper + Preset Chips */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#E6DFD1]">
                              {lang === 'ar' ? 'دقة الرسوميات' : 'Resolution / Quality'}
                            </span>
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setQualityByIndex(qIdx - 1)}
                                disabled={qIdx === 0}
                                aria-label={lang === 'ar' ? 'تقليل الدقة' : 'Decrease quality'}
                                className="w-7 h-7 rounded-lg bg-[#11151B] hover:bg-[#232732] disabled:opacity-35 border border-white/12 text-[#F4EFE4] inline-flex items-center justify-center"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="min-w-[64px] text-center text-xs font-bold text-[#FDE047]">
                                {lang === 'ar'
                                  ? qualityLabels[currentQuality].ar
                                  : qualityLabels[currentQuality].en}
                              </span>
                              <button
                                type="button"
                                onClick={() => setQualityByIndex(qIdx + 1)}
                                disabled={qIdx === VALID_GRAPHICS_QUALITIES.length - 1}
                                aria-label={lang === 'ar' ? 'زيادة الدقة' : 'Increase quality'}
                                className="w-7 h-7 rounded-lg bg-[#11151B] hover:bg-[#232732] disabled:opacity-35 border border-white/12 text-[#F4EFE4] inline-flex items-center justify-center"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-4 gap-1.5">
                            {VALID_GRAPHICS_QUALITIES.map((q) => {
                              const active = currentQuality === q;
                              return (
                                <button
                                  key={q}
                                  type="button"
                                  onClick={() => {
                                    soundEngine.unlock();
                                    soundEngine.playButtonTap();
                                    onUpdatePreferences({ graphicsQuality: q });
                                  }}
                                  className={`py-1.5 px-1 rounded-lg border text-[11px] font-bold transition ${
                                    active
                                      ? 'bg-gradient-to-b from-[#FDE047] to-[#D4AF37] border-[#FEF08A] text-[#141310]'
                                      : 'bg-[#11151B] hover:bg-[#232732] border-white/10 text-[#C4BCB0]'
                                  }`}
                                >
                                  {lang === 'ar' ? qualityLabels[q].ar : qualityLabels[q].en}
                                </button>
                              );
                            })}
                          </div>
                          <p className="text-[10px] text-[#A8A092] leading-snug">
                            {lang === 'ar'
                              ? qualityLabels[currentQuality].descAr
                              : qualityLabels[currentQuality].descEn}
                          </p>
                        </div>

                        {/* FPS Cap Stepper + Preset Chips */}
                        <div className="space-y-2 pt-3 border-t border-white/8">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#E6DFD1]">
                              {lang === 'ar' ? 'عدد الإطارات بالثانية (FPS)' : 'Frame Rate Limit (FPS)'}
                            </span>
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setFpsByIndex(fIdx - 1)}
                                disabled={fIdx === 0}
                                aria-label={lang === 'ar' ? 'تقليل الإطارات' : 'Decrease FPS'}
                                className="w-7 h-7 rounded-lg bg-[#11151B] hover:bg-[#232732] disabled:opacity-35 border border-white/12 text-[#F4EFE4] inline-flex items-center justify-center"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="min-w-[64px] text-center text-xs font-mono-tabular font-bold text-[#6EE7B7]">
                                {formatLocalizedNumber(currentFps, lang)} FPS
                              </span>
                              <button
                                type="button"
                                onClick={() => setFpsByIndex(fIdx + 1)}
                                disabled={fIdx === VALID_TARGET_FPS.length - 1}
                                aria-label={lang === 'ar' ? 'زيادة الإطارات' : 'Increase FPS'}
                                className="w-7 h-7 rounded-lg bg-[#11151B] hover:bg-[#232732] disabled:opacity-35 border border-white/12 text-[#F4EFE4] inline-flex items-center justify-center"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-5 gap-1.5">
                            {VALID_TARGET_FPS.map((fpsVal) => {
                              const active = currentFps === fpsVal;
                              return (
                                <button
                                  key={fpsVal}
                                  type="button"
                                  onClick={() => {
                                    soundEngine.unlock();
                                    soundEngine.playButtonTap();
                                    onUpdatePreferences({ targetFps: fpsVal });
                                  }}
                                  className={`py-1.5 rounded-lg border text-[11px] font-mono-tabular font-bold transition ${
                                    active
                                      ? 'bg-gradient-to-b from-[#34D399] to-[#059669] border-[#6EE7B7] text-[#052E1C]'
                                      : 'bg-[#11151B] hover:bg-[#232732] border-white/10 text-[#C4BCB0]'
                                  }`}
                                >
                                  {formatLocalizedNumber(fpsVal, lang)}
                                </button>
                              );
                            })}
                          </div>
                          <p className="text-[10px] text-[#A8A092] leading-snug">{fpsHint}</p>
                        </div>

                        {/* Live Visual Preview of Selected Quality & FPS Pacing */}
                        <QualityFpsPreview
                          quality={currentQuality}
                          targetFps={currentFps}
                          lang={lang}
                        />
                      </div>
                    </div>
                  );
                })()}
              </section>

              {onOpenOnboarding && (
                <button
                  type="button"
                  onClick={onOpenOnboarding}
                  className="w-full min-h-[46px] inline-flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#1A1D25] hover:bg-[#222733] border border-[#D4AF37]/30 text-sm font-semibold text-[#F4EFE4] transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <BookOpen className="w-4 h-4 text-[#D4AF37]" />
                    <span>{t.howToPlay}</span>
                  </span>
                </button>
              )}

              {onOpenHighlightsTips && (
                <button
                  type="button"
                  onClick={onOpenHighlightsTips}
                  className="w-full min-h-[46px] inline-flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0D3828] hover:bg-[#134D38] border border-[#D4AF37]/35 text-sm font-semibold text-[#FCE38A] transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-[#FCE38A]" />
                    <span>{t.tipsModalOpenSettingsBtn}</span>
                  </span>
                </button>
              )}

              <p className="text-xs text-[#8D8578] pt-1">{t.offlineReady}</p>
            </div>
          )}

          {/* TAB 2: AUDIO & VOLUME */}
          {activeTab === 'AUDIO' && (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#1A1D25] border border-white/10 px-4 divide-y divide-white/6">
                {renderToggleSwitch('soundEnabled', t.soundEffects)}
                {renderToggleSwitch('musicEnabled', t.ambientMusic)}
              </div>

              <div className="rounded-xl bg-[#1A1D25] border border-white/10 p-4 space-y-4">
                <label className="block space-y-2 text-xs text-[#C4BCB0]">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#F4EFE4]">{t.musicVolume}</span>
                    <span className="font-mono-tabular text-sm font-bold text-[#D4AF37]">
                      {Math.round((preferences.musicVolume ?? 0.65) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round((preferences.musicVolume ?? 0.65) * 100)}
                    onChange={(e) =>
                      onUpdatePreferences({
                        musicVolume: Number(e.target.value) / 100,
                      })
                    }
                    className="w-full accent-[#D4AF37]"
                  />
                </label>

                <label className="block space-y-2 text-xs text-[#C4BCB0] pt-2 border-t border-white/8">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#F4EFE4]">{t.sfxVolume}</span>
                    <span className="font-mono-tabular text-sm font-bold text-[#D4AF37]">
                      {Math.round((preferences.sfxVolume ?? 0.8) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round((preferences.sfxVolume ?? 0.8) * 100)}
                    onChange={(e) =>
                      onUpdatePreferences({
                        sfxVolume: Number(e.target.value) / 100,
                      })
                    }
                    className="w-full accent-[#D4AF37]"
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 3: TILE SOUNDS (PRESS vs COLLISION) */}
          {activeTab === 'TILE_SFX' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl bg-[#101217] p-1 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setTileSfxTab('PRESS')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      tileSfxTab === 'PRESS'
                        ? 'bg-[#D4AF37] text-[#141310]'
                        : 'text-[#C4BCB0] hover:text-[#F4EFE4]'
                    }`}
                  >
                    {t.pressSoundLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTileSfxTab('COLLISION')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      tileSfxTab === 'COLLISION'
                        ? 'bg-[#D4AF37] text-[#141310]'
                        : 'text-[#C4BCB0] hover:text-[#F4EFE4]'
                    }`}
                  >
                    {t.collisionSoundLabel}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (tileSfxTab === 'PRESS') {
                      soundEngine.previewCrushPack(activeTouchPack.pairedCrushId);
                      onUpdatePreferences({
                        touchSfxPack: activeTouchPack.id,
                        crushSfxPack: activeTouchPack.pairedCrushId,
                        soundEnabled: true,
                      });
                    } else {
                      soundEngine.previewTouchPack(activeCrushPack.pairedTouchId);
                      onUpdatePreferences({
                        touchSfxPack: activeCrushPack.pairedTouchId,
                        crushSfxPack: activeCrushPack.id,
                        soundEnabled: true,
                      });
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 border border-white/12 text-xs font-medium text-[#E6DFD1] whitespace-nowrap transition-colors"
                >
                  {t.syncTileSounds}
                </button>
              </div>

              <p className="text-xs text-[#9E9689]">
                {tileSfxTab === 'PRESS' ? t.touchSfxSubtitle : t.crushSfxSubtitle}
              </p>

              {tileSfxTab === 'PRESS' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {TOUCH_SFX_PACKS.map((pack) => {
                    const selected = (preferences.touchSfxPack ?? 'wood') === pack.id;
                    return (
                      <button
                        key={pack.id}
                        type="button"
                        onClick={() => {
                          soundEngine.previewTouchPack(pack.id);
                          onUpdatePreferences({
                            touchSfxPack: pack.id,
                            soundEnabled: true,
                          });
                        }}
                        className={`min-h-[54px] text-start p-3 rounded-xl border transition-colors ${
                          selected
                            ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F4EFE4]'
                            : 'bg-[#1A1D25] hover:bg-[#232732] border-white/10 text-[#C4BCB0]'
                        }`}
                      >
                        <div className="text-xs font-semibold truncate">
                          {lang === 'ar' ? pack.nameAr : pack.nameEn}
                        </div>
                        <div className="text-[10px] opacity-75 leading-tight mt-0.5 line-clamp-2">
                          {lang === 'ar' ? pack.descAr : pack.descEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {CRUSH_SFX_PACKS.map((pack) => {
                    const selected =
                      (preferences.crushSfxPack ?? 'porcelain_shatter') === pack.id;
                    return (
                      <button
                        key={pack.id}
                        type="button"
                        onClick={() => {
                          soundEngine.previewCrushPack(pack.id);
                          onUpdatePreferences({
                            crushSfxPack: pack.id,
                            soundEnabled: true,
                          });
                        }}
                        className={`min-h-[54px] text-start p-3 rounded-xl border transition-colors ${
                          selected
                            ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F4EFE4]'
                            : 'bg-[#1A1D25] hover:bg-[#232732] border-white/10 text-[#C4BCB0]'
                        }`}
                      >
                        <div className="text-xs font-semibold truncate">
                          {lang === 'ar' ? pack.nameAr : pack.nameEn}
                        </div>
                        <div className="text-[10px] opacity-75 leading-tight mt-0.5 line-clamp-2">
                          {lang === 'ar' ? pack.descAr : pack.descEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Combo & Special Trigger Audio + Haptic Preview Strip */}
              <div className="pt-3 border-t border-white/10 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37]">
                  <Zap className="w-3.5 h-3.5" />
                  <span>{t.sfxSpecialTestTitle}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.previewComboTier(3);
                      if (
                        preferences.hapticsEnabled &&
                        typeof navigator !== 'undefined' &&
                        typeof navigator.vibrate === 'function'
                      ) {
                        navigator.vibrate(
                          resolveMatchHapticPattern(3, undefined, activeHapticProfile)
                        );
                      }
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#1A1D25] hover:bg-[#252A36] border border-white/12 text-[11px] font-medium text-[#E6DFD1] transition-colors"
                  >
                    {t.sfxTestCombo3}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.previewComboTier(6);
                      if (
                        preferences.hapticsEnabled &&
                        typeof navigator !== 'undefined' &&
                        typeof navigator.vibrate === 'function'
                      ) {
                        navigator.vibrate(
                          resolveMatchHapticPattern(6, undefined, activeHapticProfile)
                        );
                      }
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#1A1D25] hover:bg-[#252A36] border border-white/12 text-[11px] font-medium text-[#E6DFD1] transition-colors"
                  >
                    {t.sfxTestCombo6}
                  </button>
                  {(
                    [
                      ['CROWN_SHIELD_DROP', t.sfxTestCrown],
                      ['CHAIN_SNAP', t.sfxTestChain],
                      ['EMBER_DEFUSE', t.sfxTestEmber],
                      ['FROST_MELT', t.sfxTestFrost],
                      ['VAULT_OPEN', t.sfxTestVault],
                    ] as Array<[SpecialTriggerSoundKind, string]>
                  ).map(([triggerKind, label]) => (
                    <button
                      key={triggerKind}
                      type="button"
                      onClick={() => {
                        soundEngine.previewSpecialTrigger(triggerKind);
                        triggerSpecialEventHaptic(
                          Boolean(preferences.hapticsEnabled),
                          activeHapticProfile,
                          triggerKind
                        );
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-[#1A1D25] hover:bg-[#252A36] border border-white/12 text-[11px] font-medium text-[#E6DFD1] transition-colors"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: MUSIC & CUSTOM AUDIO */}
          {activeTab === 'MUSIC' && (
            <div className="space-y-4">
              {/* 1. Playback Mode Card */}
              <section className="space-y-2">
                <h3 className="text-xs font-semibold text-[#D4AF37]">
                  {t.ambientMusic}
                </h3>
                <div className="rounded-xl bg-[#1A1D25] border border-white/10 px-4 divide-y divide-white/6">
                  {renderToggleSwitch('musicRepeat', t.musicRepeat)}
                  {renderToggleSwitch('musicShuffle', t.musicShuffle)}
                </div>
              </section>

              {/* 2. Destination Context (Home vs Game) + Track Picker */}
              <section className="space-y-3 pt-2 border-t border-white/8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-xl bg-[#101217] p-1 border border-white/10">
                    <button
                      type="button"
                      onClick={() => setMusicTargetTab('HOME')}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        musicTargetTab === 'HOME'
                          ? 'bg-[#D4AF37] text-[#141310]'
                          : 'text-[#C4BCB0] hover:text-[#F4EFE4]'
                      }`}
                    >
                      {t.homeMusicTrack}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMusicTargetTab('GAME')}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        musicTargetTab === 'GAME'
                          ? 'bg-[#D4AF37] text-[#141310]'
                          : 'text-[#C4BCB0] hover:text-[#F4EFE4]'
                      }`}
                    >
                      {t.gameMusicTrack}
                    </button>
                  </div>

                  <span className="text-xs text-[#8CE0B8] truncate max-w-[200px]">
                    {musicTargetTab === 'HOME'
                      ? normalizedHomeTrackId === 'custom_user_track' && customTrackName
                        ? customTrackName
                        : activeHomeTrack
                          ? lang === 'ar'
                            ? activeHomeTrack.nameAr
                            : activeHomeTrack.nameEn
                          : ''
                      : normalizedGameTrackId === 'custom_user_track' && customTrackName
                        ? customTrackName
                        : activeGameTrack
                          ? lang === 'ar'
                            ? activeGameTrack.nameAr
                            : activeGameTrack.nameEn
                          : ''}
                  </span>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMusicCategoryFilter('ALL')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                      musicCategoryFilter === 'ALL'
                        ? 'bg-[#D4AF37] text-[#141310]'
                        : 'bg-[#1A1D25] text-[#C4BCB0] hover:text-[#F4EFE4] border border-white/8'
                    }`}
                  >
                    {t.allCategories} ({formatLocalizedNumber(MUSIC_TRACKS.length, lang)})
                  </button>
                  {MUSIC_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setMusicCategoryFilter(cat.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                        musicCategoryFilter === cat.id
                          ? 'bg-[#D4AF37] text-[#141310]'
                          : 'bg-[#1A1D25] text-[#C4BCB0] hover:text-[#F4EFE4] border border-white/8'
                      }`}
                    >
                      {lang === 'ar' ? cat.nameAr : cat.nameEn}
                    </button>
                  ))}
                </div>

                {/* Deduplicated Unique Track List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {filteredTracks.map((track) => {
                    const selected =
                      musicTargetTab === 'HOME'
                        ? normalizedHomeTrackId === track.id
                        : normalizedGameTrackId === track.id;
                    const durText = formatTrackDuration(track.durationSec);
                    return (
                      <button
                        key={`${musicTargetTab}-${track.id}`}
                        type="button"
                        onClick={() => {
                          soundEngine.unlock();
                          onUpdatePreferences({
                            musicEnabled: true,
                            musicShuffle: false,
                            musicRepeat: true,
                            ...(musicTargetTab === 'HOME'
                              ? { menuTrackId: track.id }
                              : { musicTrackId: track.id }),
                          });
                        }}
                        className={`text-start p-3 rounded-xl border transition-colors flex items-center justify-between gap-2 ${
                          selected
                            ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F4EFE4]'
                            : 'bg-[#1A1D25] hover:bg-[#232732] border-white/10 text-[#C4BCB0]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate flex items-center gap-1.5">
                            {selected && <Check className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />}
                            <span className="truncate">
                              {lang === 'ar' ? track.nameAr : track.nameEn}
                            </span>
                          </div>
                          <div className="text-[10px] opacity-75 truncate mt-0.5">
                            {lang === 'ar' ? track.categoryAr : track.categoryEn}
                          </div>
                        </div>
                        {durText && (
                          <span className="shrink-0 font-mono-tabular text-[10px] px-1.5 py-0.5 rounded bg-black/25 text-[#FCE38A]/85">
                            {durText}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 3. Custom Audio Upload */}
              <div className="rounded-xl bg-[#1A1D25] border border-white/10 p-3.5 space-y-2.5">
                <div className="text-xs font-semibold text-[#F4EFE4]">
                  {t.customMusicSection}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#E1BE4C] text-[#141310] text-xs font-semibold transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{t.uploadCustomMusic}</span>
                  </button>

                  {customTrackName && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.unlock();
                          onUpdatePreferences(
                            musicTargetTab === 'HOME'
                              ? { menuTrackId: 'custom_user_track', musicEnabled: true }
                              : { musicTrackId: 'custom_user_track', musicEnabled: true }
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1A2822] border border-[#2E8B6E] text-xs text-[#8CE0B8] truncate max-w-[180px]"
                      >
                        <Shuffle className="w-3 h-3 shrink-0" />
                        <span className="truncate">{customTrackName}</span>
                      </button>

                      <button
                        type="button"
                        onClick={onRemoveCustomMusic}
                        className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg hover:bg-[#C93B2B]/15 border border-[#C93B2B]/35 text-xs text-[#F28B82]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.removeCustomMusic}</span>
                      </button>
                    </>
                  )}
                </div>
                <p className="text-[11px] text-[#8D8578]">{t.customMusicHint}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------- DAILY STREAK & INTERVAL PRIZES MODAL ---------------- */
interface DailyStreakModalProps {
  t: Translations;
  lang: Language;
  streakDays: number;
  lostStreakDays?: number | null;
  gems: number;
  claimedMilestones: number[];
  onClaimMilestone: (targetDays: number) => void;
  onRepairStreak?: () => void;
  onRestoreStreakByAd?: (adNonce: string) => void;
  onOpenGemStore?: () => void;
  onClose: () => void;
}

export const DailyStreakModal: React.FC<DailyStreakModalProps> = ({
  t,
  lang,
  streakDays,
  lostStreakDays = null,
  gems,
  claimedMilestones,
  onClaimMilestone,
  onRepairStreak,
  onRestoreStreakByAd,
  onOpenGemStore,
  onClose,
}) => {
  const [adBusy, setAdBusy] = useState(false);
  const [adPhase, setAdPhase] = useState<RewardedAdPhase>('IDLE');
  const [adMsg, setAdMsg] = useState<string | null>(null);
  const safeDays = Math.max(1, Math.floor(streakDays));
  const streakInfo = getStreakMilestoneInfo(safeDays);
  const claimedSet = new Set(claimedMilestones);
  const hasLostStreak = typeof lostStreakDays === 'number' && lostStreakDays > 1;
  const repairCost = hasLostStreak ? getStreakRepairGemCost(lostStreakDays) : 0;
  const canAffordRepair = gems >= repairCost;

  useEffect(() => {
    return admobService.subscribePhase((next) => setAdPhase(next));
  }, []);

  const handleWatchAdRestore = async () => {
    if (adBusy || !onRestoreStreakByAd) return;
    setAdBusy(true);
    setAdMsg(null);
    const result = await admobService.requestAndShowRewardedAd({
      kind: 'STREAK_RESTORE',
    });
    setAdBusy(false);
    if (
      result.earned &&
      result.status === 'REWARD_EARNED' &&
      result.target?.kind === 'STREAK_RESTORE'
    ) {
      onRestoreStreakByAd(result.nonce);
      return;
    }
    setAdMsg(lang === 'ar' ? result.messageAr : result.messageEn);
  };

  // 7-day visual sequence rhythm window anchored around the player's current day
  const windowStart = Math.max(1, safeDays - 2);
  const rhythmDays = Array.from({ length: 7 }, (_, idx) => windowStart + idx);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[120] bg-black/72 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[78vh] rounded-2xl bg-gradient-to-b from-[#0E2B20]/96 to-[#071811]/97 border border-[#F5C451]/45 flex flex-col overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.72)]"
      >
        <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex items-center gap-3">
          <BackButton
            lang={lang}
            label={t.backBtnLabel}
            onClick={onClose}
            size="sm"
            tone="emerald"
          />
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-full bg-gradient-to-b from-[#F97316]/35 to-[#9A3412]/60 border border-[#FB923C]/60 inline-flex items-center justify-center text-[#FDE047] shrink-0">
              <Flame className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#FDFBF4] truncate">
                {t.dailyStreakTitle}
              </h2>
              <p className="text-[11px] text-[#A8CCB9] truncate">{t.dailyStreakSubtitle}</p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {/* Lost Sequence Warning & Gem Repair Panel */}
          {hasLostStreak && (
            <div
              role="alert"
              className="rounded-2xl bg-gradient-to-br from-[#2B1410] via-[#22120E] to-[#170D0A] border border-[#F59E0B]/65 p-4 space-y-3 shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F59E0B]/18 border border-[#F59E0B]/55 text-[#FBBF24] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="text-sm font-bold text-[#FEF3C7]">
                    {t.streakLostWarningTitle}
                  </div>
                  <p className="text-xs text-[#FDE68A]/90 leading-relaxed">
                    {t.streakLostWarningBody.replace(
                      '{n}',
                      formatLocalizedNumber(lostStreakDays, lang)
                    )}
                  </p>
                  <p className="text-[11px] text-[#FDBA74]/85">
                    {t.streakRepairRuleNote}
                  </p>
                </div>
              </div>

              {onRepairStreak && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
                  <div className="text-xs font-mono-tabular text-[#FDE68A]">
                    {t.gems}: <span className="font-bold text-[#F5C451]">{formatLocalizedNumber(gems, lang)}</span>
                  </div>

                  {canAffordRepair ? (
                    <button
                      type="button"
                      onClick={onRepairStreak}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-b from-[#FDE047] via-[#F5C451] to-[#E5AF37] text-[#141310] text-xs font-bold shadow hover:brightness-105 transition whitespace-nowrap"
                    >
                      <span>{t.streakRepairBtn}</span>
                      <span className="inline-flex items-center gap-1 font-mono-tabular">
                        <Gem className="w-3.5 h-3.5" />
                        {formatLocalizedNumber(repairCost, lang)}
                      </span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[#FCA5A5]">
                        {t.streakInsufficientGems.replace(
                          '{n}',
                          formatLocalizedNumber(repairCost, lang)
                        )}
                      </span>
                      {onOpenGemStore && (
                        <button
                          type="button"
                          onClick={onOpenGemStore}
                          className="px-3 py-1.5 rounded-lg bg-[#F5C451] text-[#09291B] text-xs font-bold whitespace-nowrap"
                        >
                          {t.streakGetMoreGemsBtn}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {onRestoreStreakByAd && (
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    disabled={adBusy}
                    onClick={() => void handleWatchAdRestore()}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F3A2E] hover:bg-[#274B3B] disabled:opacity-60 border border-[#34D399]/55 text-xs sm:text-sm font-semibold text-[#E6F8EE] transition-colors"
                  >
                    {adBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#34D399]" />
                    ) : (
                      <Tv className="w-4 h-4 text-[#34D399]" />
                    )}
                    <span>
                      {adBusy
                        ? adPhase === 'LOADING'
                          ? t.adLoading
                          : t.adPresentingNow
                        : t.watchAdRestoreDailyStreak}
                    </span>
                  </button>
                  {adMsg && (
                    <div className="rounded-lg bg-[#2B1B1B] border border-[#EF4444]/45 p-2.5 text-[11px] text-[#FCA5A5] flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{adMsg}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Hero Flame Summary + 7-Day Rhythm Track */}
          <div className="rounded-2xl bg-[#092017]/95 border border-[#F5C451]/30 p-4 space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 64 64"
                  className="w-full h-full drop-shadow-[0_6px_14px_rgba(249,115,22,0.5)]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="modalStreakFlameOuter" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#FDE047" />
                      <stop offset="48%" stopColor="#F97316" />
                      <stop offset="100%" stopColor="#DC2626" />
                    </linearGradient>
                    <linearGradient id="modalStreakFlameInner" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#FEF08A" />
                      <stop offset="100%" stopColor="#F59E0B" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M33.5 5C34.2 14.5 26 19.2 26 27.2C26 29.8 27.4 31.8 29.1 32.8C27.5 29.5 28.4 25.1 32.2 22.3C31.7 26.8 34.8 30.2 38.2 31.6C39.2 28.5 41.3 25.9 43.8 24.4C47.7 28.8 50 34.4 50 40.4C50 51.1 41.9 59 32 59C21.5 59 14 51.1 14 40.4C14 29.7 22.6 20.7 27.6 13.6C29.8 10.5 31.8 7.5 33.5 5Z"
                    fill="url(#modalStreakFlameOuter)"
                  />
                  <path
                    d="M32.4 26.5C36.6 31.3 41 35.8 41 42.1C41 48.2 36.8 53 32 53C26.9 53 23 48.2 23 42.1C23 36.4 27.4 32 32.4 26.5Z"
                    fill="url(#modalStreakFlameInner)"
                  />
                  <text
                    x="32"
                    y="42.5"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#FFFFFF"
                    stroke="#5C1904"
                    strokeWidth="3.6"
                    paintOrder="stroke"
                    fontWeight="800"
                    fontSize={safeDays >= 100 ? '14' : '18'}
                  >
                    {formatLocalizedNumber(safeDays, lang)}
                  </text>
                </svg>
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-[#9AC2AD]">
                  {t.streakCurrentLabel}
                </div>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-display text-2xl font-bold text-[#F5C451] tabular-nums">
                    {formatLocalizedNumber(safeDays, lang)} {t.days}
                  </span>
                  <span className="text-xs font-medium text-[#D5E9DE]">
                    · {lang === 'ar' ? streakInfo.tierAr : streakInfo.tierEn}
                  </span>
                </div>
                <p className="text-[11px] text-[#8FB7A2]">{t.streakFlameActiveHint}</p>
              </div>
            </div>

            {/* 7-Day Visual Rhythm Stepper */}
            <div className="space-y-2 pt-2 border-t border-white/8">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#B4DEC7] font-medium">{t.streakStepsTitle}</span>
                <span className="font-mono-tabular text-[#F5C451]">
                  {t.streakMilestoneNext}: {formatLocalizedNumber(streakInfo.nextMilestone, lang)} {t.days}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {rhythmDays.map((dayNum) => {
                  const isActive = dayNum <= safeDays;
                  const isToday = dayNum === safeDays;
                  return (
                    <div
                      key={dayNum}
                      className={`rounded-xl py-2 px-1 flex flex-col items-center justify-center border text-center transition-colors ${
                        isToday
                          ? 'bg-[#F5C451]/22 border-[#F5C451] text-[#FDE047]'
                          : isActive
                            ? 'bg-[#34D399]/16 border-[#34D399]/45 text-[#6EE7B7]'
                            : 'bg-white/4 border-white/8 text-[#7C9F8C]'
                      }`}
                    >
                      {isToday ? (
                        <Flame className="w-3.5 h-3.5 mb-0.5" />
                      ) : isActive ? (
                        <Check className="w-3.5 h-3.5 mb-0.5" />
                      ) : (
                        <span className="w-3.5 h-3.5 mb-0.5 inline-flex items-center justify-center text-[10px]">
                          ·
                        </span>
                      )}
                      <span className="font-mono-tabular text-[10px] font-bold leading-none">
                        {formatLocalizedNumber(dayNum, lang)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden mt-1">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#34D399] via-[#F5C451] to-[#FBBF24] transition-all duration-300"
                  style={{ width: `${streakInfo.progressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Interval Milestone Prizes Ladder */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#B4DEC7]">
              <span>{t.streakIntervalPrizesTitle}</span>
              <span className="font-mono-tabular text-[#9AC2AD]">
                {formatLocalizedNumber(claimedMilestones.length, lang)}/
                {formatLocalizedNumber(STREAK_MILESTONE_PRIZES.length, lang)}
              </span>
            </div>

            <div className="space-y-2.5">
              {STREAK_MILESTONE_PRIZES.map((prize) => {
                const isClaimed = claimedSet.has(prize.targetDays);
                const isReached = safeDays >= prize.targetDays;
                const isClaimable = isReached && !isClaimed;
                const daysLeft = Math.max(0, prize.targetDays - safeDays);

                return (
                  <div
                    key={prize.targetDays}
                    className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition-colors ${
                      isClaimable
                        ? 'bg-[#173A2B] border-[#F5C451]/70 shadow-[0_6px_18px_rgba(245,196,81,0.12)]'
                        : isClaimed
                          ? 'bg-[#081F15]/85 border-[#34D399]/35'
                          : 'bg-[#0B261B]/92 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-12 h-12 rounded-xl border shrink-0 flex flex-col items-center justify-center ${
                          isClaimable
                            ? 'bg-[#F5C451]/20 border-[#F5C451] text-[#FDE047]'
                            : isClaimed
                              ? 'bg-[#34D399]/15 border-[#34D399]/50 text-[#6EE7B7]'
                              : 'bg-[#071A12] border-white/10 text-[#9AC2AD]'
                        }`}
                      >
                        <span className="font-mono-tabular text-sm font-bold leading-none">
                          {formatLocalizedNumber(prize.targetDays, lang)}
                        </span>
                        <span className="text-[10px] opacity-80 mt-0.5">{t.days}</span>
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="text-sm font-semibold text-[#FDFBF4] truncate">
                          {lang === 'ar' ? prize.titleAr : prize.titleEn}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-mono-tabular">
                          <span className="inline-flex items-center gap-1 text-[#F5C451] font-semibold">
                            <Gem className="w-3.5 h-3.5" />
                            +{formatLocalizedNumber(prize.gems, lang)}
                          </span>
                          {prize.hints > 0 && (
                            <span className="inline-flex items-center gap-1 text-[#A7F3D0]">
                              <Lightbulb className="w-3 h-3" />
                              +{formatLocalizedNumber(prize.hints, lang)} {t.hint}
                            </span>
                          )}
                          {prize.undos > 0 && (
                            <span className="inline-flex items-center gap-1 text-[#BAE6FD]">
                              <Undo2 className="w-3 h-3" />
                              +{formatLocalizedNumber(prize.undos, lang)} {t.undo}
                            </span>
                          )}
                          {prize.shuffles > 0 && (
                            <span className="inline-flex items-center gap-1 text-[#FDE68A]">
                              <Shuffle className="w-3 h-3" />
                              +{formatLocalizedNumber(prize.shuffles, lang)} {t.shuffle}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isClaimed ? (
                        <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#34D399]/15 border border-[#34D399]/35 text-xs font-semibold text-[#6EE7B7] whitespace-nowrap">
                          <Check className="w-3.5 h-3.5" />
                          {t.streakPrizeClaimed}
                        </span>
                      ) : isClaimable ? (
                        <button
                          type="button"
                          onClick={() => onClaimMilestone(prize.targetDays)}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#F9D26B] to-[#E5AF37] text-[#09291B] text-xs font-bold shadow hover:brightness-105 transition whitespace-nowrap"
                        >
                          {t.streakClaimPrize}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-[11px] font-mono-tabular text-[#9AC2AD] whitespace-nowrap">
                          <Lock className="w-3 h-3" />
                          {t.streakDaysRemaining.replace(
                            '{n}',
                            formatLocalizedNumber(daysLeft, lang)
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- FIRST-TIME METHOD & DIFFICULTY VIDEO GUIDE MODAL ---------------- */
interface FirstTimeStageGuideModalProps {
  t: Translations;
  lang: Language;
  levelNumber: number;
  stagePlan: StagePlanId | null;
  difficulty: DifficultyTier | null;
  isReview?: boolean;
  reducedMotion?: boolean;
  onDismiss: () => void;
}

export const FirstTimeStageGuideModal: React.FC<FirstTimeStageGuideModalProps> = ({
  t,
  lang,
  levelNumber,
  stagePlan,
  difficulty,
  isReview = false,
  reducedMotion = false,
  onDismiss,
}) => {
  const clips: StageGuideClip[] = [
    ...(stagePlan
      ? [
          {
            id: 'METHOD' as const,
            stagePlan,
            durationMs: 7200,
          },
        ]
      : []),
    ...(difficulty
      ? [
          {
            id: 'DIFFICULTY' as const,
            difficulty,
            durationMs: 6400,
          },
        ]
      : []),
  ];

  const [activeClipIndex, setActiveClipIndex] = useState(0);
  const [activeStepIdx, setActiveStepIdx] = useState<0 | 1 | 2>(0);
  const [replayNonce, setReplayNonce] = useState(0);

  const safeClipIdx = Math.min(activeClipIndex, Math.max(0, clips.length - 1));
  const activeClip = clips[safeClipIdx];

  const getMethodContent = (plan: StagePlanId) => {
    switch (plan) {
      case 'KEYSTONE_VAULT':
        return { name: t.planKeystoneName, detail: t.guideMethodKeystoneDetail, solve: t.guideMethodKeystoneSolve };
      case 'VEILED_MYSTERY':
        return { name: t.planVeiledName, detail: t.guideMethodVeiledDetail, solve: t.guideMethodVeiledSolve };
      case 'SOLAR_LUNAR':
        return { name: t.planSolarLunarName, detail: t.guideMethodSolarLunarDetail, solve: t.guideMethodSolarLunarSolve };
      case 'FROST_SHATTER':
        return { name: t.planFrostName, detail: t.guideMethodFrostDetail, solve: t.guideMethodFrostSolve };
      case 'CROWN_GUARD':
        return { name: t.planCrownGuardName, detail: t.guideMethodCrownDetail, solve: t.guideMethodCrownSolve };
      case 'TWIN_CHAINS':
        return { name: t.planTwinChainsName, detail: t.guideMethodChainsDetail, solve: t.guideMethodChainsSolve };
      case 'EMBER_COUNTDOWN':
        return { name: t.planEmberName, detail: t.guideMethodEmberDetail, solve: t.guideMethodEmberSolve };
      case 'ROYAL_GAUNTLET':
        return { name: t.planRoyalName, detail: t.guideMethodRoyalDetail, solve: t.guideMethodRoyalSolve };
      case 'CLASSIC_SANCTUARY':
      default:
        return { name: t.planClassicName, detail: t.guideMethodClassicDetail, solve: t.guideMethodClassicSolve };
    }
  };

  const getDifficultyContent = (tier: DifficultyTier) => {
    switch (tier) {
      case 'SERENE':
        return { name: t.difficultySerene, detail: t.guideDiffSereneDetail };
      case 'BALANCED':
        return { name: t.difficultyBalanced, detail: t.guideDiffBalancedDetail };
      case 'STRATEGIC':
        return { name: t.difficultyStrategic, detail: t.guideDiffStrategicDetail };
      case 'MASTER':
        return { name: t.difficultyMaster, detail: t.guideDiffMasterDetail };
    }
  };

  const methodInfo = stagePlan ? getMethodContent(stagePlan) : null;
  const diffInfo = difficulty ? getDifficultyContent(difficulty) : null;

  const activeHeadline =
    activeClip?.id === 'DIFFICULTY' && diffInfo
      ? diffInfo.name
      : methodInfo?.name ?? diffInfo?.name ?? t.guideModalTitle;

  const activeKicker = isReview
    ? t.guideModalReviewBadge
    : activeClip?.id === 'DIFFICULTY'
      ? t.guideModalBadgeDifficulty
      : t.guideModalBadgeMethod;

  const activeRule =
    activeClip?.id === 'DIFFICULTY'
      ? null
      : methodInfo?.detail ?? null;

  const activeTip =
    activeClip?.id === 'DIFFICULTY'
      ? diffInfo?.detail
      : methodInfo?.solve;

  const isOnLastStepOfAllClips =
    activeStepIdx === 2 && safeClipIdx >= Math.max(0, clips.length - 1);

  const handleRedoPart = () => {
    soundEngine.playButtonTap();
    setReplayNonce((n) => n + 1);
  };

  const handleAdvanceStep = () => {
    soundEngine.playButtonTap();
    if (activeStepIdx < 2) {
      setActiveStepIdx((s) => (s < 2 ? ((s + 1) as 0 | 1 | 2) : s));
      setReplayNonce((n) => n + 1);
      return;
    }
    if (safeClipIdx < clips.length - 1) {
      setActiveClipIndex(safeClipIdx + 1);
      setActiveStepIdx(0);
      setReplayNonce((n) => n + 1);
      return;
    }
    onDismiss();
  };

  return (
    <div className="fixed inset-0 z-[120] bg-black/82 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#13181D] border border-[#F5C451]/55 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
        <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex items-center gap-3 bg-gradient-to-r from-[#1A2922] to-[#13181D]">
          {isReview && (
            <BackButton
              lang={lang}
              label={t.backBtnLabel}
              onClick={onDismiss}
              size="sm"
              tone="emerald"
            />
          )}
          <div className="w-9 h-9 rounded-full bg-gradient-to-b from-[#F5C451]/30 to-[#78350F]/60 border border-[#F5C451]/55 text-[#FDE047] flex items-center justify-center shrink-0">
            <BookOpen className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-mono-tabular text-[#8CE0B8] font-medium">
              <span>
                {t.level} {formatLocalizedNumber(levelNumber, lang)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#F5C451] truncate">{activeKicker}</span>
            </div>
            <h2 className="font-display text-lg font-semibold text-[#FDFBF4] truncate">
              {activeHeadline}
            </h2>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3 max-h-[72vh] overflow-y-auto">
          {clips.length > 0 && (
            <StageGuideVideoStage
              clips={clips}
              activeClipIndex={safeClipIdx}
              onSelectClip={(idx) => {
                setActiveClipIndex(idx);
                setActiveStepIdx(0);
                setReplayNonce((n) => n + 1);
              }}
              activeStepIdx={activeStepIdx}
              onSelectStep={(stepIdx) => {
                soundEngine.playButtonTap();
                setActiveStepIdx(stepIdx);
                setReplayNonce((n) => n + 1);
              }}
              replayNonce={replayNonce}
              reducedMotion={reducedMotion}
              t={t}
              lang={lang}
            />
          )}

          {/* Clear Rule + Best Strategy summary */}
          {(activeRule || activeTip) && (
            <div className="rounded-xl bg-[#1A2128] border border-white/10 px-3.5 py-2.5 space-y-2">
              {activeRule && (
                <div className="space-y-0.5">
                  <div className="text-[11px] font-semibold text-[#FDE047] flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.guideModalRuleLabel}</span>
                  </div>
                  <p className="text-xs text-[#F4EFE4] leading-relaxed">{activeRule}</p>
                </div>
              )}

              {activeRule && activeTip && <div className="border-t border-white/8" />}

              {activeTip && (
                <div className="space-y-0.5">
                  <div className="text-[11px] font-semibold text-[#6EE7B7] flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.guideModalHowToSolve}</span>
                  </div>
                  <p className="text-xs text-[#D6CEC0] leading-relaxed">{activeTip}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Manual Step-by-Step Controls: Redo Part + Next Step / Continue */}
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleRedoPart}
            className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-[#F4EFE4] font-semibold text-sm transition whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 text-[#F5C451]" />
            <span>{t.tutorialRedoPartBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleAdvanceStep}
            className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-b from-[#F9D26B] to-[#E5AF37] text-[#09291B] font-bold text-sm shadow-lg hover:brightness-105 transition whitespace-nowrap"
          >
            {isOnLastStepOfAllClips ? (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>{t.tutorialContinueBtn}</span>
              </>
            ) : activeStepIdx === 2 && safeClipIdx < clips.length - 1 ? (
              <>
                <span>{t.guideNextDiffDemoBtn}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </>
            ) : (
              <>
                <span>{t.tutorialNextStepBtn}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

import { SpecialRewardKind } from '../engine/types.ts';
import {
  CrushSfxPackId,
  HapticProfileId,
  TouchSfxPackId,
} from './persistence.ts';

export type { TouchSfxPackId, CrushSfxPackId, HapticProfileId };

export type MusicCategoryId =
  | 'calm_zen'
  | 'energetic'
  | 'trees_birds'
  | 'nature'
  | 'fantasy'
  | 'seasonal';

export type MusicTrackId =
  | 'sanctuary_overture'
  | 'emerald_bamboo'
  | 'japanese_koto'
  | 'zen_meditation'
  | 'jade_pulse_rush'
  | 'imperial_tournament'
  | 'cedar_grove_birds'
  | 'mossy_forest_rain'
  | 'quiet_morning_birds'
  | 'bamboo_wind_trees'
  | 'peaceful_nature'
  | 'forest_stream'
  | 'tropical_rainforest'
  | 'gentle_rain_leaves'
  | 'amazon_mist_lagoon'
  | 'calm_fantasy'
  | 'citadel_horizon'
  | 'seasonal_breeze'
  | 'winter_celesta'
  | 'soft_piano'
  | 'autumn_etude'
  | 'custom_user_track';

export type NatureSoundProfile =
  | 'stream'
  | 'tropical_rainforest'
  | 'gentle_rain'
  | 'morning_birds'
  | 'wind_trees'
  | 'jungle_lagoon';

export type MusicContextMode = 'MENU' | 'GAME';

export interface TouchSfxPackMeta {
  id: TouchSfxPackId;
  pairedCrushId: CrushSfxPackId;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
}

export interface CrushSfxPackMeta {
  id: CrushSfxPackId;
  pairedTouchId: TouchSfxPackId;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
}

export const TOUCH_SFX_PACKS: TouchSfxPackMeta[] = [
  {
    id: 'wood',
    pairedCrushId: 'wood_collision',
    nameEn: 'Warm Wood',
    nameAr: 'خشب دافئ',
    descEn: 'Soft oak & teak board press',
    descAr: 'ضغطة خشب بلوط وساج دافئة',
  },
  {
    id: 'stone',
    pairedCrushId: 'stone_collision',
    nameEn: 'Carved Stone',
    nameAr: 'حجر منحوت',
    descEn: 'Dense granite & slate tap',
    descAr: 'نقرة حجر جرانيت وأردواز صلبة',
  },
  {
    id: 'bamboo',
    pairedCrushId: 'bamboo_snap',
    nameEn: 'Hollow Bamboo',
    nameAr: 'خيزران مجوف',
    descEn: 'Resonant bamboo stalk pop',
    descAr: 'طقطقة خيزران مجوفة ورنانة',
  },
  {
    id: 'ceramic',
    pairedCrushId: 'porcelain_shatter',
    nameEn: 'Porcelain & Ivory',
    nameAr: 'خزف وعاج',
    descEn: 'Crisp glazed Mahjong click',
    descAr: 'نقرة خزف مصقول وعاج صافية',
  },
  {
    id: 'jade',
    pairedCrushId: 'jade_fracture',
    nameEn: 'Imperial Jade',
    nameAr: 'يشم ملكي',
    descEn: 'Smooth gemstone tap & ring',
    descAr: 'نقرة حجر يشم برنين لطيف',
  },
  {
    id: 'crystal',
    pairedCrushId: 'crystal_break',
    nameEn: 'Crystal Prism',
    nameAr: 'كريستال نقي',
    descEn: 'Delicate high glass tap',
    descAr: 'نقرة زجاج وكريستال رقيقة',
  },
  {
    id: 'metallic',
    pairedCrushId: 'metal_clang',
    nameEn: 'Soft Bronze',
    nameAr: 'معدن برونزي',
    descEn: 'Warm bronze plate chime',
    descAr: 'نقرة معدن برونزي دافئة',
  },
  {
    id: 'water_drop',
    pairedCrushId: 'water_splash',
    nameEn: 'Rain Droplet',
    nameAr: 'قطرة مطر',
    descEn: 'Pure liquid ripple plink',
    descAr: 'نقرة قطرة ماء صافية برنين لطيف',
  },
  {
    id: 'silk_brush',
    pairedCrushId: 'silk_flutter',
    nameEn: 'Silk & Velvet',
    nameAr: 'حرير ومخمل',
    descEn: 'Gentle woven silk & felt tap',
    descAr: 'لمسة حريرية ناعمة ومريحة',
  },
  {
    id: 'sand_pebble',
    pairedCrushId: 'sand_avalanche',
    nameEn: 'Desert Pebble',
    nameAr: 'حصى الصحراء',
    descEn: 'Dry sandstone grain touch',
    descAr: 'نقرة حصى رملية دافئة وجافة',
  },
  {
    id: 'temple_bell',
    pairedCrushId: 'temple_gong',
    nameEn: 'Singing Bowl',
    nameAr: 'جرس المعبد',
    descEn: 'Harmonic meditation chime',
    descAr: 'رنين وعاء موسيقي متناغم',
  },
  {
    id: 'obsidian',
    pairedCrushId: 'obsidian_shatter',
    nameEn: 'Volcanic Onyx',
    nameAr: 'أوبسيديان أسود',
    descEn: 'Razor-crisp dark glass click',
    descAr: 'نقرة زجاج بركاني حادة وعميقة',
  },
  {
    id: 'lotus_chime',
    pairedCrushId: 'lotus_bloom',
    nameEn: 'Water Harp',
    nameAr: 'قيثارة اللوتس',
    descEn: 'Liquid pluck & pond harmonic bloom',
    descAr: 'نقرة قيثارة مائية برنين زهرة اللوتس',
  },
  {
    id: 'amber_resin',
    pairedCrushId: 'amber_crack',
    nameEn: 'Polished Amber',
    nameAr: 'كهرمان مصقول',
    descEn: 'Warm honeyed resin & deep tap',
    descAr: 'ضغطة كهرمان دافئ وصافٍ',
  },
  {
    id: 'sandalwood',
    pairedCrushId: 'sandalwood_clack',
    nameEn: 'Sandalwood & Brass',
    nameAr: 'صندل ونحاس',
    descEn: 'Temple wood knock with subtle brass edge',
    descAr: 'نقرة خشب الصندل بلمسة نحاسية ناعمة',
  },
  {
    id: 'celestial_ice',
    pairedCrushId: 'glacial_shatter',
    nameEn: 'Glacial Quartz',
    nameAr: 'كوارتز جليدي',
    descEn: 'Frosted quartz shimmer tap',
    descAr: 'نقرة كوارتز مثلجة ونقية الرنين',
  },
];

export const CRUSH_SFX_PACKS: CrushSfxPackMeta[] = [
  {
    id: 'wood_collision',
    pairedTouchId: 'wood',
    nameEn: 'Wood & Wood',
    nameAr: 'خشب مع خشب',
    descEn: 'Dual hardwood blocks knocking together',
    descAr: 'تصادم قطعتي خشب صلب برنين دافئ',
  },
  {
    id: 'stone_collision',
    pairedTouchId: 'stone',
    nameEn: 'Stone & Stone',
    nameAr: 'حجر مع حجر',
    descEn: 'Heavy carved stones clacking with grit',
    descAr: 'تصادم حجرين منحوتين مع تناثر الحصى',
  },
  {
    id: 'bamboo_snap',
    pairedTouchId: 'bamboo',
    nameEn: 'Bamboo & Bamboo',
    nameAr: 'خيزران مع خيزران',
    descEn: 'Hollow bamboo clack & tumbling roll',
    descAr: 'تصادم خيزران مجوف وطقطقة متتابعة',
  },
  {
    id: 'porcelain_shatter',
    pairedTouchId: 'ceramic',
    nameEn: 'Porcelain & Ceramic',
    nameAr: 'خزف مع خزف',
    descEn: 'Crisp ceramic snap & scattering shards',
    descAr: 'تصادم خزفي حاد مع تناثر الشظايا',
  },
  {
    id: 'jade_fracture',
    pairedTouchId: 'jade',
    nameEn: 'Jade & Emerald',
    nameAr: 'يشم مع يشم',
    descEn: 'Dense mineral strike & emerald ring',
    descAr: 'تصادم حجر اليشم مع رنين زمردي',
  },
  {
    id: 'crystal_break',
    pairedTouchId: 'crystal',
    nameEn: 'Crystal & Glass',
    nameAr: 'كريستال مع كريستال',
    descEn: 'Glassy impact & sparkling prism chimes',
    descAr: 'تصادم كريستالي لامع بشظايا رنانة',
  },
  {
    id: 'metal_clang',
    pairedTouchId: 'metallic',
    nameEn: 'Metal & Metal',
    nameAr: 'معدن مع معدن',
    descEn: 'Resonant bronze clink & harmonic ring',
    descAr: 'تصادم معدني برونزي برنين متناغم',
  },
  {
    id: 'water_splash',
    pairedTouchId: 'water_drop',
    nameEn: 'Water & Ripple',
    nameAr: 'ماء وتناثر',
    descEn: 'Twin droplets meeting in cool splash',
    descAr: 'تلاقي قطرتين برذاذ مائي هادئ',
  },
  {
    id: 'silk_flutter',
    pairedTouchId: 'silk_brush',
    nameEn: 'Silk & Paper Fan',
    nameAr: 'حرير ومروحة',
    descEn: 'Crisp folding fan snap & silk rustle',
    descAr: 'طيّ حريري ناعم مع حفيف الورق',
  },
  {
    id: 'sand_avalanche',
    pairedTouchId: 'sand_pebble',
    nameEn: 'Sand & Pebble',
    nameAr: 'رمل وحصى',
    descEn: 'Warm stone clack fading in fine sand',
    descAr: 'تصادم حصى يذوب في رشّة رمل ناعمة',
  },
  {
    id: 'temple_gong',
    pairedTouchId: 'temple_bell',
    nameEn: 'Twin Temple Bells',
    nameAr: 'رنين الأجراس',
    descEn: 'Two brass bowls harmonizing on impact',
    descAr: 'تناغم جرسين نحاسيين عند التطابق',
  },
  {
    id: 'obsidian_shatter',
    pairedTouchId: 'obsidian',
    nameEn: 'Onyx & Obsidian',
    nameAr: 'زجاج بركاني',
    descEn: 'Deep dark mineral strike & sharp crack',
    descAr: 'تصادم حجر بركاني أسود بصدى عميق',
  },
  {
    id: 'lotus_bloom',
    pairedTouchId: 'lotus_chime',
    nameEn: 'Lotus & Pond Ripple',
    nameAr: 'تفتح اللوتس',
    descEn: 'Flowing water harp arpeggio & ripple',
    descAr: 'تلاقي نغمات القيثارة مع موجة ماء لطيفة',
  },
  {
    id: 'amber_crack',
    pairedTouchId: 'amber_resin',
    nameEn: 'Amber & Gold',
    nameAr: 'كهرمان وذهب',
    descEn: 'Dense resin knock & golden resonance',
    descAr: 'تصادم كهرمان دافئ برنين ذهبي غني',
  },
  {
    id: 'sandalwood_clack',
    pairedTouchId: 'sandalwood',
    nameEn: 'Sandalwood & Filigree',
    nameAr: 'صندل وزخرفة',
    descEn: 'Rich temple wood knock with filigree ring',
    descAr: 'تصادم خشب صندل غني برنين معدني خفيف',
  },
  {
    id: 'glacial_shatter',
    pairedTouchId: 'celestial_ice',
    nameEn: 'Glacial Prism',
    nameAr: 'منشور جليدي',
    descEn: 'Crystalline frost fracture & icy sparkles',
    descAr: 'تصدع بلورات الجليد مع بريق صوتي نقي',
  },
];

export type TileSelectionHapticKind = 'SELECT' | 'FLIP' | 'BLOCKED' | 'TRAY_WARN';

export type SpecialTriggerSoundKind =
  | 'CROWN_SHIELD_DROP'
  | 'CHAIN_SNAP'
  | 'EMBER_DEFUSE'
  | 'FROST_MELT'
  | 'VAULT_OPEN'
  | 'CELESTIAL_SHIFT'
  | 'TRAY_WARNING';

export interface TileSelectionAudioContext {
  trayCount?: number;
  isCrownKey?: boolean;
  isEmber?: boolean;
  isChain?: boolean;
  isCelestial?: 'SUN' | 'MOON';
}

export interface HapticProfileMeta {
  id: HapticProfileId;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
}

export const HAPTIC_PROFILES: HapticProfileMeta[] = [
  {
    id: 'balanced',
    nameEn: 'Balanced Tactile',
    nameAr: 'توازن تفاعلي',
    descEn: 'Clear everyday taps, combo lifts & special pulses',
    descAr: 'اهتزاز واضح ومتوازن للمس والتتابعات والرموز الخاصة',
  },
  {
    id: 'gentle_zen',
    nameEn: 'Gentle Zen',
    nameAr: 'نبض زن هادئ',
    descEn: 'Soft, light meditative pulses for relaxed play',
    descAr: 'نبضات خفيفة ولطيفة تناسب اللعب الهادئ',
  },
  {
    id: 'crisp_click',
    nameEn: 'Crisp Mechanical',
    nameAr: 'نقر ميكانيكي',
    descEn: 'Tight double-tap clicks modeled after ivory tiles',
    descAr: 'نقرات سريعة ومحددة تشبه تصادم البلاط المصقول',
  },
  {
    id: 'rhythmic_pulse',
    nameEn: 'Rhythmic Escalation',
    nameAr: 'تصاعد إيقاعي',
    descEn: 'Multi-beat combo waves & rich celebratory cadence',
    descAr: 'موجات إيقاعية تتصاعد مع قوة التتابع والتطابقات الخاصة',
  },
  {
    id: 'deep_impact',
    nameEn: 'Deep Resonance',
    nameAr: 'ارتداد عميق',
    descEn: 'Strong physical thud for bold tactile feedback',
    descAr: 'اهتزاز قوي وعميق لإحساس تصادم واضح وملموس',
  },
];

export function resolveSelectionHapticPattern(
  profile: HapticProfileId = 'balanced',
  kind: TileSelectionHapticKind = 'SELECT'
): number | number[] {
  switch (profile) {
    case 'gentle_zen':
      return kind === 'BLOCKED'
        ? [8, 22, 8]
        : kind === 'TRAY_WARN'
          ? [10, 24, 12]
          : kind === 'FLIP'
            ? 8
            : 6;
    case 'crisp_click':
      return kind === 'BLOCKED'
        ? [12, 16, 12]
        : kind === 'TRAY_WARN'
          ? [10, 14, 16]
          : kind === 'FLIP'
            ? [8, 12, 8]
            : 8;
    case 'rhythmic_pulse':
      return kind === 'BLOCKED'
        ? [16, 20, 16, 20, 14]
        : kind === 'TRAY_WARN'
          ? [12, 18, 18]
          : kind === 'FLIP'
            ? [10, 16, 12]
            : 10;
    case 'deep_impact':
      return kind === 'BLOCKED'
        ? [24, 24, 24]
        : kind === 'TRAY_WARN'
          ? [20, 24, 28]
          : kind === 'FLIP'
            ? 18
            : 14;
    case 'balanced':
    default:
      return kind === 'BLOCKED'
        ? [14, 22, 14]
        : kind === 'TRAY_WARN'
          ? [12, 18, 16]
          : kind === 'FLIP'
            ? 11
            : 8;
  }
}

export function resolveMatchHapticPattern(
  comboCount: number,
  specialKind?: string,
  profile: HapticProfileId = 'balanced'
): number | number[] {
  const isJackpotOrRare =
    specialKind === 'JACKPOT' || specialKind === 'RARE_TREASURE';
  const hasSpecial = Boolean(specialKind);

  switch (profile) {
    case 'gentle_zen':
      return isJackpotOrRare
        ? [14, 24, 18, 24, 22]
        : hasSpecial
          ? [12, 22, 16]
          : comboCount >= 5
            ? [10, 22, 14]
            : comboCount >= 3
              ? 12
              : 8;
    case 'crisp_click':
      return isJackpotOrRare
        ? [16, 14, 22, 14, 28]
        : hasSpecial
          ? [14, 14, 22]
          : comboCount >= 5
            ? [12, 14, 16, 14, 20]
            : comboCount >= 3
              ? [12, 14, 14]
              : [10, 12, 10];
    case 'rhythmic_pulse':
      return isJackpotOrRare
        ? [18, 20, 26, 20, 34, 22, 42]
        : hasSpecial
          ? [16, 20, 24, 20, 30]
          : comboCount >= 5
            ? [14, 18, 20, 18, 28]
            : comboCount >= 3
              ? [14, 18, 20]
              : [12, 16, 14];
    case 'deep_impact':
      return isJackpotOrRare
        ? [32, 26, 44, 26, 52]
        : hasSpecial
          ? [26, 24, 38]
          : comboCount >= 5
            ? [24, 22, 34]
            : comboCount >= 3
              ? 26
              : 18;
    case 'balanced':
    default:
      return isJackpotOrRare
        ? [22, 30, 36]
        : hasSpecial
          ? [18, 25, 28]
          : comboCount >= 5
            ? [16, 20, 24]
            : comboCount >= 3
              ? 18
              : 12;
  }
}

export function resolveSpecialEventHapticPattern(
  profile: HapticProfileId = 'balanced',
  event: SpecialTriggerSoundKind
): number | number[] {
  const scale =
    profile === 'gentle_zen'
      ? 0.65
      : profile === 'crisp_click'
        ? 0.85
        : profile === 'deep_impact'
          ? 1.45
          : profile === 'rhythmic_pulse'
            ? 1.15
            : 1.0;

  const s = (n: number) => Math.max(6, Math.round(n * scale));
  switch (event) {
    case 'CROWN_SHIELD_DROP':
      return [s(18), 22, s(26), 24, s(34)];
    case 'CHAIN_SNAP':
      return [s(20), 18, s(28)];
    case 'EMBER_DEFUSE':
      return [s(16), 20, s(24), 18, s(18)];
    case 'FROST_MELT':
      return [s(12), 18, s(16), 18, s(20)];
    case 'VAULT_OPEN':
      return [s(18), 24, s(28)];
    case 'TRAY_WARNING':
      return [s(14), 20, s(14)];
    case 'CELESTIAL_SHIFT':
    default:
      return [s(10), 20, s(14)];
  }
}

function dispatchVibrate(pattern: number | number[]): void {
  if (
    typeof navigator === 'undefined' ||
    typeof navigator.vibrate !== 'function'
  ) {
    return;
  }
  navigator.vibrate(pattern);
}

export function triggerSelectionHaptic(
  hapticsEnabled: boolean,
  profile: HapticProfileId = 'balanced',
  kind: TileSelectionHapticKind = 'SELECT'
): void {
  if (!hapticsEnabled) return;
  dispatchVibrate(resolveSelectionHapticPattern(profile, kind));
}

export function triggerSpecialEventHaptic(
  hapticsEnabled: boolean,
  profile: HapticProfileId = 'balanced',
  event: SpecialTriggerSoundKind
): void {
  if (!hapticsEnabled) return;
  dispatchVibrate(resolveSpecialEventHapticPattern(profile, event));
}

export function previewHapticProfile(profile: HapticProfileId): void {
  dispatchVibrate(resolveMatchHapticPattern(5, undefined, profile));
}

export interface MusicCategoryMeta {
  id: MusicCategoryId;
  nameEn: string;
  nameAr: string;
}

export const MUSIC_CATEGORIES: MusicCategoryMeta[] = [
  { id: 'calm_zen', nameEn: 'Calm / Zen', nameAr: 'هادئة / زن' },
  { id: 'trees_birds', nameEn: 'Trees & Quiet Birds', nameAr: 'الأشجار والطيور الهادئة' },
  { id: 'nature', nameEn: 'Rain & Tropical Forests', nameAr: 'المطر والغابات الاستوائية' },
  { id: 'energetic', nameEn: 'Energetic / Exciting', nameAr: 'حماسية / إيقاعية' },
  { id: 'fantasy', nameEn: 'Fantasy / Adventure', nameAr: 'خيالية / ملحمة' },
  { id: 'seasonal', nameEn: 'Seasonal / Special', nameAr: 'موسمية / احتفالية' },
];

export interface MusicTrackMeta {
  id: Exclude<MusicTrackId, 'custom_user_track'>;
  categoryId: MusicCategoryId;
  nameEn: string;
  nameAr: string;
  categoryEn: string;
  categoryAr: string;
  licenseEn: string;
  licenseAr: string;
  stepMs: number;
  melody: Array<number | null>;
  bassPattern?: Array<number | null>;
  arpeggio?: Array<number | null>;
  chords: number[][];
  waveform: OscillatorType;
  attackSec: number;
  releaseSec: number;
  melodyGain: number;
  styleProfile:
    | 'zen_flute'
    | 'zen_koto'
    | 'energetic_electro'
    | 'woodland_birds'
    | 'nature_ambience'
    | 'fantasy_orchestral'
    | 'seasonal_festive';
  natureProfile?: NatureSoundProfile;
  durationSec?: number;
}

export const MUSIC_TRACKS: MusicTrackMeta[] = [
  // A. Calm / Zen (48–56 step ambient loops: ~25–36 seconds per full cycle)
  {
    id: 'sanctuary_overture',
    categoryId: 'calm_zen',
    nameEn: 'Sanctuary Overture',
    nameAr: 'افتتاحية السكينة',
    categoryEn: 'Calm / Zen',
    categoryAr: 'هادئة / زن',
    licenseEn: 'OpenGameArt · CC0 1.0 Public Domain',
    licenseAr: 'مفتوح المصدر · CC0 1.0 مجاني',
    stepMs: 560,
    melody: [
      293.66, null, 329.63, null, 392.0, null, 440.0, null,
      392.0, null, 329.63, 293.66, 261.63, null, null, null,
      329.63, null, 392.0, null, 493.88, null, 440.0, null,
      392.0, null, 329.63, null, 293.66, null, null, null,
      261.63, null, 293.66, 329.63, 392.0, null, 440.0, null,
      493.88, null, 440.0, 392.0, 329.63, null, 293.66, null,
    ],
    chords: [
      [146.83, 220.0, 293.66],
      [130.81, 196.0, 261.63],
      [164.81, 246.94, 329.63],
      [146.83, 220.0, 293.66],
      [110.0, 164.81, 220.0],
      [130.81, 196.0, 261.63],
      [146.83, 220.0, 293.66],
      [130.81, 196.0, 261.63],
    ],
    waveform: 'sine',
    attackSec: 0.22,
    releaseSec: 2.3,
    melodyGain: 0.18,
    styleProfile: 'zen_flute',
    durationSec: 50,
  },
  {
    id: 'emerald_bamboo',
    categoryId: 'calm_zen',
    nameEn: 'Emerald Bamboo Flute',
    nameAr: 'ناي الخيزران الزمردي',
    categoryEn: 'Calm / Zen',
    categoryAr: 'هادئة / زن',
    licenseEn: 'OpenGameArt · CC0 1.0 Public Domain',
    licenseAr: 'مفتوح المصدر · CC0 1.0 مجاني',
    stepMs: 540,
    melody: [
      261.63, null, 293.66, null, 329.63, null, 392.0, null,
      440.0, null, 392.0, 329.63, 293.66, null, null, null,
      329.63, null, 392.0, null, 440.0, null, 523.25, null,
      440.0, 392.0, 329.63, null, 293.66, null, null, null,
      220.0, null, 261.63, null, 293.66, null, 329.63, null,
      392.0, null, 329.63, 293.66, 261.63, null, null, null,
    ],
    chords: [
      [130.81, 196.0, 261.63],
      [146.83, 220.0, 293.66],
      [110.0, 164.81, 220.0],
      [130.81, 196.0, 261.63],
      [98.0, 146.83, 196.0],
      [110.0, 164.81, 220.0],
      [146.83, 220.0, 293.66],
      [130.81, 196.0, 261.63],
    ],
    waveform: 'sine',
    attackSec: 0.2,
    releaseSec: 2.2,
    melodyGain: 0.19,
    styleProfile: 'zen_koto',
    durationSec: 84,
  },

  // B. Energetic / Uplifting (warm marimba/hand-drum pulse, 48 steps @ 440ms = ~21s loop)
  {
    id: 'jade_pulse_rush',
    categoryId: 'energetic',
    nameEn: 'Jade Pulse Momentum',
    nameAr: 'نبض اليشم الحماسي',
    categoryEn: 'Energetic / Exciting',
    categoryAr: 'حماسية / إيقاعية',
    licenseEn: 'OpenGameArt · CC0 1.0 Public Domain',
    licenseAr: 'مفتوح المصدر · CC0 1.0 مجاني',
    stepMs: 440,
    melody: [
      261.63, null, 329.63, 392.0, null, 329.63, 392.0, 440.0,
      null, 392.0, 329.63, null, 293.66, 329.63, 261.63, null,
      293.66, null, 349.23, 440.0, null, 392.0, 349.23, 329.63,
      null, 293.66, 261.63, null, 220.0, 261.63, 293.66, null,
      329.63, null, 392.0, 440.0, 523.25, null, 440.0, 392.0,
      null, 329.63, 293.66, 329.63, 261.63, null, null, null,
    ],
    bassPattern: [
      130.81, null, 130.81, 196.0, 130.81, null, 196.0, null,
      146.83, null, 146.83, 220.0, 146.83, null, 196.0, null,
      110.0, null, 110.0, 164.81, 110.0, null, 164.81, null,
      123.47, null, 146.83, null, 196.0, null, 130.81, null,
      130.81, null, 196.0, null, 174.61, null, 220.0, null,
      146.83, null, 196.0, null, 130.81, null, 130.81, null,
    ],
    chords: [
      [130.81, 196.0, 261.63],
      [146.83, 220.0, 293.66],
      [110.0, 164.81, 220.0],
      [130.81, 196.0, 261.63],
    ],
    waveform: 'triangle',
    attackSec: 0.03,
    releaseSec: 0.95,
    melodyGain: 0.16,
    styleProfile: 'energetic_electro',
    durationSec: 57,
  },

  // C. Trees & Quiet Birds (unique forest_birds.mp3)
  {
    id: 'peaceful_nature',
    categoryId: 'trees_birds',
    nameEn: 'Morning Forest Birds',
    nameAr: 'طيور الغابة الصباحية',
    categoryEn: 'Trees & Quiet Birds',
    categoryAr: 'الأشجار والطيور الهادئة',
    licenseEn: 'OpenGameArt · CC0 1.0 Public Domain',
    licenseAr: 'مفتوح المصدر · CC0 1.0 مجاني',
    stepMs: 620,
    melody: [
      261.63, null, null, 293.66, null, null, 329.63, null,
      null, 392.0, null, 329.63, 293.66, null, null, null,
      220.0, null, null, 261.63, null, null, 293.66, null,
      null, 329.63, null, 293.66, 261.63, null, null, null,
      196.0, null, null, 261.63, null, 293.66, 329.63, null,
      null, 293.66, null, 261.63, null, null, null, null,
    ],
    chords: [
      [130.81, 196.0, 261.63],
      [174.61, 220.0, 261.63],
      [110.0, 164.81, 220.0],
      [146.83, 220.0, 293.66],
      [98.0, 146.83, 196.0],
      [130.81, 196.0, 261.63],
    ],
    waveform: 'sine',
    attackSec: 0.28,
    releaseSec: 2.7,
    melodyGain: 0.15,
    styleProfile: 'woodland_birds',
    natureProfile: 'wind_trees',
    durationSec: 45,
  },
  {
    id: 'forest_stream',
    categoryId: 'nature',
    nameEn: 'Misty Canopy Stream',
    nameAr: 'جدول الغابة الضبابي',
    categoryEn: 'Nature / Atmospheric',
    categoryAr: 'طبيعة / أجواء غابات',
    licenseEn: 'OpenGameArt · CC0 1.0 Public Domain',
    licenseAr: 'مفتوح المصدر · CC0 1.0 مجاني',
    stepMs: 600,
    melody: [
      293.66, null, null, 329.63, null, null, 392.0, null,
      null, 440.0, null, 392.0, 329.63, null, null, null,
      261.63, null, null, 293.66, null, null, 329.63, null,
      null, 293.66, null, 261.63, 220.0, null, null, null,
      246.94, null, null, 293.66, null, 329.63, 392.0, null,
      null, 329.63, null, 293.66, null, null, null, null,
    ],
    chords: [
      [146.83, 220.0, 293.66],
      [130.81, 196.0, 261.63],
      [110.0, 164.81, 220.0],
      [146.83, 220.0, 293.66],
      [98.0, 146.83, 196.0],
      [146.83, 220.0, 293.66],
    ],
    waveform: 'sine',
    attackSec: 0.3,
    releaseSec: 2.8,
    melodyGain: 0.15,
    styleProfile: 'nature_ambience',
    natureProfile: 'stream',
    durationSec: 27,
  },

  // E. Fantasy / Adventure (warm lowpass cello pads + mellow harp, 48 steps @ 520ms = ~25s)
  {
    id: 'calm_fantasy',
    categoryId: 'fantasy',
    nameEn: 'Starlight Citadel Harp',
    nameAr: 'قيثارة قلعة النجوم',
    categoryEn: 'Fantasy / Adventure',
    categoryAr: 'خيالية / ملحمة',
    licenseEn: 'OpenGameArt · CC0 1.0 Public Domain',
    licenseAr: 'مفتوح المصدر · CC0 1.0 مجاني',
    stepMs: 520,
    melody: [
      246.94, null, 329.63, null, 392.0, null, 329.63, 293.66,
      246.94, null, 220.0, null, 196.0, null, null, null,
      293.66, null, 329.63, null, 392.0, null, 440.0, 392.0,
      329.63, null, 293.66, null, 246.94, null, null, null,
      220.0, null, 246.94, 293.66, 329.63, null, 392.0, null,
      329.63, 293.66, 246.94, null, 246.94, null, null, null,
    ],
    arpeggio: [
      164.81, 246.94, 329.63, 246.94, 164.81, 246.94, 329.63, 246.94,
      146.83, 220.0, 293.66, 220.0, 130.81, 196.0, 261.63, 196.0,
      196.0, 293.66, 392.0, 293.66, 174.61, 220.0, 293.66, 220.0,
      164.81, 246.94, 329.63, 246.94, 146.83, 220.0, 293.66, 220.0,
      110.0, 164.81, 220.0, 164.81, 130.81, 196.0, 261.63, 196.0,
      146.83, 220.0, 293.66, 220.0, 164.81, 246.94, 329.63, null,
    ],
    chords: [
      [164.81, 246.94, 329.63],
      [146.83, 220.0, 293.66],
      [130.81, 196.0, 261.63],
      [164.81, 246.94, 329.63],
    ],
    waveform: 'triangle',
    attackSec: 0.14,
    releaseSec: 2.0,
    melodyGain: 0.16,
    styleProfile: 'fantasy_orchestral',
    durationSec: 90,
  },

  // F. Seasonal / Special (warm low-mid celesta chimes, 48 steps @ 520ms = ~25s)
  {
    id: 'seasonal_breeze',
    categoryId: 'seasonal',
    nameEn: 'Lantern Festival Bells',
    nameAr: 'أجراس مهرجان الفوانيس',
    categoryEn: 'Seasonal / Special',
    categoryAr: 'موسمية / احتفالية',
    licenseEn: 'OpenGameArt · CC0 1.0 Public Domain',
    licenseAr: 'مفتوح المصدر · CC0 1.0 مجاني',
    stepMs: 520,
    melody: [
      329.63, null, 392.0, null, 440.0, null, 392.0, null,
      329.63, 293.66, 261.63, null, 293.66, null, null, null,
      392.0, null, 440.0, null, 523.25, null, 440.0, null,
      392.0, 329.63, 293.66, null, 261.63, null, null, null,
      293.66, null, 329.63, null, 392.0, null, 329.63, 293.66,
      261.63, null, 293.66, null, 261.63, null, null, null,
    ],
    chords: [
      [130.81, 196.0, 261.63],
      [146.83, 220.0, 293.66],
      [174.61, 220.0, 261.63],
      [130.81, 196.0, 261.63],
    ],
    waveform: 'sine',
    attackSec: 0.04,
    releaseSec: 1.9,
    melodyGain: 0.17,
    styleProfile: 'seasonal_festive',
    durationSec: 50,
  },
];

/** Minimum guaranteed track duration (> 1 full minute strictly: 65s floor, extended suites run 80s–160s). */
export const MIN_MUSIC_CYCLE_DURATION_MS = 65_000;
export const MIN_EXTENDED_MOVEMENT_STEPS = 192;

/**
 * Computes the total step count for a full 4-movement non-repeating composition
 * of a track while guaranteeing strictly > 1 minute duration.
 */
export function getTrackCycleSteps(track: MusicTrackMeta): number {
  const phraseSteps = Math.max(track.melody.length, 48);
  const minStepsForOverOneMinute = Math.ceil(
    MIN_MUSIC_CYCLE_DURATION_MS / Math.max(120, track.stepMs)
  );
  return Math.max(phraseSteps * 4, MIN_EXTENDED_MOVEMENT_STEPS, minStepsForOverOneMinute);
}

/** Returns the full non-repeating arrangement duration in milliseconds (> 60,000 ms). */
export function getTrackCycleDurationMs(track: MusicTrackMeta): number {
  return getTrackCycleSteps(track) * track.stepMs;
}

/** Extracts the unique sorted pitch palette of a track for coherent non-repeating variations. */
export function getTrackScalePitches(track: MusicTrackMeta): number[] {
  const seen = new Set<number>();
  for (const hz of track.melody) {
    if (typeof hz === 'number' && hz > 0) seen.add(Math.round(hz * 100) / 100);
  }
  if (seen.size < 3) {
    for (const chord of track.chords) {
      for (const hz of chord) {
        if (hz > 0) seen.add(Math.round(hz * 100) / 100);
      }
    }
  }
  return Array.from(seen).sort((a, b) => a - b);
}

/**
 * Resolves the exact note frequency (or rest) for any step across a track's 4 distinct movements:
 * - Movement 0 (Section A): Opening Theme
 * - Movement 1 (Section B): Contrasting Answer & Contour Inversion (never repeats Section A)
 * - Movement 2 (Section C): Upper Harmonic Bridge (new motif stride & register)
 * - Movement 3 (Section D): Descending Lyrical Resolution (settling cadence)
 */
export function getTrackStepNote(track: MusicTrackMeta, stepIndex: number): number | null {
  const phraseLen = track.melody.length;
  if (phraseLen === 0) return null;
  const stepInBar = stepIndex % phraseLen;
  const movementIdx = Math.floor(stepIndex / phraseLen) % 4;
  if (movementIdx === 0) {
    return track.melody[stepInBar];
  }

  const scale = getTrackScalePitches(track);
  if (scale.length === 0) return track.melody[stepInBar];

  const findScaleIdx = (hz: number) => {
    let best = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < scale.length; i++) {
      const diff = Math.abs(scale[i] - hz);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = i;
      }
    }
    return best;
  };

  if (movementIdx === 1) {
    // Section B: contrasting mirrored motif & rhythmic answer
    const sourceStep = (phraseLen - 1 - stepInBar + 5) % phraseLen;
    const rawHz = track.melody[sourceStep];
    if (rawHz === null) return null;
    const idx = findScaleIdx(rawHz);
    const invIdx = (scale.length - 1 - idx + (stepInBar % 4 === 0 ? 1 : 2)) % scale.length;
    return scale[invIdx];
  }

  if (movementIdx === 2) {
    // Section C: modulated harmonic bridge using fresh motif stride
    const sourceStep = (stepInBar * 3 + 7) % phraseLen;
    const rawHz = track.melody[sourceStep];
    if (rawHz === null) return null;
    const idx = findScaleIdx(rawHz);
    const bridgeIdx = (idx + (stepInBar % 8 < 4 ? 2 : 3)) % scale.length;
    return scale[bridgeIdx];
  }

  // Section D: lyrical descending resolution returning smoothly toward tonic
  const sourceStep = (stepInBar + Math.floor(phraseLen / 2)) % phraseLen;
  const rawHz = track.melody[sourceStep];
  if (rawHz === null) return null;
  if (stepInBar >= phraseLen - 4) {
    return scale[0];
  }
  const idx = findScaleIdx(rawHz);
  const archOffset = Math.max(0, 2 - Math.floor(stepInBar / 14));
  const finIdx = (idx + archOffset) % scale.length;
  return scale[finIdx];
}

/* ============================================================================
 * Real Sample-Based Open-Source (CC0 1.0) Audio Engine
 * - UI & Impact SFX: Kenney Interface Sounds & Impact Sounds (CC0 1.0), MP3 in /audio/sfx/
 * - Music & Nature Loops: OpenGameArt CC0 1.0 tracks, MP3 in /audio/music/
 * ============================================================================ */

interface SfxSampleSpec {
  file: string;
  gain?: number;
  rate?: number;
  delaySec?: number;
  pitchJitter?: number;
}

const SFX_BASE = '/audio/sfx/';
const MUSIC_BASE = '/audio/music/';

const MUSIC_FILE_BY_TRACK: Record<
  Exclude<MusicTrackId, 'custom_user_track'>,
  { file: string; rate?: number; gain?: number }
> = {
  // 7 distinct real CC0 audio files
  sanctuary_overture: { file: 'zen_calm.mp3', rate: 1.0, gain: 0.72 },
  emerald_bamboo: { file: 'zen_melodic.mp3', rate: 1.0, gain: 0.72 },
  peaceful_nature: { file: 'forest_birds.mp3', rate: 1.0, gain: 0.8 },
  forest_stream: { file: 'rain_loop.mp3', rate: 1.0, gain: 0.68 },
  jade_pulse_rush: { file: 'energetic_awake.mp3', rate: 1.0, gain: 0.64 },
  calm_fantasy: { file: 'fantasy_town.mp3', rate: 1.0, gain: 0.72 },
  seasonal_breeze: { file: 'seasonal_snow.mp3', rate: 1.0, gain: 0.74 },
  // Legacy aliases mapped cleanly to their canonical unique file
  zen_meditation: { file: 'zen_calm.mp3', rate: 1.0, gain: 0.72 },
  japanese_koto: { file: 'zen_melodic.mp3', rate: 1.0, gain: 0.72 },
  cedar_grove_birds: { file: 'forest_birds.mp3', rate: 1.0, gain: 0.8 },
  quiet_morning_birds: { file: 'forest_birds.mp3', rate: 1.0, gain: 0.8 },
  bamboo_wind_trees: { file: 'forest_birds.mp3', rate: 1.0, gain: 0.8 },
  mossy_forest_rain: { file: 'rain_loop.mp3', rate: 1.0, gain: 0.68 },
  tropical_rainforest: { file: 'rain_loop.mp3', rate: 1.0, gain: 0.68 },
  gentle_rain_leaves: { file: 'rain_loop.mp3', rate: 1.0, gain: 0.68 },
  amazon_mist_lagoon: { file: 'rain_loop.mp3', rate: 1.0, gain: 0.68 },
  imperial_tournament: { file: 'energetic_awake.mp3', rate: 1.0, gain: 0.64 },
  citadel_horizon: { file: 'fantasy_town.mp3', rate: 1.0, gain: 0.72 },
  winter_celesta: { file: 'seasonal_snow.mp3', rate: 1.0, gain: 0.74 },
  soft_piano: { file: 'rain_loop.mp3', rate: 1.0, gain: 0.68 },
  autumn_etude: { file: 'seasonal_snow.mp3', rate: 1.0, gain: 0.74 },
};

export function normalizeMusicTrackId(
  id: string | null | undefined,
  fallback: MusicTrackId = 'forest_stream'
): MusicTrackId {
  if (!id) return fallback;
  if (id === 'custom_user_track') return 'custom_user_track';
  switch (id) {
    case 'zen_meditation':
      return 'sanctuary_overture';
    case 'japanese_koto':
      return 'emerald_bamboo';
    case 'cedar_grove_birds':
    case 'quiet_morning_birds':
    case 'bamboo_wind_trees':
      return 'peaceful_nature';
    case 'mossy_forest_rain':
    case 'tropical_rainforest':
    case 'gentle_rain_leaves':
    case 'amazon_mist_lagoon':
    case 'soft_piano':
      return 'forest_stream';
    case 'imperial_tournament':
      return 'jade_pulse_rush';
    case 'citadel_horizon':
      return 'calm_fantasy';
    case 'winter_celesta':
    case 'autumn_etude':
      return 'seasonal_breeze';
    default:
      return MUSIC_TRACKS.some((t) => t.id === id) ? (id as MusicTrackId) : fallback;
  }
}

const TOUCH_SFX_SAMPLES: Record<TouchSfxPackId, SfxSampleSpec[]> = {
  wood: [{ file: 'impact_wood_light_000.mp3', gain: 0.78, rate: 1.0, pitchJitter: 0.05 }],
  stone: [{ file: 'impact_mining_000.mp3', gain: 0.72, rate: 1.08, pitchJitter: 0.04 }],
  bamboo: [{ file: 'impact_wood_medium_000.mp3', gain: 0.76, rate: 1.28, pitchJitter: 0.05 }],
  ceramic: [{ file: 'impact_plate_light_000.mp3', gain: 0.78, rate: 1.08, pitchJitter: 0.04 }],
  jade: [{ file: 'impact_plate_medium_000.mp3', gain: 0.78, rate: 1.18, pitchJitter: 0.04 }],
  crystal: [{ file: 'ui_glass_001.mp3', gain: 0.7, rate: 1.04, pitchJitter: 0.05 }],
  metallic: [{ file: 'impact_metal_light_000.mp3', gain: 0.72, rate: 1.02, pitchJitter: 0.04 }],
  water_drop: [{ file: 'ui_pluck_001.mp3', gain: 0.68, rate: 1.22, pitchJitter: 0.05 }],
  silk_brush: [{ file: 'footstep_carpet_000.mp3', gain: 0.85, rate: 1.1, pitchJitter: 0.05 }],
  sand_pebble: [{ file: 'footstep_snow_000.mp3', gain: 0.82, rate: 1.2, pitchJitter: 0.05 }],
  temple_bell: [{ file: 'impact_bell_heavy_000.mp3', gain: 0.58, rate: 1.15, pitchJitter: 0.03 }],
  obsidian: [{ file: 'impact_glass_medium_000.mp3', gain: 0.78, rate: 0.86, pitchJitter: 0.04 }],
  lotus_chime: [{ file: 'ui_pluck_002.mp3', gain: 0.68, rate: 1.0, pitchJitter: 0.04 }],
  amber_resin: [{ file: 'impact_plank_medium_000.mp3', gain: 0.78, rate: 0.94, pitchJitter: 0.04 }],
  sandalwood: [
    { file: 'impact_wood_light_000.mp3', gain: 0.76, rate: 0.9, pitchJitter: 0.04 },
    { file: 'impact_metal_light_000.mp3', gain: 0.24, rate: 1.24, delaySec: 0.015 },
  ],
  celestial_ice: [{ file: 'impact_glass_light_000.mp3', gain: 0.74, rate: 1.26, pitchJitter: 0.05 }],
};

const CRUSH_SFX_SAMPLES: Record<CrushSfxPackId, SfxSampleSpec[]> = {
  wood_collision: [
    { file: 'impact_wood_heavy_000.mp3', gain: 0.86, rate: 1.0, pitchJitter: 0.05 },
    { file: 'impact_wood_medium_000.mp3', gain: 0.56, rate: 1.16, delaySec: 0.055 },
  ],
  stone_collision: [
    { file: 'impact_mining_000.mp3', gain: 0.88, rate: 0.94, pitchJitter: 0.04 },
    { file: 'footstep_concrete_000.mp3', gain: 0.62, rate: 0.9, delaySec: 0.06 },
  ],
  bamboo_snap: [
    { file: 'impact_wood_medium_000.mp3', gain: 0.84, rate: 1.35, pitchJitter: 0.05 },
    { file: 'impact_wood_light_000.mp3', gain: 0.62, rate: 1.5, delaySec: 0.05 },
  ],
  porcelain_shatter: [
    { file: 'impact_plate_heavy_000.mp3', gain: 0.86, rate: 1.02, pitchJitter: 0.04 },
    { file: 'ui_glass_005.mp3', gain: 0.5, rate: 1.12, delaySec: 0.045 },
  ],
  jade_fracture: [
    { file: 'impact_plate_medium_000.mp3', gain: 0.85, rate: 1.1, pitchJitter: 0.04 },
    { file: 'impact_glass_light_000.mp3', gain: 0.58, rate: 1.22, delaySec: 0.05 },
  ],
  crystal_break: [
    { file: 'impact_glass_heavy_000.mp3', gain: 0.82, rate: 1.06, pitchJitter: 0.05 },
    { file: 'ui_glass_005.mp3', gain: 0.62, rate: 1.24, delaySec: 0.04 },
  ],
  metal_clang: [
    { file: 'impact_metal_heavy_000.mp3', gain: 0.8, rate: 1.0, pitchJitter: 0.04 },
    { file: 'impact_tin_medium_000.mp3', gain: 0.54, rate: 1.12, delaySec: 0.05 },
  ],
  water_splash: [
    { file: 'ui_pluck_001.mp3', gain: 0.72, rate: 1.15, pitchJitter: 0.06 },
    { file: 'ui_drop_002.mp3', gain: 0.62, rate: 0.96, delaySec: 0.06 },
  ],
  silk_flutter: [
    { file: 'impact_soft_medium_000.mp3', gain: 0.85, rate: 1.04, pitchJitter: 0.05 },
    { file: 'ui_scratch_002.mp3', gain: 0.45, rate: 1.18, delaySec: 0.045 },
  ],
  sand_avalanche: [
    { file: 'footstep_grass_000.mp3', gain: 0.85, rate: 1.0, pitchJitter: 0.05 },
    { file: 'footstep_snow_000.mp3', gain: 0.68, rate: 1.08, delaySec: 0.06 },
  ],
  temple_gong: [
    { file: 'impact_bell_heavy_000.mp3', gain: 0.74, rate: 0.94, pitchJitter: 0.03 },
    { file: 'ui_bong_001.mp3', gain: 0.5, rate: 1.0, delaySec: 0.07 },
  ],
  obsidian_shatter: [
    { file: 'impact_glass_heavy_000.mp3', gain: 0.88, rate: 0.78, pitchJitter: 0.04 },
    { file: 'impact_mining_000.mp3', gain: 0.64, rate: 0.88, delaySec: 0.055 },
  ],
  lotus_bloom: [
    { file: 'ui_pluck_002.mp3', gain: 0.7, rate: 1.0, pitchJitter: 0.04 },
    { file: 'ui_confirmation_002.mp3', gain: 0.42, rate: 1.08, delaySec: 0.065 },
  ],
  amber_crack: [
    { file: 'impact_plank_medium_000.mp3', gain: 0.86, rate: 0.96, pitchJitter: 0.04 },
    { file: 'impact_plate_light_000.mp3', gain: 0.55, rate: 1.1, delaySec: 0.05 },
  ],
  sandalwood_clack: [
    { file: 'impact_wood_heavy_000.mp3', gain: 0.86, rate: 0.92, pitchJitter: 0.04 },
    { file: 'impact_metal_light_000.mp3', gain: 0.36, rate: 1.12, delaySec: 0.04 },
  ],
  glacial_shatter: [
    { file: 'impact_glass_heavy_000.mp3', gain: 0.82, rate: 1.28, pitchJitter: 0.05 },
    { file: 'ui_glass_005.mp3', gain: 0.58, rate: 1.22, delaySec: 0.045 },
  ],
};

class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxMasterGain: GainNode | null = null;
  private bufferCache = new Map<string, AudioBuffer>();
  private loadingPromises = new Map<string, Promise<AudioBuffer | null>>();

  private soundEnabled = true;
  private musicEnabled = true;
  private musicVolume = 0.65;
  private sfxVolume = 0.9;
  private currentTrackId: MusicTrackId = 'forest_stream';
  private menuTrackId: MusicTrackId = 'peaceful_nature';
  private musicContext: MusicContextMode = 'MENU';
  private touchSfxPack: TouchSfxPackId = 'wood';
  private crushSfxPack: CrushSfxPackId = 'porcelain_shatter';
  private shuffleTracks = false;
  private repeatTrack = false;
  private desiredMusicRate = 1;
  private recentPlayedTrackIds: MusicTrackId[] = [];
  private trackChangeListener:
    | ((context: MusicContextMode, trackId: MusicTrackId) => void)
    | null = null;

  private musicEl: HTMLAudioElement | null = null;
  private activeMusicSrc: string | null = null;
  private customAudioUrl: string | null = null;
  private customTrackName: string | null = null;
  private fadeTimer: number | null = null;
  private lifecycleBound = false;
  private hasUserGesture = false;
  private preloadedCore = false;

  constructor() {
    this.bindLifecycle();
  }

  private getEffectiveTrackId(): MusicTrackId {
    const chosen =
      this.musicContext === 'MENU' ? this.menuTrackId : this.currentTrackId;
    if (chosen === 'custom_user_track' && !this.customAudioUrl) {
      return this.musicContext === 'MENU' ? 'peaceful_nature' : 'forest_stream';
    }
    return chosen;
  }

  private bindLifecycle(): void {
    if (this.lifecycleBound || typeof window === 'undefined') return;
    this.lifecycleBound = true;

    const onHidden = () => {
      if (this.musicEl && !this.musicEl.paused) {
        this.musicEl.pause();
      }
      if (this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => {});
      }
    };

    const onVisible = () => {
      if (this.ctx && this.ctx.state === 'suspended' && this.hasUserGesture) {
        void this.ctx.resume().catch(() => {});
      }
      if (this.hasUserGesture && this.musicEnabled && this.musicVolume > 0.005) {
        this.syncMusicPlayback();
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) onHidden();
        else onVisible();
      });
    }
    window.addEventListener('pagehide', onHidden);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.sfxMasterGain = this.ctx.createGain();
      this.sfxMasterGain.gain.value = this.soundEnabled ? this.sfxVolume : 0;
      this.sfxMasterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public unlock(): void {
    this.hasUserGesture = true;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if (!this.preloadedCore) {
      this.preloadedCore = true;
      const coreFiles = [
        'ui_click_003.mp3',
        'ui_select_002.mp3',
        'ui_error_004.mp3',
        'ui_pluck_002.mp3',
        'ui_drop_002.mp3',
        'intro_lantern_open.mp3',
        'intro_lantern_tap.mp3',
        ...(TOUCH_SFX_SAMPLES[this.touchSfxPack] ?? []).map((s) => s.file),
        ...(CRUSH_SFX_SAMPLES[this.crushSfxPack] ?? []).map((s) => s.file),
      ];
      for (const f of new Set(coreFiles)) {
        void this.loadBuffer(f);
      }
    }
    if (this.musicEnabled && this.musicVolume > 0.005) {
      this.syncMusicPlayback();
    }
  }

  private loadBuffer(file: string): Promise<AudioBuffer | null> {
    if (typeof window === 'undefined' || typeof fetch === 'undefined') {
      return Promise.resolve(null);
    }
    const cached = this.bufferCache.get(file);
    if (cached) return Promise.resolve(cached);

    const existing = this.loadingPromises.get(file);
    if (existing) return existing;

    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve(null);

    const p = fetch(`${SFX_BASE}${file}`)
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error('404'))))
      .then((buf) => ctx.decodeAudioData(buf))
      .then((decoded) => {
        this.bufferCache.set(file, decoded);
        return decoded;
      })
      .catch(() => null)
      .finally(() => {
        this.loadingPromises.delete(file);
      });

    this.loadingPromises.set(file, p);
    return p;
  }

  private playSampleList(samples: SfxSampleSpec[], volumeScale = 1, rateScale = 1): void {
    if (!this.soundEnabled || this.sfxVolume <= 0.005) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxMasterGain) return;
    if (ctx.state === 'suspended' && this.hasUserGesture) {
      void ctx.resume().catch(() => {});
    }

    const baseTime = ctx.currentTime;
    for (const spec of samples) {
      const trigger = (buffer: AudioBuffer | null) => {
        if (!buffer || !this.ctx || !this.sfxMasterGain) return;
        try {
          const src = this.ctx.createBufferSource();
          src.buffer = buffer;
          const jitter = spec.pitchJitter
            ? 1 + (Math.random() * 2 - 1) * spec.pitchJitter
            : 1;
          src.playbackRate.value = Math.max(
            0.45,
            Math.min(2.4, (spec.rate ?? 1) * rateScale * jitter)
          );

          const gain = this.ctx.createGain();
          gain.gain.value = Math.max(0.01, Math.min(1.6, (spec.gain ?? 0.8) * volumeScale));

          src.connect(gain);
          gain.connect(this.sfxMasterGain);
          src.start(Math.max(this.ctx.currentTime, baseTime + (spec.delaySec ?? 0)));
        } catch {
          // Ignore transient audio scheduling issues
        }
      };

      const cached = this.bufferCache.get(spec.file);
      if (cached) {
        trigger(cached);
      } else {
        void this.loadBuffer(spec.file).then(trigger);
      }
    }
  }

  private ensureMusicEl(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.musicEl) {
      this.musicEl = new Audio();
      this.musicEl.preload = 'auto';
      this.musicEl.setAttribute('playsinline', 'true');
      this.musicEl.loop = true;
      this.musicEl.volume = 0;
      this.musicEl.addEventListener('ended', () => {
        if (!this.repeatTrack && this.shuffleTracks) {
          this.nextTrack();
        }
      });
      this.musicEl.addEventListener('loadedmetadata', () => {
        if (this.musicEl) {
          this.musicEl.playbackRate = this.desiredMusicRate;
        }
      });
      this.musicEl.addEventListener('error', () => {
        this.clearFadeTimer();
        this.activeMusicSrc = null;
      });
    }
    return this.musicEl;
  }

  private clearFadeTimer(): void {
    if (this.fadeTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private fadeMusicVolume(targetVol: number, durationMs = 320): void {
    const el = this.musicEl;
    if (!el || typeof window === 'undefined') return;
    this.clearFadeTimer();
    const clampedTarget = Math.max(0, Math.min(1, targetVol));
    const startVol = el.volume;
    const steps = 10;
    let step = 0;
    if (Math.abs(clampedTarget - startVol) < 0.01) {
      el.volume = clampedTarget;
      if (clampedTarget <= 0.001) el.pause();
      return;
    }
    this.fadeTimer = window.setInterval(() => {
      step += 1;
      const ratio = step / steps;
      el.volume = Math.max(0, Math.min(1, startVol + (clampedTarget - startVol) * ratio));
      if (step >= steps) {
        this.clearFadeTimer();
        if (clampedTarget <= 0.001) {
          el.pause();
        }
      }
    }, Math.max(16, Math.round(durationMs / steps)));
  }

  private syncMusicPlayback(): void {
    if (typeof window === 'undefined') return;
    const effectiveId = this.getEffectiveTrackId();
    const isCustom = effectiveId === 'custom_user_track' && Boolean(this.customAudioUrl);
    const meta = isCustom
      ? null
      : MUSIC_FILE_BY_TRACK[effectiveId as Exclude<MusicTrackId, 'custom_user_track'>] ??
        MUSIC_FILE_BY_TRACK.forest_stream;

    const desiredSrc = isCustom ? this.customAudioUrl! : `${MUSIC_BASE}${meta!.file}`;
    const desiredRate = isCustom ? 1 : (meta?.rate ?? 1);
    const desiredGain = isCustom ? 0.78 : (meta?.gain ?? 0.7);
    const targetVol = this.musicEnabled ? Math.min(1, this.musicVolume * desiredGain) : 0;

    if (!this.musicEnabled || this.musicVolume <= 0.005 || !this.hasUserGesture) {
      if (this.musicEl && !this.musicEl.paused) {
        this.fadeMusicVolume(0, 220);
      }
      return;
    }

    if (typeof document !== 'undefined' && document.hidden) {
      return;
    }

    const el = this.ensureMusicEl();
    if (!el) return;

    const trackChanged = this.activeMusicSrc !== desiredSrc;
    this.desiredMusicRate = desiredRate;
    el.loop = this.repeatTrack || !this.shuffleTracks;

    if (trackChanged) {
      this.clearFadeTimer();
      this.activeMusicSrc = desiredSrc;
      el.src = desiredSrc;
      el.volume = 0;
      el.load();
      el.playbackRate = desiredRate;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            this.fadeMusicVolume(targetVol, 380);
          })
          .catch(() => {
            // Browser blocked autoplay until next user interaction
          });
      }
    } else if (el.paused) {
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            this.fadeMusicVolume(targetVol, 280);
          })
          .catch(() => {});
      }
    } else {
      this.fadeMusicVolume(targetVol, 220);
    }
  }

  private syncSfxGain(): void {
    if (this.sfxMasterGain && this.ctx) {
      const target = this.soundEnabled ? this.sfxVolume : 0;
      this.sfxMasterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
    }
  }

  public configure(params: {
    soundEnabled?: boolean;
    musicEnabled?: boolean;
    musicVolume?: number;
    sfxVolume?: number;
    trackId?: MusicTrackId;
    menuTrackId?: MusicTrackId;
    musicContext?: MusicContextMode;
    touchSfxPack?: TouchSfxPackId;
    crushSfxPack?: CrushSfxPackId;
    shuffle?: boolean;
    repeat?: boolean;
  }): void {
    if (typeof params.soundEnabled === 'boolean') this.soundEnabled = params.soundEnabled;
    if (typeof params.musicEnabled === 'boolean') this.musicEnabled = params.musicEnabled;
    if (typeof params.musicVolume === 'number') {
      this.musicVolume = Math.max(0, Math.min(1, params.musicVolume));
    }
    if (typeof params.sfxVolume === 'number') {
      this.sfxVolume = Math.max(0, Math.min(1, params.sfxVolume));
    }
    if (params.touchSfxPack) {
      this.touchSfxPack = params.touchSfxPack;
      for (const s of TOUCH_SFX_SAMPLES[params.touchSfxPack] ?? []) {
        void this.loadBuffer(s.file);
      }
    }
    if (params.crushSfxPack) {
      this.crushSfxPack = params.crushSfxPack;
      for (const s of CRUSH_SFX_SAMPLES[params.crushSfxPack] ?? []) {
        void this.loadBuffer(s.file);
      }
    }
    if (typeof params.shuffle === 'boolean') this.shuffleTracks = params.shuffle;
    if (typeof params.repeat === 'boolean') this.repeatTrack = params.repeat;
    if (params.musicContext) this.musicContext = params.musicContext;
    if (params.menuTrackId) {
      this.menuTrackId = normalizeMusicTrackId(params.menuTrackId, 'peaceful_nature');
    }
    if (params.trackId) {
      this.currentTrackId = normalizeMusicTrackId(params.trackId, 'forest_stream');
    }

    this.syncSfxGain();
    this.syncMusicPlayback();
  }

  public setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
    this.syncSfxGain();
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    this.syncMusicPlayback();
  }

  public setCustomTrack(blob: Blob | null, name: string | null): void {
    if (this.customAudioUrl && typeof URL !== 'undefined') {
      try {
        URL.revokeObjectURL(this.customAudioUrl);
      } catch {
        // Ignore revoke errors
      }
    }
    this.customAudioUrl = null;
    this.customTrackName = null;
    if (blob && typeof URL !== 'undefined') {
      this.customAudioUrl = URL.createObjectURL(blob);
      this.customTrackName = name || 'Custom Track';
    }
    if (this.getEffectiveTrackId() === 'custom_user_track') {
      this.activeMusicSrc = null;
    }
    this.syncMusicPlayback();
  }

  public getCustomTrackName(): string | null {
    return this.customTrackName;
  }

  public hasCustomTrack(): boolean {
    return Boolean(this.customAudioUrl);
  }

  public getCurrentTrack(): MusicTrackMeta {
    const id = this.getEffectiveTrackId();
    if (id === 'custom_user_track') {
      return {
        ...MUSIC_TRACKS[0],
        nameEn: this.customTrackName || 'Custom Track',
        nameAr: this.customTrackName || 'مقطعك الخاص',
        categoryEn: 'Custom',
        categoryAr: 'مخصص',
        licenseEn: 'User Uploaded Audio',
        licenseAr: 'ملف صوتي مرفوع',
      };
    }
    return MUSIC_TRACKS.find((t) => t.id === id) ?? MUSIC_TRACKS[0];
  }

  public setTrackChangeListener(
    listener: ((context: MusicContextMode, trackId: MusicTrackId) => void) | null
  ): void {
    this.trackChangeListener = listener;
  }

  public nextTrack(): MusicTrackId {
    const activeId = this.getEffectiveTrackId();
    const historyLimit = Math.max(1, MUSIC_TRACKS.length - 1);
    const pool = MUSIC_TRACKS.filter(
      (t) => t.id !== activeId && !this.recentPlayedTrackIds.includes(t.id)
    );
    const source = pool.length > 0 ? pool : MUSIC_TRACKS.filter((t) => t.id !== activeId);
    const next = source[Math.floor(Math.random() * source.length)] ?? MUSIC_TRACKS[0];
    this.recentPlayedTrackIds = [
      ...this.recentPlayedTrackIds.filter((id) => id !== activeId),
      activeId,
      next.id,
    ].slice(-historyLimit);
    if (this.musicContext === 'MENU') {
      this.menuTrackId = next.id;
    } else {
      this.currentTrackId = next.id;
    }
    this.trackChangeListener?.(this.musicContext, next.id);
    this.syncMusicPlayback();
    return next.id;
  }

  /* ---- Preview Methods ---- */
  public previewTouchPack(packId: TouchSfxPackId): void {
    this.unlock();
    this.playSampleList(TOUCH_SFX_SAMPLES[packId] ?? TOUCH_SFX_SAMPLES.wood, 1.0);
  }

  public previewCrushPack(packId: CrushSfxPackId): void {
    this.unlock();
    this.playSampleList(CRUSH_SFX_SAMPLES[packId] ?? CRUSH_SFX_SAMPLES.porcelain_shatter, 1.0);
  }

  public previewComboTier(comboCount: number): void {
    this.unlock();
    this.playComboStinger(comboCount, 0);
  }

  public previewSpecialTrigger(kind: SpecialTriggerSoundKind): void {
    this.unlock();
    this.playSpecialTrigger(kind, 0);
  }

  /* ---- UI Sounds (Always Independent of Tile Material Packs) ---- */
  public playHomeButton(): void {
    this.playButtonTap();
  }

  public playButtonTap(): void {
    this.playSampleList([{ file: 'ui_click_003.mp3', gain: 0.52, rate: 1.02, pitchJitter: 0.04 }]);
  }

  /* ---- Gameplay Tile Sounds (Driven by Selected Material Pack) ---- */
  public playSelect(context?: TileSelectionAudioContext): void {
    const samples = TOUCH_SFX_SAMPLES[this.touchSfxPack] ?? TOUCH_SFX_SAMPLES.wood;
    const trayBoost = context?.trayCount ? Math.min(0.18, context.trayCount * 0.05) : 0;
    const rate = context?.isCrownKey ? 1.14 : 1 + trayBoost;
    this.playSampleList(samples, 0.96, rate);
    if ((context?.trayCount ?? 0) >= 3) {
      this.playSampleList([{ file: 'ui_error_004.mp3', gain: 0.36, rate: 1.1, delaySec: 0.06 }]);
    }
  }

  public playTileFlip(): void {
    this.playSampleList([{ file: 'ui_drop_002.mp3', gain: 0.62, rate: 1.08, pitchJitter: 0.05 }]);
  }

  public playCardGather(): void {
    // Single serene, natural acoustic opening score (zen melody + soft garden breeze + distant chime)
    this.playSampleList([{ file: 'intro_lantern_open.mp3', gain: 0.9, rate: 1.0, delaySec: 0.0 }]);
  }

  public playIntroPairClick(): void {
    // Soft acoustic note from the same zen sanctuary palette
    this.playSampleList([{ file: 'intro_lantern_tap.mp3', gain: 0.52, rate: 1.0, delaySec: 0.0 }]);
  }

  public playCardScatter(): void {
    // Crisp single button click only when pressing Start
    this.playButtonTap();
  }

  public playBlocked(_reason?: string): void {
    this.playSampleList([{ file: 'ui_error_004.mp3', gain: 0.56, rate: 0.96, pitchJitter: 0.03 }]);
  }

  public playComboStinger(comboCount: number, delaySec = 0.05): void {
    if (comboCount < 2) return;
    const semitones = Math.min(12, (comboCount - 2) * 1.5);
    const rate = Math.pow(2, semitones / 12);
    this.playSampleList([
      { file: 'ui_pluck_002.mp3', gain: 0.54, rate, delaySec },
      ...(comboCount >= 5
        ? [{ file: 'ui_confirmation_004.mp3', gain: 0.34, rate: Math.min(1.5, rate * 0.92), delaySec: delaySec + 0.08 }]
        : []),
    ]);
  }

  public playSpecialTrigger(kind: SpecialTriggerSoundKind, delaySec = 0): void {
    switch (kind) {
      case 'CROWN_SHIELD_DROP':
        this.playSampleList([
          { file: 'impact_bell_heavy_000.mp3', gain: 0.62, rate: 1.08, delaySec },
          { file: 'ui_confirmation_002.mp3', gain: 0.48, rate: 1.06, delaySec: delaySec + 0.08 },
        ]);
        break;
      case 'FROST_MELT':
        this.playSampleList([
          { file: 'impact_glass_heavy_000.mp3', gain: 0.78, rate: 1.16, delaySec },
          { file: 'ui_glass_005.mp3', gain: 0.56, rate: 1.3, delaySec: delaySec + 0.04 },
        ]);
        break;
      case 'CHAIN_SNAP':
        this.playSampleList([
          { file: 'impact_metal_heavy_000.mp3', gain: 0.72, rate: 1.15, delaySec },
          { file: 'impact_tin_medium_000.mp3', gain: 0.52, rate: 1.28, delaySec: delaySec + 0.06 },
        ]);
        break;
      case 'EMBER_DEFUSE':
        this.playSampleList([
          { file: 'ui_maximize_003.mp3', gain: 0.52, rate: 1.05, delaySec },
          { file: 'ui_pluck_002.mp3', gain: 0.56, rate: 1.18, delaySec: delaySec + 0.08 },
        ]);
        break;
      case 'VAULT_OPEN':
        this.playSampleList([
          { file: 'impact_metal_medium_000.mp3', gain: 0.64, rate: 1.04, delaySec },
          { file: 'impact_bell_heavy_000.mp3', gain: 0.58, rate: 1.22, delaySec: delaySec + 0.08 },
          { file: 'ui_confirmation_004.mp3', gain: 0.54, rate: 1.08, delaySec: delaySec + 0.14 },
        ]);
        break;
      case 'CELESTIAL_SHIFT':
        this.playSampleList([
          { file: 'ui_glass_001.mp3', gain: 0.54, rate: 1.08, delaySec },
          { file: 'ui_pluck_002.mp3', gain: 0.52, rate: 1.26, delaySec: delaySec + 0.07 },
        ]);
        break;
      case 'TRAY_WARNING':
        this.playSampleList([
          { file: 'ui_error_004.mp3', gain: 0.48, rate: 1.06, delaySec },
          { file: 'ui_bong_001.mp3', gain: 0.34, rate: 1.12, delaySec: delaySec + 0.08 },
        ]);
        break;
    }
  }

  public playCrushSound(
    comboCount = 1,
    _specialKind?: SpecialRewardKind,
    _isLargeMatch = false
  ): void {
    const samples =
      CRUSH_SFX_SAMPLES[this.crushSfxPack] ?? CRUSH_SFX_SAMPLES.porcelain_shatter;
    const rateBoost = 1 + Math.min(0.24, Math.max(0, comboCount - 1) * 0.035);
    this.playSampleList(samples, 0.96, rateBoost);
  }

  public playMatch(
    comboCount = 1,
    specialKind?: SpecialRewardKind,
    isLargeMatch = false
  ): void {
    this.playCrushSound(comboCount, specialKind, isLargeMatch);
    if (comboCount >= 2) {
      this.playComboStinger(comboCount, 0.09);
    }
    if (specialKind === 'JACKPOT') {
      this.playJackpotExplosion();
    } else if (specialKind === 'RARE_TREASURE') {
      this.playSpecialTreasureMatch();
    } else if (specialKind) {
      this.playSpecialAssistOrBonusMatch();
    }
  }

  public playSpecialAssistOrBonusMatch(): void {
    this.playSampleList([
      { file: 'ui_pluck_002.mp3', gain: 0.55, rate: 1.12, delaySec: 0.08 },
      { file: 'ui_confirmation_002.mp3', gain: 0.44, rate: 1.05, delaySec: 0.14 },
    ]);
  }

  public playSpecialTreasureMatch(): void {
    this.playSampleList([
      { file: 'impact_bell_heavy_000.mp3', gain: 0.48, rate: 1.18, delaySec: 0.06 },
      { file: 'ui_confirmation_004.mp3', gain: 0.56, rate: 1.06, delaySec: 0.14 },
    ]);
  }

  public playJackpotExplosion(): void {
    this.playSampleList([
      { file: 'impact_bell_heavy_000.mp3', gain: 0.68, rate: 1.0, delaySec: 0.04 },
      { file: 'ui_confirmation_004.mp3', gain: 0.68, rate: 1.0, delaySec: 0.1 },
      { file: 'ui_pluck_002.mp3', gain: 0.52, rate: 1.32, delaySec: 0.22 },
    ]);
  }

  public playDoubleScoreActivate(): void {
    this.playSampleList([
      { file: 'ui_maximize_003.mp3', gain: 0.52, rate: 1.06 },
      { file: 'ui_confirmation_004.mp3', gain: 0.46, rate: 1.12, delaySec: 0.09 },
    ]);
  }

  public playShuffle(): void {
    this.playSampleList([
      { file: 'ui_scratch_002.mp3', gain: 0.54, rate: 1.0 },
      { file: 'ui_scratch_002.mp3', gain: 0.46, rate: 1.22, delaySec: 0.12 },
      { file: 'ui_drop_002.mp3', gain: 0.4, rate: 1.08, delaySec: 0.24 },
    ]);
  }

  public playUndo(): void {
    this.playSampleList([{ file: 'ui_back_002.mp3', gain: 0.62, rate: 1.0 }]);
  }

  public playGemDrop(): void {
    this.playSampleList([
      { file: 'ui_pluck_002.mp3', gain: 0.58, rate: 1.18 },
      { file: 'ui_pluck_002.mp3', gain: 0.46, rate: 1.48, delaySec: 0.08 },
    ]);
  }

  public playAchievement(): void {
    this.playSampleList([
      { file: 'ui_confirmation_004.mp3', gain: 0.64, rate: 1.0 },
      { file: 'impact_bell_heavy_000.mp3', gain: 0.34, rate: 1.25, delaySec: 0.1 },
    ]);
  }

  public playVictory(): void {
    this.playSampleList([
      { file: 'ui_confirmation_002.mp3', gain: 0.66, rate: 1.0 },
      { file: 'ui_confirmation_004.mp3', gain: 0.58, rate: 1.08, delaySec: 0.18 },
      { file: 'impact_bell_heavy_000.mp3', gain: 0.38, rate: 1.15, delaySec: 0.28 },
    ]);
  }

  public playStarPop(starIndex: 1 | 2 | 3): void {
    const rate = starIndex === 1 ? 1.0 : starIndex === 2 ? 1.19 : 1.38;
    this.playSampleList([
      { file: 'ui_pluck_002.mp3', gain: 0.6, rate },
      { file: 'ui_glass_001.mp3', gain: 0.34, rate: rate * 1.1, delaySec: 0.04 },
    ]);
  }

  public playDefeat(): void {
    this.playSampleList([
      { file: 'ui_minimize_003.mp3', gain: 0.58, rate: 0.9 },
      { file: 'ui_error_004.mp3', gain: 0.34, rate: 0.82, delaySec: 0.12 },
    ]);
  }

  public playMiniGameSlide(): void {
    this.playSampleList([{ file: 'impact_wood_light_000.mp3', gain: 0.66, rate: 1.14, pitchJitter: 0.05 }]);
  }

  public playMiniGameClue(): void {
    this.playSampleList([{ file: 'ui_maximize_003.mp3', gain: 0.56, rate: 1.08 }]);
  }

  public playMiniGameWin(): void {
    this.playSampleList([
      { file: 'ui_confirmation_002.mp3', gain: 0.64, rate: 1.05 },
      { file: 'ui_pluck_002.mp3', gain: 0.48, rate: 1.32, delaySec: 0.14 },
    ]);
  }
}

export const soundEngine = new GameAudioEngine();

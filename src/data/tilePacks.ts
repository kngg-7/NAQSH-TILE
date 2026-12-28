import type { CrushSfxPackId, TouchSfxPackId } from '../store/audio.ts';
import type { HapticProfileId } from '../store/audio.ts';

export type TileMaterialPackId =
  | 'pack_ivory'
  | 'pack_obsidian'
  | 'pack_wood'
  | 'pack_stone'
  | 'pack_jade'
  | 'pack_bamboo'
  | 'pack_amber'
  | 'pack_neon'
  | 'pack_turquoise_oasis'
  | 'pack_royal_plum';

export type TileTexturePattern =
  | 'PORCELAIN'
  | 'VOLCANIC'
  | 'WOOD_GRAIN'
  | 'STONE_SPECKLE'
  | 'JADE_VEIN'
  | 'BAMBOO_SLATS'
  | 'AMBER_GLOW'
  | 'NEON_GRID'
  | 'CERAMIC_GLAZE'
  | 'MARBLE_VEIN';

export interface TileMaterialPack {
  id: TileMaterialPackId;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  materialLabelEn: string;
  materialLabelAr: string;
  tileThemeId: string;
  boardThemeId?: string;
  effectThemeId: string;
  particleThemeId: string;
  touchSfxPack: TouchSfxPackId;
  crushSfxPack: CrushSfxPackId;
  hapticProfile: HapticProfileId;
  pattern: TileTexturePattern;
  isDarkFace: boolean;
  defaultFaceHex: string;
  defaultSideHex: string;
  defaultBorderHex: string;
  previewSwatches: [string, string, string];
  suggestedColors: string[];
}

export interface TileColorSwatch {
  id: string;
  hex: string;
  nameEn: string;
  nameAr: string;
}

export const TILE_COLOR_SWATCHES: TileColorSwatch[] = [
  { id: 'ivory', hex: '#FBF9F2', nameEn: 'Ivory', nameAr: 'عاجي' },
  { id: 'black', hex: '#181B22', nameEn: 'Obsidian', nameAr: 'أسود' },
  { id: 'wood', hex: '#A47148', nameEn: 'Walnut', nameAr: 'خشبي' },
  { id: 'stone', hex: '#8D959C', nameEn: 'Stone', nameAr: 'حجري' },
  { id: 'slate', hex: '#2B3A4A', nameEn: 'Slate', nameAr: 'أزرق داكن' },
  { id: 'emerald', hex: '#1F5F4A', nameEn: 'Jade', nameAr: 'زمردي' },
  { id: 'crimson', hex: '#7A2431', nameEn: 'Crimson', nameAr: 'قرمزي' },
  { id: 'amber', hex: '#C68B3A', nameEn: 'Amber', nameAr: 'كهرماني' },
  { id: 'sand', hex: '#E3CFAF', nameEn: 'Sand', nameAr: 'رملي' },
  { id: 'plum', hex: '#4B2D5C', nameEn: 'Plum', nameAr: 'بنفسجي' },
  { id: 'teal', hex: '#115E6B', nameEn: 'Cyan', nameAr: 'فيروزي' },
  { id: 'rose', hex: '#B76E79', nameEn: 'Rose', nameAr: 'وردي' },
];

export const TILE_MATERIAL_PACKS: TileMaterialPack[] = [
  {
    id: 'pack_ivory',
    nameEn: 'Classic Ivory Pack',
    nameAr: 'حزمة العاج الخزفي',
    descEn: 'Porcelain face, crisp ceramic tap & warm golden ember burst.',
    descAr: 'ملمس خزفي ناعم مع صوت سيراميك نقي وتأثير شرر ذهبي.',
    materialLabelEn: 'Porcelain',
    materialLabelAr: 'خزف',
    tileThemeId: 'tile_warm_ivory',
    boardThemeId: 'board_emerald_botanical',
    effectThemeId: 'effect_gold_ember',
    particleThemeId: 'particle_golden_spark',
    touchSfxPack: 'ceramic',
    crushSfxPack: 'porcelain_shatter',
    hapticProfile: 'balanced',
    pattern: 'PORCELAIN',
    isDarkFace: false,
    defaultFaceHex: '#FCFBF7',
    defaultSideHex: '#1E6B43',
    defaultBorderHex: '#D8E3E1',
    previewSwatches: ['#FCFBF7', '#D1DCE0', '#1E6B43'],
    suggestedColors: ['#FBF9F2', '#E3CFAF', '#DCE8E3', '#F5E1E4'],
  },
  {
    id: 'pack_obsidian',
    nameEn: 'Obsidian Black Pack',
    nameAr: 'حزمة الأسود البركاني',
    descEn: 'Matte volcanic black tiles, gold rim & deep obsidian shatter audio.',
    descAr: 'بلاطات سوداء فخمة بإطار ذهبي مع صوت صخر بركاني عميق.',
    materialLabelEn: 'Obsidian',
    materialLabelAr: 'بركاني',
    tileThemeId: 'tile_obsidian_gold',
    boardThemeId: 'board_midnight_sapphire',
    effectThemeId: 'effect_imperial_nova',
    particleThemeId: 'particle_obsidian_sparks',
    touchSfxPack: 'obsidian',
    crushSfxPack: 'obsidian_shatter',
    hapticProfile: 'deep_impact',
    pattern: 'VOLCANIC',
    isDarkFace: true,
    defaultFaceHex: '#171920',
    defaultSideHex: '#0A0B0F',
    defaultBorderHex: '#D4AF37',
    previewSwatches: ['#171920', '#0A0B0F', '#D4AF37'],
    suggestedColors: ['#181B22', '#262129', '#19232E', '#2A1D1B'],
  },
  {
    id: 'pack_wood',
    nameEn: 'Carved Walnut Pack',
    nameAr: 'حزمة الخشب المنحوت',
    descEn: 'Warm wood-grain tiles, sandalwood clack sound & crisp feedback.',
    descAr: 'بلاطات خشبية ذات عروق واضحة مع صوت خشب الصندل الدافئ.',
    materialLabelEn: 'Wood',
    materialLabelAr: 'خشب',
    tileThemeId: 'tile_amber_tortoise',
    boardThemeId: 'board_damascus_walnut',
    effectThemeId: 'effect_gold_ember',
    particleThemeId: 'particle_golden_spark',
    touchSfxPack: 'sandalwood',
    crushSfxPack: 'sandalwood_clack',
    hapticProfile: 'crisp_click',
    pattern: 'WOOD_GRAIN',
    isDarkFace: true,
    defaultFaceHex: '#8C5E3C',
    defaultSideHex: '#4E311D',
    defaultBorderHex: '#D4A373',
    previewSwatches: ['#B07D56', '#6F4529', '#E6CCB2'],
    suggestedColors: ['#8C5E3C', '#A47148', '#6B4226', '#C39A6B'],
  },
  {
    id: 'pack_stone',
    nameEn: 'Natural Stone Pack',
    nameAr: 'حزمة الحجر الطبيعي',
    descEn: 'Textured basalt & travertine stone tiles with grounded stone impact.',
    descAr: 'بلاطات حجرية محبّبة الملمس مع صوت اصطدام صخري واقعي.',
    materialLabelEn: 'Stone',
    materialLabelAr: 'حجر',
    tileThemeId: 'tile_moonstone_porcelain',
    boardThemeId: 'board_kyoto_garden',
    effectThemeId: 'effect_jade_starburst',
    particleThemeId: 'particle_emerald_fireflies',
    touchSfxPack: 'stone',
    crushSfxPack: 'stone_collision',
    hapticProfile: 'deep_impact',
    pattern: 'STONE_SPECKLE',
    isDarkFace: false,
    defaultFaceHex: '#C5C9CC',
    defaultSideHex: '#596268',
    defaultBorderHex: '#E5E8EA',
    previewSwatches: ['#CFD4D8', '#7B848B', '#464E54'],
    suggestedColors: ['#C5C9CC', '#8D959C', '#B8B0A0', '#6B7280'],
  },
  {
    id: 'pack_jade',
    nameEn: 'Imperial Jade Pack',
    nameAr: 'حزمة اليشم الزمردي',
    descEn: 'Smooth celadon jade tiles with serene resonance & emerald light.',
    descAr: 'بلاطات يشم زمردي مصقولة مع صوت رنين هادئ وإشراقة خضراء.',
    materialLabelEn: 'Jade',
    materialLabelAr: 'يشم',
    tileThemeId: 'tile_celadon_jade',
    boardThemeId: 'board_emerald_botanical',
    effectThemeId: 'effect_jade_lightning',
    particleThemeId: 'particle_emerald_fireflies',
    touchSfxPack: 'jade',
    crushSfxPack: 'jade_fracture',
    hapticProfile: 'gentle_zen',
    pattern: 'JADE_VEIN',
    isDarkFace: false,
    defaultFaceHex: '#D7EFE4',
    defaultSideHex: '#1D5B47',
    defaultBorderHex: '#86D4B6',
    previewSwatches: ['#D7EFE4', '#4EA885', '#1D5B47'],
    suggestedColors: ['#D7EFE4', '#1F5F4A', '#3B8E73', '#A7D7C5'],
  },
  {
    id: 'pack_bamboo',
    nameEn: 'Bamboo Grove Pack',
    nameAr: 'حزمة الخيزران الطبيعي',
    descEn: 'Fine vertical bamboo slats with authentic hollow bamboo snap.',
    descAr: 'شرائح خيزران طبيعية مع صوت طقطقة الخيزران الأصيل.',
    materialLabelEn: 'Bamboo',
    materialLabelAr: 'خيزران',
    tileThemeId: 'tile_aged_bamboo',
    boardThemeId: 'board_bamboo_mist',
    effectThemeId: 'effect_jade_starburst',
    particleThemeId: 'particle_emerald_fireflies',
    touchSfxPack: 'bamboo',
    crushSfxPack: 'bamboo_snap',
    hapticProfile: 'crisp_click',
    pattern: 'BAMBOO_SLATS',
    isDarkFace: false,
    defaultFaceHex: '#EDE0C2',
    defaultSideHex: '#7A6438',
    defaultBorderHex: '#C9B17C',
    previewSwatches: ['#EDE0C2', '#B79C63', '#6D5830'],
    suggestedColors: ['#EDE0C2', '#D4BC8B', '#B89B5E', '#8E7D4A'],
  },
  {
    id: 'pack_amber',
    nameEn: 'Royal Amber Pack',
    nameAr: 'حزمة الكهرمان الملكي',
    descEn: 'Polished honey-amber resin tiles with crisp crack & warm glow.',
    descAr: 'بلاطات كهرمان لامعة مع صوت تكسر الكهرمان وتوهج دافئ.',
    materialLabelEn: 'Amber',
    materialLabelAr: 'كهرمان',
    tileThemeId: 'tile_amber_tortoise',
    boardThemeId: 'board_vermilion_lacquer',
    effectThemeId: 'effect_solar_crimson',
    particleThemeId: 'particle_golden_spark',
    touchSfxPack: 'amber_resin',
    crushSfxPack: 'amber_crack',
    hapticProfile: 'rhythmic_pulse',
    pattern: 'AMBER_GLOW',
    isDarkFace: false,
    defaultFaceHex: '#FCEFD6',
    defaultSideHex: '#92400E',
    defaultBorderHex: '#F5B942',
    previewSwatches: ['#FCEFD6', '#D97706', '#78350F'],
    suggestedColors: ['#FCEFD6', '#E5B25D', '#C68B3A', '#9A5420'],
  },
  {
    id: 'pack_neon',
    nameEn: 'Neon Prism Pack',
    nameAr: 'حزمة النيون المضيئة',
    descEn: 'Midnight obsidian tiles, glowing cyan/magenta rim & crystal chime.',
    descAr: 'بلاطات داكنة بإطار نيون مضيء مع صوت كريستال صافي.',
    materialLabelEn: 'Neon',
    materialLabelAr: 'نيون',
    tileThemeId: 'tile_neon_cyber',
    boardThemeId: 'board_celestial_indigo',
    effectThemeId: 'effect_amethyst_halo',
    particleThemeId: 'particle_celestial_shards',
    touchSfxPack: 'crystal',
    crushSfxPack: 'crystal_break',
    hapticProfile: 'rhythmic_pulse',
    pattern: 'NEON_GRID',
    isDarkFace: true,
    defaultFaceHex: '#0E1A2D',
    defaultSideHex: '#083344',
    defaultBorderHex: '#22D3EE',
    previewSwatches: ['#0E1A2D', '#22D3EE', '#E879F9'],
    suggestedColors: ['#0E1A2D', '#1E1136', '#0A252E', '#2A0E24'],
  },
  {
    id: 'pack_turquoise_oasis',
    nameEn: 'Turquoise Oasis Pack',
    nameAr: 'حزمة الفيروز والواحة',
    descEn: 'Ceramic sea-glass turquoise tiles with water ripples & moonlight dust.',
    descAr: 'بلاطات خزف فيروزية مع تموجات مائية وغبار ضوء القمر.',
    materialLabelEn: 'Turquoise',
    materialLabelAr: 'فيروز',
    tileThemeId: 'tile_turquoise_mosaic',
    boardThemeId: 'board_desert_oasis',
    effectThemeId: 'effect_turquoise_ripple',
    particleThemeId: 'particle_moonlight_dust',
    touchSfxPack: 'water_drop',
    crushSfxPack: 'crystal_break',
    hapticProfile: 'gentle_zen',
    pattern: 'CERAMIC_GLAZE',
    isDarkFace: false,
    defaultFaceHex: '#ECFEFF',
    defaultSideHex: '#0F766E',
    defaultBorderHex: '#5EEAD4',
    previewSwatches: ['#ECFEFF', '#2DD4BF', '#0F766E'],
    suggestedColors: ['#ECFEFF', '#CCFBF1', '#E0F2FE', '#99F6E4'],
  },
  {
    id: 'pack_royal_plum',
    nameEn: 'Royal Plum Velvet Pack',
    nameAr: 'حزمة البرقوق الملكي',
    descEn: 'Pearl-lavender enamel tiles paired with molten amber flare & temple bell tone.',
    descAr: 'بلاطات لؤلؤية ببرقوق ملكي ووميض كهرماني مع رنين هادئ.',
    materialLabelEn: 'Plum',
    materialLabelAr: 'برقوقي',
    tileThemeId: 'tile_plum_velvet',
    boardThemeId: 'board_obsidian_prism',
    effectThemeId: 'effect_molten_amber',
    particleThemeId: 'particle_obsidian_sparks',
    touchSfxPack: 'temple_bell',
    crushSfxPack: 'jade_fracture',
    hapticProfile: 'rhythmic_pulse',
    pattern: 'MARBLE_VEIN',
    isDarkFace: false,
    defaultFaceHex: '#FAF5FF',
    defaultSideHex: '#6B21A8',
    defaultBorderHex: '#E9D5FF',
    previewSwatches: ['#FAF5FF', '#A855F7', '#F59E0B'],
    suggestedColors: ['#FAF5FF', '#F3E8FF', '#FCE7F3', '#EDE9FE'],
  },
];

export function getTileMaterialPackById(
  id?: string | null
): TileMaterialPack | null {
  if (!id) return null;
  return TILE_MATERIAL_PACKS.find((p) => p.id === id) ?? null;
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r, g, b];
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return [r, g, b];
  }
  return null;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

function shiftRgb(
  rgb: [number, number, number],
  delta: number
): string {
  return rgbToHex(rgb[0] + delta, rgb[1] + delta, rgb[2] + delta);
}

export function deriveCustomTileColors(hex: string): {
  faceTop: string;
  faceMid: string;
  faceBot: string;
  midBevel: string;
  outerEdge: string;
  border: string;
  isDark: boolean;
  highlight: string;
} {
  const rgb = parseHexRgb(hex) ?? [251, 249, 242];
  const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  const isDark = luminance < 0.46;
  return {
    faceTop: shiftRgb(rgb, isDark ? 20 : 12),
    faceMid: rgbToHex(rgb[0], rgb[1], rgb[2]),
    faceBot: shiftRgb(rgb, isDark ? -14 : -18),
    midBevel: shiftRgb(rgb, isDark ? -26 : -42),
    outerEdge: shiftRgb(rgb, isDark ? -46 : -78),
    border: isDark ? shiftRgb(rgb, 68) : shiftRgb(rgb, -28),
    isDark,
    highlight: isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.88)',
  };
}

export function isHexColorDark(hex?: string | null): boolean {
  if (!hex) return false;
  const rgb = parseHexRgb(hex);
  if (!rgb) return false;
  const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  return luminance < 0.48;
}

/**
 * Returns subtle tactile CSS background-image overlay matching the selected tile material
 * (wood grain, speckled stone, bamboo slats, volcanic sheen, jade veins, neon grid).
 */
export function getTileTextureOverlay(
  pattern?: TileTexturePattern | null
): string {
  switch (pattern) {
    case 'WOOD_GRAIN':
      return 'repeating-linear-gradient(92deg, rgba(255,220,175,0.11) 0px, rgba(255,220,175,0.11) 2px, rgba(28,14,4,0.22) 2px, rgba(28,14,4,0.22) 5px, rgba(255,235,205,0.06) 5px, rgba(255,235,205,0.06) 10px, rgba(35,18,6,0.16) 10px, rgba(35,18,6,0.16) 13px)';
    case 'STONE_SPECKLE':
      return 'radial-gradient(rgba(255,255,255,0.3) 1px, transparent 1.4px), radial-gradient(rgba(15,23,42,0.24) 1px, transparent 1.4px)';
    case 'BAMBOO_SLATS':
      return 'repeating-linear-gradient(90deg, rgba(110,80,30,0.14) 0px, rgba(110,80,30,0.14) 1.5px, transparent 1.5px, transparent 8px), linear-gradient(180deg, rgba(255,255,255,0.24) 0%, transparent 45%, rgba(90,70,25,0.14) 100%)';
    case 'VOLCANIC':
      return 'radial-gradient(circle at 22% 16%, rgba(255,255,255,0.13) 0%, transparent 44%), repeating-linear-gradient(135deg, rgba(255,255,255,0.045) 0px, rgba(255,255,255,0.045) 1px, transparent 1px, transparent 6px), linear-gradient(180deg, rgba(212,175,55,0.06) 0%, transparent 38%, rgba(0,0,0,0.28) 100%)';
    case 'JADE_VEIN':
      return 'linear-gradient(128deg, rgba(255,255,255,0.38) 0%, transparent 34%, rgba(16,185,129,0.22) 50%, transparent 66%, rgba(255,255,255,0.22) 100%)';
    case 'AMBER_GLOW':
      return 'radial-gradient(ellipse at 28% 18%, rgba(254,240,138,0.42) 0%, transparent 56%), radial-gradient(ellipse at 76% 86%, rgba(217,119,6,0.28) 0%, transparent 52%)';
    case 'NEON_GRID':
      return 'linear-gradient(rgba(34,211,238,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.14) 1px, transparent 1px)';
    case 'CERAMIC_GLAZE':
      return 'radial-gradient(ellipse at 25% 18%, rgba(255,255,255,0.52) 0%, transparent 48%), repeating-linear-gradient(45deg, rgba(13,148,136,0.09) 0px, rgba(13,148,136,0.09) 2px, transparent 2px, transparent 9px), linear-gradient(180deg, rgba(94,234,212,0.14) 0%, transparent 55%, rgba(15,118,110,0.14) 100%)';
    case 'MARBLE_VEIN':
      return 'linear-gradient(118deg, rgba(255,255,255,0.44) 0%, transparent 28%, rgba(168,85,247,0.18) 44%, transparent 58%, rgba(245,158,11,0.14) 74%, transparent 100%), radial-gradient(ellipse at 72% 20%, rgba(255,255,255,0.34) 0%, transparent 50%)';
    case 'PORCELAIN':
    default:
      return 'linear-gradient(180deg, rgba(255,255,255,0.34) 0%, transparent 40%, rgba(15,23,42,0.05) 100%)';
  }
}

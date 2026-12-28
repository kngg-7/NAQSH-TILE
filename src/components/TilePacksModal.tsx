import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Hand,
  Moon,
  Palette,
  Pipette,
  RotateCcw,
  Sparkles,
  Sun,
  Volume2,
} from 'lucide-react';
import { isRtlLanguage, Language, Translations } from '../data/i18n.ts';
import {
  deriveCustomTileColors,
  getTileTextureOverlay,
  TILE_COLOR_SWATCHES,
  TILE_MATERIAL_PACKS,
  TileMaterialPack,
} from '../data/tilePacks.ts';
import { TileFace } from '../engine/types.ts';
import {
  CRUSH_SFX_PACKS,
  soundEngine,
  TOUCH_SFX_PACKS,
} from '../store/audio.ts';
import { PlayerState } from '../store/persistence.ts';
import { BackButton } from './BackButton.tsx';
import { TileArtwork } from './TileArtwork.tsx';

const PREVIEW_FACE_LOTUS: TileFace = {
  id: 'FLOWER_1',
  suit: 'FLOWER',
  rank: 1,
  matchGroup: 'FLOWER_1',
  labelEn: 'Lotus',
  labelAr: 'اللوتس',
  cornerCode: 'LT',
};

const PREVIEW_FACE_HERON: TileFace = {
  id: 'DRAGON_G',
  suit: 'DRAGON',
  rank: 'G',
  matchGroup: 'DRAGON_G',
  labelEn: 'Heron',
  labelAr: 'مالك الحزين',
  cornerCode: 'HR',
};

const PREVIEW_FACE_BAMBOO: TileFace = {
  id: 'BAMBOO_3',
  suit: 'BAMBOO',
  rank: 3,
  matchGroup: 'BAMBOO_3',
  labelEn: 'Bamboo',
  labelAr: 'خيزران',
  cornerCode: 'B3',
};

const STUDIO_COPY: Record<
  Language,
  {
    hint: string;
    saturation: string;
    faceLayer: string;
    bevelLayer: string;
    edgeLayer: string;
    lightInk: string;
    darkInk: string;
    tapPreview: string;
    defaultTag: string;
    pickerTitle: string;
  }
> = {
  en: {
    hint: 'Drag across the spectrum or tap a mini tile below to recolor live.',
    saturation: 'Color richness',
    faceLayer: 'Face',
    bevelLayer: 'Bevel',
    edgeLayer: 'Edge',
    lightInk: 'Light engraving',
    darkInk: 'Dark engraving',
    tapPreview: 'Tap to test',
    defaultTag: 'Default',
    pickerTitle: 'Exact hex',
  },
  ar: {
    hint: 'اسحب على اللوحة التفاعلية أو اضغط على أي بلاطة مصغرة لتغيير اللون فوراً.',
    saturation: 'درجة التشبع',
    faceLayer: 'الوجه',
    bevelLayer: 'الحافة',
    edgeLayer: 'القاعدة',
    lightInk: 'نقش فاتح',
    darkInk: 'نقش داكن',
    tapPreview: 'اضغط للتجربة',
    defaultTag: 'أصلي',
    pickerTitle: 'لون دقيق',
  },
  tr: {
    hint: 'Canlı renklendirmek için tayf üzerinde sürükleyin veya mini taşa dokunun.',
    saturation: 'Renk doygunluğu',
    faceLayer: 'Yüzey',
    bevelLayer: 'Eğim',
    edgeLayer: 'Kenar',
    lightInk: 'Açık oyma',
    darkInk: 'Koyu oyma',
    tapPreview: 'Test et',
    defaultTag: 'Varsayılan',
    pickerTitle: 'Özel ton',
  },
  de: {
    hint: 'Über das Farbfeld ziehen oder einen Mini-Stein antippen für Live-Vorschau.',
    saturation: 'Sättigung',
    faceLayer: 'Fläche',
    bevelLayer: 'Fase',
    edgeLayer: 'Kante',
    lightInk: 'Helle Gravur',
    darkInk: 'Dunkle Gravur',
    tapPreview: 'Testen',
    defaultTag: 'Standard',
    pickerTitle: 'Hex-Farbe',
  },
  ku: {
    hint: 'لەسەر تابلۆی ڕەنگەکان ڕابکێشە یان لەسەر خشتە بچووکەکان کلیک بکە بۆ گۆڕینی خێرا.',
    saturation: 'تێربوونی ڕەنگ',
    faceLayer: 'ڕووکار',
    bevelLayer: 'لێوار',
    edgeLayer: 'بنکە',
    lightInk: 'نەخشی ڕووناک',
    darkInk: 'نەخشی تاریک',
    tapPreview: 'تاقیبکەرەوە',
    defaultTag: 'بنەڕەتی',
    pickerTitle: 'ڕەنگی ورد',
  },
};

function getBgSizeForPattern(pattern: TileMaterialPack['pattern']): string | undefined {
  if (pattern === 'STONE_SPECKLE') return '12px 12px, 16px 16px, 100% 100%';
  if (pattern === 'NEON_GRID') return '10px 10px, 10px 10px, 100% 100%';
  return undefined;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const clean = hex.trim().replace(/^#/, '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) / 255 || 0;
  const g = parseInt(full.slice(2, 4), 16) / 255 || 0;
  const b = parseInt(full.slice(4, 6), 16) / 255 || 0;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) {
    return { h: 0, s: 0, l: Math.round(l * 100) };
  }
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h /= 6;
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function hslToHex(h: number, s: number, l: number): string {
  const hh = ((h % 360) + 360) % 360;
  const ss = clamp(s, 0, 100) / 100;
  const ll = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * ll - 1)) * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = ll - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hh < 60) {
    r = c;
    g = x;
  } else if (hh < 120) {
    r = x;
    g = c;
  } else if (hh < 180) {
    g = c;
    b = x;
  } else if (hh < 240) {
    g = x;
    b = c;
  } else if (hh < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export interface TilePacksPanelProps {
  t: Translations;
  lang: Language;
  preferences: PlayerState['preferences'];
  reducedMotion?: boolean;
  onApplyTilePack: (pack: TileMaterialPack) => void;
  onUpdateCustomColor: (hex: string | null) => void;
}

interface TilePacksModalProps extends TilePacksPanelProps {
  onClose: () => void;
}

export const TilePacksPanel: React.FC<TilePacksPanelProps> = ({
  t,
  lang,
  preferences,
  reducedMotion = false,
  onApplyTilePack,
  onUpdateCustomColor,
}) => {
  const rtl = isRtlLanguage(lang);
  const copy = STUDIO_COPY[lang] ?? STUDIO_COPY.en;
  const activePack =
    TILE_MATERIAL_PACKS.find((p) => p.id === preferences.activeTilePackId) ??
    TILE_MATERIAL_PACKS[0];
  const activeBaseHex = (
    preferences.customTileColor || activePack.defaultFaceHex
  ).toUpperCase();
  const activePal = deriveCustomTileColors(activeBaseHex);
  const activeTex = getTileTextureOverlay(activePack.pattern);
  const activeIsDark = activePal.isDark || activePack.id === 'pack_neon';
  const activeTouchMeta = TOUCH_SFX_PACKS.find((p) => p.id === activePack.touchSfxPack);
  const activeCrushMeta = CRUSH_SFX_PACKS.find((p) => p.id === activePack.crushSfxPack);

  const initialHsl = useMemo(() => hexToHsl(activeBaseHex), [activeBaseHex]);
  const [hue, setHue] = useState(initialHsl.h);
  const [sat, setSat] = useState(initialHsl.s);
  const [light, setLight] = useState(initialHsl.l);
  const [isDraggingPad, setIsDraggingPad] = useState(false);
  const [tilePulseCount, setTilePulseCount] = useState(0);
  const padRef = useRef<HTMLDivElement>(null);

  // Sync HSL controls when external hex changes (pack switch or preset click)
  useEffect(() => {
    if (isDraggingPad) return;
    const next = hexToHsl(activeBaseHex);
    if (next.s > 3) setHue(next.h);
    setSat(next.s);
    setLight(next.l);
  }, [activeBaseHex, isDraggingPad]);

  const previewSound = useCallback((pack: TileMaterialPack) => {
    soundEngine.unlock();
    soundEngine.previewTouchPack(pack.touchSfxPack);
    window.setTimeout(() => {
      soundEngine.previewCrushPack(pack.crushSfxPack);
    }, 170);
  }, []);

  const handleTapPreviewTile = useCallback(() => {
    soundEngine.unlock();
    soundEngine.previewTouchPack(activePack.touchSfxPack);
    setTilePulseCount((c) => c + 1);
  }, [activePack.touchSfxPack]);

  const applyFromPad = useCallback(
    (clientX: number, clientY: number) => {
      const el = padRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nx = clamp((clientX - rect.left) / rect.width, 0, 1);
      const ny = clamp((clientY - rect.top) / rect.height, 0, 1);
      const nextHue = Math.round(nx * 360);
      // Top = bright porcelain (96%), bottom = deep volcanic black (8%)
      const nextLight = Math.round(96 - ny * 88);
      const nextSat = sat < 8 && ny > 0.08 && ny < 0.92 ? 42 : sat;
      setHue(nextHue);
      setLight(nextLight);
      if (nextSat !== sat) setSat(nextSat);
      onUpdateCustomColor(hslToHex(nextHue, nextSat, nextLight));
    },
    [onUpdateCustomColor, sat]
  );

  const handlePadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingPad(true);
    applyFromPad(e.clientX, e.clientY);
  };

  const handlePadPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingPad) return;
    applyFromPad(e.clientX, e.clientY);
  };

  const handlePadPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingPad) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDraggingPad(false);
    soundEngine.unlock();
    soundEngine.previewTouchPack(activePack.touchSfxPack);
  };

  const handleSaturationChange = (nextSat: number) => {
    setSat(nextSat);
    onUpdateCustomColor(hslToHex(hue, nextSat, light));
  };

  const reticleX = clamp((hue / 360) * 100, 2, 98);
  const reticleY = clamp(((96 - light) / 88) * 100, 4, 96);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
      {/* Live Hero Showcase of Active Pack */}
          <section
            className="relative rounded-2xl border p-4 sm:p-5 overflow-hidden"
            style={{
              background:
                activePack.id === 'pack_neon'
                  ? 'radial-gradient(circle at 50% 35%, rgba(34,211,238,0.22) 0%, rgba(10,18,32,0.92) 72%)'
                  : `radial-gradient(circle at 50% 35%, ${activeBaseHex}33 0%, rgba(7,24,18,0.92) 74%)`,
              borderColor:
                activePack.id === 'pack_neon'
                  ? 'rgba(34,211,238,0.55)'
                  : 'rgba(245,196,81,0.42)',
            }}
          >
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
              {/* 3-Tile Tactile Live Stage */}
              <div className="relative flex items-center justify-center py-2 px-3 shrink-0">
                {[
                  { face: PREVIEW_FACE_BAMBOO, rot: -10, y: 6, z: 1 },
                  { face: PREVIEW_FACE_LOTUS, rot: 0, y: -4, z: 3 },
                  { face: PREVIEW_FACE_HERON, rot: 10, y: 6, z: 2 },
                ].map((slot, idx) => (
                  <div
                    key={idx}
                    className={`w-14 h-18 sm:w-16 sm:h-20 rounded-[10px] border-[1.5px] p-1.5 flex items-center justify-center relative overflow-hidden transition-all duration-300 ${
                      idx === 1 ? '-mx-2.5' : ''
                    }`}
                    style={{
                      transform: `translateY(${slot.y}px) rotate(${slot.rot}deg)`,
                      zIndex: slot.z,
                      backgroundImage: `${activeTex}, linear-gradient(175deg, ${activePal.faceTop} 0%, ${activePal.faceMid} 65%, ${activePal.faceBot} 100%)`,
                      backgroundSize: getBgSizeForPattern(activePack.pattern) ?? 'auto',
                      borderColor:
                        activePack.id === 'pack_neon' ? '#22D3EE' : activePal.border,
                      boxShadow: `0 4px 0 ${activePal.midBevel}, 0 8px 0 ${activePal.outerEdge}, 0 14px 26px rgba(0,0,0,0.55)${
                        activePack.id === 'pack_neon'
                          ? ', 0 0 18px rgba(34,211,238,0.45)'
                          : ''
                      }`,
                    }}
                  >
                    <TileArtwork
                      face={slot.face}
                      inkPrimary={activeIsDark ? '#F8FAFC' : '#111827'}
                      isDarkFace={activeIsDark}
                    />
                  </div>
                ))}
              </div>

              {/* Active Pack Summary + Sound Replay */}
              <div className="flex-1 min-w-0 text-center sm:text-start space-y-2">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F5C451]/18 border border-[#F5C451]/50 text-[11px] font-bold text-[#FDE047]">
                  <Sparkles className="w-3 h-3" />
                  <span>{t.tilePackActiveBadge}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#FDFBF4] truncate">
                  {rtl ? activePack.nameAr : activePack.nameEn}
                </h3>
                <p className="text-xs text-[#C7E2D4] leading-relaxed">
                  {rtl ? activePack.descAr : activePack.descEn}
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/8 border border-white/12 text-[11px] font-semibold text-[#A7F3D0]">
                    {rtl ? activePack.materialLabelAr : activePack.materialLabelEn}
                  </span>
                  <button
                    type="button"
                    onClick={() => previewSound(activePack)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-b from-[#134E5E]/90 to-[#092C36]/95 border border-[#67E8F9]/55 text-[11px] font-semibold text-[#CFFAFE] hover:brightness-110 transition active:scale-95"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#67E8F9]" />
                    <span>
                      {t.tilePackSoundTag}:{' '}
                      {activeTouchMeta
                        ? rtl
                          ? activeTouchMeta.nameAr
                          : activeTouchMeta.nameEn
                        : activePack.touchSfxPack}
                      {activeCrushMeta
                        ? ` · ${rtl ? activeCrushMeta.nameAr : activeCrushMeta.nameEn}`
                        : ''}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Complete Integrated Packs Grid */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TILE_MATERIAL_PACKS.map((pack) => {
              const selected = preferences.activeTilePackId === pack.id;
              const tex = getTileTextureOverlay(pack.pattern);
              const baseHex =
                selected && preferences.customTileColor
                  ? preferences.customTileColor
                  : pack.defaultFaceHex;
              const pal = deriveCustomTileColors(baseHex);
              const isDark = pal.isDark || pack.id === 'pack_neon';
              const touchMeta = TOUCH_SFX_PACKS.find((p) => p.id === pack.touchSfxPack);

              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => {
                    previewSound(pack);
                    onApplyTilePack(pack);
                  }}
                  className={`group relative text-start p-3.5 rounded-2xl border flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.985] ${
                    selected
                      ? 'bg-gradient-to-br from-[#F5C451]/18 via-[#14372B]/90 to-[#0B221B]/95 border-[#FDE047]/80 shadow-[0_10px_28px_rgba(245,196,81,0.2),inset_0_1px_0_rgba(255,255,255,0.16)]'
                      : 'bg-gradient-to-br from-[#142922]/90 to-[#0B1915]/94 hover:from-[#1B382F]/95 border-white/12 hover:border-[#34D399]/50 shadow-[0_6px_18px_rgba(0,0,0,0.38)]'
                  }`}
                >
                  {/* Miniature Material Preview */}
                  <div
                    aria-hidden="true"
                    className="relative w-14 h-16 shrink-0 flex items-center justify-center"
                  >
                    <div
                      className="w-12 h-15 rounded-[9px] border-[1.5px] p-1 flex items-center justify-center relative overflow-hidden transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-2"
                      style={{
                        backgroundImage: `${tex}, linear-gradient(175deg, ${pal.faceTop} 0%, ${pal.faceMid} 65%, ${pal.faceBot} 100%)`,
                        backgroundSize: getBgSizeForPattern(pack.pattern) ?? 'auto',
                        borderColor: pack.id === 'pack_neon' ? '#22D3EE' : pal.border,
                        boxShadow: `0 3px 0 ${pal.midBevel}, 0 6px 0 ${pal.outerEdge}, 0 10px 18px rgba(0,0,0,0.5)${
                          pack.id === 'pack_neon'
                            ? ', 0 0 14px rgba(34,211,238,0.4)'
                            : ''
                        }`,
                      }}
                    >
                      <TileArtwork
                        face={PREVIEW_FACE_LOTUS}
                        inkPrimary={isDark ? '#F8FAFC' : '#111827'}
                        isDarkFace={isDark}
                      />
                    </div>
                  </div>

                  {/* Pack Details */}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <span className="text-sm font-bold text-[#FDFBF4] truncate">
                          {rtl ? pack.nameAr : pack.nameEn}
                        </span>
                        {(pack.id === 'pack_turquoise_oasis' ||
                          pack.id === 'pack_royal_plum') && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#10B981]/25 border border-[#34D399]/60 text-[9px] font-extrabold text-[#6EE7B7] shrink-0 leading-none">
                            {rtl ? 'جديد' : 'NEW'}
                          </span>
                        )}
                      </span>
                      {selected ? (
                        <span className="w-6 h-6 rounded-full bg-gradient-to-b from-[#FDE047] to-[#D97706] text-[#141310] inline-flex items-center justify-center shrink-0 shadow">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      ) : (
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                          style={{ backgroundColor: pack.defaultFaceHex }}
                        />
                      )}
                    </div>

                    <p className="text-[11px] text-[#B8D8C8] leading-snug line-clamp-2">
                      {rtl ? pack.descAr : pack.descEn}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[10px] font-semibold">
                      <span className="px-2 py-0.5 rounded-full bg-white/8 text-[#A7F3D0]">
                        {rtl ? pack.materialLabelAr : pack.materialLabelEn}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/6 text-[#FDE68A]">
                        <Volume2 className="w-2.5 h-2.5" />
                        {touchMeta
                          ? rtl
                            ? touchMeta.nameAr
                            : touchMeta.nameEn
                          : pack.touchSfxPack}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </section>

          {/* Interactive Visual Custom Tile Color Studio */}
          <section className="rounded-2xl bg-gradient-to-b from-[#10261F]/95 to-[#081612]/98 border border-[#F5C451]/35 p-4 sm:p-5 space-y-4 shadow-[0_14px_34px_rgba(0,0,0,0.45)]">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-gradient-to-b from-[#F5C451]/30 to-[#B45309]/50 border border-[#FDE047]/55 text-[#FDE047] inline-flex items-center justify-center shrink-0 mt-0.5">
                  <Palette className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#FEF3C7]">
                    {t.tileColorSectionTitle}
                  </h3>
                  <p className="text-[11px] text-[#A8D5BD] leading-snug mt-0.5">
                    {copy.hint}
                  </p>
                </div>
              </div>

              {preferences.customTileColor && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playButtonTap();
                    onUpdateCustomColor(null);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/8 hover:bg-white/14 border border-white/15 text-[11px] font-semibold text-[#D1FAE5] shrink-0 transition active:scale-95"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t.tileColorResetBtn}</span>
                </button>
              )}
            </div>

            {/* Visual Stage: Interactive 2D Tile Color Canvas + Live Interactive Tile Illustration */}
            <div className="grid grid-cols-1 sm:grid-cols-[1.25fr_1fr] gap-4 items-stretch">
              {/* Left: Draggable 2D Spectrum Board */}
              <div className="flex flex-col gap-3">
                <div
                  ref={padRef}
                  role="slider"
                  tabIndex={0}
                  aria-label={t.tileColorSectionTitle}
                  aria-valuetext={activeBaseHex}
                  onPointerDown={handlePadPointerDown}
                  onPointerMove={handlePadPointerMove}
                  onPointerUp={handlePadPointerUp}
                  onPointerCancel={handlePadPointerUp}
                  onKeyDown={(e) => {
                    const stepHue = 12;
                    const stepLight = 4;
                    let nh = hue;
                    let nl = light;
                    if (e.key === 'ArrowRight') nh = (hue + stepHue) % 360;
                    else if (e.key === 'ArrowLeft') nh = (hue - stepHue + 360) % 360;
                    else if (e.key === 'ArrowUp') nl = clamp(light + stepLight, 8, 96);
                    else if (e.key === 'ArrowDown') nl = clamp(light - stepLight, 8, 96);
                    else return;
                    e.preventDefault();
                    setHue(nh);
                    setLight(nl);
                    onUpdateCustomColor(hslToHex(nh, sat, nl));
                  }}
                  dir="ltr"
                  className="relative h-36 sm:h-40 rounded-2xl border border-white/25 overflow-hidden cursor-crosshair select-none touch-none shadow-[inset_0_2px_10px_rgba(0,0,0,0.45),0_8px_20px_rgba(0,0,0,0.35)]"
                  style={{
                    backgroundImage: `linear-gradient(180deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0) 48%, rgba(8,10,14,0.95) 100%), linear-gradient(90deg, hsl(0 ${sat}% 52%), hsl(60 ${sat}% 52%), hsl(120 ${sat}% 52%), hsl(180 ${sat}% 52%), hsl(240 ${sat}% 52%), hsl(300 ${sat}% 52%), hsl(360 ${sat}% 52%))`,
                  }}
                >
                  {/* Subtle visual grid dots evoking craft palette */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none opacity-25"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle, rgba(255,255,255,0.75) 1px, transparent 1.2px)',
                      backgroundSize: '18px 18px',
                    }}
                  />

                  {/* Draggable Glowing Reticle */}
                  <div
                    aria-hidden="true"
                    className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-75"
                    style={{
                      left: `${reticleX}%`,
                      top: `${reticleY}%`,
                      transform: `translate(-50%, -50%) scale(${isDraggingPad ? 1.2 : 1})`,
                    }}
                  >
                    <div
                      className="w-7 h-7 rounded-full border-[2.5px] shadow-[0_0_0_2px_rgba(0,0,0,0.55),0_6px_14px_rgba(0,0,0,0.6)]"
                      style={{
                        backgroundColor: activeBaseHex,
                        borderColor: activeIsDark ? '#FDFBF4' : '#0F172A',
                      }}
                    />
                  </div>
                </div>

                {/* Saturation Slider + Hex Input */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-[#B8D8C8]">
                      <span>{copy.saturation}</span>
                      <span className="font-mono-tabular text-[#FEF3C7]">{sat}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sat}
                      onChange={(e) => handleSaturationChange(Number(e.target.value))}
                      dir="ltr"
                      aria-label={copy.saturation}
                      className="w-full h-2.5 rounded-full appearance-none cursor-pointer border border-white/20"
                      style={{
                        background: `linear-gradient(90deg, hsl(${hue} 0% ${clamp(light, 28, 72)}%), hsl(${hue} 95% ${clamp(light, 28, 62)}%))`,
                      }}
                    />
                  </div>

                  <label
                    title={copy.pickerTitle}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0C1D17] border border-dashed border-[#F5C451]/60 hover:border-[#FDE047] text-[11px] font-mono-tabular font-bold text-[#FDE68A] cursor-pointer shrink-0 transition"
                  >
                    <Pipette className="w-3.5 h-3.5 text-[#F5C451]" />
                    <input
                      type="color"
                      value={activeBaseHex}
                      onChange={(e) => onUpdateCustomColor(e.target.value)}
                      className="sr-only"
                    />
                    <span dir="ltr">{activeBaseHex}</span>
                  </label>
                </div>
              </div>

              {/* Right: Live Interactive Tile Mockup & Material Layer Breakdown */}
              <div
                className="relative rounded-2xl border border-white/15 p-3.5 flex flex-col items-center justify-between gap-2.5 overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 50% 42%, ${activeBaseHex}3D 0%, rgba(7,20,16,0.94) 76%)`,
                }}
              >
                {/* Top Contrast Indicator Pill */}
                <div className="w-full flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/35 border border-white/12 text-[10px] font-semibold text-[#D1FAE5]">
                    {activeIsDark ? (
                      <Moon className="w-3 h-3 text-[#FDE047]" />
                    ) : (
                      <Sun className="w-3 h-3 text-[#FDE047]" />
                    )}
                    <span>{activeIsDark ? copy.lightInk : copy.darkInk}</span>
                  </span>
                  <span className="text-[10px] font-semibold text-[#A8D5BD]">
                    {preferences.customTileColor ? t.tileColorCustomLabel : copy.defaultTag}
                  </span>
                </div>

                {/* Interactive Tappable 3D Tile Pair */}
                <motion.button
                  key={tilePulseCount}
                  type="button"
                  onClick={handleTapPreviewTile}
                  initial={
                    reducedMotion || tilePulseCount === 0
                      ? false
                      : { scale: 0.92, y: 2 }
                  }
                  animate={{ scale: 1, y: 0 }}
                  whileHover={reducedMotion ? undefined : { scale: 1.04, y: -2 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.93, y: 3 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="relative flex items-center justify-center py-2 px-4 cursor-pointer group focus:outline-none"
                  aria-label={copy.tapPreview}
                >
                  {/* Back Companion Tile */}
                  <div
                    aria-hidden="true"
                    className="w-12 h-16 rounded-[9px] border-[1.5px] p-1 flex items-center justify-center relative overflow-hidden -me-4 mt-2 -rotate-12 opacity-90 transition-all duration-150"
                    style={{
                      backgroundImage: `${activeTex}, linear-gradient(175deg, ${activePal.faceTop} 0%, ${activePal.faceMid} 65%, ${activePal.faceBot} 100%)`,
                      backgroundSize: getBgSizeForPattern(activePack.pattern) ?? 'auto',
                      borderColor:
                        activePack.id === 'pack_neon' ? '#22D3EE' : activePal.border,
                      boxShadow: `0 3px 0 ${activePal.midBevel}, 0 6px 0 ${activePal.outerEdge}, 0 10px 18px rgba(0,0,0,0.5)`,
                    }}
                  >
                    <TileArtwork
                      face={PREVIEW_FACE_HERON}
                      inkPrimary={activeIsDark ? '#F8FAFC' : '#111827'}
                      isDarkFace={activeIsDark}
                    />
                  </div>

                  {/* Hero Interactive Tile */}
                  <div
                    className="w-16 h-21 sm:w-[70px] sm:h-[90px] rounded-[12px] border-[2px] p-1.5 flex items-center justify-center relative overflow-hidden rotate-3 transition-all duration-150 z-10"
                    style={{
                      backgroundImage: `${activeTex}, linear-gradient(175deg, ${activePal.faceTop} 0%, ${activePal.faceMid} 65%, ${activePal.faceBot} 100%)`,
                      backgroundSize: getBgSizeForPattern(activePack.pattern) ?? 'auto',
                      borderColor:
                        activePack.id === 'pack_neon' ? '#22D3EE' : activePal.border,
                      boxShadow: `0 5px 0 ${activePal.midBevel}, 0 10px 0 ${activePal.outerEdge}, 0 18px 28px rgba(0,0,0,0.62)${
                        activePack.id === 'pack_neon'
                          ? ', 0 0 20px rgba(34,211,238,0.5)'
                          : ''
                      }`,
                    }}
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-1 top-1 h-4 rounded-t-[8px] pointer-events-none"
                      style={{
                        background: `linear-gradient(180deg, ${activePal.highlight} 0%, transparent 100%)`,
                      }}
                    />
                    <TileArtwork
                      face={PREVIEW_FACE_LOTUS}
                      inkPrimary={activeIsDark ? '#F8FAFC' : '#111827'}
                      isDarkFace={activeIsDark}
                    />
                  </div>

                  {/* Tap Hint Badge */}
                  <span className="absolute -bottom-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#071913]/90 border border-[#F5C451]/45 text-[9.5px] font-bold text-[#FDE68A] shadow-md z-20 group-hover:bg-[#103326] transition">
                    <Hand className="w-2.5 h-2.5 text-[#FDE047]" />
                    <span>{copy.tapPreview}</span>
                  </span>
                </motion.button>

                {/* Live 3-Layer Breakdown Chips (Face / Bevel / Edge) */}
                <div className="w-full grid grid-cols-3 gap-1.5 pt-1">
                  {[
                    { label: copy.faceLayer, hex: activePal.faceMid },
                    { label: copy.bevelLayer, hex: activePal.midBevel },
                    { label: copy.edgeLayer, hex: activePal.outerEdge },
                  ].map((layer) => (
                    <div
                      key={layer.label}
                      className="flex flex-col items-center gap-1 py-1 px-1 rounded-xl bg-black/30 border border-white/10"
                    >
                      <span
                        className="w-full h-2.5 rounded-full border border-white/25"
                        style={{ backgroundColor: layer.hex }}
                      />
                      <span className="text-[9.5px] font-semibold text-[#CFE5DA] truncate max-w-full">
                        {layer.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Visual Swatch Gallery (Miniature 3D Tile Cards) */}
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-1">
              {TILE_COLOR_SWATCHES.map((swatch) => {
                const isPicked =
                  preferences.customTileColor?.toLowerCase() ===
                  swatch.hex.toLowerCase();
                const swPal = deriveCustomTileColors(swatch.hex);
                const swDark = swPal.isDark;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      soundEngine.previewTouchPack(activePack.touchSfxPack);
                      onUpdateCustomColor(swatch.hex);
                    }}
                    title={rtl ? swatch.nameAr : swatch.nameEn}
                    aria-label={rtl ? swatch.nameAr : swatch.nameEn}
                    className={`group relative rounded-xl p-1.5 border flex flex-col items-center gap-1.5 transition-all hover:-translate-y-0.5 active:scale-95 ${
                      isPicked
                        ? 'bg-[#F5C451]/18 border-[#FDE047] shadow-[0_0_14px_rgba(245,196,81,0.3)]'
                        : 'bg-[#0C1D17]/80 hover:bg-[#143026] border-white/12 hover:border-[#6EE7B7]/45'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className="w-9 h-10 rounded-[7px] border p-0.5 flex items-center justify-center relative overflow-hidden transition-transform group-hover:scale-105"
                      style={{
                        backgroundImage: `${activeTex}, linear-gradient(175deg, ${swPal.faceTop} 0%, ${swPal.faceMid} 65%, ${swPal.faceBot} 100%)`,
                        backgroundSize: getBgSizeForPattern(activePack.pattern) ?? 'auto',
                        borderColor: swPal.border,
                        boxShadow: `0 2px 0 ${swPal.midBevel}, 0 4px 0 ${swPal.outerEdge}, 0 6px 10px rgba(0,0,0,0.4)`,
                      }}
                    >
                      <TileArtwork
                        face={PREVIEW_FACE_BAMBOO}
                        inkPrimary={swDark ? '#F8FAFC' : '#111827'}
                        isDarkFace={swDark}
                      />
                      {isPicked && (
                        <span className="absolute top-0.5 end-0.5 w-4 h-4 rounded-full bg-[#FDE047] text-[#141310] inline-flex items-center justify-center shadow">
                          <Check className="w-2.5 h-2.5 stroke-[3.5]" />
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[10px] font-semibold truncate max-w-full ${
                        isPicked ? 'text-[#FEF3C7]' : 'text-[#CFE5DA]'
                      }`}
                    >
                      {rtl ? swatch.nameAr : swatch.nameEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
    </div>
  );
};

export const TilePacksModal: React.FC<TilePacksModalProps> = ({
  t,
  lang,
  preferences,
  reducedMotion = false,
  onApplyTilePack,
  onUpdateCustomColor,
  onClose,
}) => (
  <div
    onClick={onClose}
    className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-5"
  >
    <motion.div
      onClick={(e) => e.stopPropagation()}
      initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-2xl max-h-[90vh] rounded-3xl bg-gradient-to-b from-[#112620]/98 via-[#0B1B17]/98 to-[#07120F]/99 border border-[#F5C451]/45 flex flex-col overflow-hidden shadow-[0_28px_72px_rgba(0,0,0,0.82)]"
    >
      <header className="px-4 sm:px-5 py-3.5 border-b border-white/10 bg-gradient-to-r from-[#133329]/85 via-[#0E261F]/85 to-[#133329]/85 flex items-center justify-between gap-3 shrink-0">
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
              {t.tilePacksTitle}
            </h2>
            <p className="text-[11px] text-[#A8D5BD] truncate">
              {t.tilePacksSubtitle}
            </p>
          </div>
        </div>
      </header>

      <TilePacksPanel
        t={t}
        lang={lang}
        preferences={preferences}
        reducedMotion={reducedMotion}
        onApplyTilePack={onApplyTilePack}
        onUpdateCustomColor={onUpdateCustomColor}
      />
    </motion.div>
  </div>
);

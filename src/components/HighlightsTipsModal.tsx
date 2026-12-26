import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Gem,
  Lightbulb,
  Palette,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import {
  formatLocalizedNumber,
  isRtlLanguage,
  Language,
  Translations,
} from '../data/i18n.ts';
import { TileFace } from '../engine/types.ts';
import { soundEngine } from '../store/audio.ts';
import { TileArtwork } from './TileArtwork.tsx';

export type TipActionTarget = 'SANCTUARY' | 'CALENDAR' | 'TILE_PACKS' | 'SETTINGS' | 'NONE';

interface HighlightsTipsModalProps {
  lang: Language;
  t: Translations;
  reducedMotion: boolean;
  dontShowAgainInitial?: boolean;
  onClose: (dontShowAgain: boolean) => void;
  onAction: (target: TipActionTarget, dontShowAgain: boolean) => void;
}

const DEMO_LOTUS: TileFace = {
  id: 'FLOWER_1',
  suit: 'FLOWER',
  rank: 1,
  matchGroup: 'FLOWER_1',
  labelEn: 'Water Lotus',
  labelAr: 'زهرة اللوتس',
  cornerCode: 'LT',
};

const DEMO_HERON: TileFace = {
  id: 'DRAGON_G',
  suit: 'DRAGON',
  rank: 'G',
  matchGroup: 'DRAGON_G',
  labelEn: 'Emerald Heron',
  labelAr: 'مالك الحزين',
  cornerCode: 'HR',
};

const SanctuaryIllustration: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => (
  <div className="relative w-full h-40 flex items-center justify-center overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_45%,rgba(245,196,81,0.18),rgba(6,40,28,0.8)_68%)] border border-[#D4AF37]/25">
    <svg viewBox="0 0 220 130" className="w-52 h-32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="tipDomeGold" x1="60" y1="20" x2="160" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="55%" stopColor="#F5C451" />
          <stop offset="100%" stopColor="#B8861B" />
        </linearGradient>
      </defs>
      {/* Base Platform */}
      <rect x="28" y="98" width="164" height="10" rx="5" fill="#0B3B2A" stroke="#D4AF37" strokeWidth="1.8" />
      {/* Flanking Arches */}
      <path d="M44 98V68C44 58 51 52 60 52C69 52 76 58 76 68V98" fill="#082D20" stroke="#4DD09F" strokeWidth="1.8" />
      <path d="M144 98V68C144 58 151 52 160 52C169 52 176 58 176 68V98" fill="#082D20" stroke="#4DD09F" strokeWidth="1.8" />
      {/* Main Carved Dome */}
      <path d="M76 98C76 62 90 36 110 26C130 36 144 62 144 98Z" fill="#0C4531" stroke="url(#tipDomeGold)" strokeWidth="2.4" />
      <path d="M110 14V26" stroke="#FCE38A" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="110" cy="12" r="4" fill="#FCE38A" />
      {/* Center Arch Doorway */}
      <path d="M96 98V78C96 70 102 64 110 64C118 64 124 70 124 78V98" fill="#041911" stroke="#FCE38A" strokeWidth="1.8" />
    </svg>
    <motion.div
      className="absolute top-3 end-4 inline-flex items-center gap-1 rounded-full bg-[#06261B]/90 border border-[#F5C451]/55 px-2.5 py-1 text-[11px] font-mono-tabular font-bold text-[#FCE38A] shadow"
      animate={reducedMotion ? undefined : { y: [0, -3, 0] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <Gem className="w-3 h-3" />
      <span>+60</span>
    </motion.div>
    <div className="absolute bottom-3 inset-x-10 h-2 rounded-full bg-[#03160E] border border-[#D4AF37]/35 overflow-hidden">
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-[#34D399] via-[#F5C451] to-[#FFF0B8]"
        initial={{ width: '24%' }}
        animate={reducedMotion ? { width: '72%' } : { width: ['24%', '78%', '72%'] }}
        transition={{ duration: 2.1, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  </div>
);

const CalendarIllustration: React.FC<{ lang: Language; reducedMotion: boolean }> = ({ lang, reducedMotion }) => {
  const checked = new Set([1, 2, 4, 5, 6, 8, 9, 12]);
  const trophies = ['#CD7F32', '#CBD5E1', '#F5C451', '#34D399'];
  return (
    <div className="relative w-full h-40 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_40%,rgba(52,211,153,0.16),rgba(6,40,28,0.85)_72%)] border border-[#34D399]/25 px-5">
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: 14 }, (_, i) => {
          const day = i + 1;
          const isDone = checked.has(day);
          const isToday = day === 12;
          return (
            <motion.div
              key={day}
              initial={reducedMotion ? false : { scale: 0.75, opacity: 0.4 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.03, duration: 0.28 }}
              className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-mono-tabular font-bold border ${
                isDone
                  ? 'bg-gradient-to-b from-[#FCE38A] to-[#C98F1E] text-[#052319] border-[#FFF0B8]/70 shadow-sm'
                  : 'bg-[#041C13]/80 text-[#7FA692] border-white/10'
              } ${isToday ? 'ring-2 ring-[#34D399]' : ''}`}
            >
              {isDone ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : formatLocalizedNumber(day, lang)}
            </motion.div>
          );
        })}
      </div>
      <div className="flex items-center gap-3">
        {trophies.map((color, idx) => (
          <motion.span
            key={color}
            className="w-8 h-8 rounded-full bg-[#041A12] border border-white/15 flex items-center justify-center shadow"
            animate={reducedMotion ? undefined : { y: [0, -3, 0] }}
            transition={{ duration: 2 + idx * 0.25, delay: idx * 0.15, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Award className="w-4 h-4" style={{ color }} />
          </motion.span>
        ))}
      </div>
    </div>
  );
};

const CustomizeIllustration: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => (
  <div className="relative w-full h-40 flex items-center justify-center gap-4 overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_45%,rgba(232,121,249,0.16),rgba(6,40,28,0.85)_72%)] border border-[#E879F9]/25 px-4">
    {/* Classic Ivory Tile */}
    <motion.div
      className="w-16 h-22 rounded-xl p-1.5 border-[1.5px] border-[#D4AF37]/80 shadow-[0_10px_20px_rgba(0,0,0,0.45),0_4px_0_#0A4A33] flex items-center justify-center"
      style={{ backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #F2EFE6 100%)' }}
      animate={reducedMotion ? undefined : { y: [0, -4, 0], rotate: [-4, -2, -4] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div className="w-[88%] h-[88%] flex items-center justify-center">
        <TileArtwork face={DEMO_LOTUS} inkPrimary="#173D31" />
      </div>
    </motion.div>

    {/* Large High-Contrast Preview Tile */}
    <motion.div
      className="relative w-20 h-26 rounded-2xl p-1.5 border-2 border-[#FCE38A] shadow-[0_14px_28px_rgba(0,0,0,0.55),0_0_20px_rgba(252,227,138,0.28),0_5px_0_#0A4A33] flex items-center justify-center"
      style={{ backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #F7F5EE 100%)' }}
      animate={reducedMotion ? undefined : { scale: [1, 1.05, 1] }}
      transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
    >
      <span className="absolute -top-2 -end-2 w-6 h-6 rounded-full bg-[#FCE38A] text-[#052319] flex items-center justify-center shadow">
        <Sparkles className="w-3.5 h-3.5" />
      </span>
      <div className="w-[92%] h-[92%] scale-[1.1] contrast-115 saturate-115 flex items-center justify-center">
        <TileArtwork face={DEMO_HERON} inkPrimary="#0E382B" />
      </div>
    </motion.div>

    {/* Neon Cyber Style Tile */}
    <motion.div
      className="w-16 h-22 rounded-xl p-1.5 border-[1.5px] border-[#22D3EE] shadow-[0_10px_20px_rgba(0,0,0,0.5),0_0_14px_rgba(34,211,238,0.32),0_4px_0_#082F49] flex items-center justify-center"
      style={{ backgroundImage: 'linear-gradient(165deg, #132544 0%, #0C182D 65%, #081224 100%)' }}
      animate={reducedMotion ? undefined : { y: [0, 4, 0], rotate: [4, 2, 4] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div className="w-[88%] h-[88%] flex items-center justify-center">
        <TileArtwork face={DEMO_LOTUS} inkPrimary="#F8FAFC" isDarkFace />
      </div>
    </motion.div>
  </div>
);

const SmartHintIllustration: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => (
  <div className="relative w-full h-40 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_45%,rgba(252,227,138,0.18),rgba(6,40,28,0.85)_72%)] border border-[#F5C451]/30 px-4">
    <motion.div
      className="inline-flex items-center gap-1.5 rounded-full bg-[#06261B] border border-[#FCE38A]/65 px-3 py-1 text-[11px] font-semibold text-[#FCE38A] shadow"
      animate={reducedMotion ? undefined : { scale: [1, 1.04, 1] }}
      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <Lightbulb className="w-3.5 h-3.5" />
      <span>+2</span>
    </motion.div>
    <div className="relative flex items-center justify-center gap-5">
      {/* Golden Link Arc */}
      <svg viewBox="0 0 120 30" className="pointer-events-none absolute -top-2 w-28 h-8" fill="none" aria-hidden="true">
        <motion.path
          d="M12 24 C 36 2, 84 2, 108 24"
          stroke="#FCE38A"
          strokeWidth="2.4"
          strokeDasharray="5 5"
          strokeLinecap="round"
          animate={reducedMotion ? undefined : { strokeDashoffset: [0, -20] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
        />
      </svg>

      {/* Highlighted Matching Tile A */}
      <motion.div
        className="w-16 h-20 rounded-xl p-1.5 border-2 border-[#FCE38A] shadow-[0_0_20px_rgba(252,227,138,0.45),0_4px_0_#0A4A33] flex items-center justify-center"
        style={{ backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #F2EFE6 100%)' }}
        animate={reducedMotion ? undefined : { y: [0, -4, 0] }}
        transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="w-[88%] h-[88%] flex items-center justify-center">
          <TileArtwork face={DEMO_LOTUS} inkPrimary="#173D31" />
        </div>
      </motion.div>

      {/* Highlighted Matching Tile B */}
      <motion.div
        className="w-16 h-20 rounded-xl p-1.5 border-2 border-[#FCE38A] shadow-[0_0_20px_rgba(252,227,138,0.45),0_4px_0_#0A4A33] flex items-center justify-center"
        style={{ backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #F2EFE6 100%)' }}
        animate={reducedMotion ? undefined : { y: [0, -4, 0] }}
        transition={{ duration: 1.9, delay: 0.12, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="w-[88%] h-[88%] flex items-center justify-center">
          <TileArtwork face={DEMO_LOTUS} inkPrimary="#173D31" />
        </div>
      </motion.div>
    </div>
  </div>
);

const OfflineIllustration: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => (
  <div className="relative w-full h-40 flex items-center justify-center gap-5 overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_45%,rgba(52,211,153,0.2),rgba(6,40,28,0.86)_72%)] border border-[#34D399]/30 px-4">
    <div className="relative w-20 h-32 rounded-[22px] bg-[#041810] border-2 border-[#D4AF37]/60 p-2 flex flex-col items-center justify-center shadow-[0_14px_28px_rgba(0,0,0,0.55)]">
      <div className="w-8 h-1 rounded-full bg-white/20 mb-2.5" />
      <motion.img
        src="/marmar-icon-256.jpg"
        alt="MarMar"
        className="w-14 h-14 rounded-2xl border border-[#FCE38A]/65 object-cover shadow"
        animate={reducedMotion ? undefined : { scale: [1, 1.05, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="mt-2.5 flex items-center gap-1">
        <span className="w-2 h-2 rounded-full bg-[#34D399]" />
        <span className="w-2 h-2 rounded-full bg-[#FCE38A]/50" />
        <span className="w-2 h-2 rounded-full bg-[#FCE38A]/30" />
      </div>
    </div>
    <div className="flex flex-col gap-2.5">
      <motion.div
        className="w-12 h-12 rounded-2xl bg-[#0B3C2B] border border-[#FCE38A]/55 text-[#FCE38A] flex items-center justify-center shadow"
        animate={reducedMotion ? undefined : { y: [0, -3, 0] }}
        transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Download className="w-5 h-5" />
      </motion.div>
      <motion.div
        className="w-12 h-12 rounded-2xl bg-[#0B3C2B] border border-[#34D399]/55 text-[#6EE7B7] flex items-center justify-center shadow"
        animate={reducedMotion ? undefined : { y: [0, 3, 0] }}
        transition={{ duration: 2.1, delay: 0.3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <WifiOff className="w-5 h-5" />
      </motion.div>
    </div>
  </div>
);

export const HighlightsTipsModal: React.FC<HighlightsTipsModalProps> = ({
  lang,
  t,
  reducedMotion,
  dontShowAgainInitial = false,
  onClose,
  onAction,
}) => {
  const rtl = isRtlLanguage(lang);
  const [index, setIndex] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(dontShowAgainInitial);

  const slides: Array<{
    id: string;
    title: string;
    body: string;
    ctaLabel: string;
    action: TipActionTarget;
    icon: React.ReactNode;
    visual: React.ReactNode;
  }> = [
    {
      id: 'sanctuary',
      title: t.tipSanctuaryTitle,
      body: t.tipSanctuaryBody,
      ctaLabel: t.tipSanctuaryCta,
      action: 'SANCTUARY',
      icon: <Gem className="w-4 h-4 text-[#FCE38A]" />,
      visual: <SanctuaryIllustration reducedMotion={reducedMotion} />,
    },
    {
      id: 'calendar',
      title: t.tipCalendarTitle,
      body: t.tipCalendarBody,
      ctaLabel: t.tipCalendarCta,
      action: 'CALENDAR',
      icon: <Award className="w-4 h-4 text-[#6EE7B7]" />,
      visual: <CalendarIllustration lang={lang} reducedMotion={reducedMotion} />,
    },
    {
      id: 'customize',
      title: t.tipCustomizeTitle,
      body: t.tipCustomizeBody,
      ctaLabel: t.tipCustomizeCta,
      action: 'TILE_PACKS',
      icon: <Palette className="w-4 h-4 text-[#F0ABFC]" />,
      visual: <CustomizeIllustration reducedMotion={reducedMotion} />,
    },
    {
      id: 'hint',
      title: t.tipSmartHintTitle,
      body: t.tipSmartHintBody,
      ctaLabel: t.tipSmartHintCta,
      action: 'NONE',
      icon: <Lightbulb className="w-4 h-4 text-[#FCE38A]" />,
      visual: <SmartHintIllustration reducedMotion={reducedMotion} />,
    },
    {
      id: 'offline',
      title: t.tipOfflineTitle,
      body: t.tipOfflineBody,
      ctaLabel: t.tipOfflineCta,
      action: 'SETTINGS',
      icon: <Download className="w-4 h-4 text-[#6EE7B7]" />,
      visual: <OfflineIllustration reducedMotion={reducedMotion} />,
    },
  ];

  const current = slides[index];
  const isFirst = index === 0;
  const isLast = index === slides.length - 1;

  const handleClose = () => {
    soundEngine.playButtonTap();
    onClose(dontShowAgain);
  };

  const handlePrev = () => {
    if (isFirst) return;
    soundEngine.playButtonTap();
    setIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    soundEngine.playButtonTap();
    if (isLast) {
      onClose(dontShowAgain);
    } else {
      setIndex((prev) => Math.min(slides.length - 1, prev + 1));
    }
  };

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-black/58 backdrop-blur-[2px] p-4"
      onClick={handleClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={current.title}
        initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-[#07261B] border border-[#D4AF37]/42 shadow-[0_24px_60px_rgba(0,0,0,0.68)] text-[#FDFBF4] overflow-hidden"
      >
        {/* Minimal Top Header */}
        <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D4AF37]/18 border border-[#D4AF37]/45 text-[10px] font-bold tracking-wider text-[#FCE38A]">
            {current.icon}
            <span>{t.tipsModalBadge}</span>
            <span className="opacity-70 font-mono-tabular">
              {formatLocalizedNumber(index + 1, lang)}/{formatLocalizedNumber(slides.length, lang)}
            </span>
          </span>
          <button
            type="button"
            aria-label={t.backBtnLabel}
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center text-[#D6EDE1] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Slide Body */}
        <div className="px-4 pb-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={reducedMotion ? false : { opacity: 0, x: rtl ? -18 : 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, x: rtl ? 18 : -18 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-3"
            >
              {current.visual}
              <div className="text-center space-y-1 px-1">
                <h2 className="font-display text-xl font-semibold text-[#FCE38A] leading-snug">
                  {current.title}
                </h2>
                <p className="text-xs text-[#C7E5D5] leading-relaxed">
                  {current.body}
                </p>
              </div>
              {current.action !== 'NONE' && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playButtonTap();
                    onAction(current.action, dontShowAgain);
                  }}
                  className="w-full h-9 rounded-xl bg-[#0D3E2C] hover:bg-[#12513A] border border-[#D4AF37]/42 text-xs font-semibold text-[#FCE38A] transition cursor-pointer"
                >
                  {current.ctaLabel}
                </button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Pagination Dots */}
        <div className="flex items-center justify-center gap-1.5 pb-3" role="tablist">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={s.title}
              onClick={() => {
                soundEngine.playButtonTap();
                setIndex(i);
              }}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                i === index ? 'w-6 bg-[#FCE38A]' : 'w-1.5 bg-white/25 hover:bg-white/45'
              }`}
            />
          ))}
        </div>

        {/* Navigation + Don't Show Again Footer */}
        <div className="px-4 py-3 bg-[#051D14]/85 border-t border-white/10 space-y-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isFirst}
              onClick={handlePrev}
              className={`h-10 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer ${
                isFirst
                  ? 'opacity-35 border-white/10 text-[#8FB5A2] cursor-not-allowed'
                  : 'bg-white/6 hover:bg-white/12 border-white/15 text-[#E8F5EE]'
              }`}
            >
              {rtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              <span>{t.tipsModalPrevBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="flex-1 h-10 rounded-xl bg-gradient-to-b from-[#FCE38A] to-[#C98F1E] text-[#062417] text-xs font-bold inline-flex items-center justify-center gap-1 shadow cursor-pointer hover:brightness-105 transition"
            >
              <span>{isLast ? t.tipsModalDoneBtn : t.tipsModalNextBtn}</span>
              {!isLast && (rtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />)}
            </button>
          </div>

          <label className="flex items-center justify-center gap-2 text-[11px] text-[#A8C9B8] hover:text-[#FDFBF4] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="w-3.5 h-3.5 accent-[#F5C451] rounded cursor-pointer"
            />
            <span>{t.tipsModalDontShowAgain}</span>
          </label>
        </div>
      </motion.div>
    </div>
  );
};

import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { isRtlLanguage, Language } from '../data/i18n.ts';
import { soundEngine } from '../store/audio.ts';

interface BackButtonProps {
  lang: Language;
  label: string;
  onClick: () => void;
  showLabel?: boolean;
  tone?: 'emerald' | 'gold' | 'neutral';
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Standardized, high-visibility Back button placed consistently in the
 * top-start slot (left in LTR, right in RTL) across every page and modal.
 */
export const BackButton: React.FC<BackButtonProps> = ({
  lang,
  label,
  onClick,
  showLabel = false,
  tone = 'emerald',
  size = 'md',
  className = '',
}) => {
  const rtl = isRtlLanguage(lang);
  const Icon = rtl ? ArrowRight : ArrowLeft;

  const toneClasses =
    tone === 'gold'
      ? 'from-[#FDE68A]/28 via-[#F5C451]/18 to-[#B45309]/25 border-[#FDE047]/65 hover:border-[#FEF08A] text-[#FEF3C7] shadow-[0_6px_16px_rgba(245,196,81,0.24),inset_0_1.5px_0_rgba(255,255,255,0.34)]'
      : tone === 'neutral'
        ? 'from-[#2A3342]/92 via-[#1E2633]/92 to-[#141A24]/95 border-[#93C5FD]/45 hover:border-[#FDE047]/70 text-[#F8FAFC] shadow-[0_6px_16px_rgba(0,0,0,0.42),inset_0_1.5px_0_rgba(255,255,255,0.22)]'
        : 'from-[#166549]/95 via-[#0E4632]/95 to-[#082B1E]/95 border-[#34D399]/55 hover:border-[#FDE047]/75 text-[#ECFDF5] shadow-[0_6px_18px_rgba(2,22,14,0.52),0_0_12px_rgba(52,211,153,0.18),inset_0_1.5px_0_rgba(255,255,255,0.28)]';

  const sizeClasses = showLabel
    ? size === 'sm'
      ? 'h-9 px-3 rounded-full text-xs gap-1.5'
      : 'h-10 px-3.5 rounded-full text-xs sm:text-sm gap-1.5'
    : size === 'sm'
      ? 'w-9 h-9 rounded-full'
      : 'w-10 h-10 rounded-full';

  return (
    <button
      type="button"
      onClick={() => {
        soundEngine.unlock();
        soundEngine.playButtonTap();
        onClick();
      }}
      aria-label={label}
      title={label}
      className={`group relative inline-flex items-center justify-center shrink-0 border bg-gradient-to-b backdrop-blur-md font-semibold transition-all duration-200 hover:scale-[1.05] hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451] ${toneClasses} ${sizeClasses} ${className}`}
    >
      <Icon className={`${size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} stroke-[2.4] transition-transform duration-200 ${rtl ? 'group-hover:translate-x-0.5' : 'group-hover:-translate-x-0.5'}`} />
      {showLabel && <span className="whitespace-nowrap">{label}</span>}
    </button>
  );
};

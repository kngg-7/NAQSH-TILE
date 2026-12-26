import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { Translations } from '../data/i18n.ts';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall.ts';

interface PWAInstallButtonProps {
  t: Translations;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  t,
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold bg-[#0C3B2B] border border-[#D4AF37]/45 text-[#FCE38A] hover:bg-[#134D38] active:scale-95 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE38A]'
            : 'w-full flex items-center justify-between gap-3 rounded-2xl px-4 py-3 bg-[#0C3B2B]/90 border border-[#D4AF37]/40 text-[#FDFBF4] hover:bg-[#134D38] active:scale-[0.99] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE38A]'
        }
      >
        <span className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/45 flex items-center justify-center text-[#FCE38A] shrink-0">
            <Download className="w-4 h-4" />
          </span>
          <span className="text-start">
            <span className="block text-sm font-semibold leading-tight text-[#FDFBF4]">
              {t.pwaInstallBtn}
            </span>
            {!compact && (
              <span className="block text-[11px] text-[#A8D5BD] mt-0.5">
                {t.pwaInstallDesc}
              </span>
            )}
          </span>
        </span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#07291D] border border-[#D4AF37]/45 p-5 text-[#FDFBF4] shadow-[0_24px_56px_rgba(0,0,0,0.65)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-lg font-semibold text-[#FCE38A]">
                {t.pwaIOSGuideTitle}
              </h3>
              <button
                type="button"
                aria-label={t.backBtnLabel}
                onClick={() => setShowIOSGuide(false)}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-sm text-[#D6EDE1] leading-relaxed">
              <p className="flex items-center gap-2">
                <Share className="w-4 h-4 text-[#FCE38A] shrink-0" />
                <span>{t.pwaIOSGuideStep1}</span>
              </p>
              <p>{t.pwaIOSGuideStep2}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-4 w-full h-11 rounded-2xl bg-gradient-to-b from-[#FCE38A] to-[#C98F1E] text-[#062417] font-bold text-sm cursor-pointer"
            >
              {t.guideModalGotItBtn}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC<{ label: string }> = ({ label }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-3 start-3 z-[60] pointer-events-none flex items-center gap-2 rounded-xl bg-[#3D2C09]/95 border border-[#F5C451]/55 px-3 py-1.5 text-xs font-medium text-[#FCE38A] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </div>
  );
};

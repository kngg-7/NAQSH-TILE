import React from 'react';
import { Check, Gem, Lock } from 'lucide-react';
import { formatLocalizedNumber, Language, Translations } from '../data/i18n.ts';
import { SANCTUARY_RELICS, SanctuaryRelicDef } from '../data/sanctuary.ts';
import { BackButton } from './BackButton.tsx';

interface SanctuaryAlbumModalProps {
  lang: Language;
  t: Translations;
  levelsCleared: number;
  claimedRelicIds: string[];
  onClaimRelic: (relic: SanctuaryRelicDef) => void;
  onClose: () => void;
}

const RelicArtwork: React.FC<{
  glyph: SanctuaryRelicDef['glyph'];
  unlocked: boolean;
  accent: string;
}> = ({ glyph, unlocked, accent }) => {
  const stroke = unlocked ? accent : '#4A6B5C';
  const fill = unlocked ? `${accent}26` : 'rgba(255,255,255,0.03)';

  return (
    <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" fill="none" aria-hidden="true">
      {glyph === 'basin' && (
        <>
          <path d="M12 30H52L46 46H18L12 30Z" fill={fill} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M22 24C22 19 26 16 32 16C38 16 42 19 42 24" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M20 50H44" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
      {glyph === 'arch' && (
        <>
          <path d="M14 52V28C14 17 22 10 32 10C42 10 50 17 50 28V52" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M22 52V31C22 24 26 20 32 20C38 20 42 24 42 31V52" fill={fill} stroke={stroke} strokeWidth="2" />
          <circle cx="32" cy="15" r="2.5" fill={stroke} />
        </>
      )}
      {glyph === 'fountain' && (
        <>
          <path d="M32 12V36" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M32 16C25 16 20 22 20 29" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M32 16C39 16 44 22 44 29" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M14 38H50L45 48H19L14 38Z" fill={fill} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
        </>
      )}
      {glyph === 'dome' && (
        <>
          <path d="M14 40C14 25 22 14 32 10C42 14 50 25 50 40H14Z" fill={fill} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M32 6V10" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M10 46H54" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M32 21L34.5 27L40.5 27L35.8 30.8L37.5 36.5L32 33L26.5 36.5L28.2 30.8L23.5 27L29.5 27L32 21Z" fill={stroke} opacity={unlocked ? 0.9 : 0.35} />
        </>
      )}
      {glyph === 'lantern' && (
        <>
          <path d="M32 8V14" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M23 18L32 13L41 18L44 36L32 48L20 36L23 18Z" fill={fill} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M26 27L32 22L38 27L35 37L32 40L29 37L26 27Z" fill={stroke} opacity={unlocked ? 0.75 : 0.2} />
        </>
      )}
      {glyph === 'pavilion' && (
        <>
          <path d="M10 26L32 12L54 26H10Z" fill={fill} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M18 26V48M28 26V48M36 26V48M46 26V48" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M12 50H52" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export const SanctuaryAlbumModal: React.FC<SanctuaryAlbumModalProps> = ({
  lang,
  t,
  levelsCleared,
  claimedRelicIds,
  onClaimRelic,
  onClose,
}) => {
  const claimedSet = new Set(claimedRelicIds);
  const restoredCount = SANCTUARY_RELICS.filter((r) => claimedSet.has(r.id)).length;
  const maxReq = SANCTUARY_RELICS[SANCTUARY_RELICS.length - 1].requiredClears;
  const overallPct = Math.min(100, Math.round((levelsCleared / maxReq) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[88vh] flex flex-col rounded-3xl bg-[#07291D] border border-[#D4AF37]/40 text-[#FDFBF4] shadow-[0_24px_60px_rgba(0,0,0,0.68)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10 shrink-0">
          <BackButton lang={lang} onClick={onClose} label={t.backBtnLabel} />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-semibold text-[#FCE38A] truncate">
              {t.sanctuaryTitle}
            </h2>
            <p className="text-[11px] text-[#A8D5BD] truncate">
              {t.sanctuarySubtitle}
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[#FCE38A]">
            {formatLocalizedNumber(restoredCount)}/{formatLocalizedNumber(SANCTUARY_RELICS.length)}
          </span>
        </div>

        <div className="px-4 py-3 border-b border-white/10 bg-[#051F16]/65 shrink-0">
          <div className="flex items-center justify-between text-xs text-[#C7E5D5] mb-1.5">
            <span>{t.sanctuaryProgressLabel}</span>
            <span className="font-mono-tabular text-[#FCE38A]">
              {formatLocalizedNumber(levelsCleared)} / {formatLocalizedNumber(maxReq)}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#C98F1E] via-[#F5C451] to-[#FCE38A] transition-all duration-300"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SANCTUARY_RELICS.map((relic) => {
            const unlocked = levelsCleared >= relic.requiredClears;
            const claimed = claimedSet.has(relic.id);
            const pct = Math.min(100, Math.round((levelsCleared / relic.requiredClears) * 100));

            return (
              <div
                key={relic.id}
                className={`rounded-2xl p-3.5 border flex flex-col gap-2.5 transition ${
                  claimed
                    ? 'bg-[#0E422F]/70 border-[#D4AF37]/50'
                    : unlocked
                      ? 'bg-[#124B36]/80 border-[#FCE38A]/70'
                      : 'bg-[#051D14]/75 border-white/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center border shrink-0 ${
                      unlocked
                        ? 'bg-[#07291D] border-[#D4AF37]/45'
                        : 'bg-black/25 border-white/10'
                    }`}
                  >
                    <RelicArtwork
                      glyph={relic.glyph}
                      unlocked={unlocked}
                      accent={relic.accent}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-[#FDFBF4] leading-snug">
                      {relic.nameByLang[lang] ?? relic.nameByLang.en}
                    </h3>
                    <p className="text-[11px] text-[#A8D5BD] mt-0.5 leading-snug">
                      {relic.noteByLang[lang] ?? relic.noteByLang.en}
                    </p>
                  </div>
                </div>

                {claimed ? (
                  <div className="mt-auto flex items-center justify-between text-xs text-[#9CE7C4] pt-1">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Check className="w-3.5 h-3.5" />
                      {t.sanctuaryRestoredLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-tabular text-[#FCE38A]/80">
                      <Gem className="w-3 h-3" />+{formatLocalizedNumber(relic.rewardGems)}
                    </span>
                  </div>
                ) : unlocked ? (
                  <button
                    type="button"
                    onClick={() => onClaimRelic(relic)}
                    className="mt-auto w-full h-9 rounded-xl bg-gradient-to-b from-[#FCE38A] to-[#C98F1E] text-[#062417] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition"
                  >
                    <span>{t.sanctuaryClaimBtn}</span>
                    <Gem className="w-3.5 h-3.5" />
                    <span className="font-mono-tabular">+{formatLocalizedNumber(relic.rewardGems)}</span>
                  </button>
                ) : (
                  <div className="mt-auto pt-1 space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-[#8FB3A2]">
                      <span className="inline-flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        {formatLocalizedNumber(levelsCleared)}/{formatLocalizedNumber(relic.requiredClears)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-tabular text-[#FCE38A]/75">
                        <Gem className="w-3 h-3" />+{formatLocalizedNumber(relic.rewardGems)}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#4DD09F]/75"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

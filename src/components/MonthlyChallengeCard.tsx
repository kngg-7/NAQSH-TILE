import React from 'react';
import { Award, Check } from 'lucide-react';
import { formatLocalizedNumber, Language, Translations } from '../data/i18n.ts';

interface MonthlyChallengeCardProps {
  lang: Language;
  t: Translations;
  dailyScoresByDate?: Record<string, number>;
}

const MONTHLY_TROPHY_TARGETS = [
  { count: 3, color: '#CD7F32', key: 'bronze' },
  { count: 7, color: '#C0D0D8', key: 'silver' },
  { count: 15, color: '#F5C451', key: 'gold' },
  { count: 25, color: '#34D399', key: 'emerald' },
] as const;

export const MonthlyChallengeCard: React.FC<MonthlyChallengeCardProps> = ({
  lang,
  t,
  dailyScoresByDate = {},
}) => {
  const now = new Date();
  const year = now.getUTCFullYear();
  const monthIdx = now.getUTCMonth();
  const todayDay = now.getUTCDate();
  const daysInMonth = new Date(Date.UTC(year, monthIdx + 1, 0)).getUTCDate();
  const monthPrefix = `${year}-${String(monthIdx + 1).padStart(2, '0')}-`;

  const completedDays = new Set<number>();
  for (const [dateKey, score] of Object.entries(dailyScoresByDate)) {
    if (dateKey.startsWith(monthPrefix) && Number(score) > 0) {
      const dayNum = Number(dateKey.slice(8, 10));
      if (Number.isInteger(dayNum) && dayNum >= 1 && dayNum <= daysInMonth) {
        completedDays.add(dayNum);
      }
    }
  }

  const localeMap: Record<Language, string> = {
    en: 'en-US',
    ar: 'ar-EG-u-nu-latn',
    tr: 'tr-TR',
    de: 'de-DE',
    ku: 'ckb-IQ-u-nu-latn',
  };
  let monthLabel = `${year}-${monthIdx + 1}`;
  try {
    monthLabel = new Intl.DateTimeFormat(localeMap[lang] ?? 'en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(now);
  } catch {
    // keep fallback
  }

  const completedCount = completedDays.size;

  return (
    <div className="rounded-2xl bg-[#051F16]/85 border border-[#D4AF37]/30 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-[#FCE38A] truncate">
            {t.monthlyCalendarTitle}
          </h3>
          <p className="text-[11px] text-[#A8D5BD]">{monthLabel}</p>
        </div>
        <span className="font-mono-tabular text-xs font-semibold text-[#FDFBF4]">
          {formatLocalizedNumber(completedCount)} / {formatLocalizedNumber(daysInMonth)}
        </span>
      </div>

      {/* Compact 7-column Monthly Day Grid */}
      <div className="grid grid-cols-7 gap-1.5" role="list">
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const done = completedDays.has(day);
          const isToday = day === todayDay;
          return (
            <div
              key={day}
              role="listitem"
              className={`h-8 rounded-lg flex items-center justify-center text-[11px] font-mono-tabular font-semibold border transition ${
                done
                  ? 'bg-[#175B40] border-[#D4AF37]/60 text-[#FCE38A]'
                  : isToday
                    ? 'bg-[#0C3526] border-[#FCE38A] text-[#FDFBF4]'
                    : day > todayDay
                      ? 'bg-white/[0.02] border-white/5 text-[#668B7A]'
                      : 'bg-white/[0.04] border-white/10 text-[#9FC3B2]'
              }`}
            >
              {done ? <Check className="w-3.5 h-3.5 text-[#FCE38A]" /> : formatLocalizedNumber(day)}
            </div>
          );
        })}
      </div>

      {/* Monthly Collectible Trophies */}
      <div className="pt-1 border-t border-white/10">
        <p className="text-[11px] text-[#A8D5BD] mb-2">{t.monthlyTrophiesLabel}</p>
        <div className="grid grid-cols-4 gap-2">
          {MONTHLY_TROPHY_TARGETS.map((tier) => {
            const earned = completedCount >= tier.count;
            return (
              <div
                key={tier.key}
                className={`rounded-xl py-2 px-1 flex flex-col items-center gap-1 border text-center ${
                  earned
                    ? 'bg-[#0D3D2B] border-[#D4AF37]/50'
                    : 'bg-black/20 border-white/10 opacity-55'
                }`}
              >
                <Award
                  className="w-4 h-4"
                  style={{ color: earned ? tier.color : '#6B8A7C' }}
                />
                <span className="font-mono-tabular text-[11px] font-semibold text-[#FDFBF4]">
                  {formatLocalizedNumber(tier.count)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

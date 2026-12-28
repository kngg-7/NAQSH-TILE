import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  Crown,
  Loader2,
  Medal,
  RefreshCw,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import {
  formatLocalizedNumber,
  formatLocalizedTime,
  Language,
  Translations,
} from '../data/i18n.ts';
import { getBlueprintForLevel } from '../engine/generator.ts';
import { soundEngine } from '../store/audio.ts';
import {
  getRankMedalTier,
  GlobalLeaderboardEntry,
  mergeGlobalLeaderboardEntries,
  mergeStageLeaderboardEntries,
  RankMedalTier,
  StageLeaderboardEntry,
} from '../store/firebase.ts';
import { PlayerState } from '../store/persistence.ts';
import { BackButton } from './BackButton.tsx';

interface LeaderboardModalProps {
  t: Translations;
  lang: Language;
  player: PlayerState;
  cloudUser: User | null;
  initialTab?: 'GLOBAL' | 'STAGE';
  initialStageNumber?: number;
  globalEntries: GlobalLeaderboardEntry[];
  stageEntriesByLevel: Record<number, StageLeaderboardEntry[]>;
  loadingGlobal: boolean;
  loadingStage: boolean;
  onRequestStageBoard: (levelNumber: number) => void;
  onRefreshAll: (stageNumber?: number) => void;
  onSignInGoogle: () => void;
  onClose: () => void;
}

function podiumRowClasses(tier: RankMedalTier, isCurrentUser?: boolean): string {
  switch (tier) {
    case 'GOLD':
      return 'bg-gradient-to-r from-[#3E2D08]/95 via-[#291E07]/92 to-[#19150A]/92 border-[#FDE047]/80 shadow-[0_6px_22px_rgba(250,204,21,0.18)]';
    case 'SILVER':
      return 'bg-gradient-to-r from-[#262E39]/95 via-[#1C222B]/92 to-[#14181F]/92 border-[#CBD5E1]/65 shadow-[0_6px_20px_rgba(203,213,225,0.12)]';
    case 'BRONZE':
      return 'bg-gradient-to-r from-[#382112]/95 via-[#26170D]/92 to-[#18110C]/92 border-[#D97706]/65 shadow-[0_6px_20px_rgba(217,119,6,0.14)]';
    default:
      return isCurrentUser
        ? 'bg-[#0F3324]/85 border-[#34D399]/50'
        : 'bg-[#14181F]/80 border-white/10';
  }
}

function getPrestigeTitle(rankIndex0: number, lang: Language): {
  label: string;
  frameClass: string;
  pillClass: string;
} | null {
  const isAr = lang === 'ar' || lang === 'ku';
  if (rankIndex0 === 0) {
    return {
      label: isAr ? 'سيد المرمر' : lang === 'tr' ? 'Mermer Lideri' : lang === 'de' ? 'Marmor-Meister' : 'MarMar Sovereign',
      frameClass:
        'ring-2 ring-[#FDE047] bg-gradient-to-br from-[#FDE047]/30 via-[#92400E]/45 to-[#1C1404] text-[#FEF08A] shadow-[0_0_12px_rgba(253,224,71,0.38)]',
      pillClass: 'bg-[#F5C451]/18 border-[#FDE047]/55 text-[#FDE047]',
    };
  }
  if (rankIndex0 === 1) {
    return {
      label: isAr ? 'بطل الفضة' : lang === 'tr' ? 'Gümüş Usta' : lang === 'de' ? 'Silber-Ass' : 'Silver Master',
      frameClass:
        'ring-2 ring-[#CBD5E1] bg-gradient-to-br from-[#E2E8F0]/28 via-[#475569]/40 to-[#0F172A] text-[#F1F5F9]',
      pillClass: 'bg-[#CBD5E1]/15 border-[#CBD5E1]/45 text-[#E2E8F0]',
    };
  }
  if (rankIndex0 === 2) {
    return {
      label: isAr ? 'حِرفي البرونز' : lang === 'tr' ? 'Bronz Usta' : lang === 'de' ? 'Bronze-Handwerker' : 'Bronze Artisan',
      frameClass:
        'ring-2 ring-[#F59E0B] bg-gradient-to-br from-[#FDBA74]/26 via-[#9A3412]/42 to-[#1C0D06] text-[#FFEDD5]',
      pillClass: 'bg-[#D97706]/18 border-[#FDBA74]/45 text-[#FDBA74]',
    };
  }
  if (rankIndex0 < 10) {
    return {
      label: isAr ? 'نخبة الزمرد' : lang === 'tr' ? 'Zümrüt Elit' : lang === 'de' ? 'Smaragd-Elite' : 'Emerald Elite',
      frameClass:
        'ring-1 ring-[#34D399]/75 bg-gradient-to-br from-[#10B981]/25 via-[#064E3B]/45 to-[#041C14] text-[#A7F3D0]',
      pillClass: 'bg-[#10B981]/14 border-[#34D399]/40 text-[#6EE7B7]',
    };
  }
  return null;
}

function getInitialGlyph(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : '★';
}

function PodiumBadge({
  rankIndex0,
  lang,
  t,
}: {
  rankIndex0: number;
  lang: Language;
  t: Translations;
}) {
  const tier = getRankMedalTier(rankIndex0);
  if (tier === 'GOLD') {
    return (
      <span
        title={t.rankGoldBadge}
        className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FEF08A] via-[#F5C451] to-[#CA8A04] text-[#1A1204] shadow-md flex items-center justify-center font-mono-tabular font-bold shrink-0"
      >
        <Crown className="w-4 h-4 fill-current" />
      </span>
    );
  }
  if (tier === 'SILVER') {
    return (
      <span
        title={t.rankSilverBadge}
        className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#F8FAFC] via-[#CBD5E1] to-[#64748B] text-[#0F172A] shadow-md flex items-center justify-center font-mono-tabular font-bold shrink-0"
      >
        <Medal className="w-4 h-4" />
      </span>
    );
  }
  if (tier === 'BRONZE') {
    return (
      <span
        title={t.rankBronzeBadge}
        className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FDBA74] via-[#CD7F32] to-[#9A3412] text-[#1A0D05] shadow-md flex items-center justify-center font-mono-tabular font-bold shrink-0"
      >
        <Award className="w-4 h-4" />
      </span>
    );
  }
  return (
    <span className="w-8 h-8 rounded-xl bg-white/6 border border-white/10 text-[#A8A092] flex items-center justify-center font-mono-tabular text-[11px] font-semibold shrink-0">
      #{formatLocalizedNumber(rankIndex0 + 1, lang)}
    </span>
  );
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  t,
  lang,
  player,
  cloudUser,
  initialTab = 'GLOBAL',
  initialStageNumber,
  globalEntries,
  stageEntriesByLevel,
  loadingGlobal,
  loadingStage,
  onRequestStageBoard,
  onRefreshAll,
  onSignInGoogle,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'GLOBAL' | 'STAGE'>(initialTab);
  const [selectedStage, setSelectedStage] = useState<number>(
    Math.max(1, initialStageNumber ?? player.currentLevelNumber)
  );

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialStageNumber && initialStageNumber >= 1) {
      setSelectedStage(initialStageNumber);
    }
  }, [initialStageNumber]);

  useEffect(() => {
    if (activeTab === 'STAGE') {
      onRequestStageBoard(selectedStage);
    }
  }, [activeTab, selectedStage, onRequestStageBoard]);

  const mergedGlobal = mergeGlobalLeaderboardEntries(
    globalEntries,
    player,
    cloudUser
  );
  const myGlobalRankIdx = mergedGlobal.findIndex((e) => e.isCurrentUser);

  const stageRaw = stageEntriesByLevel[selectedStage] ?? [];
  const mergedStage = mergeStageLeaderboardEntries(
    selectedStage,
    stageRaw,
    player,
    cloudUser
  );
  const myStageRankIdx = mergedStage.findIndex((e) => e.isCurrentUser);

  const deterministicSeed = (selectedStage * 2654435761) >>> 0;
  const stageBlueprint = getBlueprintForLevel(selectedStage, deterministicSeed);
  const maxSelectableStage = Math.max(24, player.currentLevelNumber + 5);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[66vh] rounded-2xl bg-[#13171D]/95 border border-[#D4AF37]/40 flex flex-col overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.68)]"
      >
        {/* Modal Header with Standardized Top-Start BackButton */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BackButton
              lang={lang}
              label={t.backBtnLabel}
              onClick={onClose}
              size="sm"
              tone="neutral"
            />
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FDE047]/30 to-[#D97706]/25 border border-[#F5C451]/60 text-[#FDE047] flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(245,196,81,0.22)]">
              <Trophy className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F4EFE4] truncate">
                {t.globalRankingTitle}
              </h2>
              <p className="text-[10px] text-[#A8D5BD] truncate">
                {t.topThreePodiumLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playButtonTap();
              onRefreshAll(activeTab === 'STAGE' ? selectedStage : undefined);
            }}
            aria-label={t.refreshRankings}
            className="h-9 px-3 rounded-full bg-white/8 hover:bg-white/14 border border-white/15 text-xs text-[#E6DFD1] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#F5C451] ${
                loadingGlobal || loadingStage ? 'animate-spin' : ''
              }`}
            />
            <span className="hidden sm:inline">{t.refreshRankings}</span>
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-5 sm:px-6 pt-3 pb-2 border-b border-white/8 flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex p-1 rounded-xl bg-[#0D1014] border border-white/10">
            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonTap();
                setActiveTab('GLOBAL');
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'GLOBAL'
                  ? 'bg-[#D4AF37] text-[#141310]'
                  : 'text-[#C4BCB0] hover:text-[#F4EFE4]'
              }`}
            >
              {t.unifiedGlobalTab}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonTap();
                setActiveTab('STAGE');
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'STAGE'
                  ? 'bg-[#D4AF37] text-[#141310]'
                  : 'text-[#C4BCB0] hover:text-[#F4EFE4]'
              }`}
            >
              {t.stageGlobalTab}
            </button>
          </div>

          <div className="text-xs font-mono-tabular text-[#D4AF37]">
            {t.yourGlobalRankLabel}:{' '}
            <span className="font-bold text-[#FDFBF4]">
              {activeTab === 'GLOBAL'
                ? myGlobalRankIdx >= 0
                  ? `#${formatLocalizedNumber(myGlobalRankIdx + 1, lang)}`
                  : t.unrankedYet
                : myStageRankIdx >= 0
                  ? `#${formatLocalizedNumber(myStageRankIdx + 1, lang)}`
                  : t.unrankedYet}
            </span>
          </div>
        </div>

        {/* Sign-in Prompt if Playing Locally */}
        {!cloudUser && (
          <div className="mx-5 sm:mx-6 mt-3 rounded-xl bg-[#0D2C20]/75 border border-[#34D399]/35 px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#B7E7CF] min-w-0">
              <Cloud className="w-4 h-4 text-[#6CD4A0] shrink-0" />
              <span className="truncate">{t.signInToPublishRank}</span>
            </div>
            <button
              type="button"
              onClick={onSignInGoogle}
              className="px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#E1BE4C] text-[#141310] text-[11px] font-bold whitespace-nowrap shrink-0"
            >
              {t.signInGoogle}
            </button>
          </div>
        )}

        {/* Stage Selector Bar (for By Stage tab) */}
        {activeTab === 'STAGE' && (
          <div className="px-5 sm:px-6 pt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={selectedStage <= 1}
              onClick={() => {
                soundEngine.playButtonTap();
                setSelectedStage((s) => Math.max(1, s - 1));
              }}
              className="w-9 h-9 rounded-lg bg-white/6 hover:bg-white/12 disabled:opacity-35 border border-white/10 inline-flex items-center justify-center text-[#F4EFE4] shrink-0"
            >
              {lang === 'ar' ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>

            <div className="flex-1 min-w-0 text-center">
              <div className="text-xs font-mono-tabular text-[#D4AF37]">
                {t.level} {formatLocalizedNumber(selectedStage, lang)}
              </div>
              <div className="font-display text-lg font-semibold text-[#F4EFE4] truncate">
                {lang === 'ar' ? stageBlueprint.nameAr : stageBlueprint.nameEn}
              </div>
            </div>

            <button
              type="button"
              disabled={selectedStage >= maxSelectableStage}
              onClick={() => {
                soundEngine.playButtonTap();
                setSelectedStage((s) => Math.min(maxSelectableStage, s + 1));
              }}
              className="w-9 h-9 rounded-lg bg-white/6 hover:bg-white/12 disabled:opacity-35 border border-white/10 inline-flex items-center justify-center text-[#F4EFE4] shrink-0"
            >
              {lang === 'ar' ? (
                <ChevronLeft className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          </div>
        )}

        {/* Scrollable Ranked Rows */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-2.5 flex-1">
          {activeTab === 'GLOBAL' ? (
            loadingGlobal && mergedGlobal.length === 0 ? (
              <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#A8A092]">
                <Loader2 className="w-4 h-4 animate-spin text-[#F5C451]" />
                <span>{t.generating}</span>
              </div>
            ) : mergedGlobal.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#A8A092]">
                {t.noRecordsYet}
              </div>
            ) : (
              mergedGlobal.map((entry, idx) => {
                const tier = getRankMedalTier(idx);
                const prestige = getPrestigeTitle(idx, lang);
                return (
                  <div
                    key={`${entry.ownerId}-${idx}`}
                    className={`rounded-xl border px-3.5 py-3 flex items-center justify-between gap-3 ${podiumRowClasses(
                      tier,
                      entry.isCurrentUser
                    )}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <PodiumBadge rankIndex0={idx} lang={lang} t={t} />
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          prestige
                            ? prestige.frameClass
                            : 'bg-white/8 ring-1 ring-white/15 text-[#D1E8DC]'
                        }`}
                      >
                        {getInitialGlyph(entry.displayName)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                          <span className="text-sm font-semibold text-[#FDFBF4] truncate">
                            {entry.displayName}
                          </span>
                          {prestige && (
                            <span
                              className={`px-1.5 py-0.5 rounded-md border text-[9px] font-bold whitespace-nowrap leading-none ${prestige.pillClass}`}
                            >
                              {prestige.label}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#A8D5BD] tabular-nums flex items-center gap-2">
                          <span className="inline-flex items-center gap-1">
                            <Star className="w-3 h-3 text-[#F5C451] fill-current" />
                            {formatLocalizedNumber(entry.totalStars, lang)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {t.levelsCleared}:{' '}
                            {formatLocalizedNumber(entry.levelsCleared, lang)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {formatLocalizedNumber(entry.bestComboEver, lang)}×
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-end shrink-0 tabular-nums">
                      <div
                        className={`font-mono-tabular text-base font-bold ${
                          tier === 'GOLD'
                            ? 'text-[#FDE047]'
                            : tier === 'SILVER'
                              ? 'text-[#E2E8F0]'
                              : tier === 'BRONZE'
                                ? 'text-[#FDBA74]'
                                : 'text-[#F4EFE4]'
                        }`}
                      >
                        {formatLocalizedNumber(entry.cumulativeScore, lang)}
                      </div>
                      <div className="text-[10px] text-[#9E9689]">{t.score}</div>
                    </div>
                  </div>
                );
              })
            )
          ) : loadingStage && mergedStage.length === 0 ? (
            <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#A8A092]">
              <Loader2 className="w-4 h-4 animate-spin text-[#F5C451]" />
              <span>{t.generating}</span>
            </div>
          ) : mergedStage.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#A8A092]">
              {t.noRecordsYet}
            </div>
          ) : (
            mergedStage.map((entry, idx) => {
              const tier = getRankMedalTier(idx);
              const prestige = getPrestigeTitle(idx, lang);
              return (
                <div
                  key={`${entry.ownerId}-${entry.levelNumber}-${idx}`}
                  className={`rounded-xl border px-3.5 py-3 flex items-center justify-between gap-3 ${podiumRowClasses(
                    tier,
                    entry.isCurrentUser
                  )}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <PodiumBadge rankIndex0={idx} lang={lang} t={t} />
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        prestige
                          ? prestige.frameClass
                          : 'bg-white/8 ring-1 ring-white/15 text-[#D1E8DC]'
                      }`}
                    >
                      {getInitialGlyph(entry.displayName)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span className="text-sm font-semibold text-[#FDFBF4] truncate">
                          {entry.displayName}
                        </span>
                        {prestige && (
                          <span
                            className={`px-1.5 py-0.5 rounded-md border text-[9px] font-bold whitespace-nowrap leading-none ${prestige.pillClass}`}
                          >
                            {prestige.label}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#A8D5BD] tabular-nums flex items-center gap-2">
                        <span className="inline-flex items-center gap-0.5 text-[#FDE047]">
                          {Array.from({ length: 3 }, (_, sIdx) => (
                            <Star
                              key={sIdx}
                              className={`w-3 h-3 ${
                                sIdx < entry.stars
                                  ? 'fill-current text-[#FDE047]'
                                  : 'text-white/20'
                              }`}
                            />
                          ))}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono-tabular">
                          <Clock className="w-3 h-3 text-[#9E9689]" />
                          {formatLocalizedTime(entry.durationSeconds, lang)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {formatLocalizedNumber(entry.matchesMade, lang)}{' '}
                          {t.matchesRecordLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-end shrink-0 tabular-nums">
                    <div
                      className={`font-mono-tabular text-base font-bold ${
                        tier === 'GOLD'
                          ? 'text-[#FDE047]'
                          : tier === 'SILVER'
                            ? 'text-[#E2E8F0]'
                            : tier === 'BRONZE'
                              ? 'text-[#FDBA74]'
                              : 'text-[#F4EFE4]'
                      }`}
                    >
                      {formatLocalizedNumber(entry.score, lang)}
                    </div>
                    <div className="text-[10px] text-[#9E9689]">
                      {formatLocalizedNumber(entry.maxCombo, lang)}×
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

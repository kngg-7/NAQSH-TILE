import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Check,
  Crown,
  Flame,
  Link2,
  Lock,
  Moon,
  Pause,
  Play,
  Pointer,
  RotateCcw,
  Shield,
  Shuffle,
  Snowflake,
  Sparkles,
  Sun,
  Undo2,
} from 'lucide-react';
import { Language, Translations } from '../data/i18n.ts';
import { DifficultyTier, StagePlanId, TileFace } from '../engine/types.ts';
import { TileArtwork } from './TileArtwork.tsx';

const FACE_OWL: TileFace = {
  id: 'CHAR_3',
  suit: 'CHARACTER',
  rank: 3,
  matchGroup: 'CHAR_3',
  labelEn: 'Night Owl',
  labelAr: 'بومة',
  cornerCode: '3A',
};

const FACE_LOTUS: TileFace = {
  id: 'FLOWER_1',
  suit: 'FLOWER',
  rank: 1,
  matchGroup: 'FLOWER_1',
  labelEn: 'Water Lotus',
  labelAr: 'زهرة اللوتس',
  cornerCode: 'LT',
};

const FACE_HERON: TileFace = {
  id: 'DRAGON_G',
  suit: 'DRAGON',
  rank: 'G',
  matchGroup: 'DRAGON_G',
  labelEn: 'Emerald Heron',
  labelAr: 'مالك الحزين',
  cornerCode: 'HR',
};

const FACE_BAMBOO: TileFace = {
  id: 'BAMBOO_3',
  suit: 'BAMBOO',
  rank: 3,
  matchGroup: 'BAMBOO_3',
  labelEn: 'Bamboo 3',
  labelAr: 'خيزران 3',
  cornerCode: '3B',
};

export interface StageGuideClip {
  id: 'METHOD' | 'DIFFICULTY';
  stagePlan?: StagePlanId;
  difficulty?: DifficultyTier;
  durationMs: number;
}

interface StageGuideVideoStageProps {
  clips: StageGuideClip[];
  activeClipIndex: number;
  onSelectClip: (idx: number) => void;
  activeStepIdx: 0 | 1 | 2;
  onSelectStep: (stepIdx: 0 | 1 | 2) => void;
  replayNonce: number;
  reducedMotion: boolean;
  t: Translations;
  lang: Language;
}

type MiniTileState =
  | 'normal'
  | 'glow'
  | 'blocked'
  | 'dim'
  | 'frost'
  | 'hidden'
  | 'matching'
  | 'gone';

type TouchCue = 'none' | 'hover' | 'tap' | 'blocked_tap';

const MiniTile: React.FC<{
  face: TileFace;
  state?: MiniTileState;
  touch?: TouchCue;
  badge?: React.ReactNode;
  subLabel?: string;
  compact?: boolean;
  className?: string;
}> = ({
  face,
  state = 'normal',
  touch = 'none',
  badge,
  subLabel,
  compact = false,
  className = '',
}) => {
  const sizeClass = compact ? 'w-10 h-13 rounded-lg' : 'w-12 h-15 rounded-xl';
  if (state === 'gone') {
    return (
      <div
        className={`${sizeClass} border border-dashed border-white/10 bg-white/[0.02] opacity-40 pointer-events-none ${className}`}
      />
    );
  }

  const isHidden = state === 'hidden';
  const isFrost = state === 'frost';
  const isGlow = state === 'glow';
  const isBlocked = state === 'blocked';
  const isDim = state === 'dim';
  const isMatching = state === 'matching';

  const isTapped = touch === 'tap' || touch === 'blocked_tap';
  const isBlockedTap = touch === 'blocked_tap';

  return (
    <div className={`relative ${sizeClass} ${className}`}>
      <motion.div
        animate={
          isMatching
            ? { scale: [1, 1.14, 0.72], opacity: [1, 1, 0.15] }
            : isBlockedTap
              ? { x: [0, -4, 4, -3, 3, 0], scale: [1, 0.94, 1] }
              : isTapped
                ? { scale: 0.9, y: 2 }
                : isGlow
                  ? { scale: 1.04, y: -1 }
                  : { scale: 1, y: 0, x: 0, opacity: 1 }
        }
        transition={{ duration: isMatching ? 0.35 : 0.2 }}
        className={`relative w-full h-full ${compact ? 'rounded-lg p-0.5' : 'rounded-xl p-1'} border-2 flex items-center justify-center transition-colors duration-200 select-none ${
          isMatching
            ? 'bg-[#FEF9C3] border-[#34D399] shadow-[0_0_24px_rgba(52,211,153,0.9)]'
            : isHidden
              ? 'bg-gradient-to-br from-[#134F39] via-[#0C3828] to-[#08261B] border-[#F5C451]/65 shadow-[3px_3px_0_#041810]'
              : isFrost
                ? 'bg-gradient-to-br from-[#E0F2FE] via-[#BAE6FD] to-[#7DD3FC] border-[#38BDF8] shadow-[3px_3px_0_#0369A1]'
                : isGlow
                  ? 'bg-[#FDFBF4] border-[#F5C451] shadow-[3px_3px_0_#C8D6DC,0_0_18px_rgba(245,196,81,0.65)]'
                  : isBlocked
                    ? 'bg-[#EAEFE9]/88 border-[#EF4444]/90 shadow-[3px_3px_0_#94A3B8]'
                    : 'bg-[#FDFBF4] border-[#E2EAEB] shadow-[3px_3px_0_#C8D6DC]'
        } ${isDim ? 'opacity-45 saturate-50' : 'opacity-100'}`}
      >
        {isHidden ? (
          <div className="w-7 h-10 rounded-md border border-[#F5C451]/45 flex items-center justify-center">
            <svg viewBox="0 0 32 32" className="w-4.5 h-4.5 text-[#F5C451]/90">
              <polygon
                points="16,3 29,16 16,29 3,16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <circle cx="16" cy="16" r="4" fill="currentColor" />
            </svg>
          </div>
        ) : (
          <div className="w-full h-full">
            <TileArtwork face={face} inkPrimary={isFrost ? '#0C4A6E' : '#111827'} />
          </div>
        )}

        {isFrost && (
          <div className="pointer-events-none absolute inset-0 rounded-[9px] bg-sky-300/20 flex items-start justify-end p-0.5">
            <span className="w-4 h-4 rounded-md bg-sky-900/85 text-sky-200 flex items-center justify-center">
              <Snowflake className="w-2.5 h-2.5" />
            </span>
          </div>
        )}

        {isBlocked && (
          <div className="pointer-events-none absolute inset-0 rounded-[9px] bg-black/30 flex items-center justify-center">
            <span className="w-5 h-5 rounded-full bg-[#EF4444] text-white flex items-center justify-center shadow">
              <Lock className="w-3 h-3" />
            </span>
          </div>
        )}

        {isMatching && (
          <motion.div
            initial={{ scale: 0.4, opacity: 1 }}
            animate={{ scale: 1.55, opacity: 0 }}
            transition={{ duration: 0.36 }}
            className="pointer-events-none absolute inset-0 rounded-xl border-2 border-[#34D399] shadow-[0_0_20px_#34D399]"
          />
        )}

        {isMatching && (
          <div className="pointer-events-none absolute -top-2.5 inset-x-0 flex justify-center z-20">
            <span className="w-5 h-5 rounded-full bg-[#10B981] text-[#052E16] flex items-center justify-center shadow-lg">
              <Sparkles className="w-3 h-3" />
            </span>
          </div>
        )}

        {badge && (
          <div className="pointer-events-none absolute -top-2 -end-1.5 z-10">{badge}</div>
        )}

        {subLabel && (
          <span className="pointer-events-none absolute -bottom-2 inset-x-0 text-center text-[9px] font-bold text-[#FDE047] bg-[#08261B]/95 rounded px-1 border border-[#F5C451]/45 whitespace-nowrap">
            {subLabel}
          </span>
        )}
      </motion.div>

      {/* Tile-anchored touch ripple + crisp pointer hand (100% immune to screen width & RTL flip!) */}
      {touch !== 'none' && !isMatching && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
          {isTapped && (
            <motion.span
              key={`rip_${touch}`}
              initial={{ scale: 0.45, opacity: 0.95 }}
              animate={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 0.45, repeat: Infinity, repeatDelay: 0.2 }}
              className={`absolute w-9 h-9 rounded-full border-2 ${
                isBlockedTap
                  ? 'border-[#EF4444] bg-[#EF4444]/25'
                  : 'border-[#FDE047] bg-[#F5C451]/25'
              }`}
            />
          )}

          <motion.div
            initial={{ scale: 1.15, y: -4, opacity: 0.9 }}
            animate={
              isTapped
                ? { scale: 0.88, y: 2, opacity: 1 }
                : { scale: 1.05, y: -2, opacity: 0.95 }
            }
            transition={{ duration: 0.16 }}
            className={`relative -bottom-2 -end-1.5 w-6 h-6 rounded-full border flex items-center justify-center shadow-lg ${
              isBlockedTap
                ? 'bg-[#EF4444] border-white text-white'
                : isTapped
                  ? 'bg-[#F5C451] border-[#09291B] text-[#09291B]'
                  : 'bg-[#09291B]/90 border-[#FDE047] text-[#FDE047]'
            }`}
          >
            <Pointer className="w-3.5 h-3.5 -rotate-12" />
          </motion.div>
        </div>
      )}
    </div>
  );
};

const MiniTray: React.FC<{
  faces: (TileFace | null)[];
  matchingSlot?: number | null;
}> = ({ faces, matchingSlot = null }) => (
  <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-[#04170F]/90 border border-[#F5C451]/35 shadow-inner">
    {[0, 1, 2, 3].map((slot) => {
      const f = faces[slot] ?? null;
      const isMatchingSlot = matchingSlot === slot;
      return (
        <div
          key={slot}
          className={`relative w-7 h-9 rounded-md border flex items-center justify-center p-0.5 transition-colors ${
            isMatchingSlot
              ? 'border-[#34D399] bg-[#34D399]/20 shadow-[0_0_12px_rgba(52,211,153,0.65)]'
              : 'border-white/15 bg-white/[0.04]'
          }`}
        >
          {f && (
            <motion.div
              key={`${slot}_${f.id}`}
              initial={{ scale: 0.55, y: 8, opacity: 0 }}
              animate={
                isMatchingSlot
                  ? { scale: [1, 1.18, 0.7], opacity: [1, 1, 0.2] }
                  : { scale: 1, y: 0, opacity: 1 }
              }
              transition={{ duration: 0.26 }}
              className="w-full h-full rounded-[4px] bg-[#FDFBF4] p-0.5 shadow"
            >
              <TileArtwork face={f} inkPrimary="#111827" />
            </motion.div>
          )}
        </div>
      );
    })}
  </div>
);

/**
 * Helper to compute clean tap / tray / match-burst phases for a pair clear window [start..end].
 */
function pairWindow(progress: number, start: number, end: number) {
  const span = Math.max(0.01, end - start);
  const tap1End = start + span * 0.24;
  const tap2Start = start + span * 0.52;
  const matchStart = start + span * 0.76;

  return {
    tile1Touch: (progress >= start && progress < tap1End ? 'tap' : 'none') as TouchCue,
    inTray: progress >= tap1End && progress < end,
    tile2Touch: (progress >= tap2Start && progress < matchStart ? 'tap' : 'none') as TouchCue,
    isMatching: progress >= matchStart && progress < end,
    cleared: progress >= end,
  };
}

type StepRange = readonly [number, number];

function getStepRanges(
  clip: StageGuideClip | undefined
): readonly [StepRange, StepRange, StepRange] {
  if (!clip) {
    return [
      [0.02, 0.22],
      [0.28, 0.61],
      [0.61, 0.88],
    ];
  }
  if (clip.id === 'METHOD') {
    switch (clip.stagePlan) {
      case 'KEYSTONE_VAULT':
        return [
          [0.02, 0.2],
          [0.26, 0.76],
          [0.78, 0.99],
        ];
      case 'VEILED_MYSTERY':
        return [
          [0.02, 0.16],
          [0.2, 0.62],
          [0.66, 0.98],
        ];
      case 'SOLAR_LUNAR':
        return [
          [0.02, 0.16],
          [0.2, 0.56],
          [0.6, 0.98],
        ];
      case 'FROST_SHATTER':
      case 'CROWN_GUARD':
      case 'TWIN_CHAINS':
      case 'ROYAL_GAUNTLET':
        return [
          [0.02, 0.2],
          [0.28, 0.64],
          [0.68, 0.98],
        ];
      case 'EMBER_COUNTDOWN':
        return [
          [0.02, 0.22],
          [0.28, 0.6],
          [0.6, 0.85],
        ];
      case 'CLASSIC_SANCTUARY':
      default:
        return [
          [0.02, 0.22],
          [0.28, 0.61],
          [0.61, 0.88],
        ];
    }
  }

  switch (clip.difficulty) {
    case 'STRATEGIC':
      return [
        [0.02, 0.24],
        [0.35, 0.73],
        [0.76, 0.98],
      ];
    case 'MASTER':
      return [
        [0.02, 0.2],
        [0.28, 0.64],
        [0.68, 0.98],
      ];
    case 'BALANCED':
      return [
        [0.02, 0.16],
        [0.22, 0.6],
        [0.64, 0.98],
      ];
    case 'SERENE':
    default:
      return [
        [0.02, 0.16],
        [0.2, 0.58],
        [0.62, 0.98],
      ];
  }
}

export const StageGuideVideoStage: React.FC<StageGuideVideoStageProps> = ({
  clips,
  activeClipIndex,
  onSelectClip,
  activeStepIdx,
  onSelectStep,
  replayNonce,
  reducedMotion,
  t,
  lang,
}) => {
  const activeClip = clips[activeClipIndex] ?? clips[0];
  const stepRanges = useMemo(() => getStepRanges(activeClip), [activeClip]);
  const [rangeStart, rangeEnd] = stepRanges[activeStepIdx];
  const stepDurationMs = activeStepIdx === 0 ? 1100 : 1850;
  const [stepElapsedMs, setStepElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(!reducedMotion);

  // Replay only the currently selected step whenever clip, step, or redo triggers
  useEffect(() => {
    setStepElapsedMs(reducedMotion ? stepDurationMs : 0);
    setIsPlaying(!reducedMotion);
  }, [activeClipIndex, activeStepIdx, replayNonce, reducedMotion, stepDurationMs]);

  useEffect(() => {
    if (!isPlaying || reducedMotion || !activeClip) return;
    let frameId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(80, now - lastTs);
      lastTs = now;
      setStepElapsedMs((prev) => {
        const next = prev + dt;
        if (next >= stepDurationMs) {
          setIsPlaying(false);
          return stepDurationMs;
        }
        return next;
      });
      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying, reducedMotion, activeClip, stepDurationMs]);

  const stepFraction = Math.min(
    1,
    Math.max(0, stepElapsedMs / Math.max(1, stepDurationMs))
  );
  const progress = rangeStart + (rangeEnd - rangeStart) * stepFraction;
  const stepFinished = stepElapsedMs >= stepDurationMs;

  const jumpToStep = (stepIdx: 0 | 1 | 2) => {
    if (stepIdx === activeStepIdx) {
      setStepElapsedMs(0);
      setIsPlaying(!reducedMotion);
      return;
    }
    onSelectStep(stepIdx);
  };

  const stepLabels = useMemo(() => {
    if (lang === 'ar') {
      return ['1. العائق', '2. الحل', '3. النتيجة'] as const;
    }
    return ['1. Lock', '2. Move', '3. Open!'] as const;
  }, [lang]);

  const caption = useMemo(() => {
    if (!activeClip) return '';
    if (activeClip.id === 'METHOD') {
      switch (activeClip.stagePlan) {
        case 'KEYSTONE_VAULT':
          if (activeStepIdx === 0) {
            return lang === 'ar'
              ? 'الرقم الذهبي (2) يقفل البلاطة حتى تكمل مطابقتين غيرها'
              : 'Gold seal (2) stays locked until you make 2 other matches';
          }
          if (activeStepIdx === 1) {
            return lang === 'ar'
              ? 'طابق البلاطات المفتوحة أولًا لينزل الرقم: 2 ← 1 ← 0'
              : 'Match open pairs first so the seal counts down: 2 → 1 → 0';
          }
          return lang === 'ar'
            ? 'وصل الرقم إلى 0 — انفتح القفل ويمكنك مطابقتها الآن!'
            : 'Seal hit 0 — match the unlocked tiles right away!';

        case 'VEILED_MYSTERY':
          if (activeStepIdx === 0) {
            return lang === 'ar'
              ? 'البلاطات المقلوبة تخفي صورتها ما دامت محصورة من الجوانب'
              : 'Face-down tiles stay hidden while boxed in by neighbors';
          }
          if (activeStepIdx === 1) {
            return lang === 'ar'
              ? 'طابق البلاطات المفتوحة حولها أولًا لتحرّرها'
              : 'Match the open outer tiles first to free them';
          }
          return lang === 'ar'
            ? 'انكشفت صورها تلقائيًا — طابقها الآن بكل سهولة!'
            : 'Symbols flipped open automatically — match them now!';

        case 'SOLAR_LUNAR':
          if (activeStepIdx === 0) {
            return lang === 'ar'
              ? 'في دور الشمس ☀️ تُتاح فقط بلاطات الشمس وتنتظر القمر'
              : 'Sun Turn ☀️: only glowing Sun tiles open while Moon rests';
          }
          if (activeStepIdx === 1) {
            return lang === 'ar'
              ? 'فور مطابقة زوج الشمس ينقلب الدور تلقائيًا إلى القمر 🌙'
              : 'Matching Sun flips the active turn straight to Moon 🌙';
          }
          return lang === 'ar'
            ? 'تضيء بلاطات القمر الآن وتصبح جاهزة للمطابقة!'
            : 'Now Moon tiles glow active — match them cleanly!';

        case 'FROST_SHATTER':
          if (activeStepIdx === 0) {
            return lang === 'ar'
              ? 'البلاطة المتجمدة ❄️ مقفلة حتى تُزال بلاطة حرة تلامسها'
              : 'Frozen tile ❄️ stays locked until a touching neighbor clears';
          }
          if (activeStepIdx === 1) {
            return lang === 'ar'
              ? 'طابق البلاطة الحرة الملاصقة للجليد ليذوب فورًا'
              : 'Match the open pair touching the ice to melt it away';
          }
          return lang === 'ar'
            ? 'ذاب الجليد بالكامل — طابق البلاطة المحرّرة الآن!'
            : 'Ice shattered — match the thawed pair!';

        case 'CROWN_GUARD':
          if (activeStepIdx === 0) {
            return lang === 'ar'
              ? 'الدروع 🛡️ تحمي القاعدة طالما بقيت بلاطات التاج 👑 بالأعلى'
              : 'Shields 🛡️ protect bottom tiles while top Crown tiles 👑 remain';
          }
          if (activeStepIdx === 1) {
            return lang === 'ar'
              ? 'أزل بلاطات التاج في القمة أولًا (من الأعلى للأسفل)'
              : 'Match every golden Crown tile on top first (top-down)';
          }
          return lang === 'ar'
            ? 'سقطت الدروع! كل بلاطات القاعدة انفتحت معًا الآن'
            : 'Shields dropped — bottom pairs open all together!';

        case 'TWIN_CHAINS':
          if (activeStepIdx === 0) {
            return lang === 'ar'
              ? 'السلسلة 🔗 تقفل الطرفين معًا ما دام أحد الطرفين مغطًى'
              : 'Chain 🔗 locks BOTH twins while even one partner is blocked';
          }
          if (activeStepIdx === 1) {
            return lang === 'ar'
              ? 'أزل البلاطة التي تغطي الطرف الآخر ليصبح الطرفان حرَّين'
              : 'Clear the tile blocking the other twin so both sides open';
          }
          return lang === 'ar'
            ? 'أصبح الطرفان حرَّين وتحول القيد للأخضر — طابقهما الآن!'
            : 'Both links glow emerald — match them to snap the chain!';

        case 'EMBER_COUNTDOWN':
          if (activeStepIdx === 0) {
            return lang === 'ar'
              ? 'الجمر 🔥 يعد تنازليًا (2) — طابقه قبل الصفر لتحصل على +120'
              : 'Ember 🔥 counts down (2) — match before 0 for +120 bonus';
          }
          if (activeStepIdx === 1) {
            return lang === 'ar'
              ? 'قدّم إطفاء الجمر على الأزواج العادية قبل وصوله للصفر'
              : 'Match low-counter Ember tiles ahead of calm edge pairs';
          }
          return lang === 'ar'
            ? 'أُطفئ الجمر بنجاح (+120) — وإن تأخرت للصفر يتصلب لدورين'
            : 'Defused (+120)! If ignored to 0, it hardens as ash for 2 turns';

        case 'ROYAL_GAUNTLET':
          if (activeStepIdx === 0) {
            return lang === 'ar'
              ? 'قد تجد الجليد ❄️ والأختام 🔒 معًا في لوح واحد'
              : 'Boards combine locks like Frost ❄️ and Gold Seals 🔒 together';
          }
          if (activeStepIdx === 1) {
            return lang === 'ar'
              ? 'مطابقة واحدة مفتوحة تذيب الجليد وتنقص الختم معًا!'
              : 'One smart open match melts Frost AND unlocks Seals at once!';
          }
          return lang === 'ar'
            ? 'انفتحت البلاطات معًا — أبقِ خانتين فارغتين وطابقها!'
            : 'Both unlocked — keep 2+ tray slots free and clear them!';

        case 'CLASSIC_SANCTUARY':
        default:
          if (activeStepIdx === 0) {
            return lang === 'ar'
              ? 'البلاطة المحصورة بين جارين أو المغطاة من الأعلى مقفلة'
              : 'Tiles blocked on top or squeezed on both sides stay locked';
          }
          if (activeStepIdx === 1) {
            return lang === 'ar'
              ? 'اسحب البلاطات ذات الطرف المفتوح من اليمين أو اليسار'
              : 'Match open edge pairs with a free left or right side';
          }
          return lang === 'ar'
            ? 'تحرّر جانب البلاطة الوسطى وأصبحت متاحة للمطابقة!'
            : 'An edge opened — the center tile unlocks right away!';
      }
    }

    switch (activeClip.difficulty) {
      case 'SERENE':
        return lang === 'ar'
          ? 'أطراف مفتوحة والكثير من الأزواج السهلة — طابق بسلاسة لرفع تتابع النقاط'
          : 'Wide open edges and clear pairs — match smoothly to build your combo';
      case 'BALANCED':
        if (activeStepIdx < 2) {
          return lang === 'ar'
            ? 'ابدأ بمطابقة الأطراف الخارجية أولًا لتفتح وسط اللوح'
            : 'Match outer edge pairs first to open up the middle';
        }
        return lang === 'ar'
          ? 'انفتح الوسط بنجاح — طابق القلب بأمان!'
          : 'Center opened cleanly — match the inner pair!';
      case 'STRATEGIC':
        if (activeStepIdx === 0) {
          return lang === 'ar'
            ? 'تجنّب سحب الأطراف المنخفضة إذا كانت تغلق زوجًا تحت كومة عالية'
            : 'Avoid pulling low tiles early when taller top stacks remain';
        }
        if (activeStepIdx === 1) {
          return lang === 'ar'
            ? 'أزل البلاطة الأعلى أولًا ليتحرر ما تحتها'
            : 'Clear the higher top tile first to free the buried pair';
        }
        return lang === 'ar'
          ? 'انفتحت البلاطة السفلية — يمكنك مطابقتها الآن!'
          : 'Hidden lower tile unlocked — clear the pair!';
      case 'MASTER':
        if (activeStepIdx === 0) {
          return lang === 'ar'
            ? 'البلاطة الوسطى العلويّة تغطي كلا الجانبين وتمنع فتحهما'
            : 'This top center bridge covers and locks both tiles beneath it';
        }
        if (activeStepIdx === 1) {
          return lang === 'ar'
            ? 'افتح الجسر الأوسط أولًا بتفريغ البلاط العلوي المتداخل'
            : 'Clear the central overlapping bridge pair first';
        }
        return lang === 'ar'
          ? 'تحرّر الجانبان دفعة واحدة! احتفظ بالتراجع والخلط للطوارئ'
          : 'Both buried sides open at once — save Undo/Shuffle wisely!';
      default:
        return '';
    }
  }, [activeClip, activeStepIdx, lang]);

  const renderMethodFrame = (plan: StagePlanId) => {
    switch (plan) {
      case 'SOLAR_LUNAR': {
        const sunWin = pairWindow(progress, 0.2, 0.55);
        const isMoonTurn = progress >= 0.55;
        const moonWin = pairWindow(progress, 0.62, 0.94);

        const trayFaces: (TileFace | null)[] = sunWin.inTray
          ? [FACE_OWL, null, null, null]
          : moonWin.inTray
            ? [FACE_HERON, null, null, null]
            : [null, null, null, null];
        const matchingSlot = sunWin.isMatching || moonWin.isMatching ? 0 : null;

        return (
          <div className="w-full flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full px-1">
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors duration-300 ${
                  isMoonTurn
                    ? 'bg-[#172554]/85 border-[#93C5FD]/55 text-[#DBEAFE]'
                    : 'bg-[#451A03]/85 border-[#F5C451]/60 text-[#FDE047]'
                }`}
              >
                {isMoonTurn ? (
                  <>
                    <Moon className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'دور القمر' : 'Moon Turn'}</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'دور الشمس' : 'Sun Turn'}</span>
                  </>
                )}
              </div>
              <MiniTray faces={trayFaces} matchingSlot={matchingSlot} />
            </div>

            <div className="relative w-full h-24 flex items-center justify-center gap-2.5">
              <MiniTile
                face={FACE_OWL}
                state={
                  sunWin.cleared || sunWin.inTray
                    ? sunWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : !isMoonTurn
                      ? 'glow'
                      : 'dim'
                }
                touch={sunWin.tile1Touch}
                badge={
                  <span className="w-4 h-4 rounded-full bg-[#F59E0B] text-[#141310] flex items-center justify-center shadow">
                    <Sun className="w-2.5 h-2.5" />
                  </span>
                }
              />
              <MiniTile
                face={FACE_HERON}
                state={
                  moonWin.cleared || moonWin.inTray
                    ? moonWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : isMoonTurn
                      ? 'glow'
                      : progress < 0.2
                        ? 'blocked'
                        : 'dim'
                }
                touch={
                  progress >= 0.08 && progress < 0.2 ? 'blocked_tap' : moonWin.tile1Touch
                }
                badge={
                  <span className="w-4 h-4 rounded-full bg-[#38BDF8] text-[#082F49] flex items-center justify-center shadow">
                    <Moon className="w-2.5 h-2.5" />
                  </span>
                }
              />
              <MiniTile
                face={FACE_HERON}
                state={
                  moonWin.cleared
                    ? 'gone'
                    : moonWin.isMatching
                      ? 'matching'
                      : isMoonTurn
                        ? 'glow'
                        : 'dim'
                }
                touch={moonWin.tile2Touch}
                badge={
                  <span className="w-4 h-4 rounded-full bg-[#38BDF8] text-[#082F49] flex items-center justify-center shadow">
                    <Moon className="w-2.5 h-2.5" />
                  </span>
                }
              />
              <MiniTile
                face={FACE_OWL}
                state={
                  sunWin.cleared
                    ? 'gone'
                    : sunWin.isMatching
                      ? 'matching'
                      : !isMoonTurn
                        ? 'glow'
                        : 'dim'
                }
                touch={sunWin.tile2Touch}
                badge={
                  <span className="w-4 h-4 rounded-full bg-[#F59E0B] text-[#141310] flex items-center justify-center shadow">
                    <Sun className="w-2.5 h-2.5" />
                  </span>
                }
              />

              {moonWin.cleared && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-11 h-11 rounded-full bg-[#34D399]/25 border-2 border-[#34D399] flex items-center justify-center text-[#6EE7B7]">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'KEYSTONE_VAULT': {
        const owlsWin = pairWindow(progress, 0.26, 0.5);
        const heronsWin = pairWindow(progress, 0.52, 0.74);
        const lotusWin = pairWindow(progress, 0.78, 0.96);
        const sealCount = !owlsWin.cleared ? 2 : !heronsWin.cleared ? 1 : 0;

        const trayFaces: (TileFace | null)[] = owlsWin.inTray
          ? [FACE_OWL, null, null, null]
          : heronsWin.inTray
            ? [FACE_HERON, null, null, null]
            : lotusWin.inTray
              ? [FACE_LOTUS, null, null, null]
              : [null, null, null, null];
        const matchingSlot =
          owlsWin.isMatching || heronsWin.isMatching || lotusWin.isMatching ? 0 : null;

        return (
          <div className="w-full flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full px-1">
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono-tabular font-semibold ${
                  sealCount === 0
                    ? 'bg-[#064E3B]/85 border-[#34D399]/60 text-[#6EE7B7]'
                    : 'bg-[#451A03]/85 border-[#F5C451]/60 text-[#FDE047]'
                }`}
              >
                <Lock className="w-3 h-3" />
                <span>
                  {sealCount === 0
                    ? lang === 'ar'
                      ? 'الختم: 0 (مفتوح)'
                      : 'Seal: 0 (Open!)'
                    : lang === 'ar'
                      ? `الختم: ${sealCount}`
                      : `Seal: ${sealCount}`}
                </span>
              </div>
              <MiniTray faces={trayFaces} matchingSlot={matchingSlot} />
            </div>

            <div className="relative w-full h-24 flex flex-col items-center justify-center gap-1.5">
              {/* Row 1: Two distinct open pairs */}
              <div className="flex items-center justify-center gap-2">
                <MiniTile
                  compact
                  face={FACE_OWL}
                  state={
                    owlsWin.cleared || owlsWin.inTray
                      ? owlsWin.isMatching
                        ? 'matching'
                        : 'gone'
                      : progress >= 0.25
                        ? 'glow'
                        : 'normal'
                  }
                  touch={owlsWin.tile1Touch}
                />
                <MiniTile
                  compact
                  face={FACE_HERON}
                  state={
                    heronsWin.cleared || heronsWin.inTray
                      ? heronsWin.isMatching
                        ? 'matching'
                        : 'gone'
                      : owlsWin.cleared
                        ? 'glow'
                        : 'normal'
                  }
                  touch={heronsWin.tile1Touch}
                />
                <MiniTile
                  compact
                  face={FACE_HERON}
                  state={
                    heronsWin.cleared
                      ? 'gone'
                      : heronsWin.isMatching
                        ? 'matching'
                        : owlsWin.cleared
                          ? 'glow'
                          : 'normal'
                  }
                  touch={heronsWin.tile2Touch}
                />
                <MiniTile
                  compact
                  face={FACE_OWL}
                  state={
                    owlsWin.cleared
                      ? 'gone'
                      : owlsWin.isMatching
                        ? 'matching'
                        : progress >= 0.25
                          ? 'glow'
                          : 'normal'
                  }
                  touch={owlsWin.tile2Touch}
                />
              </div>

              {/* Row 2: Sealed Vault Lotus pair */}
              <div className="flex items-center justify-center gap-2">
                <MiniTile
                  compact
                  face={FACE_LOTUS}
                  state={
                    lotusWin.cleared || lotusWin.inTray
                      ? lotusWin.isMatching
                        ? 'matching'
                        : 'gone'
                      : sealCount === 0
                        ? 'glow'
                        : progress < 0.25
                          ? 'blocked'
                          : 'dim'
                  }
                  touch={
                    progress >= 0.08 && progress < 0.24 ? 'blocked_tap' : lotusWin.tile1Touch
                  }
                  badge={
                    sealCount > 0 ? (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#F5C451] text-[#141310] text-[9px] font-mono-tabular font-bold shadow">
                        {sealCount}
                      </span>
                    ) : undefined
                  }
                />
                <MiniTile
                  compact
                  face={FACE_LOTUS}
                  state={
                    lotusWin.cleared
                      ? 'gone'
                      : lotusWin.isMatching
                        ? 'matching'
                        : sealCount === 0
                          ? 'glow'
                          : 'dim'
                  }
                  touch={lotusWin.tile2Touch}
                  badge={
                    sealCount > 0 ? (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#F5C451] text-[#141310] text-[9px] font-mono-tabular font-bold shadow">
                        {sealCount}
                      </span>
                    ) : undefined
                  }
                />
              </div>

              {lotusWin.cleared && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-11 h-11 rounded-full bg-[#34D399]/25 border-2 border-[#34D399] flex items-center justify-center text-[#6EE7B7]">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'VEILED_MYSTERY': {
        const owlsWin = pairWindow(progress, 0.2, 0.54);
        const innerRevealed = progress >= 0.6;
        const lotusWin = pairWindow(progress, 0.66, 0.94);

        const trayFaces: (TileFace | null)[] = owlsWin.inTray
          ? [FACE_OWL, null, null, null]
          : lotusWin.inTray
            ? [FACE_LOTUS, null, null, null]
            : [null, null, null, null];
        const matchingSlot = owlsWin.isMatching || lotusWin.isMatching ? 0 : null;

        return (
          <div className="w-full flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full px-1">
              <span
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                  innerRevealed
                    ? 'bg-[#064E3B]/85 border-[#34D399]/60 text-[#6EE7B7]'
                    : 'bg-[#0C3828]/90 border-[#F5C451]/45 text-[#FDE047]'
                }`}
              >
                {innerRevealed
                  ? lang === 'ar'
                    ? 'انكشف الرمز!'
                    : 'Flipped Open!'
                  : lang === 'ar'
                    ? 'مقلوب ومحصور'
                    : 'Boxed & Hidden'}
              </span>
              <MiniTray faces={trayFaces} matchingSlot={matchingSlot} />
            </div>

            <div className="relative w-full h-24 flex items-center justify-center gap-2.5">
              <MiniTile
                face={FACE_OWL}
                state={
                  owlsWin.cleared || owlsWin.inTray
                    ? owlsWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : 'glow'
                }
                touch={owlsWin.tile1Touch}
              />
              <MiniTile
                face={FACE_LOTUS}
                state={
                  lotusWin.cleared || lotusWin.inTray
                    ? lotusWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : innerRevealed
                      ? 'glow'
                      : 'hidden'
                }
                touch={lotusWin.tile1Touch}
              />
              <MiniTile
                face={FACE_LOTUS}
                state={
                  lotusWin.cleared
                    ? 'gone'
                    : lotusWin.isMatching
                      ? 'matching'
                      : innerRevealed
                        ? 'glow'
                        : 'hidden'
                }
                touch={lotusWin.tile2Touch}
              />
              <MiniTile
                face={FACE_OWL}
                state={
                  owlsWin.cleared
                    ? 'gone'
                    : owlsWin.isMatching
                      ? 'matching'
                      : 'glow'
                }
                touch={owlsWin.tile2Touch}
              />
              {lotusWin.cleared && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-11 h-11 rounded-full bg-[#34D399]/25 border-2 border-[#34D399] flex items-center justify-center text-[#6EE7B7]">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'FROST_SHATTER': {
        const owlsWin = pairWindow(progress, 0.28, 0.62);
        const lotusWin = pairWindow(progress, 0.68, 0.95);
        const anchorCleared = owlsWin.cleared;

        const trayFaces: (TileFace | null)[] = owlsWin.inTray
          ? [FACE_OWL, null, null, null]
          : lotusWin.inTray
            ? [FACE_LOTUS, null, null, null]
            : [null, null, null, null];
        const matchingSlot = owlsWin.isMatching || lotusWin.isMatching ? 0 : null;

        return (
          <div className="w-full flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full px-1">
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                  anchorCleared
                    ? 'bg-[#064E3B]/85 border-[#34D399]/60 text-[#6EE7B7]'
                    : 'bg-[#0C4A6E]/75 border-[#38BDF8]/60 text-[#BAE6FD]'
                }`}
              >
                <Snowflake className="w-3.5 h-3.5" />
                <span>
                  {anchorCleared
                    ? lang === 'ar'
                      ? 'ذاب الجليد!'
                      : 'Thawed!'
                    : lang === 'ar'
                      ? 'مرتبط بجارِه'
                      : 'Frozen by Neighbor'}
                </span>
              </div>
              <MiniTray faces={trayFaces} matchingSlot={matchingSlot} />
            </div>

            <div className="relative w-full h-24 flex items-center justify-center gap-2.5">
              <div className="relative flex items-center gap-2.5">
                {!anchorCleared && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 start-6 w-12 h-0.5 border-t-2 border-dashed border-[#38BDF8]/80"
                  />
                )}
                <MiniTile
                  face={FACE_LOTUS}
                  state={
                    lotusWin.cleared || lotusWin.inTray
                      ? lotusWin.isMatching
                        ? 'matching'
                        : 'gone'
                      : anchorCleared
                        ? 'glow'
                        : progress < 0.25
                          ? 'blocked'
                          : 'frost'
                  }
                  touch={
                    progress >= 0.08 && progress < 0.24 ? 'blocked_tap' : lotusWin.tile1Touch
                  }
                />
                <MiniTile
                  face={FACE_OWL}
                  state={
                    owlsWin.cleared || owlsWin.inTray
                      ? owlsWin.isMatching
                        ? 'matching'
                        : 'gone'
                      : progress >= 0.27
                        ? 'glow'
                        : 'normal'
                  }
                  touch={owlsWin.tile1Touch}
                  subLabel={
                    !anchorCleared ? (lang === 'ar' ? 'جار حر' : 'Neighbor') : undefined
                  }
                />
              </div>
              <MiniTile
                face={FACE_OWL}
                state={
                  owlsWin.cleared
                    ? 'gone'
                    : owlsWin.isMatching
                      ? 'matching'
                      : progress >= 0.27
                        ? 'glow'
                        : 'normal'
                }
                touch={owlsWin.tile2Touch}
              />
              <MiniTile
                face={FACE_LOTUS}
                state={
                  lotusWin.cleared
                    ? 'gone'
                    : lotusWin.isMatching
                      ? 'matching'
                      : anchorCleared
                        ? 'glow'
                        : 'normal'
                }
                touch={lotusWin.tile2Touch}
              />
              {lotusWin.cleared && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-11 h-11 rounded-full bg-[#34D399]/25 border-2 border-[#34D399] flex items-center justify-center text-[#6EE7B7]">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'CROWN_GUARD': {
        const crownWin = pairWindow(progress, 0.28, 0.62);
        const baseWin = pairWindow(progress, 0.68, 0.95);
        const crownCleared = crownWin.cleared;

        const trayFaces: (TileFace | null)[] = crownWin.inTray
          ? [FACE_BAMBOO, null, null, null]
          : baseWin.inTray
            ? [FACE_LOTUS, null, null, null]
            : [null, null, null, null];
        const matchingSlot = crownWin.isMatching || baseWin.isMatching ? 0 : null;

        return (
          <div className="w-full flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full px-1">
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                  crownCleared
                    ? 'bg-[#064E3B]/85 border-[#34D399]/60 text-[#6EE7B7]'
                    : 'bg-[#451A03]/85 border-[#F5C451]/60 text-[#FDE047]'
                }`}
              >
                {crownCleared ? <Check className="w-3.5 h-3.5" /> : <Crown className="w-3.5 h-3.5" />}
                <span>
                  {crownCleared
                    ? lang === 'ar'
                      ? 'سقطت الدروع!'
                      : 'Shields Dropped!'
                    : lang === 'ar'
                      ? 'بلاطات التاج: 2'
                      : 'Top Crowns: 2'}
                </span>
              </div>
              <MiniTray faces={trayFaces} matchingSlot={matchingSlot} />
            </div>

            <div className="relative w-full h-24 flex items-center justify-center gap-2.5">
              <MiniTile
                face={FACE_LOTUS}
                className="translate-y-1.5"
                state={
                  baseWin.cleared || baseWin.inTray
                    ? baseWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : crownCleared
                      ? 'glow'
                      : progress < 0.25
                        ? 'blocked'
                        : 'dim'
                }
                touch={progress >= 0.08 && progress < 0.24 ? 'blocked_tap' : baseWin.tile1Touch}
                subLabel={!crownCleared ? (lang === 'ar' ? 'محمي' : 'Shielded') : undefined}
                badge={
                  !crownCleared ? (
                    <span className="w-4 h-4 rounded-full bg-[#F59E0B] text-[#141310] flex items-center justify-center shadow">
                      <Shield className="w-2.5 h-2.5" />
                    </span>
                  ) : undefined
                }
              />
              <MiniTile
                face={FACE_BAMBOO}
                className="-translate-y-2"
                state={
                  crownWin.cleared || crownWin.inTray
                    ? crownWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : progress >= 0.27
                      ? 'glow'
                      : 'normal'
                }
                touch={crownWin.tile1Touch}
                subLabel={lang === 'ar' ? 'القمة' : 'Top'}
                badge={
                  <span className="w-4 h-4 rounded-full bg-[#FDE047] text-[#141310] flex items-center justify-center shadow">
                    <Crown className="w-2.5 h-2.5" />
                  </span>
                }
              />
              <MiniTile
                face={FACE_BAMBOO}
                className="-translate-y-2"
                state={
                  crownWin.cleared
                    ? 'gone'
                    : crownWin.isMatching
                      ? 'matching'
                      : progress >= 0.27
                        ? 'glow'
                        : 'normal'
                }
                touch={crownWin.tile2Touch}
                subLabel={lang === 'ar' ? 'القمة' : 'Top'}
                badge={
                  <span className="w-4 h-4 rounded-full bg-[#FDE047] text-[#141310] flex items-center justify-center shadow">
                    <Crown className="w-2.5 h-2.5" />
                  </span>
                }
              />
              <MiniTile
                face={FACE_LOTUS}
                className="translate-y-1.5"
                state={
                  baseWin.cleared
                    ? 'gone'
                    : baseWin.isMatching
                      ? 'matching'
                      : crownCleared
                        ? 'glow'
                        : 'dim'
                }
                touch={baseWin.tile2Touch}
                subLabel={!crownCleared ? (lang === 'ar' ? 'محمي' : 'Shielded') : undefined}
                badge={
                  !crownCleared ? (
                    <span className="w-4 h-4 rounded-full bg-[#F59E0B] text-[#141310] flex items-center justify-center shadow">
                      <Shield className="w-2.5 h-2.5" />
                    </span>
                  ) : undefined
                }
              />
              {baseWin.cleared && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-11 h-11 rounded-full bg-[#34D399]/25 border-2 border-[#34D399] flex items-center justify-center text-[#6EE7B7]">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'TWIN_CHAINS': {
        const owlsWin = pairWindow(progress, 0.28, 0.62);
        const heronsWin = pairWindow(progress, 0.68, 0.95);
        const blockersCleared = owlsWin.cleared;

        const trayFaces: (TileFace | null)[] = owlsWin.inTray
          ? [FACE_OWL, null, null, null]
          : heronsWin.inTray
            ? [FACE_HERON, null, null, null]
            : [null, null, null, null];
        const matchingSlot = owlsWin.isMatching || heronsWin.isMatching ? 0 : null;

        return (
          <div className="w-full flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full px-1">
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                  blockersCleared
                    ? 'bg-[#064E3B]/85 border-[#34D399]/60 text-[#6EE7B7]'
                    : 'bg-[#451A03]/85 border-[#D97706]/60 text-[#FDE68A]'
                }`}
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>
                  {blockersCleared
                    ? lang === 'ar'
                      ? 'الطرفان حُرَّان!'
                      : 'Both Open!'
                    : lang === 'ar'
                      ? 'طرف مغطًى'
                      : '1 Twin Covered'}
                </span>
              </div>
              <MiniTray faces={trayFaces} matchingSlot={matchingSlot} />
            </div>

            <div className="relative w-full h-24 flex items-center justify-center gap-4">
              {/* Left chained Heron */}
              <MiniTile
                face={FACE_HERON}
                state={
                  heronsWin.cleared || heronsWin.inTray
                    ? heronsWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : blockersCleared
                      ? 'glow'
                      : progress < 0.25
                        ? 'blocked'
                        : 'dim'
                }
                touch={progress >= 0.08 && progress < 0.24 ? 'blocked_tap' : heronsWin.tile1Touch}
                badge={
                  <span
                    className={`px-1 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-0.5 shadow ${
                      blockersCleared
                        ? 'bg-[#10B981] text-[#052E16]'
                        : 'bg-[#D97706] text-[#FEF3C7]'
                    }`}
                  >
                    <Link2 className="w-2.5 h-2.5" />1
                  </span>
                }
              />

              {/* Right chained Heron physically covered by an Owl */}
              <div className="relative flex items-center justify-center">
                <MiniTile
                  face={FACE_HERON}
                  state={
                    heronsWin.cleared
                      ? 'gone'
                      : heronsWin.isMatching
                        ? 'matching'
                        : blockersCleared
                          ? 'glow'
                          : 'dim'
                  }
                  touch={heronsWin.tile2Touch}
                  badge={
                    <span
                      className={`px-1 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-0.5 shadow ${
                        blockersCleared
                          ? 'bg-[#10B981] text-[#052E16]'
                          : 'bg-[#D97706] text-[#FEF3C7]'
                      }`}
                    >
                      <Link2 className="w-2.5 h-2.5" />1
                    </span>
                  }
                />
                {!blockersCleared && (
                  <div className="absolute -top-2 start-1.5">
                    <MiniTile
                      face={FACE_OWL}
                      state={
                        owlsWin.inTray
                          ? owlsWin.isMatching
                            ? 'matching'
                            : 'gone'
                          : progress >= 0.27
                            ? 'glow'
                            : 'normal'
                      }
                      touch={owlsWin.tile1Touch}
                      subLabel={lang === 'ar' ? 'غطاء' : 'Cover'}
                    />
                  </div>
                )}
              </div>

              {/* Matching Owl pair */}
              <MiniTile
                face={FACE_OWL}
                state={
                  owlsWin.cleared
                    ? 'gone'
                    : owlsWin.isMatching
                      ? 'matching'
                      : progress >= 0.27
                        ? 'glow'
                        : 'normal'
                }
                touch={owlsWin.tile2Touch}
              />

              {heronsWin.cleared && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-11 h-11 rounded-full bg-[#34D399]/25 border-2 border-[#34D399] flex items-center justify-center text-[#6EE7B7]">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'EMBER_COUNTDOWN': {
        const owlsWin = pairWindow(progress, 0.28, 0.72);
        const emberDefused = owlsWin.cleared;
        const emberCount = emberDefused ? 0 : progress < 0.34 ? 2 : 1;

        const trayFaces: (TileFace | null)[] = owlsWin.inTray
          ? [FACE_OWL, null, null, null]
          : [null, null, null, null];
        const matchingSlot = owlsWin.isMatching ? 0 : null;

        return (
          <div className="w-full flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full px-1">
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono-tabular font-semibold ${
                  emberDefused
                    ? 'bg-[#064E3B]/85 border-[#34D399]/60 text-[#6EE7B7]'
                    : 'bg-[#4C0519]/85 border-[#FB7185]/60 text-[#FECDD3]'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>
                  {emberDefused
                    ? '+120'
                    : lang === 'ar'
                      ? `متبقي: ${emberCount} تطابق`
                      : `${emberCount} matches left`}
                </span>
              </div>
              <MiniTray faces={trayFaces} matchingSlot={matchingSlot} />
            </div>

            <div className="relative w-full h-24 flex items-center justify-center gap-2.5">
              <MiniTile
                face={FACE_OWL}
                state={
                  owlsWin.cleared || owlsWin.inTray
                    ? owlsWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : 'glow'
                }
                touch={progress >= 0.08 && progress < 0.26 ? 'hover' : owlsWin.tile1Touch}
                badge={
                  !emberDefused ? (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#E11D48] text-white text-[9px] font-mono-tabular font-bold shadow animate-pulse flex items-center gap-0.5">
                      <Flame className="w-2.5 h-2.5" />
                      {emberCount}
                    </span>
                  ) : undefined
                }
              />
              <MiniTile face={FACE_HERON} state={emberDefused ? 'glow' : 'normal'} />
              <MiniTile face={FACE_HERON} state={emberDefused ? 'glow' : 'normal'} />
              <MiniTile
                face={FACE_OWL}
                state={
                  owlsWin.cleared
                    ? 'gone'
                    : owlsWin.isMatching
                      ? 'matching'
                      : 'glow'
                }
                touch={owlsWin.tile2Touch}
              />
              {emberDefused && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="px-3 py-1.5 rounded-full bg-[#064E3B]/90 border-2 border-[#34D399] text-[#6EE7B7] text-xs font-bold flex items-center gap-1 shadow-lg">
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>+120</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'ROYAL_GAUNTLET': {
        const owlsWin = pairWindow(progress, 0.28, 0.62);
        const lotusWin = pairWindow(progress, 0.68, 0.95);
        const anchorDone = owlsWin.cleared;

        const trayFaces: (TileFace | null)[] = owlsWin.inTray
          ? [FACE_OWL, null, null, null]
          : lotusWin.inTray
            ? [FACE_LOTUS, null, null, null]
            : [null, null, null, null];
        const matchingSlot = owlsWin.isMatching || lotusWin.isMatching ? 0 : null;

        return (
          <div className="w-full flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full px-1">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                  anchorDone
                    ? 'bg-[#064E3B]/85 border-[#34D399]/60 text-[#6EE7B7]'
                    : 'bg-[#451A03]/85 border-[#F5C451]/55 text-[#FDE047]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {anchorDone
                    ? lang === 'ar'
                      ? 'انفك الجليد والختم!'
                      : 'Frost + Seal Open!'
                    : lang === 'ar'
                      ? 'جليد + ختم (1)'
                      : 'Frost + Seal (1)'}
                </span>
              </span>
              <MiniTray faces={trayFaces} matchingSlot={matchingSlot} />
            </div>

            <div className="relative w-full h-24 flex items-center justify-center gap-2.5">
              <MiniTile
                face={FACE_LOTUS}
                state={
                  lotusWin.cleared || lotusWin.inTray
                    ? lotusWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : anchorDone
                      ? 'glow'
                      : progress < 0.25
                        ? 'blocked'
                        : 'frost'
                }
                touch={progress >= 0.08 && progress < 0.24 ? 'blocked_tap' : lotusWin.tile1Touch}
              />
              <MiniTile
                face={FACE_OWL}
                state={
                  owlsWin.cleared || owlsWin.inTray
                    ? owlsWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : progress >= 0.27
                      ? 'glow'
                      : 'normal'
                }
                touch={owlsWin.tile1Touch}
              />
              <MiniTile
                face={FACE_OWL}
                state={
                  owlsWin.cleared
                    ? 'gone'
                    : owlsWin.isMatching
                      ? 'matching'
                      : progress >= 0.27
                        ? 'glow'
                        : 'normal'
                }
                touch={owlsWin.tile2Touch}
              />
              <MiniTile
                face={FACE_LOTUS}
                state={
                  lotusWin.cleared
                    ? 'gone'
                    : lotusWin.isMatching
                      ? 'matching'
                      : anchorDone
                        ? 'glow'
                        : 'dim'
                }
                touch={lotusWin.tile2Touch}
                badge={
                  !anchorDone ? (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#F5C451] text-[#141310] text-[9px] font-mono-tabular font-bold shadow">
                      1
                    </span>
                  ) : undefined
                }
              />
              {lotusWin.cleared && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-11 h-11 rounded-full bg-[#F5C451]/25 border-2 border-[#F5C451] flex items-center justify-center text-[#FDE047]">
                    <Sparkles className="w-6 h-6" />
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'CLASSIC_SANCTUARY':
      default: {
        const owlsWin = pairWindow(progress, 0.3, 0.72);
        const lotusesReady = owlsWin.cleared;

        const trayFaces: (TileFace | null)[] = owlsWin.inTray
          ? [FACE_OWL, null, null, null]
          : [null, null, null, null];
        const matchingSlot = owlsWin.isMatching ? 0 : null;

        return (
          <div className="w-full flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full px-1">
              <span
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                  lotusesReady
                    ? 'bg-[#064E3B]/85 border-[#34D399]/60 text-[#6EE7B7]'
                    : 'bg-[#451A03]/80 border-[#F5C451]/45 text-[#FDE047]'
                }`}
              >
                {lotusesReady
                  ? lang === 'ar'
                    ? 'جانب مفتوح — حرّة!'
                    : 'Open Side — Free!'
                  : lang === 'ar'
                    ? 'الوسط محصور'
                    : 'Middle Boxed In'}
              </span>
              <MiniTray faces={trayFaces} matchingSlot={matchingSlot} />
            </div>

            <div className="relative w-full h-24 flex items-center justify-center gap-2.5">
              <MiniTile
                face={FACE_OWL}
                state={
                  owlsWin.cleared || owlsWin.inTray
                    ? owlsWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : progress >= 0.28
                      ? 'glow'
                      : 'normal'
                }
                touch={owlsWin.tile1Touch}
              />
              <MiniTile
                face={FACE_LOTUS}
                state={lotusesReady ? 'glow' : progress < 0.26 ? 'blocked' : 'dim'}
                touch={progress >= 0.08 && progress < 0.26 ? 'blocked_tap' : 'none'}
                subLabel={
                  !lotusesReady
                    ? lang === 'ar'
                      ? 'محصورة'
                      : 'Squeezed'
                    : lang === 'ar'
                      ? 'متاحة'
                      : 'Free!'
                }
              />
              <MiniTile
                face={FACE_OWL}
                state={
                  owlsWin.cleared
                    ? 'gone'
                    : owlsWin.isMatching
                      ? 'matching'
                      : progress >= 0.28
                        ? 'glow'
                        : 'normal'
                }
                touch={owlsWin.tile2Touch}
              />
            </div>
          </div>
        );
      }
    }
  };

  const renderDifficultyFrame = (tier: DifficultyTier) => {
    switch (tier) {
      case 'STRATEGIC': {
        const warnBadPick = progress < 0.34;
        const topWin = pairWindow(progress, 0.35, 0.72);
        const lotusWin = pairWindow(progress, 0.76, 0.96);
        const freedBottom = topWin.cleared;

        const trayFaces: (TileFace | null)[] = topWin.inTray
          ? [FACE_BAMBOO, null, null, null]
          : lotusWin.inTray
            ? [FACE_LOTUS, null, null, null]
            : [null, null, null, null];
        const matchingSlot = topWin.isMatching || lotusWin.isMatching ? 0 : null;

        return (
          <div className="w-full flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full px-1">
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                  warnBadPick
                    ? 'bg-[#451A03]/85 border-[#F59E0B]/60 text-[#FDE047]'
                    : 'bg-[#064E3B]/85 border-[#34D399]/60 text-[#6EE7B7]'
                }`}
              >
                {warnBadPick ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>{lang === 'ar' ? 'لا تسحب الأسفل مبكرًا' : 'Wait on Low Side'}</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'الأعلى أولًا' : 'Clear Top First'}</span>
                  </>
                )}
              </div>
              <MiniTray faces={trayFaces} matchingSlot={matchingSlot} />
            </div>

            <div className="relative w-full h-24 flex items-center justify-center gap-4">
              <MiniTile
                face={FACE_LOTUS}
                state={
                  lotusWin.cleared || lotusWin.inTray
                    ? lotusWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : freedBottom
                      ? 'glow'
                      : warnBadPick
                        ? 'blocked'
                        : 'dim'
                }
                touch={progress >= 0.08 && progress < 0.3 ? 'blocked_tap' : lotusWin.tile1Touch}
                subLabel={lang === 'ar' ? 'أسفل' : 'Low'}
              />
              <div className="relative flex items-center justify-center">
                <MiniTile
                  face={FACE_LOTUS}
                  state={
                    lotusWin.cleared
                      ? 'gone'
                      : lotusWin.isMatching
                        ? 'matching'
                        : freedBottom
                          ? 'glow'
                          : 'dim'
                  }
                  touch={lotusWin.tile2Touch}
                  subLabel={lang === 'ar' ? 'تحت' : 'Under'}
                />
                {!topWin.cleared && (
                  <div className="absolute -top-2.5 -start-1.5">
                    <MiniTile
                      face={FACE_BAMBOO}
                      state={
                        topWin.inTray
                          ? topWin.isMatching
                            ? 'matching'
                            : 'gone'
                          : !warnBadPick
                            ? 'glow'
                            : 'normal'
                      }
                      touch={topWin.tile1Touch}
                      subLabel={lang === 'ar' ? 'فوق' : 'Top'}
                    />
                  </div>
                )}
              </div>
              <MiniTile
                face={FACE_BAMBOO}
                state={
                  topWin.cleared
                    ? 'gone'
                    : topWin.isMatching
                      ? 'matching'
                      : !warnBadPick
                        ? 'glow'
                        : 'normal'
                }
                touch={topWin.tile2Touch}
                subLabel={!topWin.cleared ? (lang === 'ar' ? 'فوق' : 'Top') : undefined}
              />
            </div>
          </div>
        );
      }

      case 'MASTER': {
        const bridgeWin = pairWindow(progress, 0.28, 0.62);
        const owlsWin = pairWindow(progress, 0.68, 0.95);
        const bridgeCleared = bridgeWin.cleared;

        const trayFaces: (TileFace | null)[] = bridgeWin.inTray
          ? [FACE_HERON, null, null, null]
          : owlsWin.inTray
            ? [FACE_OWL, null, null, null]
            : [null, null, null, null];
        const matchingSlot = bridgeWin.isMatching || owlsWin.isMatching ? 0 : null;

        return (
          <div className="w-full flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full px-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1E1B4B]/85 border border-[#818CF8]/45 text-[11px] font-semibold text-[#C7D2FE]">
                <Shuffle className="w-3 h-3" />
                <Undo2 className="w-3 h-3" />
                <span>
                  {bridgeCleared
                    ? lang === 'ar'
                      ? 'انفتح الجانبان!'
                      : 'Both Sides Open!'
                    : lang === 'ar'
                      ? 'جسر علوي'
                      : 'Center Bridge'}
                </span>
              </div>
              <MiniTray faces={trayFaces} matchingSlot={matchingSlot} />
            </div>

            <div className="relative w-full h-24 flex items-center justify-center gap-3">
              <div className="relative flex items-center gap-2">
                <MiniTile
                  face={FACE_OWL}
                  state={
                    owlsWin.cleared || owlsWin.inTray
                      ? owlsWin.isMatching
                        ? 'matching'
                        : 'gone'
                      : bridgeCleared
                        ? 'glow'
                        : progress < 0.25
                          ? 'blocked'
                          : 'dim'
                  }
                  touch={
                    progress >= 0.08 && progress < 0.24 ? 'blocked_tap' : owlsWin.tile1Touch
                  }
                />
                <MiniTile
                  face={FACE_OWL}
                  state={
                    owlsWin.cleared
                      ? 'gone'
                      : owlsWin.isMatching
                        ? 'matching'
                        : bridgeCleared
                          ? 'glow'
                          : 'dim'
                  }
                  touch={owlsWin.tile2Touch}
                />
                {!bridgeCleared && (
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                    <MiniTile
                      face={FACE_HERON}
                      state={
                        bridgeWin.inTray
                          ? bridgeWin.isMatching
                            ? 'matching'
                            : 'gone'
                          : progress >= 0.27
                            ? 'glow'
                            : 'normal'
                      }
                      touch={bridgeWin.tile1Touch}
                      subLabel={lang === 'ar' ? 'جسر' : 'Bridge'}
                    />
                  </div>
                )}
              </div>

              <MiniTile
                face={FACE_HERON}
                state={
                  bridgeCleared
                    ? 'gone'
                    : bridgeWin.isMatching
                      ? 'matching'
                      : progress >= 0.27
                        ? 'glow'
                        : 'normal'
                }
                touch={bridgeWin.tile2Touch}
              />

              {owlsWin.cleared && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-11 h-11 rounded-full bg-[#34D399]/25 border-2 border-[#34D399] flex items-center justify-center text-[#6EE7B7]">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'BALANCED': {
        const outerWin = pairWindow(progress, 0.22, 0.58);
        const centerWin = pairWindow(progress, 0.64, 0.94);

        const trayFaces: (TileFace | null)[] = outerWin.inTray
          ? [FACE_BAMBOO, null, null, null]
          : centerWin.inTray
            ? [FACE_HERON, null, null, null]
            : [null, null, null, null];
        const matchingSlot = outerWin.isMatching || centerWin.isMatching ? 0 : null;

        return (
          <div className="w-full flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full px-1">
              <span className="px-2.5 py-1 rounded-lg bg-[#0C3828]/90 border border-[#F5C451]/45 text-[11px] font-semibold text-[#FDE047]">
                {outerWin.cleared
                  ? lang === 'ar'
                    ? 'انفتح الوسط!'
                    : 'Center Open!'
                  : lang === 'ar'
                    ? 'الأطراف أولًا'
                    : 'Outer Edges First'}
              </span>
              <MiniTray faces={trayFaces} matchingSlot={matchingSlot} />
            </div>
            <div className="relative w-full h-24 flex items-center justify-center gap-2.5">
              <MiniTile
                face={FACE_BAMBOO}
                state={
                  outerWin.cleared || outerWin.inTray
                    ? outerWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : 'glow'
                }
                touch={outerWin.tile1Touch}
              />
              <MiniTile
                face={FACE_HERON}
                state={
                  centerWin.cleared || centerWin.inTray
                    ? centerWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : outerWin.cleared
                      ? 'glow'
                      : 'dim'
                }
                touch={centerWin.tile1Touch}
              />
              <MiniTile
                face={FACE_HERON}
                state={
                  centerWin.cleared
                    ? 'gone'
                    : centerWin.isMatching
                      ? 'matching'
                      : outerWin.cleared
                        ? 'glow'
                        : 'dim'
                }
                touch={centerWin.tile2Touch}
              />
              <MiniTile
                face={FACE_BAMBOO}
                state={
                  outerWin.cleared
                    ? 'gone'
                    : outerWin.isMatching
                      ? 'matching'
                      : 'glow'
                }
                touch={outerWin.tile2Touch}
              />
              {centerWin.cleared && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-11 h-11 rounded-full bg-[#34D399]/25 border-2 border-[#34D399] flex items-center justify-center text-[#6EE7B7]">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'SERENE':
      default: {
        const lotusWin = pairWindow(progress, 0.2, 0.56);
        const owlsWin = pairWindow(progress, 0.62, 0.94);
        const comboStep = owlsWin.cleared ? 3 : lotusWin.cleared ? 2 : 1;

        const trayFaces: (TileFace | null)[] = lotusWin.inTray
          ? [FACE_LOTUS, null, null, null]
          : owlsWin.inTray
            ? [FACE_OWL, null, null, null]
            : [null, null, null, null];
        const matchingSlot = lotusWin.isMatching || owlsWin.isMatching ? 0 : null;

        return (
          <div className="w-full flex flex-col items-center gap-2">
            <div className="flex items-center justify-between w-full px-1">
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F59E0B]/20 border border-[#F5C451]/50 text-[11px] font-mono-tabular font-bold text-[#FDE047]">
                <Flame className="w-3.5 h-3.5" />
                <span>×{comboStep}</span>
              </div>
              <MiniTray faces={trayFaces} matchingSlot={matchingSlot} />
            </div>
            <div className="relative w-full h-24 flex items-center justify-center gap-3">
              <MiniTile
                face={FACE_LOTUS}
                state={
                  lotusWin.cleared || lotusWin.inTray
                    ? lotusWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : 'glow'
                }
                touch={lotusWin.tile1Touch}
              />
              <MiniTile
                face={FACE_OWL}
                state={
                  owlsWin.cleared || owlsWin.inTray
                    ? owlsWin.isMatching
                      ? 'matching'
                      : 'gone'
                    : lotusWin.cleared
                      ? 'glow'
                      : 'normal'
                }
                touch={owlsWin.tile1Touch}
              />
              <MiniTile
                face={FACE_OWL}
                state={
                  owlsWin.cleared
                    ? 'gone'
                    : owlsWin.isMatching
                      ? 'matching'
                      : lotusWin.cleared
                        ? 'glow'
                        : 'normal'
                }
                touch={owlsWin.tile2Touch}
              />
              <MiniTile
                face={FACE_LOTUS}
                state={
                  lotusWin.cleared
                    ? 'gone'
                    : lotusWin.isMatching
                      ? 'matching'
                      : 'glow'
                }
                touch={lotusWin.tile2Touch}
              />
            </div>
          </div>
        );
      }
    }
  };

  return (
    <div className="w-full space-y-2">
      {/* Multi-clip switcher */}
      {clips.length > 1 && (
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#071D14] border border-white/10">
          {clips.map((c, idx) => {
            const active = idx === activeClipIndex;
            const label = c.id === 'METHOD' ? t.guideClipMethodTab : t.guideClipDiffTab;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectClip(idx)}
                className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap truncate ${
                  active
                    ? 'bg-[#174A34] text-[#FDE047] shadow-sm'
                    : 'text-[#9EC5B0] hover:text-[#FDFBF4]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      {/* Interactive Step-by-Step Visual Demo Player */}
      <div
        onClick={() => {
          if (stepFinished) {
            setStepElapsedMs(0);
            setIsPlaying(true);
          } else {
            setIsPlaying((p) => !p);
          }
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (stepFinished) {
              setStepElapsedMs(0);
              setIsPlaying(true);
            } else {
              setIsPlaying((p) => !p);
            }
          }
        }}
        className="relative w-full rounded-2xl border border-[#F5C451]/35 p-3 overflow-hidden cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451]"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, #0F4B33 0%, #07261A 74%, #04170F 100%)',
        }}
      >
        {/* Top bar + clickable 1·2·3 step jump pills */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1">
            {([0, 1, 2] as const).map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  jumpToStep(idx);
                }}
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors border ${
                  activeStepIdx === idx
                    ? 'bg-[#F5C451] text-[#09291B] border-[#FDE047] shadow-sm'
                    : idx < activeStepIdx
                      ? 'bg-[#174A34]/85 text-[#8CE0B8] border-[#34D399]/35 hover:bg-[#174A34]'
                      : 'bg-black/30 text-[#B8D7C6] border-white/10 hover:bg-black/45'
                }`}
              >
                {stepLabels[idx]}
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-mono-tabular text-[#F5C451] shrink-0">
            {isPlaying ? (
              <Pause className="w-3 h-3" />
            ) : stepFinished ? (
              <RotateCcw className="w-3 h-3" />
            ) : (
              <Play className="w-3 h-3 fill-current" />
            )}
          </span>
        </div>

        {activeClip?.id === 'METHOD' && activeClip.stagePlan
          ? renderMethodFrame(activeClip.stagePlan)
          : activeClip?.difficulty
            ? renderDifficultyFrame(activeClip.difficulty)
            : null}

        {/* Clear 1-line synced explanation (no timer below) */}
        <div className="mt-2 rounded-xl bg-black/50 border border-white/10 px-3 py-2 text-center min-h-[42px] flex items-center justify-center">
          <p className="text-xs text-[#F4EFE4] leading-snug font-medium">{caption}</p>
        </div>
      </div>
    </div>
  );
};

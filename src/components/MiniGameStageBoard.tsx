import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { formatLocalizedNumber, Language, Translations } from '../data/i18n.ts';
import {
  AnyMiniGamePuzzle,
  canSlideTile,
  getSlidingDirectionToBlank,
  isTripleTileFree,
  MemorySanctuaryPuzzle,
  PatternMatrixPuzzle,
  QuickSortPuzzle,
  SequenceLinkPuzzle,
  SlidingMosaicPuzzle,
  TripleMatchPuzzle,
} from '../engine/minigames.ts';
import { TileArtwork } from './TileArtwork.tsx';

interface MiniGameStageBoardProps {
  t: Translations;
  lang: Language;
  puzzle: AnyMiniGamePuzzle;
  reducedMotion: boolean;
  hintActive: boolean;
  hintTargetTileId?: string | null; // PATTERN_MATRIX answer id
  hintSlideIndex?: number | null; // SLIDING_MOSAIC optimal tile index
  hintMemoryIndices?: [number, number] | null; // MEMORY_SANCTUARY matching pair
  hintTripleTileId?: string | null; // TRIPLE_MATCH optimal free tile id
  hintSequenceIndex?: number | null; // SEQUENCE_LINK next required card index
  hintQuickSortCategoryId?: string | null; // QUICK_SORT correct family basket id
  lastLandedHomeVal?: number | null; // Brief emerald burst when tile hits its home slot
  lastWrongChoiceId?: string | null;
  lastMatchedMemoryIndices?: [number, number] | null;
  lastClearedTripleFaceId?: string | null;
  lastSequenceOutcome?: 'STEP_OK' | 'ROUND_CLEARED' | 'MISTAKE' | null;
  lastSequenceTapIdx?: number | null;
  lastQuickSortWrongCatId?: string | null;
  stageDealKey: string;
  onAnswerPattern: (faceId: string) => void;
  onSlideTile: (index: number) => void;
  onFlipMemoryCard: (index: number) => void;
  onPickTripleTile: (tileId: string) => void;
  onUndoTripleMove: () => void;
  onTapSequenceTile: (index: number) => void;
  onSortQuickTile: (categoryId: string) => void;
}

const IVORY_TILE_SHADOW =
  'inset 0 1px 0 #ffffff, 3px 3px 0 #C8D6DC, 5px 5px 0 #467482, 0 10px 22px rgba(2,18,11,0.48)';
const IVORY_TILE_HOME_SHADOW =
  'inset 0 1px 0 #ffffff, 3px 3px 0 #86EFAC, 5px 5px 0 #0F766E, 0 10px 24px rgba(16,185,129,0.34)';
const IVORY_TILE_HINT_SHADOW =
  'inset 0 1px 0 #ffffff, 3px 3px 0 #FDE68A, 5px 5px 0 #B45309, 0 0 26px rgba(250,204,21,0.58)';

const SparkleBurst: React.FC<{ color?: string }> = ({ color = '#FDE047' }) => {
  const angles = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center z-30"
    >
      <motion.div
        initial={{ scale: 0.35, opacity: 0.95 }}
        animate={{ scale: 1.55, opacity: 0 }}
        transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
        className="w-full h-full rounded-2xl border-2"
        style={{ borderColor: color }}
      />
      {angles.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const tx = Math.cos(rad) * 34;
        const ty = Math.sin(rad) * 34;
        return (
          <motion.span
            key={deg}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: tx, y: ty, scale: 0.15, opacity: 0 }}
            transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
            className="absolute w-1.5 h-1.5 rounded-full"
            style={{
              backgroundColor: color,
              boxShadow: `0 0 8px ${color}`,
            }}
          />
        );
      })}
    </div>
  );
};

export const MiniGameStageBoard: React.FC<MiniGameStageBoardProps> = ({
  t,
  lang,
  puzzle,
  reducedMotion,
  hintActive,
  hintTargetTileId = null,
  hintSlideIndex = null,
  hintMemoryIndices = null,
  hintTripleTileId = null,
  hintSequenceIndex = null,
  hintQuickSortCategoryId = null,
  lastLandedHomeVal = null,
  lastWrongChoiceId = null,
  lastMatchedMemoryIndices = null,
  lastClearedTripleFaceId = null,
  lastSequenceOutcome = null,
  lastSequenceTapIdx = null,
  lastQuickSortWrongCatId = null,
  stageDealKey,
  onAnswerPattern,
  onSlideTile,
  onFlipMemoryCard,
  onPickTripleTile,
  onUndoTripleMove,
  onTapSequenceTile,
  onSortQuickTile,
}) => {
  // Brief face-up peek wave when a Memory Sanctuary stage deals in
  const [memoryPeeking, setMemoryPeeking] = useState(
    puzzle.mode === 'MEMORY_SANCTUARY'
  );

  useEffect(() => {
    if (puzzle.mode !== 'MEMORY_SANCTUARY') {
      setMemoryPeeking(false);
      return;
    }
    setMemoryPeeking(true);
    const timer = window.setTimeout(() => {
      setMemoryPeeking(false);
    }, reducedMotion ? 550 : 1200);
    return () => window.clearTimeout(timer);
  }, [puzzle.mode, puzzle.puzzleId, stageDealKey, reducedMotion]);

  if (puzzle.mode === 'PATTERN_MATRIX') {
    return (
      <PatternMatrixBoard
        t={t}
        lang={lang}
        puzzle={puzzle}
        reducedMotion={reducedMotion}
        hintActive={hintActive}
        hintTargetTileId={hintTargetTileId}
        lastWrongChoiceId={lastWrongChoiceId}
        stageDealKey={stageDealKey}
        onAnswer={onAnswerPattern}
      />
    );
  }

  if (puzzle.mode === 'SLIDING_MOSAIC') {
    return (
      <SlidingMosaicBoard
        t={t}
        lang={lang}
        puzzle={puzzle}
        reducedMotion={reducedMotion}
        hintActive={hintActive}
        hintSlideIndex={hintSlideIndex}
        lastLandedHomeVal={lastLandedHomeVal}
        stageDealKey={stageDealKey}
        onSlide={onSlideTile}
      />
    );
  }

  if (puzzle.mode === 'TRIPLE_MATCH') {
    return (
      <TripleMatchBoard
        lang={lang}
        puzzle={puzzle}
        reducedMotion={reducedMotion}
        hintActive={hintActive}
        hintTripleTileId={hintTripleTileId}
        lastClearedTripleFaceId={lastClearedTripleFaceId}
        stageDealKey={stageDealKey}
        onPick={onPickTripleTile}
        onUndo={onUndoTripleMove}
      />
    );
  }

  if (puzzle.mode === 'SEQUENCE_LINK') {
    return (
      <SequenceLinkBoard
        lang={lang}
        puzzle={puzzle}
        reducedMotion={reducedMotion}
        hintActive={hintActive}
        hintSequenceIndex={hintSequenceIndex}
        lastSequenceOutcome={lastSequenceOutcome}
        lastSequenceTapIdx={lastSequenceTapIdx}
        stageDealKey={stageDealKey}
        onTap={onTapSequenceTile}
      />
    );
  }

  if (puzzle.mode === 'QUICK_SORT') {
    return (
      <QuickSortBoard
        lang={lang}
        puzzle={puzzle}
        reducedMotion={reducedMotion}
        hintActive={hintActive}
        hintCategoryId={hintQuickSortCategoryId}
        lastWrongCategoryId={lastQuickSortWrongCatId}
        stageDealKey={stageDealKey}
        onSort={onSortQuickTile}
      />
    );
  }

  return (
    <MemorySanctuaryBoard
      t={t}
      lang={lang}
      puzzle={puzzle}
      reducedMotion={reducedMotion}
      peeking={memoryPeeking}
      hintActive={hintActive}
      hintMemoryIndices={hintMemoryIndices}
      lastMatchedMemoryIndices={lastMatchedMemoryIndices}
      stageDealKey={stageDealKey}
      onFlip={onFlipMemoryCard}
    />
  );
};

/* -------------------------------------------------------------------------- */
/* 1. PATTERN MATRIX — Smooth Deal + Burst Match + Recoil Shake               */
/* -------------------------------------------------------------------------- */
const PatternMatrixBoard: React.FC<{
  t: Translations;
  lang: Language;
  puzzle: PatternMatrixPuzzle;
  reducedMotion: boolean;
  hintActive: boolean;
  hintTargetTileId: string | null;
  lastWrongChoiceId: string | null;
  stageDealKey: string;
  onAnswer: (faceId: string) => void;
}> = ({
  t,
  lang,
  puzzle,
  reducedMotion,
  hintActive,
  hintTargetTileId,
  lastWrongChoiceId,
  stageDealKey,
  onAnswer,
}) => {
  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center gap-5 sm:gap-6 px-4 py-2 select-none">
      {/* Rule hint line — clean unboxed typography */}
      <p className="text-xs sm:text-sm text-[#D7EDE2]/90 text-center max-w-sm leading-snug drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]">
        {lang === 'ar' ? puzzle.ruleAr : puzzle.ruleEn}
      </p>

      {/* 3x3 Harmony Grid directly on the stage */}
      <div
        key={`pm-grid-${stageDealKey}`}
        className="grid grid-cols-3 gap-2.5 sm:gap-3.5 w-full max-w-[300px] sm:max-w-[336px]"
      >
        {puzzle.grid.map((cell, idx) => {
          const isMissing = cell === null;
          const isSolvedSlot = puzzle.solved && idx === puzzle.missingIndex;
          return (
            <motion.div
              key={`pm-cell-${idx}`}
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, scale: 0.78, y: 18 }
              }
              animate={
                puzzle.solved && !reducedMotion
                  ? {
                      opacity: 1,
                      scale: [1, 1.09, 1],
                      y: 0,
                    }
                  : { opacity: 1, scale: 1, y: 0 }
              }
              transition={
                puzzle.solved
                  ? { duration: 0.5, delay: idx * 0.045, ease: [0.22, 1, 0.36, 1] }
                  : {
                      type: 'spring',
                      stiffness: 380,
                      damping: 26,
                      delay: idx * 0.035,
                    }
              }
              className={`relative aspect-square rounded-[13px] flex items-center justify-center p-1.5 ${
                isMissing
                  ? 'border-2 border-dashed border-[#F5C451]/80 bg-[#041F17]/50 shadow-[inset_0_0_24px_rgba(245,196,81,0.12)]'
                  : 'bg-gradient-to-b from-white via-[#F9FBFA] to-[#EDF2F1] border border-[#E2EAEB]'
              }`}
              style={{
                boxShadow: isMissing
                  ? undefined
                  : isSolvedSlot
                    ? IVORY_TILE_HOME_SHADOW
                    : IVORY_TILE_SHADOW,
              }}
            >
              {isMissing ? (
                <motion.div
                  animate={
                    reducedMotion
                      ? undefined
                      : { scale: [0.96, 1.08, 0.96], opacity: [0.7, 1, 0.7] }
                  }
                  transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
                  className="text-[#FDE047] flex flex-col items-center justify-center gap-0.5"
                >
                  <HelpCircle className="w-8 h-8 sm:w-9 sm:h-9" />
                </motion.div>
              ) : (
                <motion.div
                  initial={
                    isSolvedSlot && !reducedMotion
                      ? { scale: 0.3, rotate: -14, opacity: 0 }
                      : false
                  }
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                  className="w-[88%] h-[88%]"
                >
                  <TileArtwork face={cell} inkPrimary="#111827" />
                </motion.div>
              )}

              {isSolvedSlot && !reducedMotion && <SparkleBurst color="#FDE047" />}
            </motion.div>
          );
        })}
      </div>

      {/* 4 Answer Choices */}
      <div className="w-full max-w-[348px] sm:max-w-[388px] space-y-2 pt-1">
        <div className="text-[11px] font-medium text-[#B9E2CE]/85 text-center">
          {t.miniGameModeMatrixHint}
        </div>
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
          {puzzle.options.map((option, optIdx) => {
            const isWrong = puzzle.wrongChoiceIds.includes(option.id);
            const isShaking = lastWrongChoiceId === option.id;
            const isHinted = hintActive && hintTargetTileId === option.id && !puzzle.solved;
            const isCorrectSolved =
              puzzle.solved && option.id === puzzle.answerFace.id;

            return (
              <motion.button
                key={`pm-opt-${puzzle.puzzleId}-${option.id}`}
                type="button"
                disabled={isWrong || puzzle.solved}
                onClick={() => onAnswer(option.id)}
                initial={
                  reducedMotion ? false : { opacity: 0, y: 16, scale: 0.88 }
                }
                animate={
                  isShaking && !reducedMotion
                    ? { opacity: 0.45, x: [0, -8, 8, -5, 5, 0], y: 0, scale: 0.96 }
                    : isCorrectSolved
                      ? { opacity: 1, y: -4, scale: 1.06 }
                      : isHinted && !reducedMotion
                        ? { opacity: 1, y: [0, -4, 0], scale: [1, 1.05, 1] }
                        : { opacity: isWrong ? 0.36 : 1, x: 0, y: 0, scale: 1 }
                }
                whileHover={
                  !isWrong && !puzzle.solved && !reducedMotion
                    ? { y: -4, scale: 1.04 }
                    : undefined
                }
                whileTap={
                  !isWrong && !puzzle.solved && !reducedMotion
                    ? { scale: 0.94, y: 1 }
                    : undefined
                }
                transition={
                  isHinted && !reducedMotion
                    ? { duration: 1.2, repeat: Infinity, ease: 'easeInOut' }
                    : isShaking
                      ? { duration: 0.38 }
                      : {
                          type: 'spring',
                          stiffness: 420,
                          damping: 26,
                          delay: reducedMotion ? 0 : 0.14 + optIdx * 0.04,
                        }
                }
                className={`relative aspect-square rounded-[13px] bg-gradient-to-b from-white via-[#F9FBFA] to-[#EDF2F1] border p-1.5 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451] ${
                  isCorrectSolved
                    ? 'border-[#34D399] ring-2 ring-[#34D399]'
                    : isHinted
                      ? 'border-[#F5C451] ring-2 ring-[#FDE047]'
                      : isWrong
                        ? 'border-[#EF4444]/60 grayscale'
                        : 'border-[#E2EAEB] cursor-pointer'
                }`}
                style={{
                  boxShadow: isCorrectSolved
                    ? IVORY_TILE_HOME_SHADOW
                    : isHinted
                      ? IVORY_TILE_HINT_SHADOW
                      : IVORY_TILE_SHADOW,
                }}
              >
                <div className="w-[86%] h-[86%]">
                  <TileArtwork face={option} inkPrimary="#111827" />
                </div>
                {isCorrectSolved && (
                  <span className="absolute -top-1.5 -end-1.5 w-5 h-5 rounded-full bg-[#10B981] text-white inline-flex items-center justify-center shadow">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. SLIDING MOSAIC — Ultra-Clear 3x3 + Target Guide + Physical Glide        */
/* -------------------------------------------------------------------------- */
const SlidingMosaicBoard: React.FC<{
  t: Translations;
  lang: Language;
  puzzle: SlidingMosaicPuzzle;
  reducedMotion: boolean;
  hintActive: boolean;
  hintSlideIndex: number | null;
  lastLandedHomeVal: number | null;
  stageDealKey: string;
  onSlide: (index: number) => void;
}> = ({
  t,
  lang,
  puzzle,
  reducedMotion,
  hintActive,
  hintSlideIndex,
  lastLandedHomeVal,
  stageDealKey,
  onSlide,
}) => {
  const blankIdx = puzzle.cells.indexOf(null);
  const homeCount = puzzle.cells.reduce<number>(
    (acc, val, idx) => (val !== null && val === idx ? acc + 1 : acc),
    0
  );

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center gap-3.5 sm:gap-4 px-4 py-1 select-none">
      {/* Compact Always-Visible Target Order Guide (1–8 miniature map) */}
      <div className="flex items-center gap-3 sm:gap-4 px-3.5 py-2 rounded-2xl bg-[#06241B]/92 border border-white/15 shadow-lg">
        <div className="flex flex-col gap-0.5 text-start min-w-0">
          <span className="text-[11px] font-semibold text-[#FDE68A]">
            {t.miniGameTargetOrder}
          </span>
          <span className="text-[11px] text-[#B9E2CE]/90 font-mono-tabular tabular-nums">
            {formatLocalizedNumber(homeCount, lang)}/{formatLocalizedNumber(puzzle.targetOrder.length, lang)}{' '}
            {lang === 'ar' ? 'في مكانها' : 'in place'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1 w-[82px] sm:w-[90px] shrink-0">
          {Array.from({ length: 9 }, (_, slotIdx) => {
            if (slotIdx === 8) {
              return (
                <div
                  key={`guide-blank`}
                  className="aspect-square rounded-[4px] border border-dashed border-white/25 bg-black/25"
                />
              );
            }
            const face = puzzle.targetOrder[slotIdx];
            const alreadyPlaced = puzzle.cells[slotIdx] === slotIdx;
            return (
              <div
                key={`guide-${slotIdx}`}
                className={`relative aspect-square rounded-[4px] bg-gradient-to-b from-white to-[#ECF2F1] p-0.5 flex items-center justify-center border transition-all ${
                  alreadyPlaced
                    ? 'border-[#34D399] ring-1 ring-[#34D399]/70'
                    : 'border-white/50 opacity-85'
                }`}
              >
                <div className="w-full h-full">
                  <TileArtwork face={face} inkPrimary="#111827" />
                </div>
                <span
                  className={`absolute -top-1 -start-1 min-w-[12px] h-[12px] px-0.5 rounded-full text-[8px] font-bold leading-none inline-flex items-center justify-center font-mono-tabular ${
                    alreadyPlaced
                      ? 'bg-[#10B981] text-white'
                      : 'bg-[#082B20] text-[#FDE68A]'
                  }`}
                >
                  {formatLocalizedNumber(slotIdx + 1, lang)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main 3x3 Sliding Grid directly on stage */}
      <div
        key={`sm-grid-${stageDealKey}`}
        className="relative grid grid-cols-3 gap-2.5 sm:gap-3 w-full max-w-[312px] sm:max-w-[348px] p-2.5 sm:p-3 rounded-2xl bg-[#041D16]/45 border border-white/15 shadow-[inset_0_4px_18px_rgba(0,0,0,0.35)]"
      >
        {puzzle.cells.map((tileVal, cellIdx) => {
          if (tileVal === null) {
            return (
              <div
                key="blank-slot"
                aria-hidden="true"
                className="aspect-square rounded-[13px] border-2 border-dashed border-[#F5C451]/35 bg-black/22 flex items-center justify-center"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#F5C451]/25" />
              </div>
            );
          }

          const face = puzzle.targetOrder[tileVal];
          const isHome = tileVal === cellIdx;
          const isMovable = !puzzle.solved && canSlideTile(puzzle.cells, puzzle.size, cellIdx);
          const direction = isMovable
            ? getSlidingDirectionToBlank(cellIdx, blankIdx, puzzle.size)
            : null;
          const isHinted = hintActive && hintSlideIndex === cellIdx && !puzzle.solved;
          const justLandedHome = lastLandedHomeVal === tileVal;

          const DirectionIcon =
            direction === 'UP'
              ? ArrowUp
              : direction === 'DOWN'
                ? ArrowDown
                : direction === 'LEFT'
                  ? ArrowLeft
                  : direction === 'RIGHT'
                    ? ArrowRight
                    : null;

          return (
            <motion.button
              key={`slide-tile-${tileVal}`}
              type="button"
              layout
              disabled={!isMovable}
              onClick={() => onSlide(cellIdx)}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : puzzle.solved
                    ? {
                        layout: { type: 'spring', stiffness: 460, damping: 32, mass: 0.72 },
                        scale: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                      }
                    : isHinted
                      ? {
                          layout: { type: 'spring', stiffness: 460, damping: 32, mass: 0.72 },
                          scale: { duration: 1.1, repeat: Infinity, ease: 'easeInOut' },
                        }
                      : {
                          layout: { type: 'spring', stiffness: 460, damping: 32, mass: 0.72 },
                          scale: { type: 'spring', stiffness: 450, damping: 24 },
                        }
              }
              animate={
                puzzle.solved && !reducedMotion
                  ? { scale: [1, 1.08, 1] }
                  : isHinted && !reducedMotion
                    ? { scale: [1, 1.05, 1] }
                    : { scale: 1 }
              }
              whileTap={
                isMovable && !reducedMotion ? { scale: 0.94 } : undefined
              }
              className={`relative aspect-square rounded-[13px] bg-gradient-to-b from-white via-[#F9FBFA] to-[#EDF2F1] border p-2 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451] ${
                isHinted
                  ? 'border-[#FDE047] ring-2 ring-[#FDE047] z-20 cursor-pointer'
                  : isHome
                    ? 'border-[#34D399]/90 ring-1 ring-[#34D399]/60'
                    : isMovable
                      ? 'border-[#F5C451]/75 cursor-pointer hover:brightness-[1.03]'
                      : 'border-[#E2EAEB] opacity-92 cursor-default'
              }`}
              style={{
                boxShadow: isHinted
                  ? IVORY_TILE_HINT_SHADOW
                  : isHome
                    ? IVORY_TILE_HOME_SHADOW
                    : IVORY_TILE_SHADOW,
              }}
            >
              {/* Target number badge (1–8) */}
              <span
                className={`absolute top-1.5 start-1.5 min-w-[20px] h-[20px] px-1 rounded-full text-[11px] font-bold font-mono-tabular inline-flex items-center justify-center shadow-sm ${
                  isHome
                    ? 'bg-[#10B981] text-white'
                    : 'bg-[#082B20]/90 text-[#FDE68A]'
                }`}
              >
                {formatLocalizedNumber(tileVal + 1, lang)}
              </span>

              {/* Correct slot check badge */}
              {isHome && (
                <span className="absolute top-1.5 end-1.5 w-4 h-4 rounded-full bg-[#10B981] text-white inline-flex items-center justify-center shadow-sm">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              )}

              {/* Subtle directional arrow toward the empty slot on movable tiles */}
              {DirectionIcon && !puzzle.solved && (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-1 end-1 w-5 h-5 rounded-full inline-flex items-center justify-center shadow-sm ${
                    isHinted
                      ? 'bg-[#F5C451] text-[#08241C] animate-bounce'
                      : 'bg-[#09382E]/80 text-[#FDE68A]'
                  }`}
                >
                  <DirectionIcon className="w-3 h-3 stroke-[2.8]" />
                </span>
              )}

              <div className="w-[78%] h-[78%]">
                <TileArtwork face={face} inkPrimary="#111827" />
              </div>

              {(justLandedHome || puzzle.solved) && !reducedMotion && (
                <SparkleBurst color={puzzle.solved ? '#FDE047' : '#34D399'} />
              )}
            </motion.button>
          );
        })}
      </div>

      <p className="text-[11px] sm:text-xs text-[#D7EDE2]/85 text-center max-w-xs leading-snug">
        {lang === 'ar'
          ? 'اضغط على أي بلاطة ذات سهم ذهبي لتحريكها نحو الفراغ حتى تطابق الترتيب 1–8.'
          : 'Tap any tile with a golden arrow to glide it into the empty slot until 1–8 match.'}
      </p>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. MEMORY SANCTUARY — True 3D Flip + Peek Wave + Golden Match Burst        */
/* -------------------------------------------------------------------------- */
const MemorySanctuaryBoard: React.FC<{
  t: Translations;
  lang: Language;
  puzzle: MemorySanctuaryPuzzle;
  reducedMotion: boolean;
  peeking: boolean;
  hintActive: boolean;
  hintMemoryIndices: [number, number] | null;
  lastMatchedMemoryIndices: [number, number] | null;
  stageDealKey: string;
  onFlip: (index: number) => void;
}> = ({
  t,
  lang,
  puzzle,
  reducedMotion,
  peeking,
  hintActive,
  hintMemoryIndices,
  lastMatchedMemoryIndices,
  stageDealKey,
  onFlip,
}) => {
  const matchedPairs = puzzle.cards.filter((c) => c.matched).length / 2;
  const totalPairs = puzzle.cards.length / 2;

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center gap-3.5 sm:gap-4 px-4 py-1 select-none">
      {/* Subtle peek / pair cue */}
      <AnimatePresence mode="wait">
        {peeking ? (
          <motion.div
            key="peek-msg"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="text-xs font-semibold text-[#FDE047] inline-flex items-center gap-1.5 drop-shadow"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {lang === 'ar'
                ? 'تذكّر أماكن الأزواج...'
                : 'Memorize the matching pairs...'}
            </span>
          </motion.div>
        ) : (
          <motion.div
            key="progress-msg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs text-[#D7EDE2]/88 font-mono-tabular tabular-nums"
          >
            {t.miniGameModeMemoryHint} · {formatLocalizedNumber(matchedPairs, lang)}/
            {formatLocalizedNumber(totalPairs, lang)}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4x3 or 4x4 3D flipping card grid directly on stage */}
      <div
        key={`ms-grid-${stageDealKey}`}
        className={`grid grid-cols-4 gap-2.5 sm:gap-3 w-full ${
          puzzle.rows === 4 ? 'max-w-[336px] sm:max-w-[376px]' : 'max-w-[348px] sm:max-w-[396px]'
        }`}
        style={{ perspective: '950px' }}
      >
        {puzzle.cards.map((card, idx) => {
          const isOpen =
            peeking || card.matched || puzzle.openIndices.includes(idx);
          const isMismatch = Boolean(
            puzzle.mismatchPair &&
              (puzzle.mismatchPair[0] === idx || puzzle.mismatchPair[1] === idx)
          );
          const isJustMatched = Boolean(
            lastMatchedMemoryIndices &&
              (lastMatchedMemoryIndices[0] === idx ||
                lastMatchedMemoryIndices[1] === idx)
          );
          const isHinted = Boolean(
            hintActive &&
              hintMemoryIndices &&
              !card.matched &&
              (hintMemoryIndices[0] === idx || hintMemoryIndices[1] === idx)
          );

          return (
            <motion.button
              key={card.cardId}
              type="button"
              disabled={peeking || card.matched || puzzle.solved}
              onClick={() => onFlip(idx)}
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, scale: 0.78, y: 16 }
              }
              animate={
                isMismatch && !reducedMotion
                  ? { opacity: 1, scale: 0.96, y: 0, x: [0, -6, 6, -4, 4, 0] }
                  : isJustMatched && !reducedMotion
                    ? { opacity: 1, scale: [1, 1.12, 1], y: [0, -6, 0], x: 0 }
                    : isHinted && !reducedMotion
                      ? { opacity: 1, scale: [1, 1.05, 1], y: 0, x: 0 }
                      : { opacity: 1, scale: 1, y: 0, x: 0 }
              }
              whileHover={
                !peeking && !card.matched && !puzzle.solved && !reducedMotion
                  ? { y: -3, scale: 1.03 }
                  : undefined
              }
              whileTap={
                !peeking && !card.matched && !puzzle.solved && !reducedMotion
                  ? { scale: 0.95 }
                  : undefined
              }
              transition={
                isMismatch
                  ? { duration: 0.36 }
                  : isJustMatched && !reducedMotion
                    ? { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
                    : isHinted && !reducedMotion
                      ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
                      : {
                          type: 'spring',
                          stiffness: 380,
                          damping: 26,
                          delay: reducedMotion ? 0 : idx * 0.028,
                        }
              }
              className="relative aspect-[4/4.5] rounded-[13px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451]"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <motion.div
                animate={{ rotateY: isOpen ? 180 : 0 }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 320, damping: 26, mass: 0.8 }
                }
                className="relative w-full h-full"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* BACK FACE (Face-Down Emerald & Gold Engraved Mahjong Tile) */}
                <div
                  className={`absolute inset-0 rounded-[13px] bg-gradient-to-br from-[#14654B] via-[#0D4A37] to-[#062B20] border flex items-center justify-center ${
                    isHinted
                      ? 'border-[#FDE047] ring-2 ring-[#FDE047]'
                      : 'border-[#F5C451]/45'
                  }`}
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    boxShadow: isHinted
                      ? IVORY_TILE_HINT_SHADOW
                      : 'inset 0 1px 0 rgba(255,255,255,0.22), 3px 3px 0 #0A3327, 5px 5px 0 #041A13, 0 10px 20px rgba(0,0,0,0.42)',
                  }}
                >
                  <div className="w-[74%] h-[78%] rounded-[9px] border border-[#F5C451]/35 bg-[#093829]/55 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-[#F5C451]/70" />
                  </div>
                </div>

                {/* FRONT FACE (Revealed Ivory Tile) */}
                <div
                  className={`absolute inset-0 rounded-[13px] bg-gradient-to-b from-white via-[#F9FBFA] to-[#EDF2F1] border p-1.5 flex items-center justify-center ${
                    card.matched
                      ? 'border-[#34D399] ring-2 ring-[#34D399]/75'
                      : isMismatch
                        ? 'border-[#EF4444] ring-2 ring-[#EF4444]'
                        : isHinted
                          ? 'border-[#FDE047] ring-2 ring-[#FDE047]'
                          : 'border-[#E2EAEB]'
                  }`}
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                    boxShadow: card.matched
                      ? IVORY_TILE_HOME_SHADOW
                      : isHinted
                        ? IVORY_TILE_HINT_SHADOW
                        : IVORY_TILE_SHADOW,
                  }}
                >
                  <div className="w-[86%] h-[86%]">
                    <TileArtwork face={card.face} inkPrimary="#111827" />
                  </div>
                  {card.matched && (
                    <span className="absolute top-1 end-1 w-4 h-4 rounded-full bg-[#10B981] text-white inline-flex items-center justify-center shadow">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>
              </motion.div>

              {(isJustMatched || (puzzle.solved && !peeking)) && !reducedMotion && (
                <SparkleBurst color="#FDE047" />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. TRIPLE MATCH — Layered 3-of-a-Kind Zen Stack + 7-Slot Collection Tray   */
/* -------------------------------------------------------------------------- */
const TripleMatchBoard: React.FC<{
  lang: Language;
  puzzle: TripleMatchPuzzle;
  reducedMotion: boolean;
  hintActive: boolean;
  hintTripleTileId: string | null;
  lastClearedTripleFaceId: string | null;
  stageDealKey: string;
  onPick: (tileId: string) => void;
  onUndo: () => void;
}> = ({
  lang,
  puzzle,
  reducedMotion,
  hintActive,
  hintTripleTileId,
  lastClearedTripleFaceId,
  stageDealKey,
  onPick,
  onUndo,
}) => {
  const isAr = lang === 'ar';
  const cellW = 68;
  const cellH = 80;
  const boardW = puzzle.cols * cellW;
  const boardH = puzzle.rows * cellH;
  const visibleTiles = puzzle.boardTiles
    .filter((t) => !t.removed)
    .sort((a, b) => a.z - b.z || a.row - b.row || a.col - b.col);

  // Detect matching groups already waiting in the tray (matches pickTripleTile engine rule)
  const trayCounts = new Map<string, number>();
  for (const t of puzzle.tray) {
    trayCounts.set(t.face.matchGroup, (trayCounts.get(t.face.matchGroup) ?? 0) + 1);
  }

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-between gap-3 px-3 py-2 select-none">
      {/* Objective & Triplet Progress */}
      <div className="text-center space-y-0.5">
        <p className="text-xs sm:text-sm font-semibold text-[#FDE68A]">
          {isAr
            ? 'اجمع 3 بلاطات متطابقة في الصينية لإزالتها معاً'
            : 'Match 3 identical tiles in the tray to clear them'}
        </p>
        <p className="text-[11px] text-[#C8E8D8] font-mono-tabular tabular-nums">
          {formatLocalizedNumber(puzzle.clearedTriples, lang)}/
          {formatLocalizedNumber(puzzle.totalTriples, lang)}{' '}
          {isAr ? 'مجموعات مكتملة' : 'triplets cleared'}
        </p>
      </div>

      {/* Layered Tile Stack */}
      <div className="relative flex-1 w-full flex items-center justify-center min-h-[250px] overflow-visible">
        <div
          key={`tm-board-${stageDealKey}`}
          className="relative shrink-0"
          style={{
            width: `${boardW}px`,
            height: `${boardH}px`,
          }}
        >
          <AnimatePresence>
            {visibleTiles.map((tile, orderIdx) => {
              const isFree = isTripleTileFree(puzzle, tile.id);
              const isHinted = hintActive && hintTripleTileId === tile.id && isFree;
              const isPairMatchReady = isFree && (trayCounts.get(tile.face.matchGroup) ?? 0) >= 2;
              const leftPx = tile.col * cellW + 4;
              const topPx = tile.row * cellH + 4 - tile.z * 7;

              return (
                <motion.button
                  key={tile.id}
                  type="button"
                  disabled={!isFree || puzzle.solved || puzzle.trayOverflow}
                  onClick={() => onPick(tile.id)}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0.01, scale: 0.78, y: -14 - tile.z * 6 }
                  }
                  animate={{
                    opacity: isFree ? 1 : 0.74,
                    scale: isHinted ? 1.05 : isPairMatchReady ? 1.03 : 1,
                    y: isHinted ? -3 : isPairMatchReady ? -1 : 0,
                  }}
                  exit={
                    reducedMotion
                      ? { opacity: 0, transition: { duration: 0.1 } }
                      : {
                          opacity: 0,
                          y: 88,
                          scale: 0.58,
                          rotate: (orderIdx % 2 === 0 ? 1 : -1) * 8,
                          transition: { duration: 0.2, ease: [0.32, 0.72, 0, 1] },
                        }
                  }
                  whileHover={
                    isFree && !puzzle.trayOverflow && !reducedMotion
                      ? { y: -4, scale: 1.05 }
                      : undefined
                  }
                  whileTap={
                    isFree && !puzzle.trayOverflow && !reducedMotion
                      ? { scale: 0.92, y: 2 }
                      : undefined
                  }
                  transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 26,
                  }}
                  style={{
                    left: `${leftPx}px`,
                    top: `${topPx}px`,
                    width: `${cellW - 8}px`,
                    height: `${cellH - 8}px`,
                    zIndex:
                      tile.z * 20 +
                      Math.round(tile.row * 3) +
                      (isHinted ? 60 : isPairMatchReady ? 45 : 0),
                    boxShadow: isHinted
                      ? IVORY_TILE_HINT_SHADOW
                      : isPairMatchReady
                        ? IVORY_TILE_HOME_SHADOW
                        : isFree
                          ? IVORY_TILE_SHADOW
                          : 'inset 0 1px 0 rgba(255,255,255,0.45), 2px 3px 0 #283A3E, 0 6px 12px rgba(0,0,0,0.4)',
                  }}
                  className={`absolute rounded-[12px] p-1.5 flex items-center justify-center border transition-[filter,background-color] ${
                    isHinted
                      ? 'bg-gradient-to-b from-[#FFFBEB] via-[#FEF3C7] to-[#FDE68A] border-[#F59E0B] ring-2 ring-[#FDE047] cursor-pointer'
                      : isPairMatchReady
                        ? 'bg-gradient-to-b from-[#ECFDF5] via-white to-[#D1FAE5] border-[#34D399] ring-2 ring-[#34D399]/80 cursor-pointer'
                        : isFree
                          ? 'bg-gradient-to-b from-white via-[#F9FBFA] to-[#ECEAE2] border-[#E8DEC8] cursor-pointer'
                          : 'bg-gradient-to-b from-[#BFC8C4] to-[#8C9994] border-[#667570] brightness-[0.76] cursor-not-allowed'
                  }`}
                >
                  {(isHinted || isPairMatchReady) && !reducedMotion && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 rounded-[11px] border-2 animate-pulse ${
                        isHinted ? 'border-[#FDE047]' : 'border-[#34D399]'
                      }`}
                    />
                  )}
                  <div className="w-[88%] h-[88%]">
                    <TileArtwork face={tile.face} inkPrimary="#111827" />
                  </div>
                  {isPairMatchReady && !isHinted && (
                    <span className="absolute -top-1.5 -end-1.5 px-1 h-4 rounded-full bg-[#10B981] text-white text-[9px] font-bold inline-flex items-center justify-center shadow">
                      ×3
                    </span>
                  )}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* 7-Slot Jade & Gold Collection Tray */}
      <div className="w-full max-w-[404px] space-y-2 pb-1">
        <motion.div
          animate={
            lastClearedTripleFaceId && !reducedMotion
              ? { scale: [1, 1.035, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className={`relative w-full rounded-2xl p-2 border shadow-[0_12px_28px_rgba(0,0,0,0.45)] transition-colors ${
            puzzle.trayOverflow
              ? 'bg-[#3F1616]/94 border-[#EF4444]/80'
              : lastClearedTripleFaceId
                ? 'bg-[#0C3D2C]/96 border-[#FDE047]/80'
                : 'bg-[#07261C]/92 border-[#F5C451]/45'
          }`}
        >
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: puzzle.trayLimit }, (_, slotIdx) => {
              const item = puzzle.tray[slotIdx];
              const isPairedInTray = item
                ? (trayCounts.get(item.face.matchGroup) ?? 0) >= 2
                : false;
              return (
                <div
                  key={`tm-slot-${slotIdx}`}
                  className={`relative aspect-[4/4.6] rounded-[9px] flex items-center justify-center p-1 border transition-colors ${
                    item
                      ? isPairedInTray
                        ? 'bg-gradient-to-b from-[#ECFDF5] to-[#D1FAE5] border-[#34D399] shadow-[0_0_12px_rgba(52,211,153,0.42)]'
                        : 'bg-gradient-to-b from-white to-[#EEF1EC] border-[#F5C451]/60 shadow-sm'
                      : 'bg-black/25 border-white/10 border-dashed'
                  }`}
                >
                  {isPairedInTray && item && !reducedMotion && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-[8px] border-2 border-[#34D399] animate-pulse"
                    />
                  )}
                  {item && (
                    <motion.div
                      key={item.id}
                      initial={reducedMotion ? false : { scale: 0.72, y: -14, opacity: 1 }}
                      animate={{ scale: 1, y: 0, opacity: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 460,
                        damping: 26,
                      }}
                      className="relative z-10 w-full h-full flex items-center justify-center"
                    >
                      <TileArtwork face={item.face} inkPrimary="#111827" />
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>

          {lastClearedTripleFaceId && !reducedMotion && (
            <>
              <motion.div
                key={`triple-ring-${puzzle.clearedTriples}`}
                initial={{ opacity: 0.9, scale: 0.85 }}
                animate={{ opacity: 0, scale: 1.18 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-[#FDE047]"
              />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <SparkleBurst color="#FDE047" />
                <motion.span
                  key={`triple-burst-${puzzle.clearedTriples}`}
                  initial={{ opacity: 0, scale: 0.65, y: 6 }}
                  animate={{ opacity: [0, 1, 1, 0], scale: [0.8, 1.18, 1.12, 1.24], y: -34 }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-40 px-3.5 py-1 rounded-full bg-gradient-to-b from-[#FDE047] to-[#D97706] text-[#082418] text-xs font-extrabold shadow-lg"
                >
                  +3 ✦
                </motion.span>
              </div>
            </>
          )}
        </motion.div>

        {puzzle.trayOverflow && (
          <div className="flex items-center justify-center gap-2.5">
            <span className="text-xs font-semibold text-[#FCA5A5]">
              {isAr ? 'امتلأت الصينية!' : 'Tray is full!'}
            </span>
            <button
              type="button"
              onClick={onUndo}
              className="px-3 py-1 rounded-full bg-[#F5C451] text-[#082418] text-xs font-bold cursor-pointer active:scale-95"
            >
              {isAr ? 'تراجع خطوة' : 'Undo Move'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. SEQUENCE LINK — Watch Glowing Order & Tap Back In Exact Harmony         */
/* -------------------------------------------------------------------------- */
const SequenceLinkBoard: React.FC<{
  lang: Language;
  puzzle: SequenceLinkPuzzle;
  reducedMotion: boolean;
  hintActive: boolean;
  hintSequenceIndex: number | null;
  lastSequenceOutcome: 'STEP_OK' | 'ROUND_CLEARED' | 'MISTAKE' | null;
  lastSequenceTapIdx: number | null;
  stageDealKey: string;
  onTap: (index: number) => void;
}> = ({
  lang,
  puzzle,
  reducedMotion,
  hintActive,
  hintSequenceIndex,
  lastSequenceOutcome,
  lastSequenceTapIdx,
  stageDealKey,
  onTap,
}) => {
  const isAr = lang === 'ar';
  const round = puzzle.rounds[puzzle.currentRoundIndex];
  const [replayNonce, setReplayNonce] = useState(0);
  const [activeShowPos, setActiveShowPos] = useState<number | null>(null);
  const [showing, setShowing] = useState(true);

  useEffect(() => {
    if (puzzle.solved || !round) {
      setShowing(false);
      setActiveShowPos(null);
      return;
    }
    setShowing(true);
    setActiveShowPos(null);
    const timers: number[] = [];
    const stepMs = reducedMotion ? 420 : 620;

    round.sequenceIndices.forEach((tileIdx, seqPos) => {
      timers.push(
        window.setTimeout(() => {
          setActiveShowPos(seqPos);
        }, 380 + seqPos * stepMs)
      );
      timers.push(
        window.setTimeout(() => {
          setActiveShowPos((cur) => (cur === seqPos ? null : cur));
        }, 380 + seqPos * stepMs + Math.round(stepMs * 0.68))
      );
    });

    timers.push(
      window.setTimeout(() => {
        setActiveShowPos(null);
        setShowing(false);
      }, 420 + round.sequenceIndices.length * stepMs)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [puzzle.puzzleId, puzzle.currentRoundIndex, stageDealKey, replayNonce, puzzle.solved, reducedMotion]);

  // Replay sequence automatically after a mistake
  useEffect(() => {
    if (lastSequenceOutcome === 'MISTAKE') {
      const id = window.setTimeout(() => setReplayNonce((n) => n + 1), 600);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [lastSequenceOutcome, puzzle.mistakes]);

  if (!round) return null;
  const activeShowTileIdx = activeShowPos !== null ? round.sequenceIndices[activeShowPos] : null;
  const completedStepIndices = new Set(round.sequenceIndices.slice(0, puzzle.stepIndex));

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center gap-4 px-4 py-2 select-none">
      {/* Round + Step Dots */}
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center gap-2">
          {puzzle.rounds.map((_, rIdx) => (
            <span
              key={`sl-r-${rIdx}`}
              className={`h-2 rounded-full transition-all ${
                rIdx < puzzle.currentRoundIndex || puzzle.solved
                  ? 'w-7 bg-[#34D399]'
                  : rIdx === puzzle.currentRoundIndex
                    ? 'w-9 bg-[#F5C451]'
                    : 'w-4 bg-white/20'
              }`}
            />
          ))}
        </div>

        <p className="text-xs sm:text-sm font-semibold text-[#FDFBF4] text-center">
          {showing
            ? isAr
              ? 'راقب الترتيب جيداً...'
              : 'Watch the glowing order...'
            : isAr
              ? `اضغط البلاطات بنفس التسلسل (${formatLocalizedNumber(puzzle.stepIndex, lang)}/${formatLocalizedNumber(round.sequenceIndices.length, lang)})`
              : `Tap tiles in exact order (${formatLocalizedNumber(puzzle.stepIndex, lang)}/${formatLocalizedNumber(round.sequenceIndices.length, lang)})`}
        </p>

        {/* Sequence progress dots */}
        <div className="flex items-center gap-1.5">
          {round.sequenceIndices.map((_, sIdx) => (
            <span
              key={`sl-dot-${sIdx}`}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                sIdx < puzzle.stepIndex || puzzle.solved
                  ? 'bg-[#34D399] scale-110'
                  : activeShowPos === sIdx
                    ? 'bg-[#FDE047] scale-125 shadow-[0_0_8px_#FDE047]'
                    : 'bg-white/25'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Tile Grid */}
      <div
        key={`sl-grid-${stageDealKey}-${puzzle.currentRoundIndex}`}
        className="grid grid-cols-3 gap-3 sm:gap-3.5 w-full max-w-[300px] sm:max-w-[336px]"
      >
        {round.cards.map((face, idx) => {
          const isLit = activeShowTileIdx === idx;
          const isDone = !showing && completedStepIndices.has(idx);
          const isHinted = !showing && hintActive && hintSequenceIndex === idx && !puzzle.solved;
          const isWrongTap =
            lastSequenceOutcome === 'MISTAKE' && lastSequenceTapIdx === idx;
          const isStepCelebrate =
            (lastSequenceOutcome === 'STEP_OK' || lastSequenceOutcome === 'ROUND_CLEARED') &&
            lastSequenceTapIdx === idx;
          const isWaveCelebrate =
            lastSequenceOutcome === 'ROUND_CLEARED' || puzzle.solved;

          return (
            <motion.button
              key={`sl-card-${idx}`}
              type="button"
              disabled={showing || puzzle.solved}
              onClick={() => onTap(idx)}
              initial={
                reducedMotion ? false : { opacity: 0, scale: 0.78, y: 18 }
              }
              animate={
                isWrongTap && !reducedMotion
                  ? { opacity: 1, x: [0, -8, 8, -5, 5, 0], y: 0, scale: 0.94 }
                  : isLit && !reducedMotion
                    ? { opacity: 1, scale: [1, 1.13, 1.09], y: -6, x: 0 }
                    : isWaveCelebrate && !reducedMotion
                      ? { opacity: 1, scale: [1, 1.1, 1], y: [0, -5, 0], x: 0 }
                      : isStepCelebrate && !reducedMotion
                        ? { opacity: 1, scale: [1, 1.14, 1], y: [0, -6, 0], x: 0 }
                        : isHinted && !reducedMotion
                          ? { opacity: 1, scale: [1, 1.06, 1], y: -2, x: 0 }
                          : { opacity: 1, scale: 1, y: 0, x: 0 }
              }
              whileHover={!showing && !puzzle.solved && !reducedMotion ? { y: -3, scale: 1.04 } : undefined}
              whileTap={!showing && !puzzle.solved && !reducedMotion ? { scale: 0.92, y: 1 } : undefined}
              transition={
                isHinted && !reducedMotion
                  ? { duration: 1.05, repeat: Infinity, ease: 'easeInOut' }
                  : isWaveCelebrate && !reducedMotion
                    ? { duration: 0.48, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }
                    : isLit || isStepCelebrate
                      ? { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
                      : isWrongTap
                        ? { duration: 0.36 }
                        : {
                            type: 'spring',
                            stiffness: 380,
                            damping: 26,
                            delay: reducedMotion ? 0 : idx * 0.032,
                          }
              }
              className={`relative aspect-square rounded-[14px] p-2 flex items-center justify-center border-2 transition-colors ${
                isLit
                  ? 'bg-gradient-to-b from-[#FFFBEB] to-[#FDE68A] border-[#F59E0B] ring-2 ring-[#FDE047]'
                  : isWrongTap
                    ? 'bg-gradient-to-b from-[#FEE2E2] to-[#FECACA] border-[#EF4444]'
                    : isDone || isWaveCelebrate
                      ? 'bg-gradient-to-b from-[#ECFDF5] to-[#D1FAE5] border-[#10B981]'
                      : isHinted
                        ? 'bg-gradient-to-b from-[#FFFBEB] to-[#FEF3C7] border-[#F5C451] ring-2 ring-[#FDE047]'
                        : 'bg-gradient-to-b from-white via-[#F9FBFA] to-[#ECEAE2] border-[#E5DEC8] cursor-pointer'
              }`}
              style={{
                boxShadow: isLit || isHinted
                  ? IVORY_TILE_HINT_SHADOW
                  : isDone || isWaveCelebrate
                    ? IVORY_TILE_HOME_SHADOW
                    : IVORY_TILE_SHADOW,
              }}
            >
              <div className="w-[86%] h-[86%]">
                <TileArtwork face={face} inkPrimary="#111827" />
              </div>

              {isLit && activeShowPos !== null && (
                <motion.span
                  initial={reducedMotion ? false : { scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute -top-2 -start-2 w-6 h-6 rounded-full bg-[#F59E0B] text-[#082418] text-xs font-bold font-mono-tabular inline-flex items-center justify-center shadow-md z-20"
                >
                  {formatLocalizedNumber(activeShowPos + 1, lang)}
                </motion.span>
              )}

              {isDone && (
                <motion.span
                  initial={reducedMotion ? false : { scale: 0.2, rotate: -25 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                  className="absolute -top-1.5 -end-1.5 w-5 h-5 rounded-full bg-[#10B981] text-white inline-flex items-center justify-center shadow z-20"
                >
                  <Check className="w-3 h-3 stroke-[3]" />
                </motion.span>
              )}

              {!reducedMotion && isLit && <SparkleBurst color="#FDE047" />}
              {!reducedMotion && (isStepCelebrate || (isWaveCelebrate && idx === 4)) && (
                <SparkleBurst color={isWaveCelebrate ? '#FDE047' : '#34D399'} />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Subtle Replay Pattern Button */}
      {!puzzle.solved && (
        <button
          type="button"
          disabled={showing}
          onClick={() => setReplayNonce((n) => n + 1)}
          className="h-9 px-4 rounded-full bg-[#092E23]/85 hover:bg-[#0D3E30] border border-[#5EEAD4]/40 text-xs font-semibold text-[#99F6E4] disabled:opacity-45 cursor-pointer transition-all active:scale-95"
        >
          {isAr ? '↻ إعادة عرض الترتيب' : '↻ Replay Pattern'}
        </button>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. QUICK SORT — Crisp Incoming Tile Stack + Family Sorting Baskets         */
/* -------------------------------------------------------------------------- */
const QuickSortBoard: React.FC<{
  lang: Language;
  puzzle: QuickSortPuzzle;
  reducedMotion: boolean;
  hintActive: boolean;
  hintCategoryId: string | null;
  lastWrongCategoryId: string | null;
  stageDealKey: string;
  onSort: (categoryId: string) => void;
}> = ({
  lang,
  puzzle,
  reducedMotion,
  hintActive,
  hintCategoryId,
  lastWrongCategoryId,
  stageDealKey,
  onSort,
}) => {
  const isAr = lang === 'ar';
  const remaining = Math.max(0, puzzle.queue.length - puzzle.currentIndex);
  const activeItem = puzzle.queue[puzzle.currentIndex];
  const nextOne = puzzle.queue[puzzle.currentIndex + 1];
  const nextTwo = puzzle.queue[puzzle.currentIndex + 2];
  const progressPct = Math.min(
    100,
    Math.round((puzzle.currentIndex / Math.max(1, puzzle.queue.length)) * 100)
  );

  // Track exit direction per item id so rapid double-taps always fly toward their own basket
  const dirByIdRef = useRef<Record<string, number>>({});
  const [lastSortedCat, setLastSortedCat] = useState<{ id: string; seq: number } | null>(null);

  const handleSortClick = (catId: string, catIndex: number) => {
    const isRtl =
      isAr || (typeof document !== 'undefined' && document.documentElement.dir === 'rtl');
    const center = (puzzle.categories.length - 1) / 2;
    const rawDir = catIndex - center; // -1, 0, +1
    if (activeItem) {
      dirByIdRef.current[activeItem.id] = isRtl ? -rawDir : rawDir;
    }
    setLastSortedCat({ id: catId, seq: puzzle.currentIndex + 1 });
    onSort(catId);
  };

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-between gap-4 px-4 py-3 select-none">
      {/* Progress & Streak Counter */}
      <div className="w-full max-w-[360px] space-y-2 text-center">
        <div className="flex items-center justify-between text-xs font-semibold text-[#FDE68A]">
          <span>
            {isAr
              ? `المتبقي: ${formatLocalizedNumber(remaining, lang)}`
              : `Left: ${formatLocalizedNumber(remaining, lang)}`}
          </span>
          {puzzle.streak >= 2 && (
            <motion.span
              key={`qs-streak-${puzzle.streak}`}
              initial={reducedMotion ? false : { scale: 0.7, opacity: 0 }}
              animate={{ scale: [1.18, 1], opacity: 1 }}
              className="px-2.5 py-0.5 rounded-full bg-[#FB923C]/22 border border-[#FB923C]/60 text-[#FED7AA] font-mono-tabular"
            >
              ×{formatLocalizedNumber(puzzle.streak, lang)}
            </motion.span>
          )}
          <span className="font-mono-tabular text-[#B9E2CE]">
            {formatLocalizedNumber(puzzle.currentIndex, lang)}/
            {formatLocalizedNumber(puzzle.queue.length, lang)}
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-[#041C14]/85 border border-white/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FB923C] via-[#F5C451] to-[#34D399] transition-[width] duration-200 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Incoming Sculpted Tile Deck Queue */}
      <div
        key={`qs-deck-${stageDealKey}`}
        className="relative flex-1 min-h-[190px] w-full flex flex-col items-center justify-center"
      >
        {/* Next 2 preview tiles peeking gracefully behind */}
        {nextTwo && (
          <motion.div
            key={`qs-next2-${nextTwo.id}`}
            aria-hidden="true"
            initial={reducedMotion ? false : { opacity: 0, y: -38, scale: 0.68 }}
            animate={{ opacity: 0.45, y: -28, scale: 0.76 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="absolute w-24 h-28 rounded-[16px] bg-[#E8E2D4]/45 border border-white/20 p-2 flex items-center justify-center"
          >
            <div className="w-[82%] h-[82%] opacity-60">
              <TileArtwork face={nextTwo.face} inkPrimary="#111827" />
            </div>
          </motion.div>
        )}
        {nextOne && (
          <motion.div
            key={`qs-next1-${nextOne.id}`}
            aria-hidden="true"
            initial={reducedMotion ? false : { opacity: 0.45, y: -28, scale: 0.76 }}
            animate={{ opacity: 0.75, y: -15, scale: 0.88 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            className="absolute w-28 h-32 rounded-[18px] bg-[#F1ECE0]/75 border border-white/35 p-2 flex items-center justify-center"
          >
            <div className="w-[84%] h-[84%] opacity-80">
              <TileArtwork face={nextOne.face} inkPrimary="#111827" />
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {activeItem && !puzzle.solved && (
            <motion.div
              key={activeItem.id}
              custom={dirByIdRef.current[activeItem.id] ?? 0}
              variants={{
                flyOut: (dir: number) =>
                  reducedMotion
                    ? { opacity: 0, transition: { duration: 0.1 } }
                    : {
                        opacity: 0,
                        x: dir * 112,
                        y: 122,
                        rotate: dir * 15,
                        scale: 0.4,
                        transition: { duration: 0.24, ease: [0.32, 0.72, 0, 1] },
                      },
              }}
              initial={reducedMotion ? false : { opacity: 0.85, y: -16, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1, x: 0, rotate: 0 }}
              exit="flyOut"
              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              className="absolute z-10 w-32 h-38 sm:w-36 sm:h-42 rounded-[22px] p-3 bg-gradient-to-b from-white via-[#FAFBF8] to-[#EAE5D8] border-2 border-[#F5C451]/75 flex items-center justify-center"
              style={{ boxShadow: IVORY_TILE_SHADOW }}
            >
              <div className="w-[90%] h-[90%]">
                <TileArtwork face={activeItem.face} inkPrimary="#111827" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {puzzle.solved && (
          <motion.div
            initial={{ scale: 0.78, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className="relative z-10 px-6 py-4 rounded-2xl bg-[#0B3C2B]/92 border border-[#34D399]/60 text-center shadow-xl"
          >
            {!reducedMotion && <SparkleBurst color="#FDE047" />}
            <Sparkles className="w-7 h-7 text-[#FDE047] mx-auto mb-1" />
            <div className="text-base font-bold text-[#FDFBF4]">
              {isAr ? 'اكتمل الفرز بنجاح!' : 'All tiles sorted!'}
            </div>
          </motion.div>
        )}
      </div>

      {/* Color-Coded Family Sorting Baskets */}
      <div className="w-full max-w-[420px] grid grid-cols-3 gap-2.5 sm:gap-3 pb-2">
        {puzzle.categories.map((cat, catIdx) => {
          const isHinted = hintActive && hintCategoryId === cat.id && !puzzle.solved;
          const isWrong = lastWrongCategoryId === cat.id;
          const count = puzzle.sortedCounts[cat.id] ?? 0;
          const isJustCaught =
            !isWrong &&
            lastSortedCat?.id === cat.id &&
            lastSortedCat.seq === puzzle.currentIndex;

          return (
            <motion.button
              key={cat.id}
              type="button"
              disabled={puzzle.solved}
              onClick={() => handleSortClick(cat.id, catIdx)}
              animate={
                isWrong && !reducedMotion
                  ? { x: [0, -7, 7, -4, 4, 0], scale: 0.95, y: 0 }
                  : isJustCaught && !reducedMotion
                    ? { scale: [1, 1.12, 1], y: [0, -6, 0], x: 0 }
                    : isHinted && !reducedMotion
                      ? { scale: [1, 1.06, 1], y: -4, x: 0 }
                      : { scale: 1, x: 0, y: 0 }
              }
              whileHover={!puzzle.solved && !reducedMotion ? { y: -2, scale: 1.03 } : undefined}
              whileTap={!puzzle.solved && !reducedMotion ? { scale: 0.92 } : undefined}
              transition={
                isHinted && !reducedMotion
                  ? { duration: 1.05, repeat: Infinity, ease: 'easeInOut' }
                  : isJustCaught
                    ? { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
                    : { duration: 0.2 }
              }
              style={{ borderColor: isHinted ? '#FDE047' : cat.accentHex }}
              className={`relative rounded-2xl p-2.5 sm:p-3 border-2 flex flex-col items-center gap-1.5 shadow-[0_10px_22px_rgba(0,0,0,0.42)] cursor-pointer transition-colors ${
                isWrong
                  ? 'bg-[#451A1A]/95'
                  : isHinted
                    ? 'bg-[#3D2E0A]/95 ring-2 ring-[#FDE047]'
                    : 'bg-[#07261C]/94 hover:bg-[#0B392A]/96'
              }`}
            >
              {/* Sample tile preview inside the basket so players match by sight immediately */}
              <div className="w-11 h-12 rounded-[10px] bg-gradient-to-b from-white to-[#EFECE3] p-1 border border-white/60 shadow-sm flex items-center justify-center">
                <TileArtwork face={cat.sampleFace} inkPrimary="#111827" />
              </div>

              <span className="text-xs font-bold text-[#FDFBF4] truncate max-w-full">
                {isAr ? cat.labelAr : cat.labelEn}
              </span>

              <span
                className="min-w-[22px] h-5 px-1.5 rounded-full text-[10px] font-bold font-mono-tabular inline-flex items-center justify-center text-[#071D15]"
                style={{ backgroundColor: cat.accentHex }}
              >
                {formatLocalizedNumber(count, lang)}
              </span>

              {isJustCaught && !reducedMotion && (
                <>
                  <SparkleBurst color={cat.accentHex} />
                  <motion.span
                    key={`qs-pop-${cat.id}-${count}`}
                    initial={{ opacity: 0, y: 4, scale: 0.7 }}
                    animate={{ opacity: [0, 1, 0], y: -26, scale: [0.85, 1.15, 1.05] }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute -top-3 px-2 py-0.5 rounded-full text-[11px] font-extrabold text-[#071D15] shadow-md z-30"
                    style={{ backgroundColor: cat.accentHex }}
                  >
                    +1
                  </motion.span>
                </>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

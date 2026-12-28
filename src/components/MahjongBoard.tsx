import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Crown, Flame, Link2, Lock, Moon, Shield, Snowflake, Sun } from 'lucide-react';
import { CosmeticItem } from '../data/themes.ts';
import {
  deriveCustomTileColors,
  getTileMaterialPackById,
  getTileTextureOverlay,
  isHexColorDark,
} from '../data/tilePacks.ts';
import {
  getActiveCrownKeyCount,
  getEmberCoolRemaining,
  getEmberRemainingMatches,
  getFrostLayersRemaining,
  getFrostTotalLayers,
  getSelectableTileIds,
  isTileCelestialLocked,
  isTileChainLocked,
  isTileCovered,
  isTileCrownGuarded,
  isTileEmberCooled,
  isTileFrostLocked,
  isTileSealLocked,
} from '../engine/rules.ts';
import { getComboVisualTier } from '../engine/scoring.ts';
import { BoardTile } from '../engine/types.ts';
import { TileArtwork } from './TileArtwork.tsx';

export interface FloatingPopup {
  id: string;
  xPx: number;
  yPx: number;
  text: string;
  isGem?: boolean;
}

export interface LockedTileFeedback {
  tileId: string;
  reason:
    | 'SIDE'
    | 'TOP'
    | 'SEALED'
    | 'FROST'
    | 'SUN_PHASE'
    | 'MOON_PHASE'
    | 'CROWN_GUARD'
    | 'CHAIN_LINK'
    | 'EMBER_COOLED';
  message: string;
}

interface MahjongBoardProps {
  tiles: BoardTile[];
  matchesCompleted?: number;
  selectedTileId: string | null;
  hintPairIds: [string, string] | null;
  shakeTileId: string | null;
  lockedFeedback: LockedTileFeedback | null;
  removingIds: Set<string>;
  popups: FloatingPopup[];
  shufflePulse: number;
  stageDealKey?: string | number;
  comboCount?: number;
  doubleScoreActive?: boolean;
  revealedFaceDownUntil?: Record<string, number>;
  boardNowMs?: number;
  boardTheme: CosmeticItem;
  tileTheme: CosmeticItem;
  effectTheme: CosmeticItem;
  highlightFreeTiles: boolean;
  highFocusMode?: boolean;
  largeHighContrastTiles?: boolean;
  activeTilePackId?: string | null;
  customTileColor?: string | null;
  showTileCodes: boolean;
  reducedMotion: boolean;
  boardShaking?: boolean;
  onTileClick: (
    tile: BoardTile,
    screenCoords: { x: number; y: number },
    tileRect: { left: number; top: number; width: number; height: number }
  ) => void;
}

const MahjongBoardImpl: React.FC<MahjongBoardProps> = ({
  tiles,
  matchesCompleted = 0,
  selectedTileId,
  hintPairIds,
  shakeTileId,
  lockedFeedback,
  removingIds,
  popups,
  shufflePulse,
  stageDealKey = 0,
  comboCount = 0,
  doubleScoreActive = false,
  revealedFaceDownUntil,
  boardNowMs = 0,
  boardTheme,
  tileTheme,
  effectTheme,
  highlightFreeTiles,
  highFocusMode = false,
  largeHighContrastTiles = false,
  activeTilePackId = null,
  customTileColor = null,
  showTileCodes,
  reducedMotion,
  boardShaking = false,
  onTileClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [boxSize, setBoxSize] = useState({ width: 420, height: 560 });
  const [boardImgFailed, setBoardImgFailed] = useState(false);
  const currentDealId = `${stageDealKey}-${shufflePulse}`;
  const [activeDealId, setActiveDealId] = useState<string | null>(
    reducedMotion ? null : currentDealId
  );

  useEffect(() => {
    setBoardImgFailed(false);
  }, [boardTheme.id]);

  useEffect(() => {
    if (reducedMotion) {
      setActiveDealId(null);
      return;
    }
    setActiveDealId(currentDealId);
    const timer = window.setTimeout(() => {
      setActiveDealId((prev) => (prev === currentDealId ? null : prev));
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [currentDealId, reducedMotion]);

  const isDealingNow = activeDealId === currentDealId && !reducedMotion;

  // Track progressive ice crack & shatter VFX whenever a frozen tile loses a layer or breaks open
  const prevIceLayersRef = useRef<Record<string, number>>({});
  const prevIceDealRef = useRef<string>(currentDealId);
  const [iceCrackIds, setIceCrackIds] = useState<Set<string>>(() => new Set());
  const [iceShatterIds, setIceShatterIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const nextLayers: Record<string, number> = {};
    const crackedNow: string[] = [];
    const shatteredNow: string[] = [];
    const isFreshBoard = prevIceDealRef.current !== currentDealId;
    prevIceDealRef.current = currentDealId;

    for (const tile of tiles) {
      if (tile.removed) continue;
      let layers = 0;
      if (isTileFrostLocked(tile, tiles, { matchesCompleted })) {
        layers = getFrostLayersRemaining(tile, tiles);
      } else if (isTileSealLocked(tile, { matchesCompleted })) {
        layers = Math.max(1, (tile.sealUnlockAtMatches ?? 0) - matchesCompleted);
      }
      nextLayers[tile.id] = layers;

      if (!isFreshBoard && !reducedMotion) {
        const prev = prevIceLayersRef.current[tile.id] ?? 0;
        if (prev > 0 && layers === 0) {
          shatteredNow.push(tile.id);
        } else if (prev > layers && layers > 0) {
          crackedNow.push(tile.id);
        }
      }
    }
    prevIceLayersRef.current = nextLayers;

    let crackTimer: number | undefined;
    let shatterTimer: number | undefined;
    if (crackedNow.length > 0) {
      setIceCrackIds((prev) => {
        const s = new Set(prev);
        for (const id of crackedNow) s.add(id);
        return s;
      });
      crackTimer = window.setTimeout(() => {
        setIceCrackIds((prev) => {
          const s = new Set(prev);
          for (const id of crackedNow) s.delete(id);
          return s;
        });
      }, 520);
    }
    if (shatteredNow.length > 0) {
      setIceShatterIds((prev) => {
        const s = new Set(prev);
        for (const id of shatteredNow) s.add(id);
        return s;
      });
      shatterTimer = window.setTimeout(() => {
        setIceShatterIds((prev) => {
          const s = new Set(prev);
          for (const id of shatteredNow) s.delete(id);
          return s;
        });
      }, 760);
    }
    return () => {
      if (crackTimer !== undefined) window.clearTimeout(crackTimer);
      if (shatterTimer !== undefined) window.clearTimeout(shatterTimer);
    };
  }, [tiles, matchesCompleted, currentDealId, reducedMotion]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBoxSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const selectableIds = useMemo(
    () => getSelectableTileIds(tiles, { matchesCompleted }),
    [tiles, matchesCompleted]
  );

  const coveredIds = useMemo(() => {
    const active = tiles.filter((t) => !t.removed);
    const out = new Set<string>();
    for (const tile of active) {
      if (isTileCovered(tile, active)) {
        out.add(tile.id);
      }
    }
    return out;
  }, [tiles]);

  const activeCrownKeysCount = useMemo(
    () => getActiveCrownKeyCount(tiles),
    [tiles]
  );

  const activeTileIdSet = useMemo(() => {
    const out = new Set<string>();
    for (const t of tiles) {
      if (!t.removed) out.add(t.id);
    }
    return out;
  }, [tiles]);

  const bounds = useMemo(() => {
    if (tiles.length === 0) {
      return { minX: 0, maxX: 14, minY: 0, maxY: 14, maxZ: 2 };
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let maxZ = 0;
    for (const t of tiles) {
      if (t.x < minX) minX = t.x;
      if (t.x + 2 > maxX) maxX = t.x + 2;
      if (t.y < minY) minY = t.y;
      if (t.y + 2 > maxY) maxY = t.y + 2;
      if (t.z > maxZ) maxZ = t.z;
    }
    return { minX, maxX, minY, maxY, maxZ };
  }, [tiles]);

  const layout = useMemo(() => {
    const spanXUnits = Math.max(6, bounds.maxX - bounds.minX);
    const spanYUnits = Math.max(6, bounds.maxY - bounds.minY);
    const padX = Math.max(6, Math.min(18, boxSize.width * 0.015));
    const padY = Math.max(6, Math.min(16, boxSize.height * 0.015));

    const availW = Math.max(120, boxSize.width - padX * 2);
    const availH = Math.max(120, boxSize.height - padY * 2);

    // Centered vertical pyramid rise: upper floors sit centered over the 2 supporting tiles below
    // and lift vertically by depthRiseY so all 3 pyramid floors read crisply without horizontal drift.
    const widthFactor = spanXUnits / 2 + 0.08;
    const heightFactor = (spanYUnits / 2) * 1.24 + bounds.maxZ * 0.1 + 0.22;

    const maxTileWByWidth = availW / widthFactor;
    const maxTileWByHeight = availH / heightFactor;

    const fittedMaxTileW = Math.floor(Math.min(maxTileWByWidth, maxTileWByHeight));
    const tileW = Math.max(26, Math.min(168, fittedMaxTileW));
    const tileH = Math.round(tileW * 1.24);

    const halfW = tileW / 2;
    const halfH = tileH / 2;
    const depthRiseY = Math.max(5, Math.round(tileH * 0.088));

    const boardPixelW = spanXUnits * halfW;
    const boardPixelH = spanYUnits * halfH + bounds.maxZ * depthRiseY;

    return {
      tileW,
      tileH,
      halfW,
      halfH,
      depthRiseY,
      boardPixelW,
      boardPixelH,
    };
  }, [bounds, boxSize]);

  const faceBg = tileTheme.tileFaceBg ?? '#FFFFFF';
  const sideBg = tileTheme.tileSideBg ?? '#BAC8D0';
  const borderCol = tileTheme.tileBorderColor ?? '#E2EAEB';
  const inkPrimary = tileTheme.tileInkPrimary ?? '#111827';
  const effectColor = effectTheme.effectColor ?? '#F5C451';
  const comboTier = getComboVisualTier(comboCount);

  return (
    <div
      ref={containerRef}
      className="relative flex-1 min-h-0 w-full h-full flex items-center justify-center overflow-hidden"
    >
      {boardTheme.id !== 'board_emerald_botanical' &&
        boardTheme.boardImage &&
        !boardImgFailed && (
          <img
            decoding="sync"
            loading="eager"
            src={boardTheme.boardImage}
            alt={boardTheme.nameEn}
            referrerPolicy="no-referrer"
            onError={() => setBoardImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none select-none"
          />
        )}

      {/* Bespoke Decorative Table Frame Motif per Board Theme */}
      {boardTheme.boardPatternId && boardTheme.boardPatternId !== 'BOTANICAL' && (
        <svg
          viewBox="0 0 800 600"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="board-pattern-svg absolute inset-0 w-full h-full pointer-events-none select-none opacity-35"
        >
          {boardTheme.boardPatternId === 'COMPASS' && (
            <g fill="none" stroke="#93C5FD" strokeWidth="1.2">
              <circle cx="400" cy="300" r="210" strokeDasharray="6 8" />
              <circle cx="400" cy="300" r="150" strokeOpacity="0.45" />
              <path d="M400 40 L400 560 M110 300 L690 300" strokeOpacity="0.3" />
            </g>
          )}
          {boardTheme.boardPatternId === 'TEMPLE_CLOUDS' && (
            <g fill="none" stroke="#FCD34D" strokeWidth="1.8" strokeOpacity="0.55">
              <rect x="24" y="24" width="752" height="552" rx="18" />
              <path d="M24 72 H72 V24 M728 24 V72 H776 M24 528 H72 V576 M728 576 V528 H776" />
            </g>
          )}
          {boardTheme.boardPatternId === 'CONSTELLATION' && (
            <g fill="#C7D2FE" stroke="#818CF8" strokeWidth="1">
              <line x1="120" y1="140" x2="260" y2="95" strokeOpacity="0.45" />
              <line x1="260" y1="95" x2="540" y2="120" strokeOpacity="0.45" />
              <line x1="540" y1="120" x2="670" y2="210" strokeOpacity="0.45" />
              <line x1="140" y1="450" x2="310" y2="510" strokeOpacity="0.45" />
              <line x1="310" y1="510" x2="620" y2="475" strokeOpacity="0.45" />
              <circle cx="120" cy="140" r="3" />
              <circle cx="260" cy="95" r="3.5" />
              <circle cx="540" cy="120" r="3" />
              <circle cx="670" cy="210" r="4" />
              <circle cx="310" cy="510" r="3.5" />
              <circle cx="620" cy="475" r="3" />
            </g>
          )}
          {boardTheme.boardPatternId === 'ZEN_WAVES' && (
            <g fill="none" stroke="#86EFAC" strokeWidth="1.1" strokeOpacity="0.35">
              <ellipse cx="400" cy="300" rx="260" ry="170" />
              <ellipse cx="400" cy="300" rx="320" ry="215" />
            </g>
          )}
          {boardTheme.boardPatternId === 'MARQUETRY' && (
            <g fill="none" stroke="#E2B857" strokeWidth="1.4" strokeOpacity="0.45">
              <rect x="20" y="20" width="760" height="560" rx="12" />
              <polygon points="400,250 450,300 400,350 350,300" />
            </g>
          )}
        </svg>
      )}

      {/* Dynamic Escalating Board Edge Combo Glow (x3 Emerald, x5 Gold, x8+ Molten Gold/Crimson) */}
      {(comboCount >= 3 || comboTier === 'HIGH' || comboTier === 'MAX' || doubleScoreActive) && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-10 transition-all duration-500 ease-out"
          style={{
            boxShadow: doubleScoreActive
              ? 'inset 0 0 64px rgba(245, 196, 81, 0.26), inset 0 0 0 2px rgba(253, 224, 71, 0.34)'
              : comboCount >= 8 || comboTier === 'MAX'
                ? 'inset 0 0 68px rgba(249, 115, 22, 0.28), inset 0 0 0 2px rgba(253, 224, 71, 0.44)'
                : comboCount >= 5 || comboTier === 'HIGH'
                  ? 'inset 0 0 56px rgba(245, 196, 81, 0.24), inset 0 0 0 1.5px rgba(253, 224, 71, 0.3)'
                  : 'inset 0 0 46px rgba(52, 211, 153, 0.2), inset 0 0 0 1px rgba(110, 231, 183, 0.26)',
          }}
        />
      )}

      {/* Centered Layered Tile Stage with subtle escalating combo frame halo */}
      <div
        key={`${stageDealKey}-${shufflePulse}`}
        className={`relative isolate z-0 rounded-2xl transition-all duration-300 ${
          boardShaking ? 'animate-board-shake' : ''
        }`}
        style={{
          width: `${layout.boardPixelW}px`,
          height: `${layout.boardPixelH}px`,
          boxShadow:
            comboCount >= 8
              ? '0 0 38px rgba(249, 115, 22, 0.28), 0 0 16px rgba(253, 224, 71, 0.24)'
              : comboCount >= 5
                ? '0 0 30px rgba(245, 196, 81, 0.22)'
                : comboCount >= 3
                  ? '0 0 22px rgba(52, 211, 153, 0.18)'
                  : undefined,
        }}
      >
        {(() => {
          const boardCenterX = layout.boardPixelW / 2 - layout.tileW / 2;
          const boardCenterY = layout.boardPixelH / 2 - layout.tileH / 2;
          const maxRadius = Math.max(1, Math.hypot(boardCenterX, boardCenterY));

          return tiles.map((tile, idx) => {
          const isRemoving = removingIds.has(tile.id);
          if (tile.removed && !isRemoving) return null;

          const isSelectable = selectableIds.has(tile.id);
          const isSelected = selectedTileId === tile.id;
          const isHinted =
            hintPairIds !== null &&
            (hintPairIds[0] === tile.id || hintPairIds[1] === tile.id);
          const isShaking = shakeTileId === tile.id;
          const isLockedTarget = lockedFeedback?.tileId === tile.id;
          const specialKind = tile.face.specialReward?.kind;
          const specialAssistType = tile.face.specialReward?.assistType;

          const revealExpiresAt = tile.faceDown
            ? revealedFaceDownUntil?.[tile.id]
            : undefined;
          const isFaceDownRevealed = Boolean(
            tile.faceDown &&
              revealExpiresAt &&
              revealExpiresAt > boardNowMs
          );
          const isConcealed = Boolean(tile.faceDown && !isFaceDownRevealed);
          const peekFraction =
            isFaceDownRevealed && revealExpiresAt
              ? Math.max(0, Math.min(1, (revealExpiresAt - boardNowMs) / 2000))
              : 0;

          const isSealLocked = isTileSealLocked(tile, { matchesCompleted });
          const sealRemaining = isSealLocked
            ? Math.max(1, (tile.sealUnlockAtMatches ?? 0) - matchesCompleted)
            : 0;
          const isFrostLocked = isTileFrostLocked(tile, tiles, { matchesCompleted });
          const frostRemaining = isFrostLocked
            ? getFrostLayersRemaining(tile, tiles)
            : 0;
          const frostTotal = Math.max(1, getFrostTotalLayers(tile));
          const isFrozenTile = isFrostLocked || isSealLocked;
          const frozenRemaining = isFrostLocked ? frostRemaining : sealRemaining;
          const frozenTotal = isFrostLocked
            ? frostTotal
            : Math.max(2, frozenRemaining);
          const crackProgress = isFrozenTile
            ? Math.max(0, Math.min(1, 1 - frozenRemaining / frozenTotal))
            : 0;
          const isHeavilyCracked =
            isFrozenTile && (frozenRemaining === 1 || crackProgress >= 0.5);
          const isIceCrackingNow = iceCrackIds.has(tile.id);
          const isIceShatteringNow = iceShatterIds.has(tile.id);
          const isCelestialOffTurn = isTileCelestialLocked(tile, tiles, {
            matchesCompleted,
          });
          const isCrownGuarded = isTileCrownGuarded(tile, tiles, { matchesCompleted });
          const isChainLocked = isTileChainLocked(tile, tiles, { matchesCompleted });
          const hasActiveChain = Boolean(
            tile.chainPartnerId && activeTileIdSet.has(tile.chainPartnerId)
          );
          const emberRemaining = getEmberRemainingMatches(tile, matchesCompleted);
          const isEmberCooled = isTileEmberCooled(tile, tiles, { matchesCompleted });
          const emberCoolLeft = isEmberCooled
            ? getEmberCoolRemaining(tile, tiles, matchesCompleted)
            : 0;
          const isEmberBurning = Boolean(
            emberRemaining !== null && emberRemaining > 0 && !isEmberCooled
          );
          const hasSpecialPlanLock =
            isFrozenTile ||
            isCelestialOffTurn ||
            isCrownGuarded ||
            isChainLocked ||
            isEmberCooled;

          const left = (tile.x - bounds.minX) * layout.halfW;
          const top =
            (tile.y - bounds.minY) * layout.halfH +
            (bounds.maxZ - tile.z) * layout.depthRiseY;
          const zIndex =
            tile.z * 1000 + Math.round(tile.y * 20) + Math.round(tile.x);

          const isCoveredFromAbove = coveredIds.has(tile.id);

          const isCompactPhone = boxSize.width > 0 && boxSize.width < 380;
          const bevelPx = isCompactPhone
            ? Math.max(3, Math.min(7, Math.round(layout.tileW * 0.062)))
            : Math.max(4, Math.min(11, Math.round(layout.tileW * 0.082)));
          const shadowBlur = 8 + tile.z * 4;
          const activePack = getTileMaterialPackById(activeTilePackId);
          const customPalette = customTileColor
            ? deriveCustomTileColors(customTileColor)
            : activePack && activePack.id !== 'pack_ivory' && activePack.id !== 'pack_neon'
              ? deriveCustomTileColors(activePack.defaultFaceHex)
              : null;
          const isDefaultIvory =
            tileTheme.id === 'tile_warm_ivory' && !activePack && !customTileColor;
          const isNeonTile =
            tileTheme.id === 'tile_neon_cyber' || activePack?.id === 'pack_neon';
          const isDarkCustomFace = customPalette
            ? customPalette.isDark
            : Boolean(
                isNeonTile || activePack?.isDarkFace || isHexColorDark(faceBg)
              );
          const textureOverlay = activePack
            ? getTileTextureOverlay(activePack.pattern)
            : undefined;

          const midBevel = isConcealed
            ? '#0C3525'
            : customPalette
              ? customPalette.midBevel
              : isDefaultIvory
                ? '#D1DCE0'
                : isNeonTile
                  ? '#083344'
                  : sideBg;
          const outerEdge = isConcealed
            ? '#051B12'
            : customPalette
              ? customPalette.outerEdge
              : isDefaultIvory
                ? '#1E6B43'
                : isNeonTile
                  ? '#06B6D4'
                  : sideBg;

          const specialGlow =
            isConcealed
              ? ''
              : specialKind === 'JACKPOT'
                ? '0 0 18px rgba(245, 158, 11, 0.85), 0 0 0 2px #FDE047'
                : specialKind === 'RARE_TREASURE'
                  ? '0 0 14px rgba(168, 85, 247, 0.72), 0 0 0 2px #C4B5FD'
                  : specialKind === 'ASSIST_REWARD'
                    ? specialAssistType === 'HINT'
                      ? '0 0 13px rgba(59, 130, 246, 0.72), 0 0 0 1.5px #93C5FD'
                      : specialAssistType === 'UNDO'
                        ? '0 0 13px rgba(244, 63, 94, 0.72), 0 0 0 1.5px #FDA4AF'
                        : '0 0 12px rgba(52, 211, 153, 0.65), 0 0 0 1.5px #6EE7B7'
                    : specialKind === 'BONUS_POINTS'
                      ? '0 0 12px rgba(245, 196, 81, 0.6), 0 0 0 1.5px #FCD34D'
                      : '';

          const focusGlow =
            highFocusMode && isSelectable && !isSelected && !isConcealed
              ? isNeonTile
                ? '0 0 0 2px rgba(34,211,238,0.92), 0 0 16px rgba(34,211,238,0.45)'
                : '0 0 0 2px rgba(253,224,71,0.92), 0 0 14px rgba(245,196,81,0.38)'
              : isNeonTile && !isConcealed && isSelectable
                ? '0 0 12px rgba(34,211,238,0.34), inset 0 0 10px rgba(34,211,238,0.14)'
                : '';

          const topHighlight = isConcealed
            ? 'rgba(245,196,81,0.35)'
            : customPalette
              ? customPalette.highlight
              : isNeonTile
                ? 'rgba(103,232,249,0.55)'
                : '#ffffff';

          const baseShadow = isSelected
            ? isNeonTile
              ? `inset 0 1px 0 rgba(240,171,252,0.8), 0px ${Math.round(bevelPx * 0.55)}px 0px #4A044E, 0px ${bevelPx}px 0px #E879F9, 0 0 0 3px #E879F9, 0 0 24px rgba(232,121,249,0.72), 0 14px 26px rgba(2, 10, 24, 0.78)`
              : `inset 0 1px 0 ${topHighlight}, 0px ${Math.round(bevelPx * 0.55)}px 0px ${midBevel}, 0px ${bevelPx}px 0px ${outerEdge}, 0 0 0 3px #F5C451, 0 14px 26px rgba(2, 24, 19, 0.68)`
            : `inset 0 1px 0 ${topHighlight}, 0px ${Math.round(bevelPx * 0.55)}px 0px ${midBevel}, 0px ${bevelPx}px 0px ${outerEdge}, 0px ${bevelPx + 4}px ${shadowBlur}px rgba(2, 24, 19, 0.48)${
                focusGlow ? `, ${focusGlow}` : ''
              }${specialGlow ? `, ${specialGlow}` : ''}`;

          const isFaceDownTile = Boolean(tile.faceDown);
          const tileRadiusClass = layout.tileW >= 90 ? 'rounded-[12px]' : 'rounded-[9px]';
          const innerFaceRadiusClass = layout.tileW >= 90 ? 'rounded-[10.5px]' : 'rounded-[7.5px]';

          const dealX = Math.round(boardCenterX - left);
          const dealY = Math.round(boardCenterY - top);
          const dealRot = ((idx % 7) - 3) * 4;
          const radialDist = Math.hypot(left - boardCenterX, top - boardCenterY);
          const dealDelayMs = reducedMotion
            ? 0
            : Math.min(620, Math.round((radialDist / maxRadius) * 280 + idx * 5));

          return (
            <button
              key={tile.id}
              type="button"
              data-tile-id={tile.id}
              data-tile-selectable={isSelectable ? 'true' : 'false'}
              data-tile-selected={isSelected ? 'true' : 'false'}
              aria-label={`${isConcealed ? 'Upside-down tile' : tile.face.labelEn}${
                isSelectable ? '' : ' (locked)'
              }`}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                onTileClick(
                  tile,
                  {
                    x: rect.left + rect.width / 2,
                    y: rect.top + rect.height / 2,
                  },
                  {
                    left: rect.left,
                    top: rect.top,
                    width: rect.width,
                    height: rect.height,
                  }
                );
              }}
              style={
                {
                  left: `${left}px`,
                  top: `${top}px`,
                  width: `${layout.tileW}px`,
                  height: `${layout.tileH}px`,
                  zIndex: isLockedTarget ? zIndex + 90 : zIndex,
                  perspective: isFaceDownTile ? '720px' : undefined,
                  '--deal-x': `${dealX}px`,
                  '--deal-y': `${dealY}px`,
                  '--deal-rot': `${dealRot}deg`,
                  backgroundColor: isFaceDownTile
                    ? 'transparent'
                    : isDefaultIvory
                      ? '#F9FBFA'
                      : isNeonTile
                        ? customPalette
                          ? customPalette.faceMid
                          : '#0C182D'
                        : customPalette
                          ? customPalette.faceMid
                          : faceBg.includes('gradient')
                            ? 'transparent'
                            : faceBg,
                  backgroundImage: isFaceDownTile
                    ? 'none'
                    : isDefaultIvory
                      ? 'linear-gradient(180deg, #FFFFFF 0%, #F9FBFA 78%, #EDF2F1 100%)'
                      : isNeonTile
                        ? customPalette
                          ? `${textureOverlay ? `${textureOverlay}, ` : ''}linear-gradient(165deg, ${customPalette.faceTop} 0%, ${customPalette.faceMid} 60%, ${customPalette.faceBot} 100%)`
                          : `${textureOverlay ? `${textureOverlay}, ` : ''}linear-gradient(165deg, #132544 0%, #0C182D 62%, #081224 100%)`
                        : customPalette
                          ? `${textureOverlay ? `${textureOverlay}, ` : ''}linear-gradient(175deg, ${customPalette.faceTop} 0%, ${customPalette.faceMid} 65%, ${customPalette.faceBot} 100%)`
                          : faceBg.includes('gradient')
                            ? `${textureOverlay ? `${textureOverlay}, ` : ''}${faceBg}`
                            : textureOverlay || 'none',
                  backgroundSize:
                    activePack?.pattern === 'STONE_SPECKLE'
                      ? '14px 14px, 19px 19px, 100% 100%'
                      : activePack?.pattern === 'NEON_GRID'
                        ? '12px 12px, 12px 12px, 100% 100%'
                        : 'auto',
                  borderColor: isSelected
                    ? isNeonTile
                      ? '#E879F9'
                      : '#F5C451'
                    : isHinted
                      ? effectColor
                      : isFrozenTile
                        ? isHeavilyCracked
                          ? '#E0F2FE'
                          : '#7DD3FC'
                        : tile.isCrownKey && !isConcealed
                          ? '#F59E0B'
                          : isEmberBurning && (emberRemaining ?? 9) <= 2
                            ? '#FB7185'
                            : isFaceDownRevealed
                              ? '#E8C66A'
                              : isConcealed
                                ? '#D4AF37'
                                : specialKind === 'JACKPOT'
                                  ? '#FDE047'
                                  : specialKind === 'RARE_TREASURE'
                                    ? '#C084FC'
                                    : specialKind === 'ASSIST_REWARD'
                                      ? specialAssistType === 'HINT'
                                        ? '#60A5FA'
                                        : specialAssistType === 'UNDO'
                                          ? '#FB7185'
                                          : '#34D399'
                                      : specialKind === 'BONUS_POINTS'
                                        ? '#FBBF24'
                                        : highFocusMode && isSelectable
                                          ? isNeonTile
                                            ? '#67E8F9'
                                            : '#FDE047'
                                          : customPalette
                                            ? isNeonTile
                                              ? '#22D3EE'
                                              : customPalette.border
                                            : borderCol,
                  boxShadow: baseShadow,
                  transform: isRemoving
                    ? 'translate3d(0, -16px, 0) scale(0.74)'
                    : isSelected
                      ? 'translate3d(0, -5px, 0) scale(1.03)'
                      : isFaceDownRevealed
                        ? 'translate3d(0, -3px, 0) scale(1.025)'
                        : 'translate3d(0, 0, 0)',
                  opacity: isRemoving ? 0 : 1,
                  animationDelay: isDealingNow && !isShaking ? `${dealDelayMs}ms` : undefined,
                  transition: reducedMotion
                    ? 'none'
                    : 'transform 200ms cubic-bezier(0.22, 1.22, 0.36, 1), opacity 170ms ease-out, border-color 180ms ease',
                } as React.CSSProperties
              }
              className={`absolute ${tileRadiusClass} ${
                largeHighContrastTiles ? 'border-2' : isCompactPhone ? 'border' : 'border-[1.5px]'
              } ${
                isFaceDownTile ? 'p-0' : isCompactPhone ? 'p-[2px]' : 'p-1'
              } flex flex-col items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451] ${
                isDealingNow && !isShaking ? 'animate-tile-deal' : ''
              } ${isShaking ? 'animate-tile-shake' : ''} ${
                isIceCrackingNow ? 'animate-ice-crack' : ''
              }`}
            >
              {isFaceDownTile ? (
                <div
                  className="relative w-full h-full pointer-events-none"
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: isFaceDownRevealed ? 'rotateY(180deg)' : 'rotateY(0deg)',
                    transition: reducedMotion
                      ? 'none'
                      : 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {/* Concealed Back Face */}
                  <div
                    className={`absolute inset-0 ${innerFaceRadiusClass} p-1 flex items-center justify-center`}
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      background:
                        'linear-gradient(155deg, #16563D 0%, #0D3928 58%, #072217 100%)',
                    }}
                  >
                    <div className="w-[82%] h-[84%] rounded-[7px] border border-[#F5C451]/45 bg-[#0A2C1E]/55 flex items-center justify-center">
                      <svg
                        viewBox="0 0 40 52"
                        className="w-[72%] h-[72%] text-[#F5C451]/85"
                        aria-hidden="true"
                      >
                        <rect
                          x="3"
                          y="3"
                          width="34"
                          height="46"
                          rx="5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeOpacity="0.5"
                        />
                        <polygon
                          points="20,10 31,26 20,42 9,26"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        />
                        <circle cx="20" cy="26" r="4.2" fill="currentColor" fillOpacity="0.85" />
                      </svg>
                    </div>
                  </div>

                  {/* Temporarily Revealed Front Face */}
                  <div
                    className={`absolute inset-0 ${innerFaceRadiusClass} p-1 flex flex-col items-center justify-center`}
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                      backgroundColor: isDefaultIvory
                        ? '#F9FBFA'
                        : isNeonTile
                          ? customPalette
                            ? customPalette.faceMid
                            : '#0C182D'
                          : customPalette
                            ? customPalette.faceMid
                            : faceBg.includes('gradient')
                              ? 'transparent'
                              : faceBg,
                      backgroundImage: isDefaultIvory
                        ? 'linear-gradient(180deg, #FFFFFF 0%, #F9FBFA 78%, #EDF2F1 100%)'
                        : isNeonTile
                          ? customPalette
                            ? `${textureOverlay ? `${textureOverlay}, ` : ''}linear-gradient(165deg, ${customPalette.faceTop} 0%, ${customPalette.faceMid} 60%, ${customPalette.faceBot} 100%)`
                            : `${textureOverlay ? `${textureOverlay}, ` : ''}linear-gradient(165deg, #132544 0%, #0C182D 62%, #081224 100%)`
                          : customPalette
                            ? `${textureOverlay ? `${textureOverlay}, ` : ''}linear-gradient(175deg, ${customPalette.faceTop} 0%, ${customPalette.faceMid} 65%, ${customPalette.faceBot} 100%)`
                            : faceBg.includes('gradient')
                              ? `${textureOverlay ? `${textureOverlay}, ` : ''}${faceBg}`
                              : textureOverlay || 'none',
                      backgroundSize:
                        activePack?.pattern === 'STONE_SPECKLE'
                          ? '14px 14px, 19px 19px, 100% 100%'
                          : activePack?.pattern === 'NEON_GRID'
                            ? '12px 12px, 12px 12px, 100% 100%'
                            : 'auto',
                    }}
                  >
                    {showTileCodes && !specialKind && (
                      <span
                        dir="ltr"
                        translate="no"
                        className="notranslate absolute top-0.5 start-1.5 text-[10px] leading-none font-mono-tabular font-semibold opacity-65"
                        style={{ color: isDarkCustomFace ? '#E2E8F0' : inkPrimary }}
                      >
                        {tile.face.cornerCode}
                      </span>
                    )}
                    <div
                      className={`w-[90%] h-[90%] relative flex items-center justify-center ${
                        largeHighContrastTiles ? 'scale-[1.12] contrast-115 saturate-115' : ''
                      }`}
                    >
                      <TileArtwork
                        face={tile.face}
                        inkPrimary={isDarkCustomFace ? '#F8FAFC' : inkPrimary}
                        isDarkFace={isDarkCustomFace}
                      />
                    </div>
                    {isFaceDownRevealed && (
                      <div className="absolute bottom-[3px] inset-x-2 h-[2px] rounded-full overflow-hidden">
                        <div
                          className="w-full h-full bg-gradient-to-r from-[#D4AF37]/65 via-[#F5C451] to-[#D4AF37]/65"
                          style={{
                            transformOrigin: 'center',
                            transform: `scaleX(${peekFraction})`,
                            transition: reducedMotion ? 'none' : 'transform 90ms linear',
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  {showTileCodes && !specialKind && (
                    <span
                      dir="ltr"
                      translate="no"
                      className={`notranslate absolute top-0.5 start-1 leading-none font-mono-tabular font-semibold opacity-65 pointer-events-none ${
                        isCompactPhone ? 'text-[8.5px]' : 'text-[10px] sm:start-1.5'
                      }`}
                      style={{ color: isDarkCustomFace ? '#E2E8F0' : inkPrimary }}
                    >
                      {tile.face.cornerCode}
                    </span>
                  )}
                  <div
                    className={`${
                      isCompactPhone ? 'w-[96%] h-[96%]' : 'w-[90%] h-[90%]'
                    } pointer-events-none relative flex items-center justify-center ${
                      largeHighContrastTiles ? 'scale-[1.12] contrast-115 saturate-115' : ''
                    }`}
                  >
                    <TileArtwork
                      face={tile.face}
                      inkPrimary={isDarkCustomFace ? '#F8FAFC' : inkPrimary}
                      isDarkFace={isDarkCustomFace}
                    />
                  </div>
                </>
              )}

              {/* Zone 1 (Top-End): Playable Active Stage Role Only (never cluttered with locked states) */}
              {!isConcealed && !hasSpecialPlanLock && (
                <>
                  {tile.isCrownKey && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0.5 end-0.5 w-4 h-4 sm:w-[18px] sm:h-[18px] rounded-full bg-gradient-to-br from-[#FDE047] to-[#D97706] text-[#1A1202] border border-[#FEF08A] shadow flex items-center justify-center"
                    >
                      <Crown className="w-2.5 h-2.5 stroke-[2.6]" />
                    </span>
                  )}
                  {!tile.isCrownKey && tile.celestialPhase && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-0.5 end-0.5 w-4 h-4 sm:w-[18px] sm:h-[18px] rounded-full flex items-center justify-center shadow-sm border ${
                        tile.celestialPhase === 'SUN'
                          ? 'bg-[#F59E0B] text-[#1C1202] border-[#FEF08A]'
                          : 'bg-[#4F46E5] text-[#EEF2FF] border-[#C7D2FE]'
                      }`}
                    >
                      {tile.celestialPhase === 'SUN' ? (
                        <Sun className="w-2.5 h-2.5 stroke-[2.6]" />
                      ) : (
                        <Moon className="w-2.5 h-2.5 stroke-[2.6]" />
                      )}
                    </span>
                  )}
                  {!tile.isCrownKey && !tile.celestialPhase && hasActiveChain && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0.5 end-0.5 h-4 px-1 rounded-full bg-[#065F46] text-[#A7F3D0] border border-[#34D399] shadow font-mono-tabular text-[9px] font-extrabold inline-flex items-center gap-0.5"
                    >
                      <Link2 className="w-2.5 h-2.5 stroke-[2.5]" />
                      <span>{tile.chainGroupNumber ?? 1}</span>
                    </span>
                  )}
                  {!tile.isCrownKey &&
                    !tile.celestialPhase &&
                    !hasActiveChain &&
                    isEmberBurning && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute top-0.5 end-0.5 h-4 px-1 rounded-full border shadow font-mono-tabular text-[9px] font-extrabold inline-flex items-center gap-0.5 ${
                          (emberRemaining ?? 9) <= 1
                            ? 'bg-[#BE123C] text-white border-[#FDA4AF] animate-pulse'
                            : 'bg-[#C2410C] text-[#FFEDD5] border-[#FDBA74]'
                        }`}
                      >
                        <Flame className="w-2.5 h-2.5 stroke-[2.6]" />
                        <span>{emberRemaining}</span>
                      </span>
                    )}
                </>
              )}

              {/* Zone 2 (Unified Calm Veil + Realistic Progressive Cracking Ice Block) */}
              {hasSpecialPlanLock && !isConcealed && (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 ${innerFaceRadiusClass} flex items-end justify-center pb-0.5 overflow-hidden`}
                  style={{
                    background: isFrozenTile
                      ? isHeavilyCracked
                        ? 'linear-gradient(145deg, rgba(224,242,254,0.62) 0%, rgba(125,211,252,0.28) 48%, rgba(186,230,253,0.52) 100%)'
                        : 'linear-gradient(145deg, rgba(240,249,255,0.78) 0%, rgba(125,211,252,0.48) 48%, rgba(56,189,248,0.58) 100%)'
                      : 'rgba(12, 22, 17, 0.28)',
                    boxShadow: isFrozenTile
                      ? isHeavilyCracked
                        ? 'inset 0 0 0 2px rgba(224,242,254,0.92), inset 0 0 12px rgba(56,189,248,0.4)'
                        : 'inset 0 0 0 2px rgba(240,249,255,0.96), inset 0 0 16px rgba(14,165,233,0.45)'
                      : undefined,
                  }}
                >
                  {isFrozenTile ? (
                    <>
                      {/* Crystalline snow caps on top corners & diagonal ice sheen */}
                      <svg
                        viewBox="0 0 100 116"
                        preserveAspectRatio="none"
                        className="absolute inset-0 w-full h-full pointer-events-none"
                      >
                        {/* Diagonal glossy ice reflection */}
                        <polygon
                          points="0,0 44,0 10,60 0,60"
                          fill="rgba(255,255,255,0.34)"
                        />
                        <polygon
                          points="68,0 86,0 38,116 20,116"
                          fill="rgba(255,255,255,0.22)"
                        />
                        {/* Soft snow cap along top rim */}
                        <path
                          d="M0 0 H100 V13 C86 22, 74 9, 58 17 C42 25, 29 10, 14 18 C7 22, 2 16, 0 14 Z"
                          fill="rgba(248,252,255,0.82)"
                        />
                        {/* Frost crystals in bottom corners */}
                        <path
                          d="M0 100 L16 116 H0 Z M100 96 L82 116 H100 Z"
                          fill="rgba(224,242,254,0.68)"
                        />
                        {/* Intact subtle hairline fractures */}
                        <g
                          stroke="rgba(255,255,255,0.85)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                        >
                          <path
                            d="M16 14 L32 36 L26 52"
                            strokeWidth={isHeavilyCracked ? 2.8 : 1.6}
                            opacity={isHeavilyCracked ? 0.96 : 0.65}
                          />
                          <path
                            d="M84 18 L66 40 L74 56"
                            strokeWidth={isHeavilyCracked ? 2.6 : 1.4}
                            opacity={isHeavilyCracked ? 0.94 : 0.55}
                          />
                        </g>
                        {/* Deep spiderweb fracture cracks when ice is cracked (1 hit left / >=50% cracked) */}
                        {isHeavilyCracked && (
                          <g
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                          >
                            {/* Shadow crease for realistic glass/ice depth */}
                            <path
                              d="M32 36 L52 58 L46 82 L60 106 M52 58 L78 68 M46 82 L18 90 M52 58 L66 40 M26 52 L6 66"
                              stroke="#0369A1"
                              strokeWidth="4.2"
                              opacity="0.58"
                            />
                            {/* Bright white glistening crack edge */}
                            <path
                              d="M32 36 L52 58 L46 82 L60 106 M52 58 L78 68 M46 82 L18 90 M52 58 L66 40 M26 52 L6 66"
                              stroke="#FFFFFF"
                              strokeWidth="2.4"
                              opacity="0.98"
                            />
                          </g>
                        )}
                      </svg>

                      {/* Crisp Ice Layer Counter Badge (no lock/key confusion) */}
                      <span
                        className={`relative z-10 h-4 px-1.5 rounded-full border shadow font-mono-tabular text-[9px] font-extrabold inline-flex items-center gap-0.5 ${
                          isHeavilyCracked
                            ? 'bg-[#E0F2FE] text-[#0C4A6E] border-white'
                            : 'bg-[#0284C7] text-white border-[#BAE6FD]'
                        }`}
                      >
                        <Snowflake className="w-2.5 h-2.5 stroke-[2.6]" />
                        <span>{frozenRemaining}</span>
                      </span>
                    </>
                  ) : isCrownGuarded ? (
                    <span className="h-4 px-1.5 rounded-full bg-[#78350F]/95 text-[#FEF3C7] border border-[#F5C451]/85 shadow font-mono-tabular text-[9px] font-extrabold inline-flex items-center gap-0.5">
                      <Shield className="w-2.5 h-2.5 stroke-[2.5]" />
                      <Crown className="w-2 h-2 text-[#FDE047]" />
                      <span>{activeCrownKeysCount}</span>
                    </span>
                  ) : isCelestialOffTurn && tile.celestialPhase ? (
                    <span
                      className={`h-4 px-1.5 rounded-full border shadow inline-flex items-center gap-0.5 ${
                        tile.celestialPhase === 'SUN'
                          ? 'bg-[#451A03]/85 text-[#FDE68A]/85 border-[#F59E0B]/55'
                          : 'bg-[#1E1B4B]/85 text-[#C7D2FE]/90 border-[#818CF8]/55'
                      }`}
                    >
                      {tile.celestialPhase === 'SUN' ? (
                        <Sun className="w-2.5 h-2.5 stroke-[2.4]" />
                      ) : (
                        <Moon className="w-2.5 h-2.5 stroke-[2.4]" />
                      )}
                    </span>
                  ) : isChainLocked ? (
                    <span className="h-4 px-1.5 rounded-full bg-[#78350F]/95 text-[#FDE68A] border border-[#F59E0B]/80 shadow font-mono-tabular text-[9px] font-extrabold inline-flex items-center gap-0.5">
                      <Link2 className="w-2.5 h-2.5 stroke-[2.5]" />
                      <span>{tile.chainGroupNumber ?? 1}</span>
                    </span>
                  ) : isEmberCooled ? (
                    <span className="h-4 px-1.5 rounded-full bg-[#44403C]/95 text-[#E7E5E4] border border-[#A8A29E]/80 shadow font-mono-tabular text-[9px] font-extrabold inline-flex items-center gap-0.5">
                      <Flame className="w-2.5 h-2.5 stroke-[2.4]" />
                      <span>{emberCoolLeft}</span>
                    </span>
                  ) : null}
                </div>
              )}

              {/* Explosive Ice Shatter Shards Burst when last layer breaks */}
              {isIceShatteringNow && !reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 overflow-visible"
                >
                  <span className="absolute left-1/2 top-1/2 w-full h-full rounded-xl border-2 border-[#BAE6FD] animate-ice-ring" />
                  {[
                    { sx: '-28px', sy: '-32px', r0: '12deg', r1: '-145deg', sz: 'w-2.5 h-2.5' },
                    { sx: '26px', sy: '-30px', r0: '-8deg', r1: '130deg', sz: 'w-2.5 h-3' },
                    { sx: '-36px', sy: '-4px', r0: '20deg', r1: '-110deg', sz: 'w-2 h-3' },
                    { sx: '36px', sy: '2px', r0: '-15deg', r1: '155deg', sz: 'w-2.5 h-2' },
                    { sx: '-22px', sy: '30px', r0: '8deg', r1: '-160deg', sz: 'w-2 h-2.5' },
                    { sx: '24px', sy: '32px', r0: '-22deg', r1: '140deg', sz: 'w-2.5 h-2.5' },
                    { sx: '0px', sy: '-38px', r0: '35deg', r1: '190deg', sz: 'w-2 h-2' },
                    { sx: '4px', sy: '38px', r0: '-30deg', r1: '-185deg', sz: 'w-2 h-2' },
                  ].map((sh, i) => (
                    <span
                      key={i}
                      className={`absolute left-1/2 top-1/2 ${sh.sz} animate-ice-shard`}
                      style={
                        {
                          background:
                            i % 2 === 0
                              ? 'linear-gradient(135deg, #FFFFFF 0%, #7DD3FC 100%)'
                              : 'linear-gradient(135deg, #E0F2FE 0%, #0EA5E9 100%)',
                          clipPath: 'polygon(50% 0%, 100% 42%, 72% 100%, 12% 84%)',
                          boxShadow: '0 0 8px rgba(125,211,252,0.85)',
                          '--sx': sh.sx,
                          '--sy': sh.sy,
                          '--srot0': sh.r0,
                          '--srot1': sh.r1,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              )}

              {/* Locked-Tile Feedback Overlay */}
              {isLockedTarget && (
                <div className="absolute inset-0 rounded-[8px] bg-black/45 pointer-events-none flex items-center justify-center">
                  {lockedFeedback.reason === 'SIDE' ? (
                    <>
                      <span className="absolute -start-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#F5C451] text-[#141310] shadow-md flex items-center justify-center">
                        <Lock className="w-3 h-3 stroke-[2.5]" />
                      </span>
                      <span className="absolute -end-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#F5C451] text-[#141310] shadow-md flex items-center justify-center">
                        <Lock className="w-3 h-3 stroke-[2.5]" />
                      </span>
                    </>
                  ) : lockedFeedback.reason === 'FROST' || lockedFeedback.reason === 'SEALED' ? (
                    <span className="w-7 h-7 rounded-full bg-[#38BDF8] text-[#082F49] border border-white shadow-md flex items-center justify-center">
                      <Snowflake className="w-4 h-4 stroke-[2.5]" />
                    </span>
                  ) : lockedFeedback.reason === 'CROWN_GUARD' ? (
                    <span className="w-6 h-6 rounded-full bg-[#F59E0B] text-[#141310] shadow-md flex items-center justify-center">
                      <Shield className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                  ) : lockedFeedback.reason === 'CHAIN_LINK' ? (
                    <span className="w-6 h-6 rounded-full bg-[#34D399] text-[#062117] shadow-md flex items-center justify-center">
                      <Link2 className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                  ) : lockedFeedback.reason === 'EMBER_COOLED' ? (
                    <span className="w-6 h-6 rounded-full bg-[#78716C] text-white shadow-md flex items-center justify-center">
                      <Flame className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                  ) : lockedFeedback.reason === 'SUN_PHASE' ? (
                    <span className="w-6 h-6 rounded-full bg-[#FBBF24] text-[#141310] shadow-md flex items-center justify-center">
                      <Sun className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                  ) : lockedFeedback.reason === 'MOON_PHASE' ? (
                    <span className="w-6 h-6 rounded-full bg-[#818CF8] text-white shadow-md flex items-center justify-center">
                      <Moon className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                  ) : (
                    <span className="w-6 h-6 rounded-full bg-[#F5C451] text-[#141310] shadow-md flex items-center justify-center">
                      <Lock className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                  )}
                </div>
              )}

              {/* Lightweight Compositor Dimming Veil (replaces expensive per-tile CSS filter) */}
              {!isRemoving &&
                !hasSpecialPlanLock &&
                (isCoveredFromAbove || ((highFocusMode || highlightFreeTiles) && !isSelectable)) && (
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 ${innerFaceRadiusClass} z-10`}
                    style={{
                      backgroundColor: isCoveredFromAbove
                        ? highFocusMode
                          ? 'rgba(5, 16, 12, 0.44)'
                          : 'rgba(5, 16, 12, 0.28)'
                        : highFocusMode
                          ? 'rgba(5, 16, 12, 0.40)'
                          : 'rgba(5, 16, 12, 0.14)',
                    }}
                  />
                )}

              {/* Dedicated Hint Pulse Ring Overlay (isolated compositor-only transform/opacity pulse) */}
              {isHinted && (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -inset-[2px] ${tileRadiusClass} ring-2 ring-[#FDE047] shadow-[0_0_0_2px_rgba(212,175,55,0.85),0_0_18px_rgba(245,196,81,0.7)] z-20 ${
                    !reducedMotion ? 'animate-hint-pulse' : ''
                  }`}
                />
              )}
            </button>
          );
          });
        })()}
      </div>

      {lockedFeedback && (
        <div className="absolute bottom-2 inset-x-3 flex justify-center z-[999] pointer-events-none">
          <div className="px-4 py-2 rounded-xl bg-black/78 text-white text-xs sm:text-sm font-medium shadow-2xl border border-white/12 text-center max-w-sm leading-snug">
            {lockedFeedback.message}
          </div>
        </div>
      )}

      {/* Floating Match Score / Gem Popups */}
      <div className="fixed inset-0 pointer-events-none z-50">
        {popups.map((p) => (
          <div
            key={p.id}
            style={{
              left: `${p.xPx}px`,
              top: `${p.yPx}px`,
              transform: 'translate(-50%, -50%)',
            }}
            className={`absolute font-mono-tabular font-semibold text-sm px-2.5 py-1 rounded-full shadow-lg animate-float-score ${
              p.isGem
                ? 'bg-[#F5C451] text-[#0A2619]'
                : 'bg-[#072B23]/92 text-white border border-white/30'
            }`}
          >
            {p.text}
          </div>
        ))}
      </div>
    </div>
  );
};

export const MahjongBoard = React.memo(MahjongBoardImpl);

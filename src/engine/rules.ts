import { BoardMechanicContext, BoardTile } from './types.ts';

export type TileLockReason =
  | 'TOP'
  | 'SIDE'
  | 'SEALED'
  | 'FROST'
  | 'SUN_PHASE'
  | 'MOON_PHASE'
  | 'CROWN_GUARD'
  | 'CHAIN_LINK'
  | 'EMBER_COOLED'
  | null;

/**
 * Computes completed match pairs on the board (accounting for any unmatched tiles currently held in the tray).
 */
export function getMatchesCompleted(
  tiles: BoardTile[],
  trayTiles: BoardTile[] = []
): number {
  const activeCount = tiles.filter((t) => !t.removed).length;
  return Math.max(0, Math.floor((tiles.length - activeCount - trayTiles.length) / 2));
}

/**
 * Checks if two 2x2 half-unit tile rectangles overlap horizontally & vertically.
 * Each tile occupies [x, x + 2) x [y, y + 2).
 */
export function tilesOverlapXY(a: BoardTile, b: BoardTile): boolean {
  return Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
}

/**
 * True if any active tile sits on a higher layer overlapping this tile.
 */
export function isTileCovered(tile: BoardTile, activeTiles: BoardTile[]): boolean {
  for (let i = 0; i < activeTiles.length; i++) {
    const other = activeTiles[i];
    if (other.id === tile.id || other.removed) continue;
    if (other.z > tile.z && tilesOverlapXY(tile, other)) {
      return true;
    }
  }
  return false;
}

/**
 * Checks horizontal side blocking on the exact same layer.
 * A tile is blocked on the left if an active tile on the same layer touches or overlaps its left edge
 * within vertical overlap range |a.y - b.y| < 2.
 */
export function getSideBlocking(
  tile: BoardTile,
  activeTiles: BoardTile[]
): { blockedLeft: boolean; blockedRight: boolean } {
  let blockedLeft = false;
  let blockedRight = false;

  for (let i = 0; i < activeTiles.length; i++) {
    const other = activeTiles[i];
    if (other.id === tile.id || other.removed || other.z !== tile.z) continue;
    if (Math.abs(other.y - tile.y) >= 2) continue;

    // Left neighbor touches tile's left edge: other.x + 2 === tile.x (or slightly overlapping)
    if (other.x < tile.x && other.x + 2 >= tile.x) {
      blockedLeft = true;
    }
    // Right neighbor touches tile's right edge: tile.x + 2 === other.x
    if (other.x > tile.x && tile.x + 2 >= other.x) {
      blockedRight = true;
    }

    if (blockedLeft && blockedRight) break;
  }

  return { blockedLeft, blockedRight };
}

/**
 * Keystone Vault mechanic: wax-sealed tiles remain locked until `matchesCompleted >= sealUnlockAtMatches`.
 */
export function isTileSealLocked(
  tile: BoardTile,
  ctx?: BoardMechanicContext
): boolean {
  if (ctx?.ignoreSpecialLocks) return false;
  if (typeof tile.sealUnlockAtMatches !== 'number' || tile.sealUnlockAtMatches <= 0) {
    return false;
  }
  return (ctx?.matchesCompleted ?? 0) < tile.sealUnlockAtMatches;
}

/**
 * Returns total initial ice anchor layers on a frosted tile (0 if not frosted).
 */
export function getFrostTotalLayers(tile: BoardTile): number {
  return tile.frostAnchorNeighborIds?.length ?? 0;
}

/**
 * Returns how many active anchor neighbors still hold this frosted tile encased in ice.
 * Each time a neighboring anchor tile is matched/removed, the remaining layer count drops by 1
 * and the ice visibly cracks further until reaching 0 (shattered & unlocked).
 */
export function getFrostLayersRemaining(
  tile: BoardTile,
  activeTiles: BoardTile[]
): number {
  const anchors = tile.frostAnchorNeighborIds;
  if (!anchors || anchors.length === 0) return 0;
  const activeIds = new Set<string>();
  for (let i = 0; i < activeTiles.length; i++) {
    if (!activeTiles[i].removed) {
      activeIds.add(activeTiles[i].id);
    }
  }
  let remaining = 0;
  for (let i = 0; i < anchors.length; i++) {
    if (activeIds.has(anchors[i])) remaining += 1;
  }
  return remaining;
}

/**
 * Frost Shatter mechanic: a frosted tile stays firmly encased in ice while ANY of its
 * anchor neighbors remain active on the board. Matching each neighbor cracks the ice
 * progressively until all anchors are cleared and the ice shatters open.
 */
export function isTileFrostLocked(
  tile: BoardTile,
  activeTiles: BoardTile[],
  ctx?: BoardMechanicContext
): boolean {
  if (ctx?.ignoreSpecialLocks) return false;
  const anchors = tile.frostAnchorNeighborIds;
  if (!anchors || anchors.length === 0) return false;
  const activeIds = new Set<string>();
  for (let i = 0; i < activeTiles.length; i++) {
    if (!activeTiles[i].removed) {
      activeIds.add(activeTiles[i].id);
    }
  }
  return anchors.some((id) => activeIds.has(id));
}

/**
 * Solar/Lunar turn alternation: even matchesCompleted -> SUN, odd matchesCompleted -> MOON.
 */
export function getCurrentCelestialPhase(matchesCompleted = 0): 'SUN' | 'MOON' {
  return matchesCompleted % 2 === 0 ? 'SUN' : 'MOON';
}

/**
 * Solar/Lunar mechanic: Sun tiles are active on Sun turns, Moon tiles on Moon turns.
 * Automatically aligns both phases when <= 4 active board tiles remain so endgame never softlocks.
 */
export function isTileCelestialLocked(
  tile: BoardTile,
  activeTiles: BoardTile[],
  ctx?: BoardMechanicContext
): boolean {
  if (ctx?.ignoreSpecialLocks) return false;
  if (!tile.celestialPhase) return false;
  let remaining = 0;
  for (let i = 0; i < activeTiles.length; i++) {
    if (!activeTiles[i].removed) {
      remaining++;
      if (remaining > 4) break;
    }
  }
  if (remaining <= 4) return false;
  return tile.celestialPhase !== getCurrentCelestialPhase(ctx?.matchesCompleted ?? 0);
}

/**
 * Counts how many top-layer Crown Key tiles are still active on the board.
 */
export function getActiveCrownKeyCount(tiles: BoardTile[]): number {
  let count = 0;
  for (let i = 0; i < tiles.length; i++) {
    if (!tiles[i].removed && tiles[i].isCrownKey) {
      count++;
    }
  }
  return count;
}

/**
 * Crown Guard (Top-Down Excavation) mechanic:
 * Lower shielded tiles remain guarded while any active `isCrownKey` tile remains on the board.
 */
export function isTileCrownGuarded(
  tile: BoardTile,
  activeTiles: BoardTile[],
  ctx?: BoardMechanicContext
): boolean {
  if (ctx?.ignoreSpecialLocks) return false;
  if (!tile.crownGuarded) return false;
  return getActiveCrownKeyCount(activeTiles) > 0;
}

/**
 * Returns remaining matches before an Ember Fuse tile cools (<= 0 means expired/cooled or shattering).
 */
export function getEmberRemainingMatches(
  tile: BoardTile,
  matchesCompleted = 0
): number | null {
  if (typeof tile.emberDeadlineMatches !== 'number') return null;
  return tile.emberDeadlineMatches - matchesCompleted;
}

/**
 * Ember Fuse mechanic: if a countdown Ember tile expires (`matchesCompleted >= emberDeadlineMatches`)
 * while > 6 active tiles remain, it hardens into Obsidian for 2 matches (`deadline .. deadline + 1`)
 * before shattering open at `matchesCompleted >= emberDeadlineMatches + 2`.
 */
export function isTileEmberCooled(
  tile: BoardTile,
  activeTiles: BoardTile[],
  ctx?: BoardMechanicContext
): boolean {
  if (ctx?.ignoreSpecialLocks) return false;
  if (typeof tile.emberDeadlineMatches !== 'number') return false;
  const matches = ctx?.matchesCompleted ?? 0;
  if (matches < tile.emberDeadlineMatches || matches >= tile.emberDeadlineMatches + 2) {
    return false;
  }
  let remaining = 0;
  for (let i = 0; i < activeTiles.length; i++) {
    if (!activeTiles[i].removed) {
      remaining++;
      if (remaining > 6) break;
    }
  }
  return remaining > 6;
}

export function getEmberCoolRemaining(
  tile: BoardTile,
  activeTiles: BoardTile[],
  matchesCompleted = 0
): number {
  if (!isTileEmberCooled(tile, activeTiles, { matchesCompleted })) return 0;
  return Math.max(1, (tile.emberDeadlineMatches ?? 0) + 2 - matchesCompleted);
}

/**
 * Checks whether a tile passes all physical and non-chain mechanic rules (used to validate Twin Chain endpoints cleanly without recursion).
 */
export function isTileNonChainFree(
  tile: BoardTile,
  activeTiles: BoardTile[],
  ctx?: BoardMechanicContext
): boolean {
  if (tile.removed) return false;
  if (isTileCovered(tile, activeTiles)) return false;
  const { blockedLeft, blockedRight } = getSideBlocking(tile, activeTiles);
  if (blockedLeft && blockedRight) return false;
  if (ctx?.ignoreSpecialLocks) return true;
  if (isTileSealLocked(tile, ctx)) return false;
  if (isTileFrostLocked(tile, activeTiles, ctx)) return false;
  if (isTileCelestialLocked(tile, activeTiles, ctx)) return false;
  if (isTileCrownGuarded(tile, activeTiles, ctx)) return false;
  if (isTileEmberCooled(tile, activeTiles, ctx)) return false;
  return true;
}

/**
 * Twin Chains mechanic: when both endpoints of a chain remain on the board,
 * neither can be picked until BOTH endpoints are unblocked. Matching or picking one
 * immediately snaps the chain free for the remaining endpoint.
 */
export function isTileChainLocked(
  tile: BoardTile,
  activeTiles: BoardTile[],
  ctx?: BoardMechanicContext
): boolean {
  if (ctx?.ignoreSpecialLocks) return false;
  if (!tile.chainPartnerId) return false;
  let partner: BoardTile | undefined;
  for (let i = 0; i < activeTiles.length; i++) {
    const candidate = activeTiles[i];
    if (!candidate.removed && candidate.id === tile.chainPartnerId) {
      partner = candidate;
      break;
    }
  }
  if (!partner) return false;
  return !isTileNonChainFree(partner, activeTiles, ctx);
}

/**
 * Returns the specific reason why a tile is currently unselectable, or null if free.
 */
export function getTileLockReason(
  tile: BoardTile,
  tiles: BoardTile[],
  ctx?: BoardMechanicContext
): TileLockReason {
  if (tile.removed) return null;
  const active = tiles.filter((t) => !t.removed);
  if (isTileCovered(tile, active)) return 'TOP';
  const { blockedLeft, blockedRight } = getSideBlocking(tile, active);
  if (blockedLeft && blockedRight) return 'SIDE';
  if (isTileSealLocked(tile, ctx)) return 'SEALED';
  if (isTileFrostLocked(tile, active, ctx)) return 'FROST';
  if (isTileCelestialLocked(tile, active, ctx)) {
    return tile.celestialPhase === 'SUN' ? 'SUN_PHASE' : 'MOON_PHASE';
  }
  if (isTileCrownGuarded(tile, active, ctx)) return 'CROWN_GUARD';
  if (isTileEmberCooled(tile, active, ctx)) return 'EMBER_COOLED';
  if (isTileChainLocked(tile, active, ctx)) return 'CHAIN_LINK';
  return null;
}

/**
 * Genuine Mahjong Solitaire selectability + stage plan lock rules:
 * A tile is free/selectable iff:
 * 1. It is not removed.
 * 2. No active tile covers it from a higher layer.
 * 3. At least one horizontal side (left OR right) is unobstructed on the same layer.
 * 4. Active stage plan locks (Keystone Seal, Frost Shatter, Solar/Lunar, Crown Guard, Ember Fuse, Twin Chains) do not lock it.
 */
export function isTileSelectable(
  tile: BoardTile,
  tiles: BoardTile[],
  ctx?: BoardMechanicContext
): boolean {
  if (tile.removed) return false;
  return getTileLockReason(tile, tiles, ctx) === null;
}

/**
 * Returns the set of IDs for all currently selectable tiles.
 */
export function getSelectableTileIds(
  tiles: BoardTile[],
  ctx?: BoardMechanicContext
): Set<string> {
  const active = tiles.filter((t) => !t.removed);
  const selectable = new Set<string>();
  const activeById = new Map<string, BoardTile>();
  for (let i = 0; i < active.length; i++) {
    activeById.set(active[i].id, active[i]);
  }
  const eclipseAligned = active.length <= 4;
  const emberAligned = active.length <= 6;
  const matches = ctx?.matchesCompleted ?? 0;
  const currentPhase = getCurrentCelestialPhase(matches);
  const ignoreSpecial = Boolean(ctx?.ignoreSpecialLocks);
  const activeCrownKeys = getActiveCrownKeyCount(active);

  const nonChainFreeIds = new Set<string>();
  for (let i = 0; i < active.length; i++) {
    const tile = active[i];
    if (isTileCovered(tile, active)) continue;
    const { blockedLeft, blockedRight } = getSideBlocking(tile, active);
    if (blockedLeft && blockedRight) continue;
    if (!ignoreSpecial) {
      if (isTileSealLocked(tile, ctx)) continue;
      if (
        tile.frostAnchorNeighborIds &&
        tile.frostAnchorNeighborIds.length > 0 &&
        tile.frostAnchorNeighborIds.some((id) => activeById.has(id))
      ) {
        continue;
      }
      if (!eclipseAligned && tile.celestialPhase && tile.celestialPhase !== currentPhase) {
        continue;
      }
      if (tile.crownGuarded && activeCrownKeys > 0) {
        continue;
      }
      if (
        !emberAligned &&
        typeof tile.emberDeadlineMatches === 'number' &&
        matches >= tile.emberDeadlineMatches &&
        matches < tile.emberDeadlineMatches + 2
      ) {
        continue;
      }
    }
    nonChainFreeIds.add(tile.id);
  }

  for (let i = 0; i < active.length; i++) {
    const tile = active[i];
    if (!nonChainFreeIds.has(tile.id)) continue;
    if (
      !ignoreSpecial &&
      tile.chainPartnerId &&
      activeById.has(tile.chainPartnerId) &&
      !nonChainFreeIds.has(tile.chainPartnerId)
    ) {
      continue;
    }
    selectable.add(tile.id);
  }

  return selectable;
}

/**
 * Strategic move evaluator learned from master tile-matching tactics:
 * - Prioritizes urgent Ember countdown defusal & top-floor Crown keys
 * - Rewards breaking Frost anchors & snapping Twin Chains
 * - Simulates 1-ply lookahead to prefer pairs that unlock the most buried/pinched tiles (top-down excavation)
 */
export function scoreStrategicMove(
  tileA: BoardTile,
  tileB: BoardTile,
  tiles: BoardTile[],
  ctx?: BoardMechanicContext
): number {
  const matches = ctx?.matchesCompleted ?? 0;
  const beforeSelectable = getSelectableTileIds(tiles, ctx);

  let score = (tileA.z + tileB.z) * 14;

  // Urgent Ember defusal triage
  for (const t of [tileA, tileB]) {
    if (typeof t.emberDeadlineMatches === 'number') {
      const rem = t.emberDeadlineMatches - matches;
      if (rem > 0) {
        score += Math.max(15, (8 - rem) * 24);
      }
    }
    if (t.isCrownKey) {
      score += 48;
    }
    if (t.chainPartnerId) {
      score += 36;
    }
  }

  // Reward clearing Frost anchors tied to active tiles
  for (const other of tiles) {
    if (other.removed || !other.frostAnchorNeighborIds) continue;
    if (
      other.frostAnchorNeighborIds.includes(tileA.id) ||
      other.frostAnchorNeighborIds.includes(tileB.id)
    ) {
      score += 34;
    }
  }

  // 1-ply unlock lookahead: count newly opened tiles if [tileA, tileB] are cleared
  const nextTiles = tiles.map((bt) =>
    bt.id === tileA.id || bt.id === tileB.id ? { ...bt, removed: true } : bt
  );
  const afterSelectable = getSelectableTileIds(nextTiles, {
    matchesCompleted: matches + 1,
    ignoreSpecialLocks: ctx?.ignoreSpecialLocks,
  });

  let newlyOpened = 0;
  for (const id of afterSelectable) {
    if (!beforeSelectable.has(id)) {
      newlyOpened++;
    }
  }
  score += newlyOpened * 28;

  // Favor clearing pairs that already have an immediate follow-up legal move
  const nextMoves = findLegalMoves(nextTiles, {
    matchesCompleted: matches + 1,
    ignoreSpecialLocks: ctx?.ignoreSpecialLocks,
  });
  score += Math.min(8, nextMoves.length) * 4;

  return score;
}

export type HintReasonCode =
  | 'TRAY_MATCH'
  | 'EMBER_URGENT'
  | 'CROWN_KEY'
  | 'TWIN_CHAIN'
  | 'FROST_MELT'
  | 'UNLOCKS_TILES'
  | 'TOP_LAYER'
  | 'BEST_OPEN';

export interface HintReasonInfo {
  code: HintReasonCode;
  count?: number;
}

export function explainStrategicMove(
  tileA: BoardTile,
  tileB: BoardTile,
  tiles: BoardTile[],
  ctx?: BoardMechanicContext,
  isTrayMatch = false
): HintReasonInfo {
  if (isTrayMatch) {
    return { code: 'TRAY_MATCH' };
  }
  const matches = ctx?.matchesCompleted ?? 0;
  for (const t of [tileA, tileB]) {
    if (typeof t.emberDeadlineMatches === 'number' && t.emberDeadlineMatches - matches > 0) {
      return { code: 'EMBER_URGENT' };
    }
  }
  if (tileA.isCrownKey || tileB.isCrownKey) {
    return { code: 'CROWN_KEY' };
  }
  if (tileA.chainPartnerId || tileB.chainPartnerId) {
    return { code: 'TWIN_CHAIN' };
  }
  for (const other of tiles) {
    if (other.removed || !other.frostAnchorNeighborIds) continue;
    if (
      other.frostAnchorNeighborIds.includes(tileA.id) ||
      other.frostAnchorNeighborIds.includes(tileB.id)
    ) {
      return { code: 'FROST_MELT' };
    }
  }
  const beforeSelectable = getSelectableTileIds(tiles, ctx);
  const nextTiles = tiles.map((bt) =>
    bt.id === tileA.id || bt.id === tileB.id ? { ...bt, removed: true } : bt
  );
  const afterSelectable = getSelectableTileIds(nextTiles, {
    matchesCompleted: matches + 1,
    ignoreSpecialLocks: ctx?.ignoreSpecialLocks,
  });
  let newlyOpened = 0;
  for (const id of afterSelectable) {
    if (!beforeSelectable.has(id)) newlyOpened++;
  }
  if (newlyOpened > 0) {
    return { code: 'UNLOCKS_TILES', count: newlyOpened };
  }
  if (tileA.z > 0 || tileB.z > 0) {
    return { code: 'TOP_LAYER' };
  }
  return { code: 'BEST_OPEN' };
}

/**
 * Checks whether two tiles match by exact identical shape rule AND are both currently selectable.
 * No wildcard matching: two tiles match if and only if they have the exact same face shape.
 */
export function canMatchTiles(
  tileA: BoardTile,
  tileB: BoardTile,
  tiles: BoardTile[],
  ctx?: BoardMechanicContext
): boolean {
  if (tileA.id === tileB.id) return false;
  if (tileA.removed || tileB.removed) return false;
  if (
    tileA.face.id !== tileB.face.id ||
    tileA.face.matchGroup !== tileB.face.matchGroup
  ) {
    return false;
  }
  const selectable = getSelectableTileIds(tiles, ctx);
  return selectable.has(tileA.id) && selectable.has(tileB.id);
}

/**
 * Pure exact-shape face-match check (ignores board blocking).
 */
export function doFacesMatch(tileA: BoardTile, tileB: BoardTile): boolean {
  return (
    tileA.id !== tileB.id &&
    tileA.face.id === tileB.face.id &&
    tileA.face.matchGroup === tileB.face.matchGroup
  );
}

/**
 * Finds a free, currently-revealed upside-down (faceDown) partner tile on the board
 * that matches `tile` by exact shape, enabling a direct board-to-board match without
 * requiring a second click on the revealed tile.
 */
export function findMatchingRevealedFaceDownTile(
  tile: BoardTile,
  tiles: BoardTile[],
  revealedFaceDownUntil: Record<string, number>,
  nowMs: number,
  excludedIds?: Set<string>,
  ctx?: BoardMechanicContext
): BoardTile | undefined {
  const selectable = getSelectableTileIds(tiles, ctx);
  return tiles.find(
    (bt) =>
      bt.id !== tile.id &&
      !bt.removed &&
      !excludedIds?.has(bt.id) &&
      Boolean(bt.faceDown) &&
      (revealedFaceDownUntil[bt.id] ?? 0) > nowMs &&
      selectable.has(bt.id) &&
      doFacesMatch(bt, tile)
  );
}

/**
 * Finds all currently legal identical-shape matching pairs on the board.
 */
export function findLegalMoves(
  tiles: BoardTile[],
  ctx?: BoardMechanicContext
): Array<[BoardTile, BoardTile]> {
  const selectableIds = getSelectableTileIds(tiles, ctx);
  const freeTiles = tiles.filter((t) => !t.removed && selectableIds.has(t.id));

  const byShapeKey = new Map<string, BoardTile[]>();
  for (const tile of freeTiles) {
    const key = `${tile.face.id}::${tile.face.matchGroup}`;
    const arr = byShapeKey.get(key);
    if (arr) {
      arr.push(tile);
    } else {
      byShapeKey.set(key, [tile]);
    }
  }

  const pairs: Array<[BoardTile, BoardTile]> = [];
  for (const groupTiles of byShapeKey.values()) {
    for (let i = 0; i < groupTiles.length; i++) {
      for (let j = i + 1; j < groupTiles.length; j++) {
        pairs.push([groupTiles[i], groupTiles[j]]);
      }
    }
  }
  return pairs;
}

export function isBoardWon(tiles: BoardTile[]): boolean {
  return tiles.every((t) => t.removed);
}

export function isBoardDeadEnd(
  tiles: BoardTile[],
  ctx?: BoardMechanicContext
): boolean {
  const hasRemaining = tiles.some((t) => !t.removed);
  if (!hasRemaining) return false;
  return findLegalMoves(tiles, ctx).length === 0;
}

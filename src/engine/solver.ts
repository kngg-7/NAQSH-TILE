import { findLegalMoves, getSelectableTileIds } from './rules.ts';
import {
  BoardMechanicContext,
  BoardTile,
  DifficultyMetrics,
  DifficultyTier,
  SolverResult,
} from './types.ts';

export interface SolverOptions {
  maxNodes?: number;
  timeoutMs?: number;
  initialMatchesCompleted?: number;
  ignoreSpecialLocks?: boolean;
}

/**
 * Computes structural metrics for a board before solving.
 */
export function computeBoardStructuralMetrics(
  tiles: BoardTile[],
  ctx?: BoardMechanicContext
): {
  tileCount: number;
  layerCount: number;
  openingMoves: number;
  blockingRatio: number;
} {
  const active = tiles.filter((t) => !t.removed);
  const maxZ = active.reduce((acc, t) => Math.max(acc, t.z), 0);
  const selectableCount = getSelectableTileIds(active, ctx).size;
  const openingMoves = findLegalMoves(active, ctx).length;
  const blockingRatio = active.length > 0 ? 1 - selectableCount / active.length : 0;

  return {
    tileCount: active.length,
    layerCount: active.length > 0 ? maxZ + 1 : 0,
    openingMoves,
    blockingRatio: Number(blockingRatio.toFixed(3)),
  };
}

export function classifyDifficulty(
  tileCount: number,
  layerCount: number,
  openingMoves: number,
  blockingRatio: number,
  backtracks: number
): DifficultyTier {
  const complexityScore =
    tileCount * 0.4 +
    layerCount * 12 +
    blockingRatio * 45 +
    Math.min(backtracks, 40) * 1.4 -
    Math.min(openingMoves, 14) * 1.8;

  if (complexityScore < 58) return 'SERENE';
  if (complexityScore < 92) return 'BALANCED';
  if (complexityScore < 126) return 'STRATEGIC';
  return 'MASTER';
}

/**
 * Deterministic backtracking solver with heuristic move ordering and memoized dead-state pruning.
 * Verifies that a COMPLETE sequence of pair removals exists to clear every active tile.
 */
export function solveBoard(
  initialTiles: BoardTile[],
  options: SolverOptions = {}
): SolverResult {
  const maxNodes = options.maxNodes ?? 15000;
  const timeoutMs = options.timeoutMs ?? 250;
  const initialMatchesCompleted = options.initialMatchesCompleted ?? 0;
  const ignoreSpecialLocks = Boolean(options.ignoreSpecialLocks);
  const startTime = Date.now();

  const tiles: BoardTile[] = initialTiles.map((t) => ({ ...t }));
  const structural = computeBoardStructuralMetrics(tiles, {
    matchesCompleted: initialMatchesCompleted,
    ignoreSpecialLocks,
  });
  const activeCount = structural.tileCount;

  if (activeCount === 0) {
    return {
      solvable: true,
      solutionPath: [],
      nodesExplored: 1,
      backtracks: 0,
      timedOut: false,
      metrics: {
        ...structural,
        backtracks: 0,
        estimatedTier: 'SERENE',
      },
    };
  }

  if (activeCount % 2 !== 0 || structural.openingMoves === 0) {
    return {
      solvable: false,
      solutionPath: [],
      nodesExplored: 1,
      backtracks: 0,
      timedOut: false,
      metrics: {
        ...structural,
        backtracks: 0,
        estimatedTier: classifyDifficulty(
          structural.tileCount,
          structural.layerCount,
          structural.openingMoves,
          structural.blockingRatio,
          0
        ),
      },
    };
  }

  // Verify every exact tile shape among remaining tiles has an even count
  const groupCounts = new Map<string, number>();
  for (const t of tiles) {
    if (!t.removed) {
      const shapeKey = `${t.face.id}::${t.face.matchGroup}`;
      groupCounts.set(shapeKey, (groupCounts.get(shapeKey) ?? 0) + 1);
    }
  }
  for (const count of groupCounts.values()) {
    if (count % 2 !== 0) {
      return {
        solvable: false,
        solutionPath: [],
        nodesExplored: 1,
        backtracks: 0,
        timedOut: false,
        metrics: {
          ...structural,
          backtracks: 0,
          estimatedTier: 'MASTER',
        },
      };
    }
  }

  const visitedDeadStates = new Set<string>();
  const path: Array<[string, string]> = [];
  let nodesExplored = 0;
  let backtracks = 0;
  let timedOut = false;

  const tileById = new Map<string, BoardTile>();
  for (const t of tiles) {
    tileById.set(t.id, t);
  }

  function stateSignature(): string {
    // Compact signature of active tile IDs
    const activeIds: string[] = [];
    for (let i = 0; i < tiles.length; i++) {
      if (!tiles[i].removed) activeIds.push(tiles[i].id);
    }
    return activeIds.join(',');
  }

  function scorePairHeuristic(a: BoardTile, b: BoardTile): number {
    // Higher score = explore first:
    // 1. Urgent Ember deadline tiles must be defused before hardening.
    // 2. Top-floor Crown keys & higher z-layers unlock guarded tiles underneath.
    // 3. Chained pairs open dual wings promptly.
    let score = (a.z + b.z) * 10 + Math.abs(a.x - b.x) * 0.1;
    if (a.isCrownKey || b.isCrownKey) score += 28;
    if (a.chainPartnerId || b.chainPartnerId) score += 16;
    if (typeof a.emberDeadlineMatches === 'number') {
      score += Math.max(10, 60 - a.emberDeadlineMatches * 2);
    }
    if (typeof b.emberDeadlineMatches === 'number') {
      score += Math.max(10, 60 - b.emberDeadlineMatches * 2);
    }
    return score;
  }

  function dfs(remaining: number): boolean {
    if (remaining === 0) {
      return true;
    }

    nodesExplored++;
    if (nodesExplored >= maxNodes || Date.now() - startTime >= timeoutMs) {
      timedOut = true;
      return false;
    }

    const sig = stateSignature();
    if (visitedDeadStates.has(sig)) {
      return false;
    }

    const matchesCompleted =
      initialMatchesCompleted + Math.floor((activeCount - remaining) / 2);
    const moves = findLegalMoves(tiles, {
      matchesCompleted,
      ignoreSpecialLocks,
    });
    if (moves.length === 0) {
      visitedDeadStates.add(sig);
      return false;
    }

    // Order moves heuristically for fast convergence
    moves.sort((p1, p2) => scorePairHeuristic(p2[0], p2[1]) - scorePairHeuristic(p1[0], p1[1]));

    for (let i = 0; i < moves.length; i++) {
      const [a, b] = moves[i];
      const realA = tileById.get(a.id)!;
      const realB = tileById.get(b.id)!;

      realA.removed = true;
      realB.removed = true;
      path.push([realA.id, realB.id]);

      if (dfs(remaining - 2)) {
        return true;
      }

      path.pop();
      realA.removed = false;
      realB.removed = false;
      backtracks++;

      if (timedOut) {
        return false;
      }
    }

    visitedDeadStates.add(sig);
    return false;
  }

  const solvable = dfs(activeCount);
  const metrics: DifficultyMetrics = {
    ...structural,
    backtracks,
    estimatedTier: classifyDifficulty(
      structural.tileCount,
      structural.layerCount,
      structural.openingMoves,
      structural.blockingRatio,
      backtracks
    ),
  };

  return {
    solvable,
    solutionPath: solvable ? [...path] : [],
    nodesExplored,
    backtracks,
    timedOut,
    metrics,
  };
}

import { describe, expect, it } from 'vitest';
import {
  createFullMahjongPairs,
  createSpecialRewardPair,
  generateValidatedLevel,
  rollSpecialRewardKind,
  shuffleRemainingTiles,
} from '../generator.ts';
import {
  answerPatternMatrix,
  canSlideTile,
  clearMemoryMismatch,
  createAutoMiniGame,
  createMemorySanctuaryPuzzle,
  createPatternMatrixPuzzle,
  createSlidingMosaicPuzzle,
  flipMemoryCard,
  getMiniGameStageModeForLevel,
  getNextAutoMiniGameSpec,
  getSlidingMosaicHintIndex,
  MINI_GAME_MODES,
  moveSlidingTile,
  rollMiniGamePrize,
  undoSlidingTile,
} from '../minigames.ts';
import {
  CURATED_BLUEPRINTS,
  getLayoutDimensions,
  getStagePlanForLevel,
  getStagePlanUnlockLevel,
  MAX_BOARD_COLS,
  MAX_BOARD_ROWS,
  validateLayoutSlots,
  validatePyramidLayout,
} from '../layouts.ts';
import {
  canMatchTiles,
  doFacesMatch,
  findLegalMoves,
  findMatchingRevealedFaceDownTile,
  getActiveCrownKeyCount,
  getCurrentCelestialPhase,
  getEmberCoolRemaining,
  getEmberRemainingMatches,
  getMatchesCompleted,
  getSelectableTileIds,
  getTileLockReason,
  isBoardDeadEnd,
  isBoardWon,
  isTileSelectable,
  scoreStrategicMove,
} from '../rules.ts';
import {
  adjustComboForPauseResume,
  adjustDoubleScoreForPauseResume,
  advanceComboOnMatch,
  calculateMatchScore,
  calculateMatchScoreBreakdown,
  calculateStageStarRating,
  createInitialComboState,
  getComboPraiseSpec,
  getStagePlanScoreFactor,
  isComboExpired,
  isDoubleScoreActive,
  resetComboPreservingMax,
} from '../scoring.ts';
import { solveBoard } from '../solver.ts';
import {
  BoardTile,
  DEFAULT_SPECIAL_TILE_PROBABILITIES,
  TileFace,
} from '../types.ts';
import {
  claimDailyGift,
  claimMiniGameReward,
  claimSpecialTileReward,
  claimStreakMilestonePrize,
  createInitialEconomyState,
  creditGems,
  DAILY_GIFT_COOLDOWN_MS,
  DAILY_SPECIAL_TILE_CAPS,
  equipCosmetic,
  getClaimableStreakMilestones,
  getCosmeticUnlockPricing,
  getNextDailyGiftRemainingMs,
  getStreakRepairGemCost,
  grantVerifiedAdAssist,
  grantVerifiedBillingBundle,
  isDailyGiftAvailable,
  purchaseCosmetic,
  purchaseDailyAid,
  purchaseGemGiftBox,
  REAL_MONEY_GEM_PACKS,
  recordVerifiedCosmeticAdReward,
  refreshTrustedDailyAllowance,
  SHOP_GIFT_BOXES,
  STREAK_MILESTONE_PRIZES,
} from '../../store/economy.ts';
import {
  AdMobNativeAdapter,
  AdMobRewardedController,
  detectFreeWebToApkBridgeMode,
} from '../../store/admob.ts';
import { playBillingService } from '../../store/billing.ts';
import { COSMETICS_CATALOG } from '../../data/themes.ts';
import {
  ACHIEVEMENTS,
  getActiveDailyMissions,
  getNextTaskReplacementMs,
  getRotatingTimedMissions,
  getTwoHourSlotKey,
  TASK_ROTATION_INTERVAL_MS,
} from '../../data/missions.ts';
import {
  ActiveBoardSnapshot,
  createInitialPlayerState,
  evaluateAchievementProgress,
  getMissionMetricValue,
  getStreakMilestoneInfo,
  healLegacyActiveBoard,
  loadPlayerState,
  reconcilePeriods,
  restoreLostStreak,
} from '../../store/persistence.ts';
import {
  CRUSH_SFX_PACKS,
  getTrackCycleDurationMs,
  getTrackCycleSteps,
  getTrackStepNote,
  HAPTIC_PROFILES,
  MIN_MUSIC_CYCLE_DURATION_MS,
  MUSIC_CATEGORIES,
  MUSIC_TRACKS,
  resolveMatchHapticPattern,
  resolveSelectionHapticPattern,
  resolveSpecialEventHapticPattern,
  soundEngine,
  SpecialTriggerSoundKind,
  TOUCH_SFX_PACKS,
  triggerSelectionHaptic,
  triggerSpecialEventHaptic,
} from '../../store/audio.ts';
import {
  CloudPlayerRecord,
  getRankMedalTier,
  GlobalLeaderboardEntry,
  groupStageChampionsSummary,
  mergeCloudProgress,
  mergeGlobalLeaderboardEntries,
  mergeStageLeaderboardEntries,
  sanitizePublicNickname,
  sortGlobalLeaderboardEntries,
  sortStageLeaderboardEntries,
  StageLeaderboardEntry,
} from '../../store/firebase.ts';
import { triggerMatchHaptic } from '../../App.tsx';

function makeFace(id: string, group?: string): TileFace {
  return {
    id,
    suit: 'BAMBOO',
    rank: 1,
    matchGroup: group ?? id,
    labelEn: id,
    labelAr: id,
    cornerCode: id,
  };
}

describe('Mahjong Solitaire Rules Engine', () => {
  it('blocks tiles covered by a higher layer and tiles blocked on both horizontal sides', () => {
    const tiles: BoardTile[] = [
      { id: 'left', x: 0, y: 0, z: 0, face: makeFace('A'), removed: false },
      { id: 'mid', x: 2, y: 0, z: 0, face: makeFace('B'), removed: false },
      { id: 'right', x: 4, y: 0, z: 0, face: makeFace('C'), removed: false },
      { id: 'top', x: 2, y: 0, z: 1, face: makeFace('D'), removed: false },
    ];

    expect(isTileSelectable(tiles[0], tiles)).toBe(true); // left open
    expect(isTileSelectable(tiles[2], tiles)).toBe(true); // right open
    expect(isTileSelectable(tiles[1], tiles)).toBe(false); // covered AND side-blocked
    expect(isTileSelectable(tiles[3], tiles)).toBe(true); // top layer free

    // Remove top tile; mid is STILL blocked on both left & right
    tiles[3].removed = true;
    expect(isTileSelectable(tiles[1], tiles)).toBe(false);

    // Remove left tile; mid is now open on the left side
    tiles[0].removed = true;
    expect(isTileSelectable(tiles[1], tiles)).toBe(true);
  });

  it('requires exact identical shapes and rejects mismatched Season/Flower shapes', () => {
    const tiles: BoardTile[] = [
      { id: 's1', x: 0, y: 0, z: 0, face: makeFace('SEASON_1', 'SEASON'), removed: false },
      { id: 's2', x: 4, y: 0, z: 0, face: makeFace('SEASON_3', 'SEASON'), removed: false },
      { id: 'f1', x: 8, y: 0, z: 0, face: makeFace('FLOWER_1', 'FLOWER_1'), removed: false },
      { id: 's1b', x: 12, y: 0, z: 0, face: makeFace('SEASON_1', 'SEASON'), removed: false },
    ];

    expect(canMatchTiles(tiles[0], tiles[1], tiles)).toBe(false);
    expect(canMatchTiles(tiles[0], tiles[2], tiles)).toBe(false);
    expect(canMatchTiles(tiles[0], tiles[3], tiles)).toBe(true);
    expect(findLegalMoves(tiles).length).toBe(1);

    for (let lv = 1; lv <= 10; lv++) {
      const level = generateValidatedLevel(lv, 5150 + lv);
      const countsByShape = new Map<string, number>();
      for (const tile of level.tiles) {
        expect(tile.face.suit === 'SEASON' || tile.face.suit === 'FLOWER' ? tile.face.matchGroup === tile.face.id || tile.face.specialReward !== undefined : true).toBe(true);
        const key = `${tile.face.id}::${tile.face.matchGroup}`;
        countsByShape.set(key, (countsByShape.get(key) ?? 0) + 1);
      }
      for (const count of countsByShape.values()) {
        expect(count % 2).toBe(0);
      }
    }
  });

  it('detects win and dead-end states accurately', () => {
    const deadBoard: BoardTile[] = [
      { id: 'a1', x: 0, y: 0, z: 0, face: makeFace('X'), removed: false },
      { id: 'b1', x: 2, y: 0, z: 0, face: makeFace('Y'), removed: false },
      { id: 'b2', x: 4, y: 0, z: 0, face: makeFace('Y'), removed: false },
      { id: 'a2', x: 6, y: 0, z: 0, face: makeFace('X'), removed: false },
    ];
    // Only outer 'X' tiles are free -> legal move exists
    expect(isBoardDeadEnd(deadBoard)).toBe(false);
    expect(isBoardWon(deadBoard)).toBe(false);

    const trueDeadEnd: BoardTile[] = [
      { id: 'a1', x: 0, y: 0, z: 0, face: makeFace('X'), removed: false },
      { id: 'b1', x: 2, y: 0, z: 0, face: makeFace('Y'), removed: false },
      { id: 'a2', x: 4, y: 0, z: 0, face: makeFace('X'), removed: false },
      { id: 'b2', x: 6, y: 0, z: 0, face: makeFace('Y'), removed: false },
    ];
    expect(isBoardDeadEnd(trueDeadEnd)).toBe(true);

    const cleared = trueDeadEnd.map((t) => ({ ...t, removed: true }));
    expect(isBoardWon(cleared)).toBe(true);
  });
});

describe('Deterministic Solver & Procedural Generator', () => {
  it('validates all curated blueprints have zero same-layer overlaps and even slot counts', () => {
    for (const bp of CURATED_BLUEPRINTS) {
      const check = validateLayoutSlots(bp.slots);
      expect(check.valid, `${bp.id}: ${check.reason}`).toBe(true);
    }
  });

  it('rejects unsolvable dead-end boards in solver', () => {
    const unsolvable: BoardTile[] = [
      { id: 't0', x: 0, y: 0, z: 0, face: makeFace('A'), removed: false },
      { id: 't1', x: 2, y: 0, z: 0, face: makeFace('B'), removed: false },
      { id: 't2', x: 4, y: 0, z: 0, face: makeFace('A'), removed: false },
      { id: 't3', x: 6, y: 0, z: 0, face: makeFace('B'), removed: false },
    ];
    const res = solveBoard(unsolvable);
    expect(res.solvable).toBe(false);
  });

  it('generates solver-verified solvable levels across curated and procedural chambers', () => {
    for (let lv = 1; lv <= 8; lv++) {
      const level = generateValidatedLevel(lv, 424242 + lv);
      expect(level.tiles.length % 2).toBe(0);
      expect(findLegalMoves(level.tiles).length).toBeGreaterThanOrEqual(2);
      expect(level.solutionPreview.length).toBe(level.tiles.length / 2);

      // Verify deterministic seed reproducibility (layout + faces match on restart)
      const repeat = generateValidatedLevel(lv, 424242 + lv);
      expect(repeat.blueprintId).toBe(level.blueprintId);
      expect(repeat.tiles.map((t) => `${t.x},${t.y},${t.z}:${t.face.id}`)).toEqual(
        level.tiles.map((t) => `${t.x},${t.y},${t.z}:${t.face.id}`)
      );
    }
  });

  it('injects symmetric special reward pairs within jackpot limits and still passes solver', () => {
    const level = generateValidatedLevel(2, 777123, undefined, {
      probabilities: {
        BONUS_POINTS: 0.25,
        ASSIST_REWARD: 0.2,
        RARE_TREASURE: 0.15,
        JACKPOT: 0.2,
      },
      maxSpecialPairsPerLevel: 3,
      maxJackpotsPerLevel: 1,
    });

    expect(solveBoard(level.tiles).solvable).toBe(true);
    const specialTiles = level.tiles.filter((t) => Boolean(t.face.specialReward));
    expect(specialTiles.length).toBeGreaterThanOrEqual(2);
    expect(specialTiles.length % 2).toBe(0);

    const byKey = new Map<string, number>();
    let jackpotTiles = 0;
    for (const st of specialTiles) {
      const meta = st.face.specialReward!;
      byKey.set(meta.pairSeedKey, (byKey.get(meta.pairSeedKey) ?? 0) + 1);
      if (meta.kind === 'JACKPOT') jackpotTiles += 1;
    }
    for (const count of byKey.values()) {
      expect(count).toBe(2);
    }
    expect(jackpotTiles).toBeLessThanOrEqual(2);
  });

  it('safely shuffles remaining tiles while preserving counts and solvability', () => {
    const level = generateValidatedLevel(1, 1337);
    const moves = findLegalMoves(level.tiles);
    const [a, b] = moves[0];
    const partial = level.tiles.map((t) =>
      t.id === a.id || t.id === b.id ? { ...t, removed: true } : t
    );

    const shuffled = shuffleRemainingTiles(partial, 98765);
    expect(shuffled).not.toBeNull();
    const activeBefore = partial.filter((t) => !t.removed).map((t) => t.face.matchGroup).sort();
    const activeAfter = shuffled!.filter((t) => !t.removed).map((t) => t.face.matchGroup).sort();
    expect(activeAfter).toEqual(activeBefore);
    expect(solveBoard(shuffled!).solvable).toBe(true);
  });
});

describe('Scoring, Accelerated Combos, Double Score & Special Tile Probabilities', () => {
  it('accelerates fast consecutive combos, expires after inactivity, and shifts timers cleanly across pause', () => {
    let combo = createInitialComboState(7000);
    combo = advanceComboOnMatch(combo, 1000);
    expect(combo.count).toBe(1);
    expect(combo.multiplier).toBe(1.0);

    // Pause for 15s, resume, and match within 1.5s effective gap -> fast combo steps +2
    combo = adjustComboForPauseResume(combo, 15000);
    combo = advanceComboOnMatch(combo, 17500);
    expect(combo.count).toBe(3);
    expect(combo.multiplier).toBe(2.0);
    expect(isComboExpired(combo, 20000)).toBe(false);
    expect(isComboExpired(combo, 26000)).toBe(true);

    const reset = resetComboPreservingMax(combo);
    expect(reset.count).toBe(0);
    expect(reset.maxComboAchieved).toBe(3);

    const pausedDouble = adjustDoubleScoreForPauseResume(20_000, 5_000);
    expect(pausedDouble).toBe(25_000);
    expect(isDoubleScoreActive(pausedDouble, 24_000)).toBe(true);
    expect(isDoubleScoreActive(pausedDouble, 26_000)).toBe(false);

    // Consecutive hit praise words starting at x2 up to higher streaks with distinct colors & localization
    expect(getComboPraiseSpec(1, 'en')).toBeNull();
    const c2 = getComboPraiseSpec(2, 'en')!;
    const c3 = getComboPraiseSpec(3, 'en')!;
    const c4 = getComboPraiseSpec(4, 'en')!;
    const c5 = getComboPraiseSpec(5, 'en')!;
    const c6 = getComboPraiseSpec(6, 'en')!;
    const c7 = getComboPraiseSpec(7, 'en')!;
    const c8 = getComboPraiseSpec(8, 'en')!;
    const c9 = getComboPraiseSpec(9, 'en')!;
    const c10 = getComboPraiseSpec(10, 'en')!;
    expect(c2.word).toBe('Combo');
    expect(c2.hitLabel).toBe('x2');
    expect(c3.word).toBe('Great');
    expect(c3.hitLabel).toBe('x3');
    expect(c4.word).toBe('Wonderful');
    expect(c4.hitLabel).toBe('x4');
    expect(c5.word).toBe('Excellent');
    expect(c5.hitLabel).toBe('x5');
    expect(c6.word).toBe('Amazing');
    expect(c6.hitLabel).toBe('x6');
    expect(c7.word).toBe('Brilliant');
    expect(c8.word).toBe('Unstoppable');
    expect(c9.word).toBe('Dazzling');
    expect(c9.hitLabel).toBe('x9');
    expect(c10.word).toBe('Legendary');
    expect(new Set([c2.word, c3.word, c4.word, c5.word, c6.word, c7.word, c8.word, c9.word, c10.word]).size).toBe(9);
    expect(new Set([c2.textColor, c3.textColor, c4.textColor, c5.textColor, c6.textColor]).size).toBe(5);
    // Cycling past streak 20 keeps rotating motivating words cleanly
    expect(getComboPraiseSpec(21, 'en')!.word).toBe('Amazing');
    expect(getComboPraiseSpec(22, 'en')!.word).toBe('Brilliant');

    const ar2 = getComboPraiseSpec(2, 'ar')!;
    const ar3 = getComboPraiseSpec(3, 'ar')!;
    const ar4 = getComboPraiseSpec(4, 'ar')!;
    const ar5 = getComboPraiseSpec(5, 'ar')!;
    const ar6 = getComboPraiseSpec(6, 'ar')!;
    const ar7 = getComboPraiseSpec(7, 'ar')!;
    const ar9 = getComboPraiseSpec(9, 'ar')!;
    const ar10 = getComboPraiseSpec(10, 'ar')!;
    expect(ar2.word).toBe('تتابع');
    expect(ar2.hitLabel).toBe('×2');
    expect(ar3.word).toBe('عظيم');
    expect(ar4.word).toBe('رائع');
    expect(ar5.word).toBe('ممتاز');
    expect(ar6.word).toBe('مذهل');
    expect(ar7.word).toBe('بارع');
    expect(ar9.word).toBe('مبهر');
    expect(ar10.word).toBe('أسطوري');
    expect(new Set([ar6.word, ar7.word, ar9.word, ar10.word]).size).toBe(4);
  });

  it('computes mathematically exact single-award ScoreBreakdown with and without double score', () => {
    const tileA: BoardTile = { id: '1', x: 0, y: 0, z: 2, face: makeFace('A'), removed: false };
    const tileB: BoardTile = { id: '2', x: 2, y: 0, z: 0, face: makeFace('A'), removed: false };

    expect(calculateMatchScore(tileA, tileB, 'SERENE', 1.5)).toBe(225);

    const standard = calculateMatchScoreBreakdown(tileA, tileB, 'SERENE', 1.5);
    expect(standard.basePoints).toBe(150);
    expect(standard.comboBonus).toBe(75);
    expect(standard.specialBonus).toBe(0);
    expect(standard.basePoints + standard.comboBonus + standard.specialBonus).toBe(
      standard.totalPoints
    );

    const doubledTreasure = calculateMatchScoreBreakdown(tileA, tileB, 'SERENE', 1.5, {
      isDoubleScore: true,
      specialKind: 'RARE_TREASURE',
    });
    expect(doubledTreasure.basePoints).toBe(150);
    expect(doubledTreasure.comboBonus).toBe(75);
    expect(doubledTreasure.specialBonus).toBe(225 + 500);
    expect(
      doubledTreasure.basePoints + doubledTreasure.comboBonus + doubledTreasure.specialBonus
    ).toBe(doubledTreasure.totalPoints);
  });

  it('matches target special reward tile drop distribution across 200,000 samples', () => {
    const total = 200_000;
    let jackpot = 0;
    let treasure = 0;
    let assist = 0;
    let bonus = 0;

    for (let i = 0; i < total; i++) {
      const r = (i + 0.5) / total;
      const kind = rollSpecialRewardKind(r, DEFAULT_SPECIAL_TILE_PROBABILITIES);
      if (kind === 'JACKPOT') jackpot++;
      else if (kind === 'RARE_TREASURE') treasure++;
      else if (kind === 'ASSIST_REWARD') assist++;
      else if (kind === 'BONUS_POINTS') bonus++;
    }

    expect(jackpot / total).toBeCloseTo(0.0005, 4);
    expect(treasure / total).toBeCloseTo(0.004, 4);
    expect(assist / total).toBeCloseTo(0.006, 4);
    expect(bonus / total).toBeCloseTo(0.03, 4);
  });
});

describe('Audio Diversity, Daily Rotating Missions & Virtual Economy Integrity', () => {
  it('provides 6 genuinely distinct music genres and 16 customizable tile press-down & collision SFX packs', () => {
    expect(MUSIC_CATEGORIES.length).toBe(6);
    expect(TOUCH_SFX_PACKS.length).toBe(16);
    expect(CRUSH_SFX_PACKS.length).toBe(16);

    const touchIds = new Set(TOUCH_SFX_PACKS.map((p) => p.id));
    const crushIds = new Set(CRUSH_SFX_PACKS.map((p) => p.id));
    expect(touchIds.has('wood')).toBe(true);
    expect(touchIds.has('stone')).toBe(true);
    expect(touchIds.has('bamboo')).toBe(true);
    expect(touchIds.has('ceramic')).toBe(true);
    expect(touchIds.has('jade')).toBe(true);
    expect(touchIds.has('crystal')).toBe(true);
    expect(touchIds.has('metallic')).toBe(true);
    expect(touchIds.has('water_drop')).toBe(true);
    expect(touchIds.has('silk_brush')).toBe(true);
    expect(touchIds.has('sand_pebble')).toBe(true);
    expect(touchIds.has('temple_bell')).toBe(true);
    expect(touchIds.has('obsidian')).toBe(true);
    expect(touchIds.has('lotus_chime')).toBe(true);
    expect(touchIds.has('amber_resin')).toBe(true);
    expect(touchIds.has('sandalwood')).toBe(true);
    expect(touchIds.has('celestial_ice')).toBe(true);

    expect(crushIds.has('wood_collision')).toBe(true);
    expect(crushIds.has('stone_collision')).toBe(true);
    expect(crushIds.has('bamboo_snap')).toBe(true);
    expect(crushIds.has('porcelain_shatter')).toBe(true);
    expect(crushIds.has('jade_fracture')).toBe(true);
    expect(crushIds.has('crystal_break')).toBe(true);
    expect(crushIds.has('metal_clang')).toBe(true);
    expect(crushIds.has('water_splash')).toBe(true);
    expect(crushIds.has('silk_flutter')).toBe(true);
    expect(crushIds.has('sand_avalanche')).toBe(true);
    expect(crushIds.has('temple_gong')).toBe(true);
    expect(crushIds.has('obsidian_shatter')).toBe(true);
    expect(crushIds.has('lotus_bloom')).toBe(true);
    expect(crushIds.has('amber_crack')).toBe(true);
    expect(crushIds.has('sandalwood_clack')).toBe(true);
    expect(crushIds.has('glacial_shatter')).toBe(true);

    for (const pack of TOUCH_SFX_PACKS) {
      expect(pack.nameEn.trim().length).toBeGreaterThan(0);
      expect(pack.nameAr.trim().length).toBeGreaterThan(0);
      expect(crushIds.has(pack.pairedCrushId)).toBe(true);
      expect(() => {
        soundEngine.previewTouchPack(pack.id);
        soundEngine.playSelect({ trayCount: 2, isCrownKey: true });
        soundEngine.playButtonTap();
        soundEngine.playBlocked('FROST');
      }).not.toThrow();
    }

    for (const pack of CRUSH_SFX_PACKS) {
      expect(pack.nameEn.trim().length).toBeGreaterThan(0);
      expect(pack.nameAr.trim().length).toBeGreaterThan(0);
      expect(touchIds.has(pack.pairedTouchId)).toBe(true);
      expect(() => {
        soundEngine.previewCrushPack(pack.id);
        soundEngine.playMatch(2, undefined, true);
      }).not.toThrow();
    }

    const specialTriggers: SpecialTriggerSoundKind[] = [
      'CROWN_SHIELD_DROP',
      'CHAIN_SNAP',
      'EMBER_DEFUSE',
      'FROST_MELT',
      'VAULT_OPEN',
      'CELESTIAL_SHIFT',
      'TRAY_WARNING',
    ];
    expect(() => {
      soundEngine.playComboStinger(2);
      soundEngine.playComboStinger(6);
      soundEngine.playComboStinger(8);
      for (const trigger of specialTriggers) {
        soundEngine.playSpecialTrigger(trigger);
      }
    }).not.toThrow();

    const coveredCategories = new Set(MUSIC_TRACKS.map((tr) => tr.categoryId));
    for (const cat of MUSIC_CATEGORIES) {
      expect(coveredCategories.has(cat.id)).toBe(true);
    }

    const distinctProfiles = new Set(MUSIC_TRACKS.map((tr) => tr.styleProfile));
    expect(distinctProfiles.size).toBeGreaterThanOrEqual(6);

    for (const track of MUSIC_TRACKS) {
      const cycleDurationMs = track.melody.length * track.stepMs;
      expect(cycleDurationMs).toBeGreaterThanOrEqual(10_000);
      expect(track.id).not.toBe('soft_piano');
      expect(track.id).not.toBe('autumn_etude');
      expect((track.categoryId as string)).not.toBe('classical');
      expect((track.styleProfile as string)).not.toBe('classical_piano');
    }

    expect(MUSIC_CATEGORIES.some((c) => (c.id as string) === 'classical')).toBe(false);
    expect(MUSIC_CATEGORIES.some((c) => c.id === 'trees_birds')).toBe(true);
    expect(MUSIC_CATEGORIES.some((c) => c.id === 'nature')).toBe(true);

    expect(() => {
      soundEngine.configure({ musicContext: 'GAME', trackId: 'soft_piano' });
      const migrated = soundEngine.getCurrentTrack();
      expect(migrated.id).toBe('forest_stream');
      expect(migrated.styleProfile).toBe('nature_ambience');
    }).not.toThrow();
  });

  it('rotates daily missions cleanly across consecutive UTC days without exact repetition', () => {
    const day1 = getActiveDailyMissions('2026-11-20', 4).map((m) => m.id);
    const day2 = getActiveDailyMissions('2026-11-21', 4).map((m) => m.id);
    const day3 = getActiveDailyMissions('2026-11-22', 4).map((m) => m.id);

    expect(new Set(day1).size).toBe(4);
    expect(day1).not.toEqual(day2);
    expect(day2).not.toEqual(day3);
  });

  it('enforces idempotency, special tile daily caps, prevents duplicate purchases, and detects clock rollback', () => {
    let econ = createInitialEconomyState(1_700_000_000_000);
    expect(econ.gems).toBe(25);

    const sp1 = claimSpecialTileReward(econ, {
      pairSeedKey: 'sp_100_0_RARE_TREASURE',
      kind: 'RARE_TREASURE',
      nowMs: 1_700_000_000_000,
    });
    expect(sp1.applied).toBe(true);
    expect(sp1.gemsGranted).toBe(5);
    expect(sp1.state.gems).toBe(30);

    // Simulated Undo/Restart replay of the same pairSeedKey must reject
    const spReplay = claimSpecialTileReward(sp1.state, {
      pairSeedKey: 'sp_100_0_RARE_TREASURE',
      kind: 'RARE_TREASURE',
      nowMs: 1_700_000_001_000,
    });
    expect(spReplay.applied).toBe(false);
    expect(spReplay.state.gems).toBe(30);

    // Daily Jackpot cap (max 1 per day)
    const jp1 = claimSpecialTileReward(spReplay.state, {
      pairSeedKey: 'sp_200_1_JACKPOT',
      kind: 'JACKPOT',
      nowMs: 1_700_000_002_000,
    });
    expect(jp1.applied).toBe(true);
    expect(DAILY_SPECIAL_TILE_CAPS.JACKPOT).toBe(1);

    const jp2 = claimSpecialTileReward(jp1.state, {
      pairSeedKey: 'sp_201_2_JACKPOT',
      kind: 'JACKPOT',
      nowMs: 1_700_000_003_000,
    });
    expect(jp2.applied).toBe(false);

    // Already-spawned on-board ASSIST_REWARD tiles must always grant +1 once, even above daily spawn cap
    const ar1 = claimSpecialTileReward(jp2.state, {
      pairSeedKey: 'sp_300_0_ASSIST_REWARD',
      kind: 'ASSIST_REWARD',
      assistType: 'HINT',
      nowMs: 1_700_000_003_100,
      honorSpawnedTile: true,
    });
    const ar2 = claimSpecialTileReward(ar1.state, {
      pairSeedKey: 'sp_300_1_ASSIST_REWARD',
      kind: 'ASSIST_REWARD',
      assistType: 'HINT',
      nowMs: 1_700_000_003_200,
      honorSpawnedTile: true,
    });
    const arReplay = claimSpecialTileReward(ar2.state, {
      pairSeedKey: 'sp_300_1_ASSIST_REWARD',
      kind: 'ASSIST_REWARD',
      assistType: 'HINT',
      nowMs: 1_700_000_003_300,
      honorSpawnedTile: true,
    });
    expect(ar1.applied).toBe(true);
    expect(ar2.applied).toBe(true);
    expect(arReplay.applied).toBe(false);
    expect(ar2.state.assistance.hintsRemaining).toBe(
      jp2.state.assistance.hintsRemaining + 2
    );

    // Insufficient funds rejected (no negative balance; 42 Gems < 100 Gems)
    const pInsufficient = purchaseCosmetic(jp2.state, 'tile_obsidian_gold');
    expect(pInsufficient.success).toBe(false);
    expect(pInsufficient.state.gems).toBe(42);

    // Credit Gems (with nonce deduplication) & purchase cosmetic; prevent duplicate purchase
    const topup = creditGems(pInsufficient.state, {
      idempotencyKey: 'test_topup_100',
      type: 'REWARDED_AD',
      amount: 100,
      labelEn: 'Test Topup',
      labelAr: 'شحن تجريبي',
      nowMs: 1_700_000_004_000,
    });
    expect(topup.applied).toBe(true);

    const p1 = purchaseCosmetic(topup.state, 'board_kyoto_garden');
    expect(p1.success).toBe(true);
    expect(p1.chargedGems).toBe(100);
    expect(p1.state.gems).toBe(42);

    const p2 = purchaseCosmetic(p1.state, 'board_kyoto_garden');
    expect(p2.success).toBe(false);

    // Clock rollback detection
    const tampered = refreshTrustedDailyAllowance(p2.state, 1_690_000_000_000);
    expect(tampered.clockTamperDetected).toBe(true);
  });
});

describe('AdMob Rewarded Verification & Anti-Cheat Flow', () => {
  function createMockAdapter(overrides?: Partial<AdMobNativeAdapter>): {
    adapter: AdMobNativeAdapter;
    controllerRef: { current?: AdMobRewardedController };
    state: { loaded: boolean; loadCalls: number; showCalls: number; lastNonce: string };
  } {
    const state = { loaded: false, loadCalls: 0, showCalls: 0, lastNonce: '' };
    const controllerRef: { current?: AdMobRewardedController } = {};
    const adapter: AdMobNativeAdapter = {
      isOnline: () => true,
      getEnvironment: () => 'ANDROID_NATIVE',
      isAdLoaded: () => state.loaded,
      loadRewardedAd: (_unitId, sessionNonce) => {
        state.loadCalls += 1;
        state.lastNonce = sessionNonce;
      },
      showRewardedAd: (sessionNonce) => {
        state.showCalls += 1;
        state.lastNonce = sessionNonce;
      },
      verifyNonceWithServer: async () => true,
      ...overrides,
    };
    return { adapter, controllerRef, state };
  }

  it('denies rewards when offline, in browser preview, or on load/show failure', async () => {
    // 1. Offline -> NO reward
    const offlineMock = createMockAdapter({ isOnline: () => false });
    const offlineCtrl = new AdMobRewardedController({ adapter: offlineMock.adapter });
    const offlineRes = await offlineCtrl.requestAndShowRewardedAd({ kind: 'STORE_GEMS' });
    expect(offlineRes.earned).toBe(false);
    expect(offlineRes.status).toBe('OFFLINE');
    expect(offlineMock.state.showCalls).toBe(0);

    // 2. Browser preview -> NO reward
    const browserMock = createMockAdapter({ getEnvironment: () => 'BROWSER_PREVIEW' });
    const browserCtrl = new AdMobRewardedController({ adapter: browserMock.adapter });
    const browserRes = await browserCtrl.requestAndShowRewardedAd({ kind: 'STORE_GEMS' });
    expect(browserRes.earned).toBe(false);
    expect(browserRes.status).toBe('UNAVAILABLE_IN_BROWSER');

    // 3. Load failure -> NO reward
    const loadFailMock = createMockAdapter();
    const loadFailCtrl = new AdMobRewardedController({ adapter: loadFailMock.adapter });
    loadFailCtrl.initialize();
    const loadFailPromise = loadFailCtrl.requestAndShowRewardedAd({
      kind: 'COSMETIC_AD',
      cosmeticId: 'tile_aged_bamboo',
    });
    loadFailCtrl.onAdFailedToLoad(loadFailMock.state.lastNonce, 3, 'NO_FILL');
    const loadFailRes = await loadFailPromise;
    expect(loadFailRes.earned).toBe(false);
    expect(loadFailRes.status).toBe('LOAD_FAILED');

    // 4. Show failure -> NO reward
    const showFailMock = createMockAdapter();
    showFailMock.state.loaded = true;
    const showFailCtrl = new AdMobRewardedController({ adapter: showFailMock.adapter });
    showFailCtrl.initialize();
    const showFailPromise = showFailCtrl.requestAndShowRewardedAd({ kind: 'ASSIST_REFILL' });
    showFailCtrl.onAdFailedToShowFullScreenContent(showFailMock.state.lastNonce, 99, 'FAILED_SHOW');
    const showFailRes = await showFailPromise;
    expect(showFailRes.earned).toBe(false);
    expect(showFailRes.status).toBe('SHOW_FAILED');
  });

  it('denies early dismissal, blocks duplicate taps, grants strictly once on onUserEarnedReward, and rejects replay nonces', async () => {
    const mock = createMockAdapter();
    const ctrl = new AdMobRewardedController({ adapter: mock.adapter });
    ctrl.initialize();

    // Dismissed without onUserEarnedReward -> NO reward
    const earlyPromise = ctrl.requestAndShowRewardedAd({ kind: 'STORE_GEMS' });
    const earlyNonce = mock.state.lastNonce;
    ctrl.onAdLoaded(earlyNonce);
    ctrl.onAdShowedFullScreenContent(earlyNonce);
    ctrl.onAdDismissedFullScreenContent(earlyNonce);
    const earlyRes = await earlyPromise;
    expect(earlyRes.earned).toBe(false);
    expect(earlyRes.status).toBe('DISMISSED_WITHOUT_REWARD');

    // Valid completion with duplicate rapid tap AND duplicate callback firing
    let econ = createInitialEconomyState(1_700_000_000_000);
    const validPromise = ctrl.requestAndShowRewardedAd({
      kind: 'COSMETIC_AD',
      cosmeticId: 'tile_aged_bamboo',
    });
    const validNonce = mock.state.lastNonce;

    // Rapid duplicate tap while in-flight
    const dupTapRes = await ctrl.requestAndShowRewardedAd({
      kind: 'COSMETIC_AD',
      cosmeticId: 'tile_aged_bamboo',
    });
    expect(dupTapRes.earned).toBe(false);
    expect(dupTapRes.status).toBe('BUSY_DUPLICATE_TAP');

    ctrl.onAdLoaded(validNonce);
    ctrl.onAdShowedFullScreenContent(validNonce);
    ctrl.onUserEarnedReward(validNonce, { type: 'gems', amount: 1 });
    ctrl.onUserEarnedReward(validNonce, { type: 'gems', amount: 1 }); // duplicate callback ignored
    ctrl.onAdDismissedFullScreenContent(validNonce);

    const validRes = await validPromise;
    expect(validRes.earned).toBe(true);
    expect(validRes.status).toBe('REWARD_EARNED');

    // Economy deduplication on nonce
    const r1 = recordVerifiedCosmeticAdReward(econ, 'tile_aged_bamboo', validRes.nonce);
    expect(r1.applied).toBe(true);
    expect(r1.adsWatched).toBe(1);
    const rReplay = recordVerifiedCosmeticAdReward(r1.state, 'tile_aged_bamboo', validRes.nonce);
    expect(rReplay.applied).toBe(false);
    expect(rReplay.adsWatched).toBe(1);

    // Assist ad nonce deduplication
    const a1 = grantVerifiedAdAssist(rReplay.state, 'HINT', validRes.nonce, 2);
    expect(a1.applied).toBe(true);
    const aReplay = grantVerifiedAdAssist(a1.state, 'HINT', validRes.nonce, 2);
    expect(aReplay.applied).toBe(false);

    // Gem credit nonce deduplication
    const g1 = creditGems(aReplay.state, {
      idempotencyKey: `store_ad_${validRes.nonce}`,
      type: 'REWARDED_AD',
      amount: 6,
      labelEn: 'Ad Gems',
      labelAr: 'جواهر إعلان',
    });
    expect(g1.applied).toBe(true);
    const gReplay = creditGems(g1.state, {
      idempotencyKey: `store_ad_${validRes.nonce}`,
      type: 'REWARDED_AD',
      amount: 6,
      labelEn: 'Ad Gems',
      labelAr: 'جواهر إعلان',
    });
    expect(gReplay.applied).toBe(false);
  });
});

describe('Cosmetic Store Categories, Discount Pricing, Independent Progress & Zero CJK Faces', () => {
  it('covers all 5 categories with 100-Gem default locked pricing and ad unlockability', () => {
    const categories = new Set(COSMETICS_CATALOG.map((c) => c.category));
    expect(categories.has('TILE')).toBe(true);
    expect(categories.has('BOARD')).toBe(true);
    expect(categories.has('BACKGROUND')).toBe(true);
    expect(categories.has('MATCH_EFFECT')).toBe(true);
    expect(categories.has('PARTICLE_EFFECT')).toBe(true);

    expect(COSMETICS_CATALOG.length).toBeLessThanOrEqual(50);
    expect(categories.has('HOME_WALLPAPER')).toBe(true);

    const lockedItems = COSMETICS_CATALOG.filter((c) => c.priceGems > 0);
    expect(lockedItems.length).toBeGreaterThanOrEqual(15);

    const animatedHomeWallpapers = lockedItems.filter(
      (c) => c.category === 'HOME_WALLPAPER' && Boolean(c.motionEffect)
    );
    expect(animatedHomeWallpapers.length).toBeGreaterThanOrEqual(3);
    for (const animItem of animatedHomeWallpapers) {
      expect(animItem.priceGems).toBeGreaterThan(100);
      expect(animItem.adUnlockable).toBe(false);
    }

    const regularLockedItems = lockedItems.filter(
      (c) => !(c.category === 'HOME_WALLPAPER' && Boolean(c.motionEffect))
    );
    for (const item of regularLockedItems) {
      expect(item.priceGems).toBe(100);
      expect(item.adUnlockable).toBe(true);
    }
  });

  it('generates zero CJK characters in tile faces across levels 1 to 12', () => {
    const cjkRegex = /[\u3040-\u30ff\u3400-\u9fff]/;
    for (let lv = 1; lv <= 12; lv++) {
      const level = generateValidatedLevel(lv, 9000 + lv);
      for (const tile of level.tiles) {
        expect(cjkRegex.test(tile.face.id)).toBe(false);
        expect(cjkRegex.test(tile.face.labelEn)).toBe(false);
        expect(cjkRegex.test(tile.face.labelAr)).toBe(false);
        expect(cjkRegex.test(tile.face.cornerCode)).toBe(false);
      }
    }
  });

  it('tracks 0/3..3/3 ad progress independently, computes 100-Gem discount, equips all categories, and preserves across serialization & day resets', () => {
    let econ = createInitialEconomyState(1_700_000_000_000);
    const bamboo = COSMETICS_CATALOG.find((c) => c.id === 'tile_aged_bamboo')!;
    const kyoto = COSMETICS_CATALOG.find((c) => c.id === 'board_kyoto_garden')!;

    // 0 ads -> 100 Gems remaining
    expect(getCosmeticUnlockPricing(bamboo, econ).remainingPrice).toBe(100);

    // Watch 1 verified ad on tile_aged_bamboo -> remaining price drops to 0 Gems; kyoto untouched
    const s1 = recordVerifiedCosmeticAdReward(econ, bamboo.id, 'seq_nonce_1');
    expect(s1.adsWatched).toBe(1);
    expect(s1.autoUnlocked).toBe(false);
    expect(getCosmeticUnlockPricing(bamboo, s1.state).remainingPrice).toBe(0);
    expect(getCosmeticUnlockPricing(kyoto, s1.state).adsWatched).toBe(0);
    expect(getCosmeticUnlockPricing(kyoto, s1.state).remainingPrice).toBe(100);

    // Free discounted purchase at 0 remaining Gems succeeds without deducting balance
    const gemsBefore = s1.state.gems;
    const freeUnlock = purchaseCosmetic(s1.state, bamboo.id);
    expect(freeUnlock.success).toBe(true);
    expect(freeUnlock.chargedGems).toBe(0);
    expect(freeUnlock.state.gems).toBe(gemsBefore);
    expect(freeUnlock.state.equippedTileId).toBe(bamboo.id);

    // Watch 3 separate ads on board_kyoto_garden -> auto-unlocks & equips at 3/3
    let progState = freeUnlock.state;
    for (let i = 1; i <= 3; i++) {
      const res = recordVerifiedCosmeticAdReward(progState, kyoto.id, `kyoto_nonce_${i}`);
      expect(res.applied).toBe(true);
      expect(res.adsWatched).toBe(i);
      expect(res.autoUnlocked).toBe(i === 3);
      progState = res.state;
    }
    expect(progState.ownedCosmetics.includes(kyoto.id)).toBe(true);
    expect(progState.equippedBoardId).toBe(kyoto.id);

    // Independent category equipping + roundtrip serialization + daily reset preservation
    progState = {
      ...progState,
      ownedCosmetics: [
        ...progState.ownedCosmetics,
        'bg_walnut_linen',
        'effect_jade_starburst',
        'particle_celestial_shards',
      ],
    };
    progState = equipCosmetic(progState, 'bg_walnut_linen');
    progState = equipCosmetic(progState, 'effect_jade_starburst');
    progState = equipCosmetic(progState, 'particle_celestial_shards');

    const roundtrip = JSON.parse(JSON.stringify(progState)) as typeof progState;
    expect(roundtrip.equippedBackgroundId).toBe('bg_walnut_linen');
    expect(roundtrip.equippedEffectId).toBe('effect_jade_starburst');
    expect(roundtrip.equippedParticleId).toBe('particle_celestial_shards');
    expect(roundtrip.cosmeticAdProgress[kyoto.id]).toBe(3);

    const nextDayState = refreshTrustedDailyAllowance(
      roundtrip,
      1_700_000_000_000 + 2 * 86_400_000
    );
    expect(nextDayState.cosmeticAdProgress[kyoto.id]).toBe(3);
  });

  it('replaces one task cleanly every 2 hours with accurate countdown and preserved continuing progress', () => {
    const t0 = 1_700_000_000_000;
    const slot0Key = getTwoHourSlotKey(t0);
    const slot1Key = getTwoHourSlotKey(t0 + TASK_ROTATION_INTERVAL_MS);
    expect(slot1Key).not.toBe(slot0Key);

    const remaining0 = getNextTaskReplacementMs(t0);
    expect(remaining0).toBeGreaterThan(0);
    expect(remaining0).toBeLessThanOrEqual(TASK_ROTATION_INTERVAL_MS);

    const tasks0 = getRotatingTimedMissions(t0, 4);
    const tasks1 = getRotatingTimedMissions(t0 + TASK_ROTATION_INTERVAL_MS, 4);
    expect(tasks0.length).toBe(4);
    expect(tasks1.length).toBe(4);
    expect(new Set(tasks0.map((m) => m.id)).size).toBe(4);
    expect(new Set(tasks1.map((m) => m.id)).size).toBe(4);
    // Index 0 in slot 1 must be a brand-new task that was not in slot 0
    expect(tasks0.some((m) => m.id === tasks1[0].id)).toBe(false);
    // Remaining 3 tasks shift forward cleanly
    expect(tasks1.slice(1).map((m) => m.id)).toEqual(tasks0.slice(0, 3).map((m) => m.id));

    // Persistence reconciliation retains claim/progress for continuing tasks and resets newest task cleanly
    const initial = createInitialPlayerState(t0);
    const continuingTask = tasks0[0];
    const progressed = {
      ...initial,
      timedTasks: {
        ...initial.timedTasks!,
        matches: 12,
        tilesMatched: 24,
        levelsCleared: 2,
        pointsEarned: 800,
        claimedIds: [continuingTask.id],
      },
    };

    const rolled = reconcilePeriods(progressed, t0 + TASK_ROTATION_INTERVAL_MS);
    expect(rolled.timedTasks?.periodKey).toBe(slot1Key);
    expect(rolled.timedTasks?.claimedIds).toContain(continuingTask.id);
    // Brand-new task at index 0 must start at 0 progress and unclaimed
    expect(getMissionMetricValue(tasks1[0], rolled.timedTasks!)).toBe(0);
    expect(rolled.timedTasks?.claimedIds).not.toContain(tasks1[0].id);
  });
});

describe('Special Tile Canonical Matching, Legacy Board Healing & Achievement Accuracy', () => {
  it('assigns canonical match identities per visual appearance so identical special tiles merge across pairs', () => {
    const [bp0a] = createSpecialRewardPair('BONUS_POINTS', 3, 0, () => 0.5);
    const [bp1a] = createSpecialRewardPair('BONUS_POINTS', 3, 1, () => 0.5);

    expect(bp0a.id).toBe('SPECIAL_BONUS_POINTS');
    expect(bp1a.id).toBe('SPECIAL_BONUS_POINTS');
    expect(bp0a.matchGroup).toBe('SPECIAL_BONUS_POINTS');
    expect(bp1a.matchGroup).toBe('SPECIAL_BONUS_POINTS');
    expect(bp0a.rank).toBe(bp1a.rank);
    expect(bp0a.specialReward?.pairSeedKey).toBe('sp_3_0_BONUS_POINTS');
    expect(bp1a.specialReward?.pairSeedKey).toBe('sp_3_1_BONUS_POINTS');

    const tileA: BoardTile = { id: 'spA', x: 0, y: 0, z: 0, face: bp0a, removed: false };
    const tileB: BoardTile = { id: 'spB', x: 4, y: 0, z: 0, face: bp1a, removed: false };
    expect(doFacesMatch(tileA, tileB)).toBe(true);

    // Same assistType shares canonical identity across pairs; different assistTypes remain distinct
    const [hint0] = createSpecialRewardPair('ASSIST_REWARD', 3, 2, () => 0.0);
    const [hint1] = createSpecialRewardPair('ASSIST_REWARD', 3, 3, () => 0.0);
    const [undo0] = createSpecialRewardPair('ASSIST_REWARD', 3, 4, () => 0.4);

    expect(hint0.id).toBe('SPECIAL_ASSIST_HINT');
    expect(hint1.id).toBe('SPECIAL_ASSIST_HINT');
    expect(undo0.id).toBe('SPECIAL_ASSIST_UNDO');

    const hintTile0: BoardTile = { id: 'h0', x: 0, y: 0, z: 0, face: hint0, removed: false };
    const hintTile1: BoardTile = { id: 'h1', x: 2, y: 0, z: 0, face: hint1, removed: false };
    const undoTile0: BoardTile = { id: 'u0', x: 4, y: 0, z: 0, face: undo0, removed: false };

    expect(doFacesMatch(hintTile0, hintTile1)).toBe(true);
    expect(doFacesMatch(hintTile0, undoTile0)).toBe(false);
  });

  it('heals legacy active boards by canonicalizing special & wildcard tiles and auto-merging stuck tray pairs', () => {
    const legacyBonus0: TileFace = {
      id: 'SPECIAL_BONUS_POINTS_0',
      suit: 'CIRCLE',
      rank: 99,
      matchGroup: 'sp_3_0_BONUS_POINTS',
      labelEn: 'Golden Bonus Seal',
      labelAr: 'ختم النقاط المضاعفة',
      cornerCode: '★2',
      specialReward: {
        kind: 'BONUS_POINTS',
        pairSeedKey: 'sp_3_0_BONUS_POINTS',
        bonusScore: 250,
      },
    };
    const legacyBonus1: TileFace = {
      ...legacyBonus0,
      id: 'SPECIAL_BONUS_POINTS_1',
      rank: 100,
      matchGroup: 'sp_3_1_BONUS_POINTS',
      specialReward: {
        kind: 'BONUS_POINTS',
        pairSeedKey: 'sp_3_1_BONUS_POINTS',
        bonusScore: 250,
      },
    };

    const legacySeason1 = makeFace('SEASON_1', 'SEASON');
    const legacySeason2 = makeFace('SEASON_2', 'SEASON');

    const boardSnapshot: ActiveBoardSnapshot = {
      levelNumber: 3,
      seed: 3333,
      blueprintId: 'level_3',
      nameEn: 'Level 3',
      nameAr: 'المرحلة 3',
      tiles: [
        { id: 'b1', x: 0, y: 0, z: 0, face: { ...legacyBonus0 }, removed: false },
        { id: 'b2', x: 2, y: 0, z: 0, face: legacySeason1, removed: false },
        { id: 'b3', x: 4, y: 0, z: 0, face: legacySeason2, removed: false },
      ],
      trayTiles: [
        { id: 't1', x: 0, y: 0, z: 0, face: { ...legacyBonus0 }, removed: false },
        { id: 't2', x: 2, y: 0, z: 0, face: { ...legacyBonus1 }, removed: false },
      ],
      moveHistory: [],
      score: 30028,
      combo: createInitialComboState(),
      elapsedActiveSeconds: 45,
      gemsDroppedThisLevel: 0,
      assistsUsedThisLevel: 0,
      claimedSpecialKeys: [],
      metrics: {
        tileCount: 20,
        layerCount: 2,
        openingMoves: 4,
        blockingRatio: 0.4,
        backtracks: 0,
        estimatedTier: 'SERENE',
      },
    };

    const healed = healLegacyActiveBoard(boardSnapshot);
    // Stuck matching Golden Bonus Seal pair in tray must be merged & cleared
    expect(healed.trayTiles).toHaveLength(0);
    expect(healed.score).toBeGreaterThan(30028);
    expect(healed.claimedSpecialKeys).toContain('sp_3_0_BONUS_POINTS');

    // Remaining board tiles must be canonicalized (special seals + legacy SEASON wildcards)
    expect(healed.tiles[0].face.id).toBe('SPECIAL_BONUS_POINTS');
    expect(healed.tiles[0].face.matchGroup).toBe('SPECIAL_BONUS_POINTS');
    expect(healed.tiles[1].face.matchGroup).toBe(healed.tiles[1].face.id);
    expect(healed.tiles[2].face.matchGroup).toBe(healed.tiles[2].face.id);
  });

  it('evaluates achievement progress accurately without false positives from starter cosmetics', () => {
    const fresh = createInitialPlayerState(1_700_000_000_000);
    // Starter accounts own 5 cosmetics, which must NOT trigger unrelated achievements
    expect(fresh.economy.ownedCosmetics.length).toBeGreaterThanOrEqual(5);

    const perfAch = ACHIEVEMENTS.find((a) => a.id === 'ach_perfect_clear')!;
    const dailyAch = ACHIEVEMENTS.find((a) => a.id === 'ach_daily_champ')!;
    const albumAch = ACHIEVEMENTS.find((a) => a.id === 'ach_album_24')!;
    const fastAch = ACHIEVEMENTS.find((a) => a.id === 'ach_fast_clear')!;

    expect(evaluateAchievementProgress(perfAch, fresh)).toMatchObject({ done: false, raw: 0 });
    expect(evaluateAchievementProgress(dailyAch, fresh)).toMatchObject({ done: false, raw: 0 });
    expect(evaluateAchievementProgress(albumAch, fresh)).toMatchObject({ done: false, raw: 0 });
    expect(evaluateAchievementProgress(fastAch, fresh)).toMatchObject({
      done: false,
      raw: 0,
      isTimeLte: true,
      hasBest: false,
    });

    // Too slow (120s > 90s) -> not done
    const slowPlayer = {
      ...fresh,
      stats: { ...fresh.stats, bestClearSeconds: 120 },
    };
    expect(evaluateAchievementProgress(fastAch, slowPlayer)).toMatchObject({
      done: false,
      raw: 120,
      hasBest: true,
    });

    // Genuine completions satisfy each metric cleanly
    const qualifiedPlayer = {
      ...fresh,
      stats: {
        ...fresh.stats,
        perfectClears: 1,
        dailyChallengesDone: 1,
        bestClearSeconds: 65,
        discoveredSymbols: Array.from({ length: 24 }, (_, idx) => `SYM_${idx}`),
      },
    };
    expect(evaluateAchievementProgress(perfAch, qualifiedPlayer).done).toBe(true);
    expect(evaluateAchievementProgress(dailyAch, qualifiedPlayer).done).toBe(true);
    expect(evaluateAchievementProgress(albumAch, qualifiedPlayer).done).toBe(true);
    expect(evaluateAchievementProgress(fastAch, qualifiedPlayer)).toMatchObject({
      done: true,
      raw: 65,
      hasBest: true,
    });
  });
});

describe('FreeWebToApk Official Rewarded Ads Bridge (AppMintAds & WebToApk)', () => {
  function withMockWindow(
    setup: (target: EventTarget) => Record<string, unknown>,
    fn: (dispatch: (name: string, detail?: Record<string, unknown>) => void) => Promise<void>
  ): Promise<void> {
    const prevWindow = (globalThis as Record<string, unknown>).window;
    const prevCustomEvent = (globalThis as Record<string, unknown>).CustomEvent;
    const et = new EventTarget();

    class NodeCustomEvent<T = unknown> extends Event {
      public detail: T;
      constructor(type: string, init?: { detail?: T }) {
        super(type);
        this.detail = (init?.detail ?? undefined) as T;
      }
    }

    const mockWin = {
      addEventListener: et.addEventListener.bind(et),
      removeEventListener: et.removeEventListener.bind(et),
      dispatchEvent: et.dispatchEvent.bind(et),
      ...setup(et),
    };

    (globalThis as Record<string, unknown>).CustomEvent = NodeCustomEvent;
    (globalThis as Record<string, unknown>).window = mockWin;

    const dispatch = (name: string, detail?: Record<string, unknown>) => {
      et.dispatchEvent(new NodeCustomEvent(name, { detail }));
    };

    return fn(dispatch).finally(() => {
      if (prevWindow === undefined) {
        delete (globalThis as Record<string, unknown>).window;
      } else {
        (globalThis as Record<string, unknown>).window = prevWindow;
      }
      if (prevCustomEvent === undefined) {
        delete (globalThis as Record<string, unknown>).CustomEvent;
      } else {
        (globalThis as Record<string, unknown>).CustomEvent = prevCustomEvent;
      }
    });
  }

  it('detects BROWSER_PREVIEW cleanly when no FreeWebToApk bridge exists and refuses rewards', async () => {
    await withMockWindow(
      () => ({}),
      async () => {
        expect(detectFreeWebToApkBridgeMode()).toBe('NONE');
        const ctrl = new AdMobRewardedController();
        expect(ctrl.getEnvironment()).toBe('BROWSER_PREVIEW');

        const gemsRes = await ctrl.requestAndShowRewardedAd({ kind: 'STORE_GEMS' });
        expect(gemsRes.earned).toBe(false);
        expect(gemsRes.status).toBe('UNAVAILABLE_IN_BROWSER');
        expect(gemsRes.messageEn).toMatch(/APK/i);
        expect(gemsRes.messageAr).toContain('APK');

        const hintRes = await ctrl.requestAndShowRewardedAd({
          kind: 'ASSIST_REFILL',
          assistType: 'HINT',
        });
        expect(hintRes.earned).toBe(false);
        expect(hintRes.status).toBe('UNAVAILABLE_IN_BROWSER');
        ctrl.destroy();
      }
    );
  });

  it('uses ONLY AppMintAds.show("rewarded") in Developer-Controlled mode and strictly checks earned === true across all targets', async () => {
    let showCalls = 0;
    let webToApkCalls = 0;
    let nextResult: { earned: boolean; shown?: boolean; available?: boolean } = {
      earned: true,
      shown: true,
    };

    await withMockWindow(
      () => ({
        AppMintAds: {
          mode: 'developer',
          isReady: (adType?: string) => adType === 'rewarded',
          show: async (adType: string) => {
            expect(adType).toBe('rewarded');
            showCalls += 1;
            return nextResult;
          },
        },
        // Even if WebToApk is also present, Developer mode must NEVER mix/call it
        WebToApk: {
          showRewardedAd: () => {
            webToApkCalls += 1;
          },
        },
      }),
      async () => {
        expect(detectFreeWebToApkBridgeMode()).toBe('APP_MINT_DEVELOPER');
        const ctrl = new AdMobRewardedController();
        expect(ctrl.getEnvironment()).toBe('ANDROID_NATIVE');
        expect(ctrl.getBridgeMode()).toBe('APP_MINT_DEVELOPER');

        // 1. Store Gems -> earned === true
        const gemsRes = await ctrl.requestAndShowRewardedAd({ kind: 'STORE_GEMS' });
        expect(gemsRes.earned).toBe(true);
        expect(gemsRes.status).toBe('REWARD_EARNED');
        expect(gemsRes.target).toEqual({ kind: 'STORE_GEMS' });
        expect(showCalls).toBe(1);
        expect(webToApkCalls).toBe(0);

        // 2. Hint, Undo, Shuffle, Cosmetic, Loss Rescue -> exact target returned cleanly
        for (const target of [
          { kind: 'ASSIST_REFILL' as const, assistType: 'HINT' as const },
          { kind: 'ASSIST_REFILL' as const, assistType: 'UNDO' as const },
          { kind: 'ASSIST_REFILL' as const, assistType: 'SHUFFLE' as const },
          { kind: 'COSMETIC_AD' as const, cosmeticId: 'tile_aged_bamboo' },
          { kind: 'LOSS_RESCUE' as const },
        ]) {
          const res = await ctrl.requestAndShowRewardedAd(target);
          expect(res.earned).toBe(true);
          expect(res.target).toEqual(target);
        }

        // 3. Early close (earned: false) -> NO reward
        nextResult = { earned: false, shown: true };
        const earlyRes = await ctrl.requestAndShowRewardedAd({
          kind: 'ASSIST_REFILL',
          assistType: 'HINT',
        });
        expect(earlyRes.earned).toBe(false);
        expect(earlyRes.status).toBe('DISMISSED_WITHOUT_REWARD');

        // 4. Unavailable ad -> NO reward
        nextResult = { earned: false, available: false };
        const unavailRes = await ctrl.requestAndShowRewardedAd({
          kind: 'COSMETIC_AD',
          cosmeticId: 'tile_aged_bamboo',
        });
        expect(unavailRes.earned).toBe(false);
        expect(unavailRes.status).toBe('NO_AD_AVAILABLE');
        expect(webToApkCalls).toBe(0);
        ctrl.destroy();
      }
    );
  });

  it('uses ONLY WebToApk.showRewardedAd() + appmint:reward / appmint:ad-closed in Automatic mode and blocks forged events & early closes', async () => {
    let showCalls = 0;
    let appMintShowCalls = 0;
    let onShowBehavior: () => void = () => {};

    await withMockWindow(
      () => ({
        WebToApk: {
          adControlMode: 'automatic',
          showRewardedAd: () => {
            showCalls += 1;
            onShowBehavior();
          },
        },
        // Ensure explicit automatic mode does not call AppMintAds.show
        AppMintAds: {
          mode: 'automatic',
          show: () => {
            appMintShowCalls += 1;
            return { earned: true };
          },
        },
      }),
      async (dispatch) => {
        expect(detectFreeWebToApkBridgeMode()).toBe('WEB_TO_APK_AUTO');
        const ctrl = new AdMobRewardedController();
        expect(ctrl.getBridgeMode()).toBe('WEB_TO_APK_AUTO');

        // Forged appmint:reward while idle must do nothing
        dispatch('appmint:reward', { type: 'gems', amount: 100 });
        expect(ctrl.isBusy()).toBe(false);

        // 1. Valid sequence: interstitial closed event ignored -> appmint:reward -> appmint:ad-closed(earned: true)
        onShowBehavior = () => {
          setTimeout(() => {
            dispatch('appmint:ad-closed', { adType: 'interstitial', earned: false });
            dispatch('appmint:reward', { adType: 'rewarded', type: 'gems', amount: 6 });
            dispatch('appmint:ad-closed', { adType: 'rewarded', earned: true });
          }, 5);
        };
        const validRes = await ctrl.requestAndShowRewardedAd({ kind: 'STORE_GEMS' });
        expect(validRes.earned).toBe(true);
        expect(validRes.status).toBe('REWARD_EARNED');
        expect(validRes.target).toEqual({ kind: 'STORE_GEMS' });
        expect(showCalls).toBe(1);
        expect(appMintShowCalls).toBe(0);

        // 2. Early dismissal (ad-closed with earned: false, no reward) -> NO reward
        onShowBehavior = () => {
          setTimeout(() => {
            dispatch('appmint:ad-closed', { adType: 'rewarded', earned: false });
          }, 5);
        };
        const earlyRes = await ctrl.requestAndShowRewardedAd({
          kind: 'ASSIST_REFILL',
          assistType: 'UNDO',
        });
        expect(earlyRes.earned).toBe(false);
        expect(earlyRes.status).toBe('DISMISSED_WITHOUT_REWARD');

        // 3. Ad unavailable event -> NO reward
        onShowBehavior = () => {
          setTimeout(() => {
            dispatch('appmint:ad-unavailable', { adType: 'rewarded' });
          }, 5);
        };
        const unavailRes = await ctrl.requestAndShowRewardedAd({ kind: 'LOSS_RESCUE' });
        expect(unavailRes.earned).toBe(false);
        expect(unavailRes.status).toBe('NO_AD_AVAILABLE');

        // 4. Rapid duplicate tap while a rewarded ad is open -> BUSY_DUPLICATE_TAP
        onShowBehavior = () => {
          setTimeout(() => {
            dispatch('appmint:reward', { adType: 'rewarded', type: 'assist', amount: 2 });
            dispatch('appmint:ad-closed', { adType: 'rewarded', earned: true });
          }, 15);
        };
        const firstPromise = ctrl.requestAndShowRewardedAd({
          kind: 'ASSIST_REFILL',
          assistType: 'SHUFFLE',
        });
        const dupTap = await ctrl.requestAndShowRewardedAd({
          kind: 'ASSIST_REFILL',
          assistType: 'HINT',
        });
        expect(dupTap.earned).toBe(false);
        expect(dupTap.status).toBe('BUSY_DUPLICATE_TAP');
        const firstRes = await firstPromise;
        expect(firstRes.earned).toBe(true);
        expect(firstRes.target).toEqual({ kind: 'ASSIST_REFILL', assistType: 'SHUFFLE' });
        expect(appMintShowCalls).toBe(0);
        ctrl.destroy();
      }
    );
  });
});

describe('24-Hour Random Daily Gifts, Streak Milestones & Nature Audio Defaults', () => {
  it('enforces 24h cooldown and idempotent random rewards for daily gifts', () => {
    const t0 = 1_700_000_000_000;
    const econ = createInitialEconomyState(t0);

    expect(isDailyGiftAvailable(econ, t0)).toBe(true);
    expect(getNextDailyGiftRemainingMs(econ, t0)).toBe(0);

    const claim1 = claimDailyGift(econ, t0, () => 0.18); // +18 Emerald Gems
    expect(claim1.applied).toBe(true);
    expect(claim1.reward?.id).toBe('gift_gems_18');
    expect(claim1.state.gems).toBe(econ.gems + 18);
    expect(isDailyGiftAvailable(claim1.state, t0 + 1000)).toBe(false);
    expect(getNextDailyGiftRemainingMs(claim1.state, t0 + 1000)).toBe(
      DAILY_GIFT_COOLDOWN_MS - 1000
    );

    // Immediate second claim must be rejected
    const claimRepeat = claimDailyGift(claim1.state, t0 + 60_000, () => 0.0);
    expect(claimRepeat.applied).toBe(false);
    expect(claimRepeat.state.gems).toBe(claim1.state.gems);

    // After 24h passes, a new gift can be claimed cleanly
    const tNext = t0 + DAILY_GIFT_COOLDOWN_MS + 5000;
    expect(isDailyGiftAvailable(claim1.state, tNext)).toBe(true);
    const claim2 = claimDailyGift(claim1.state, tNext, () => 0.99); // +1 Free Hint
    expect(claim2.applied).toBe(true);
    expect(claim2.reward?.id).toBe('gift_hints_1');
    expect(claim2.state.assistance.hintsRemaining).toBe(
      claim1.state.assistance.hintsRemaining + 1
    );
  });

  it('computes daily streak milestone targets and tier names cleanly', () => {
    expect(getStreakMilestoneInfo(1)).toMatchObject({
      currentDays: 1,
      nextMilestone: 3,
      tierEn: 'First Spark',
    });
    expect(getStreakMilestoneInfo(5)).toMatchObject({
      currentDays: 5,
      nextMilestone: 7,
      tierEn: 'Kindled Spark',
    });
    expect(getStreakMilestoneInfo(14)).toMatchObject({
      currentDays: 14,
      nextMilestone: 30,
      tierEn: 'Golden Ember',
    });
  });

  it('defaults new saves to nature music and migrates untouched legacy saves safely', () => {
    const fresh = createInitialPlayerState(1_700_000_000_000);
    expect(fresh.preferences.menuTrackId).toBe('peaceful_nature');
    expect(fresh.preferences.musicTrackId).toBe('forest_stream');
    expect(fresh.preferences.sfxVolume).toBe(0.9);

    const store = new Map<string, string>();
    const prevLS = (globalThis as Record<string, unknown>).localStorage;
    (globalThis as Record<string, unknown>).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    };
    try {
      const legacySave = {
        ...fresh,
        preferences: {
          ...fresh.preferences,
          menuTrackId: 'sanctuary_overture',
          musicTrackId: 'emerald_bamboo',
          sfxVolume: 0.8,
          natureMusicMigrated: undefined,
        },
      };
      store.set('naqsh_tile_state_v1', JSON.stringify(legacySave));
      const migrated = loadPlayerState();
      expect(migrated.preferences.menuTrackId).toBe('peaceful_nature');
      expect(migrated.preferences.musicTrackId).toBe('forest_stream');
      expect(migrated.preferences.sfxVolume).toBe(0.9);

      // Custom user selection is preserved without overriding
      const customSave = {
        ...fresh,
        preferences: {
          ...fresh.preferences,
          menuTrackId: 'lofi_rain',
          musicTrackId: 'jazz_midnight',
          sfxVolume: 0.55,
          natureMusicMigrated: undefined,
        },
      };
      store.set('naqsh_tile_state_v1', JSON.stringify(customSave));
      const preserved = loadPlayerState();
      expect(preserved.preferences.menuTrackId).toBe('lofi_rain');
      expect(preserved.preferences.musicTrackId).toBe('jazz_midnight');
      expect(preserved.preferences.sfxVolume).toBe(0.55);
    } finally {
      if (prevLS === undefined) {
        delete (globalThis as Record<string, unknown>).localStorage;
      } else {
        (globalThis as Record<string, unknown>).localStorage = prevLS;
      }
    }
  });
});

describe('Upside-Down Tiles, Separate Wallpapers & Expanded Shop ($0.99–$9.99)', () => {
  it('generates balanced upside-down (faceDown) pairs while keeping >= 2 face-up opening moves', () => {
    const lv1 = generateValidatedLevel(1, 202601);
    const faceDownTiles = lv1.tiles.filter((t) => Boolean(t.faceDown));
    expect(faceDownTiles.length).toBeGreaterThanOrEqual(2);
    expect(faceDownTiles.length % 2).toBe(0);

    // At least 2 opening matching pairs are completely face-up so the player isn't blind at start
    const faceUpTiles = lv1.tiles.filter((t) => !t.faceDown);
    const openFaceUpMoves = findLegalMoves(lv1.tiles).filter(
      ([a, b]) => !a.faceDown && !b.faceDown
    );
    expect(faceUpTiles.length).toBeGreaterThan(faceDownTiles.length);
    expect(openFaceUpMoves.length).toBeGreaterThanOrEqual(2);
    expect(solveBoard(lv1.tiles).solvable).toBe(true);
  });

  it('separates HOME_WALLPAPER from BACKGROUND (Game Wallpaper) when equipping', () => {
    let econ = createInitialEconomyState(1_700_000_000_000);
    expect(econ.equippedHomeBackgroundId).toBe('home_bg_bamboo_habitat');
    expect(econ.equippedBackgroundId).toBe('bg_emerald_canopy');
    expect(COSMETICS_CATALOG.some((c) => c.category === 'HOME_WALLPAPER')).toBe(true);
    expect(COSMETICS_CATALOG.some((c) => c.category === 'BACKGROUND')).toBe(true);

    econ = {
      ...econ,
      ownedCosmetics: [
        ...econ.ownedCosmetics,
        'home_bg_cedar_courtyard',
        'bg_walnut_linen',
      ],
    };

    econ = equipCosmetic(econ, 'home_bg_cedar_courtyard');
    expect(econ.equippedHomeBackgroundId).toBe('home_bg_cedar_courtyard');
    expect(econ.equippedBackgroundId).toBe('bg_emerald_canopy');

    econ = equipCosmetic(econ, 'bg_walnut_linen');
    expect(econ.equippedBackgroundId).toBe('bg_walnut_linen');
    expect(econ.equippedHomeBackgroundId).toBe('home_bg_cedar_courtyard');
  });

  it('supports Daily Aid & Gift Box purchases with Gems, and strictly bounds USD packs to $0.99–$9.99', async () => {
    let econ = createInitialEconomyState(1_700_000_000_000); // 25 Gems
    const initialHints = econ.assistance.hintsRemaining;

    // Purchase +2 Hints for 20 Gems -> succeeds, leaves 5 Gems
    const aidOk = purchaseDailyAid(econ, 'aid_hints_2', 1_700_000_001_000);
    expect(aidOk.success).toBe(true);
    expect(aidOk.state.gems).toBe(5);
    expect(aidOk.state.assistance.hintsRemaining).toBe(initialHints + 2);

    // Insufficient Gems rejected safely
    const aidFail = purchaseDailyAid(aidOk.state, 'aid_shuffles_2', 1_700_000_002_000);
    expect(aidFail.success).toBe(false);
    expect(aidFail.state.gems).toBe(5);

    // Gift box purchase with deterministic mystery roll
    const funded = creditGems(aidFail.state, {
      idempotencyKey: 'test_gift_fund',
      type: 'ACHIEVEMENT_REWARD',
      amount: 90,
      labelEn: 'Fund',
      labelAr: 'تمويل',
    }).state;
    const giftRes = purchaseGemGiftBox(funded, 'gift_surprise_chest', 1_700_000_003_000, () => 0.99);
    expect(giftRes.success).toBe(true);
    expect(giftRes.gemsWon).toBe(75);
    expect(giftRes.state.gems).toBe(95 - 50 + 75);

    // Verify USD price ceiling strictly within [$0.99, $9.99]
    expect(REAL_MONEY_GEM_PACKS.length).toBe(4);
    for (const pack of REAL_MONEY_GEM_PACKS) {
      expect(pack.priceCents).toBeGreaterThanOrEqual(99);
      expect(pack.priceCents).toBeLessThanOrEqual(999);
    }
    for (const usdGift of SHOP_GIFT_BOXES.filter((g) => g.currency === 'USD')) {
      const numeric = Number((usdGift.priceUsd || '$0').replace('$', ''));
      expect(numeric).toBeGreaterThanOrEqual(0.99);
      expect(numeric).toBeLessThanOrEqual(9.99);
    }

    // Verified billing bundle credits once and rejects duplicate txId
    const iap1 = grantVerifiedBillingBundle(giftRes.state, 'naqsh_gems_499', 'gpa_tx_1001');
    expect(iap1.applied).toBe(true);
    expect(iap1.gemsAdded).toBe(420);
    const iapReplay = grantVerifiedBillingBundle(iap1.state, 'naqsh_gems_499', 'gpa_tx_1001');
    expect(iapReplay.applied).toBe(false);

    // Browser preview refuses real-money purchase without Android Play Billing
    const browserOutcome = await playBillingService.purchaseProduct('naqsh_gems_099');
    expect(browserOutcome.purchased).toBe(false);
    expect(browserOutcome.status).toBe('UNAVAILABLE_IN_BROWSER');
  });

  it('respects global hapticsEnabled toggle and supports all 5 haptic feedback profiles across selection, combos & specials', () => {
    expect(HAPTIC_PROFILES.length).toBe(5);
    for (const profile of HAPTIC_PROFILES) {
      expect(profile.nameEn.trim().length).toBeGreaterThan(0);
      expect(profile.nameAr.trim().length).toBeGreaterThan(0);
    }

    const prevDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
    const calls: Array<number | number[]> = [];
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: {
        vibrate: (pattern: number | number[]) => {
          calls.push(pattern);
          return true;
        },
      },
    });
    try {
      triggerMatchHaptic(false, 5, 'JACKPOT');
      triggerSelectionHaptic(false, 'deep_impact', 'SELECT');
      triggerSpecialEventHaptic(false, 'rhythmic_pulse', 'CROWN_SHIELD_DROP');
      expect(calls).toHaveLength(0);

      triggerMatchHaptic(true, 1);
      expect(calls[0]).toBe(12);

      triggerMatchHaptic(true, 3);
      expect(calls[1]).toBe(18);

      triggerMatchHaptic(true, 5);
      expect(calls[2]).toEqual([16, 20, 24]);

      triggerMatchHaptic(true, 2, 'JACKPOT');
      expect(calls[3]).toEqual([22, 30, 36]);

      // Profile-specific selection, combo, and special trigger patterns
      triggerSelectionHaptic(true, 'crisp_click', 'FLIP');
      expect(calls[4]).toEqual(resolveSelectionHapticPattern('crisp_click', 'FLIP'));

      triggerMatchHaptic(true, 5, undefined, 'rhythmic_pulse');
      expect(calls[5]).toEqual(resolveMatchHapticPattern(5, undefined, 'rhythmic_pulse'));

      triggerSpecialEventHaptic(true, 'deep_impact', 'EMBER_DEFUSE');
      expect(calls[6]).toEqual(resolveSpecialEventHapticPattern('deep_impact', 'EMBER_DEFUSE'));
    } finally {
      if (prevDescriptor) {
        Object.defineProperty(globalThis, 'navigator', prevDescriptor);
      }
    }
  });

  it('clears stale lower-level activeBoard when cloud or completed progress reaches stage 14 and safely triggers splash card SFX', () => {
    const base = createInitialPlayerState(1_700_000_000_000);
    const lv8 = generateValidatedLevel(8, 8888);
    const staleStage8Board: ActiveBoardSnapshot = {
      levelNumber: 8,
      seed: lv8.seed,
      blueprintId: lv8.blueprintId,
      nameEn: lv8.nameEn,
      nameAr: lv8.nameAr,
      tiles: lv8.tiles,
      trayTiles: [],
      moveHistory: [],
      score: 0,
      combo: createInitialComboState(),
      elapsedActiveSeconds: 12,
      gemsDroppedThisLevel: 0,
      assistsUsedThisLevel: 0,
      metrics: lv8.metrics,
    };

    const localWithStaleStage8 = {
      ...base,
      currentLevelNumber: 8,
      activeBoard: staleStage8Board,
    };

    const cloudAtStage14: CloudPlayerRecord = {
      ownerId: 'uid_test',
      displayName: 'Player',
      currentLevelNumber: 14,
      xp: 3200,
      cumulativeScore: 150000,
      levelsAttempted: 14,
      levelsCleared: 13,
      totalMatchesMade: 300,
      bestComboEver: 6,
      streakDays: 3,
      lastActiveDayKey: '2026-12-01',
      gems: 120,
      hintsRemaining: 3,
      undosRemaining: 3,
      shufflesRemaining: 3,
      ownedCosmetics: ['board_emerald_botanical'],
      completedLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
      equippedBoardId: 'board_emerald_botanical',
      equippedTileId: 'tile_warm_ivory',
      equippedEffectId: 'effect_gold_ember',
      language: 'ar',
      musicTrackId: 'forest_stream',
    };

    const merged = mergeCloudProgress(localWithStaleStage8, cloudAtStage14);
    expect(merged.currentLevelNumber).toBe(14);
    expect(merged.activeBoard).toBeNull();

    // Preserves an active board if it is on the current reached level (stage 14) with < 4 tray tiles
    const lv14 = generateValidatedLevel(14, 1414);
    const activeStage14Board: ActiveBoardSnapshot = {
      ...staleStage8Board,
      levelNumber: 14,
      seed: lv14.seed,
      blueprintId: lv14.blueprintId,
      nameEn: lv14.nameEn,
      nameAr: lv14.nameAr,
      tiles: lv14.tiles,
      metrics: lv14.metrics,
    };
    const mergedWithStage14 = mergeCloudProgress(
      { ...localWithStaleStage8, currentLevelNumber: 14, activeBoard: activeStage14Board },
      cloudAtStage14
    );
    expect(mergedWithStage14.currentLevelNumber).toBe(14);
    expect(mergedWithStage14.activeBoard?.levelNumber).toBe(14);

    // Safe execution in headless environment for splash card gather & scatter sounds
    expect(() => {
      soundEngine.playCardGather();
      soundEngine.playCardScatter();
    }).not.toThrow();
  });

  it('matches a currently flipped face-down tile directly when selecting a matching free tile', () => {
    const faceA = makeFace('BAMBOO_3');
    const faceB = makeFace('BAMBOO_7');
    const hiddenTile: BoardTile = {
      id: 'hidden_1',
      x: 0,
      y: 0,
      z: 0,
      face: faceA,
      removed: false,
      faceDown: true,
    };
    const openMatchTile: BoardTile = {
      id: 'open_1',
      x: 6,
      y: 0,
      z: 0,
      face: faceA,
      removed: false,
    };
    const otherHiddenTile: BoardTile = {
      id: 'hidden_2',
      x: 10,
      y: 0,
      z: 0,
      face: faceB,
      removed: false,
      faceDown: true,
    };
    const blockedHiddenMatch: BoardTile = {
      id: 'hidden_blocked',
      x: 2,
      y: 0,
      z: 0,
      face: faceA,
      removed: false,
      faceDown: true,
    };
    const blockingLeft: BoardTile = {
      id: 'blocker_l',
      x: 0,
      y: 2,
      z: 0,
      face: faceB,
      removed: false,
    };
    const blockingRight: BoardTile = {
      id: 'blocker_r',
      x: 4,
      y: 0,
      z: 0,
      face: faceB,
      removed: false,
    };
    const topBlocker: BoardTile = {
      id: 'blocker_top',
      x: 2,
      y: 0,
      z: 1,
      face: faceB,
      removed: false,
    };

    const tiles: BoardTile[] = [
      hiddenTile,
      openMatchTile,
      otherHiddenTile,
      blockedHiddenMatch,
      blockingLeft,
      blockingRight,
      topBlocker,
    ];

    const nowMs = 10_000;
    expect(
      findMatchingRevealedFaceDownTile(openMatchTile, tiles, {}, nowMs)
    ).toBeUndefined();

    const revealed = {
      [hiddenTile.id]: nowMs + 2000,
      [otherHiddenTile.id]: nowMs + 2000,
      [blockedHiddenMatch.id]: nowMs + 2000,
    };
    expect(
      findMatchingRevealedFaceDownTile(openMatchTile, tiles, revealed, nowMs + 500)
        ?.id
    ).toBe(hiddenTile.id);

    expect(
      findMatchingRevealedFaceDownTile(
        openMatchTile,
        tiles.filter((t) => t.id !== hiddenTile.id),
        revealed,
        nowMs + 500
      )
    ).toBeUndefined();

    expect(
      findMatchingRevealedFaceDownTile(openMatchTile, tiles, revealed, nowMs + 2500)
    ).toBeUndefined();
  });
});

describe('3-Star Stage Evaluation & Global/Per-Stage Leaderboard Rankings', () => {
  it('evaluates 1-to-3 stars strictly from stage duration and match/combo records', () => {
    // 24 tiles -> threeStarTimeLimitSec = max(45, round(24*2.25)=54) = 54, twoStarTimeLimitSec = max(75, round(24*3.4)=82) = 82
    const threeStar = calculateStageStarRating({
      tileCount: 24,
      elapsedSeconds: 42,
      maxCombo: 3,
      matchesMade: 12,
      assistsUsed: 1,
      score: 4800,
      previousBestScore: 4100,
    });
    expect(threeStar.stars).toBe(3);
    expect(threeStar.durationMet3Star).toBe(true);
    expect(threeStar.matchesRecordMet).toBe(true);
    expect(threeStar.comboRecordMet).toBe(true);
    expect(threeStar.beatPreviousRecord).toBe(true);

    // Medium duration (<= 82s, > 54s) with 1 assist -> 2 stars
    const twoStar = calculateStageStarRating({
      tileCount: 24,
      elapsedSeconds: 66,
      maxCombo: 1,
      matchesMade: 12,
      assistsUsed: 1,
      score: 3600,
      previousBestScore: 4800,
    });
    expect(twoStar.stars).toBe(2);
    expect(twoStar.durationMet3Star).toBe(false);
    expect(twoStar.durationMet2Star).toBe(true);

    // Slow duration (> 82s) and below combo/match targets -> 1 star
    const oneStar = calculateStageStarRating({
      tileCount: 24,
      elapsedSeconds: 125,
      maxCombo: 1,
      matchesMade: 8,
      assistsUsed: 2,
      score: 1200,
      previousBestScore: 4800,
    });
    expect(oneStar.stars).toBe(1);
    expect(oneStar.durationMet2Star).toBe(false);
    expect(oneStar.comboRecordMet).toBe(false);
    expect(oneStar.matchesRecordMet).toBe(false);
  });

  it('assigns Gold, Silver, and Bronze podium tiers and sanitizes emails out of public nicknames', () => {
    expect(getRankMedalTier(0)).toBe('GOLD');
    expect(getRankMedalTier(1)).toBe('SILVER');
    expect(getRankMedalTier(2)).toBe('BRONZE');
    expect(getRankMedalTier(3)).toBe('NONE');

    expect(sanitizePublicNickname('Layla@example.com', 'layla@example.com')).toBe('Layla');
    expect(sanitizePublicNickname(undefined, 'rami.artisan@gmail.com')).toBe('rami.artisan');
    expect(sanitizePublicNickname('   ', null)).toBe('Artisan');
  });

  it('sorts and merges unified global and per-stage records with local progression and Gold/Silver/Bronze order', () => {
    const localPlayer = createInitialPlayerState(1_700_000_000_000);
    localPlayer.stats.cumulativeScore = 18500;
    localPlayer.stats.levelsCleared = 5;
    localPlayer.stats.bestComboEver = 6;
    localPlayer.currentLevelNumber = 6;
    localPlayer.stats.completedLevels = [1, 2, 3, 4, 5];
    localPlayer.stats.personalBestByLevel = { 1: 3100, 3: 5400 };
    localPlayer.stats.bestStarsByLevel = { 1: 3, 2: 2, 3: 3, 4: 2, 5: 3 };
    localPlayer.stats.bestTimeByLevel = { 1: 28, 3: 34 };
    localPlayer.stats.bestMatchesByLevel = { 1: 12, 3: 18 };
    localPlayer.stats.bestComboByLevel = { 1: 4, 3: 6 };

    const cloudGlobal: GlobalLeaderboardEntry[] = [
      {
        ownerId: 'u_bronze',
        displayName: 'Tariq',
        cumulativeScore: 14000,
        totalStars: 10,
        levelsCleared: 4,
        highestLevel: 5,
        bestComboEver: 4,
      },
      {
        ownerId: 'u_gold',
        displayName: 'Nadia',
        cumulativeScore: 32000,
        totalStars: 18,
        levelsCleared: 6,
        highestLevel: 7,
        bestComboEver: 7,
      },
    ];

    const sortedGlobal = sortGlobalLeaderboardEntries(cloudGlobal);
    expect(sortedGlobal[0].ownerId).toBe('u_gold');

    const mergedGlobal = mergeGlobalLeaderboardEntries(cloudGlobal, localPlayer, null);
    expect(mergedGlobal.map((e) => e.ownerId)).toEqual([
      'u_gold',
      'local_player',
      'u_bronze',
    ]);
    expect(getRankMedalTier(0)).toBe('GOLD');
    expect(getRankMedalTier(1)).toBe('SILVER');
    expect(getRankMedalTier(2)).toBe('BRONZE');
    expect(mergedGlobal[1].isCurrentUser).toBe(true);
    expect(mergedGlobal[1].totalStars).toBe(13);

    const cloudStageRecords: StageLeaderboardEntry[] = [
      {
        ownerId: 'u_gold',
        displayName: 'Nadia',
        levelNumber: 3,
        score: 6200,
        stars: 3,
        durationSeconds: 30,
        matchesMade: 18,
        maxCombo: 6,
      },
      {
        ownerId: 'u_bronze',
        displayName: 'Tariq',
        levelNumber: 3,
        score: 4900,
        stars: 2,
        durationSeconds: 49,
        matchesMade: 18,
        maxCombo: 3,
      },
      {
        ownerId: 'u_other_stage',
        displayName: 'Zaid',
        levelNumber: 2,
        score: 4100,
        stars: 3,
        durationSeconds: 31,
        matchesMade: 14,
        maxCombo: 4,
      },
    ];

    const stage3 = mergeStageLeaderboardEntries(3, cloudStageRecords, localPlayer, null);
    expect(stage3.map((e) => e.ownerId)).toEqual(['u_gold', 'local_player', 'u_bronze']);
    expect(sortStageLeaderboardEntries(stage3)[0].ownerId).toBe('u_gold');

    const summary = groupStageChampionsSummary(cloudStageRecords, localPlayer, null);
    expect(summary[3].map((e) => e.ownerId)).toEqual(['u_gold', 'local_player', 'u_bronze']);
    expect(summary[1][0].ownerId).toBe('local_player');
    expect(summary[2][0].ownerId).toBe('u_other_stage');
  });
});

describe('Progressive Stage Formations & Stage Plans', () => {
  it('validates all 14 curated formations are strictly 3-floor pyramids with valid non-overlapping slots', () => {
    expect(CURATED_BLUEPRINTS.length).toBe(14);
    const ids = new Set<string>();
    for (const bp of CURATED_BLUEPRINTS) {
      expect(ids.has(bp.id)).toBe(false);
      ids.add(bp.id);
      const check = validateLayoutSlots(bp.slots);
      expect(check.valid, `${bp.id}: ${check.reason}`).toBe(true);
      const pyr = validatePyramidLayout(bp.slots);
      expect(pyr.valid, `${bp.id}: ${pyr.reason}`).toBe(true);
      expect(pyr.layerCount).toBe(3);
      expect(bp.slots.length).toBeLessThanOrEqual(144);
      expect(bp.slots.length % 2).toBe(0);
      const dims = getLayoutDimensions(bp.slots);
      expect(dims.cols, `${bp.id} cols=${dims.cols}`).toBeLessThanOrEqual(MAX_BOARD_COLS);
      expect(dims.rows, `${bp.id} rows=${dims.rows}`).toBeLessThanOrEqual(MAX_BOARD_ROWS);
    }
    expect(CURATED_BLUEPRINTS[13].slots.length).toBe(144);
  });

  it('unlocks innovative stage plans progressively across stages 1 to 14 and rotates endless 3-floor pyramid archetypes (15-38)', () => {
    expect(getStagePlanUnlockLevel('CLASSIC_SANCTUARY')).toBe(1);
    expect(getStagePlanUnlockLevel('KEYSTONE_VAULT')).toBe(3);
    expect(getStagePlanUnlockLevel('VEILED_MYSTERY')).toBe(5);
    expect(getStagePlanUnlockLevel('SOLAR_LUNAR')).toBe(7);
    expect(getStagePlanUnlockLevel('FROST_SHATTER')).toBe(9);
    expect(getStagePlanUnlockLevel('ROYAL_GAUNTLET')).toBe(11);

    for (let lv = 1; lv <= 14; lv++) {
      const seed = (lv * 2654435761) >>> 0;
      const level = generateValidatedLevel(lv, seed);
      expect(level.stagePlan).toBe(getStagePlanForLevel(lv));
      expect(level.metrics.layerCount).toBe(3);
      const solveCheck = solveBoard(level.tiles);
      expect(solveCheck.solvable).toBe(true);
    }

    const proceduralIds = new Set<string>();
    for (let lv = 15; lv <= 38; lv++) {
      const seed = (lv * 2654435761) >>> 0;
      const level = generateValidatedLevel(lv, seed);
      proceduralIds.add(level.blueprintId.replace(/_lv_\d+$/, ''));
      const slotCheck = validateLayoutSlots(level.tiles);
      expect(slotCheck.valid, `lv=${lv}: ${slotCheck.reason}`).toBe(true);
      const pyrCheck = validatePyramidLayout(level.tiles);
      expect(pyrCheck.valid, `lv=${lv}: ${pyrCheck.reason}`).toBe(true);
      expect(pyrCheck.layerCount).toBe(3);
      const dims = getLayoutDimensions(level.tiles);
      expect(dims.cols, `lv=${lv} cols=${dims.cols}`).toBeLessThanOrEqual(MAX_BOARD_COLS);
      expect(dims.rows, `lv=${lv} rows=${dims.rows}`).toBeLessThanOrEqual(MAX_BOARD_ROWS);
      const check = solveBoard(level.tiles);
      expect(check.solvable, `lv=${lv} unsolvable`).toBe(true);
    }
    // At least 6 distinct procedural archetypes across endless stages
    expect(proceduralIds.size).toBe(6);
  });

  it('gives VEILED_MYSTERY stages elevated upside-down density without hiding special-locked tiles', () => {
    const lv5 = generateValidatedLevel(5, 5 * 2654435761);
    expect(lv5.stagePlan).toBe('VEILED_MYSTERY');
    const faceDownTiles = lv5.tiles.filter((t) => t.faceDown);
    expect(faceDownTiles.length).toBeGreaterThanOrEqual(8);
    expect(faceDownTiles.length % 2).toBe(0);
    for (const ft of faceDownTiles) {
      expect(ft.sealUnlockAtMatches).toBeUndefined();
      expect(ft.celestialPhase).toBeUndefined();
      expect(ft.frostAnchorNeighborIds).toBeUndefined();
    }
    expect(solveBoard(lv5.tiles).solvable).toBe(true);
  });

  it('enforces KEYSTONE_VAULT seal unlock thresholds based on completed matches', () => {
    const face: TileFace = {
      id: 'lotus',
      suit: 'FLOWER',
      rank: '1',
      matchGroup: 'lotus',
      labelEn: 'Lotus',
      labelAr: 'لوتس',
      cornerCode: 'F1',
    };

    const tiles: BoardTile[] = [
      { id: 't1', x: 0, y: 0, z: 0, face, removed: false, sealUnlockAtMatches: 2 },
      { id: 't2', x: 6, y: 0, z: 0, face, removed: false, sealUnlockAtMatches: 2 },
      { id: 'p1', x: 0, y: 4, z: 0, face, removed: false },
      { id: 'p2', x: 6, y: 4, z: 0, face, removed: false },
      { id: 'p3', x: 0, y: 8, z: 0, face, removed: false },
      { id: 'p4', x: 6, y: 8, z: 0, face, removed: false },
    ];

    expect(getTileLockReason(tiles[0], tiles, { matchesCompleted: 0 })).toBe('SEALED');
    expect(isTileSelectable(tiles[0], tiles, { matchesCompleted: 1 })).toBe(false);
    expect(isTileSelectable(tiles[0], tiles, { matchesCompleted: 2 })).toBe(true);
    expect(canMatchTiles(tiles[0], tiles[1], tiles, { matchesCompleted: 2 })).toBe(true);
  });

  it('alternates SOLAR_LUNAR turns and auto-aligns when <= 4 active tiles remain', () => {
    const face: TileFace = {
      id: 'lantern',
      suit: 'DRAGON',
      rank: 'R',
      matchGroup: 'lantern',
      labelEn: 'Lantern',
      labelAr: 'فانوس',
      cornerCode: 'DR',
    };

    const sixTiles: BoardTile[] = [
      { id: 's1', x: 0, y: 0, z: 0, face, removed: false, celestialPhase: 'SUN' },
      { id: 's2', x: 4, y: 0, z: 0, face, removed: false, celestialPhase: 'SUN' },
      { id: 'm1', x: 0, y: 4, z: 0, face, removed: false, celestialPhase: 'MOON' },
      { id: 'm2', x: 4, y: 4, z: 0, face, removed: false, celestialPhase: 'MOON' },
      { id: 'o1', x: 0, y: 8, z: 0, face, removed: false },
      { id: 'o2', x: 4, y: 8, z: 0, face, removed: false },
    ];

    expect(getCurrentCelestialPhase(0)).toBe('SUN');
    expect(isTileSelectable(sixTiles[0], sixTiles, { matchesCompleted: 0 })).toBe(true);
    expect(getTileLockReason(sixTiles[2], sixTiles, { matchesCompleted: 0 })).toBe('MOON_PHASE');

    expect(getCurrentCelestialPhase(1)).toBe('MOON');
    expect(getTileLockReason(sixTiles[0], sixTiles, { matchesCompleted: 1 })).toBe('SUN_PHASE');
    expect(isTileSelectable(sixTiles[2], sixTiles, { matchesCompleted: 1 })).toBe(true);

    // Endgame <= 4 active tiles: both Sun and Moon align open regardless of parity
    const endgameTiles = sixTiles.map((bt, i) =>
      i >= 4 ? { ...bt, removed: true } : bt
    );
    expect(isTileSelectable(endgameTiles[0], endgameTiles, { matchesCompleted: 1 })).toBe(true);
    expect(isTileSelectable(endgameTiles[2], endgameTiles, { matchesCompleted: 2 })).toBe(true);
  });

  it('cracks FROST_SHATTER ice progressively per removed anchor neighbor and unlocks only when all anchors clear', () => {
    const face: TileFace = {
      id: 'owl',
      suit: 'BAMBOO',
      rank: 1,
      matchGroup: 'owl',
      labelEn: 'Owl',
      labelAr: 'بومة',
      cornerCode: '1B',
    };

    const tiles: BoardTile[] = [
      {
        id: 'frost_1',
        x: 0,
        y: 0,
        z: 0,
        face,
        removed: false,
        frostAnchorNeighborIds: ['anchor_a', 'anchor_b'],
      },
      { id: 'anchor_a', x: 4, y: 0, z: 0, face, removed: false },
      { id: 'anchor_b', x: 8, y: 0, z: 0, face, removed: false },
    ];

    expect(getTileLockReason(tiles[0], tiles)).toBe('FROST');
    expect(isTileSelectable(tiles[0], tiles)).toBe(false);

    // Match/remove first anchor neighbor -> ice cracks, tile remains strictly frozen
    const cracked = tiles.map((t) =>
      t.id === 'anchor_a' ? { ...t, removed: true } : t
    );
    expect(getTileLockReason(cracked[0], cracked)).toBe('FROST');
    expect(isTileSelectable(cracked[0], cracked)).toBe(false);

    // Match/remove second anchor neighbor -> ice shatters completely, tile unlocks
    const thawed = cracked.map((t) =>
      t.id === 'anchor_b' ? { ...t, removed: true } : t
    );
    expect(getTileLockReason(thawed[0], thawed)).toBeNull();
    expect(isTileSelectable(thawed[0], thawed)).toBe(true);

    // Undo restores anchors -> tile re-freezes cleanly
    expect(getTileLockReason(tiles[0], tiles)).toBe('FROST');
  });

  it('applies progressive Stage Plan score multipliers cleanly in calculateMatchScoreBreakdown', () => {
    const face: TileFace = {
      id: 'crescent',
      suit: 'SEASON',
      rank: '1',
      matchGroup: 'crescent',
      labelEn: 'Crescent',
      labelAr: 'هلال',
      cornerCode: 'S1',
    };
    const tileA: BoardTile = { id: 'a', x: 0, y: 0, z: 0, face, removed: false };
    const tileB: BoardTile = { id: 'b', x: 2, y: 0, z: 0, face, removed: false };

    expect(getStagePlanScoreFactor('CLASSIC_SANCTUARY')).toBe(1);
    expect(getStagePlanScoreFactor('KEYSTONE_VAULT')).toBe(1.1);
    expect(getStagePlanScoreFactor('ROYAL_GAUNTLET')).toBe(1.25);

    const classic = calculateMatchScoreBreakdown(tileA, tileB, 'MASTER', 1, {
      stagePlan: 'CLASSIC_SANCTUARY',
    });
    const royal = calculateMatchScoreBreakdown(tileA, tileB, 'MASTER', 1, {
      stagePlan: 'ROYAL_GAUNTLET',
    });
    expect(royal.totalPoints).toBe(Math.round(classic.totalPoints * 1.25));
    expect(royal.basePoints + royal.comboBonus + royal.specialBonus).toBe(
      royal.totalPoints
    );
  });

  it('preserves mid-game solvability when shuffling boards with Stage Plan locks', () => {
    for (const lv of [3, 5, 7, 9, 11]) {
      const level = generateValidatedLevel(lv, lv * 919);
      expect(level.tiles.length).toBeGreaterThanOrEqual(40);
      const solved = solveBoard(level.tiles);
      expect(solved.solvable).toBe(true);
      expect(solved.solutionPath.length).toBeGreaterThanOrEqual(2);
      // Simulate 2 completed pairs from solver-verified solution path
      const stepPairA = solved.solutionPath[0];
      const stepPairB = solved.solutionPath[1];
      const midBoard = level.tiles.map((t) =>
        t.id === stepPairA[0] ||
        t.id === stepPairA[1] ||
        t.id === stepPairB[0] ||
        t.id === stepPairB[1]
          ? { ...t, removed: true }
          : t
      );
      const completed = getMatchesCompleted(midBoard, []);
      expect(completed).toBe(2);
      const shuffled = shuffleRemainingTiles(midBoard, lv * 1337, completed);
      expect(shuffled).not.toBeNull();
      expect(
        solveBoard(shuffled!, { initialMatchesCompleted: completed }).solvable
      ).toBe(true);
    }
  });
});

describe('Daily Streak Interval Prizes & Idempotency', () => {
  it('defines configured interval milestones matching streak progression and grants gems + assists idempotently', () => {
    expect(STREAK_MILESTONE_PRIZES.map((p) => p.targetDays)).toEqual([
      3, 7, 14, 30, 60, 100,
    ]);

    const initial = createInitialEconomyState(1_700_000_000_000);
    expect(getClaimableStreakMilestones(2, initial)).toHaveLength(0);

    // Below target day cannot claim
    const tooEarly = claimStreakMilestonePrize(initial, 2, 3);
    expect(tooEarly.applied).toBe(false);
    expect(tooEarly.state.gems).toBe(initial.gems);

    // Reaching Day 7 unlocks both Day 3 and Day 7 interval prizes
    const claimableAt7 = getClaimableStreakMilestones(7, initial);
    expect(claimableAt7.map((p) => p.targetDays)).toEqual([3, 7]);

    const claimDay3 = claimStreakMilestonePrize(initial, 7, 3);
    expect(claimDay3.applied).toBe(true);
    expect(claimDay3.state.gems).toBe(initial.gems + 25);
    expect(claimDay3.state.assistance.hintsRemaining).toBe(
      initial.assistance.hintsRemaining + 2
    );
    expect(claimDay3.state.claimedStreakMilestones).toContain(3);

    // Duplicate claim of Day 3 is rejected cleanly
    const dupDay3 = claimStreakMilestonePrize(claimDay3.state, 7, 3);
    expect(dupDay3.applied).toBe(false);
    expect(dupDay3.state.gems).toBe(claimDay3.state.gems);

    // Day 7 remains claimable and grants Gems, Hints, and Undos
    expect(getClaimableStreakMilestones(7, claimDay3.state).map((p) => p.targetDays)).toEqual([7]);
    const claimDay7 = claimStreakMilestonePrize(claimDay3.state, 7, 7);
    expect(claimDay7.applied).toBe(true);
    expect(claimDay7.state.gems).toBe(claimDay3.state.gems + 60);
    expect(claimDay7.state.assistance.hintsRemaining).toBe(
      claimDay3.state.assistance.hintsRemaining + 2
    );
    expect(claimDay7.state.assistance.undosRemaining).toBe(
      claimDay3.state.assistance.undosRemaining + 2
    );
    expect(getClaimableStreakMilestones(7, claimDay7.state)).toHaveLength(0);
  });
});

describe('Daily Sequence Loss Capture, Tiered Gem Repair & Cloud Merge Protection', () => {
  it('computes 1 Gem per 10 lost days increasing by 1 every 10 days up to a 15 Gem cap', () => {
    expect(getStreakRepairGemCost(1)).toBe(1);
    expect(getStreakRepairGemCost(10)).toBe(1);
    expect(getStreakRepairGemCost(11)).toBe(2);
    expect(getStreakRepairGemCost(20)).toBe(2);
    expect(getStreakRepairGemCost(21)).toBe(3);
    expect(getStreakRepairGemCost(140)).toBe(14);
    expect(getStreakRepairGemCost(141)).toBe(15);
    expect(getStreakRepairGemCost(150)).toBe(15);
    expect(getStreakRepairGemCost(200)).toBe(15);
  });

  it('resets multi-day absences to Day 1, captures lostStreakDays, and restores via Gems idempotently', () => {
    const day0Ms = Date.UTC(2026, 10, 10, 12, 0, 0);
    const day3Ms = Date.UTC(2026, 10, 13, 12, 0, 0); // 3 days later (missed 2 days)

    let state = createInitialPlayerState(day0Ms);
    state = {
      ...state,
      economy: {
        ...state.economy,
        gems: 50,
      },
      stats: {
        ...state.stats,
        streakDays: 24,
        lastActiveDayKey: '2026-11-10',
      },
    };

    const reconciled = reconcilePeriods(state, day3Ms);
    expect(reconciled.stats.streakDays).toBe(1);
    expect(reconciled.stats.lastActiveDayKey).toBe('2026-11-13');
    expect(reconciled.stats.lostStreakDays).toBe(24);
    expect(reconciled.stats.lostStreakDayKey).toBe('2026-11-13');

    // Tiered cost for 24 lost days: ceil(24 / 10) = 3 Gems
    const repair = restoreLostStreak(reconciled, day3Ms);
    expect(repair.applied).toBe(true);
    expect(repair.cost).toBe(3);
    expect(repair.restoredDays).toBe(24);
    expect(repair.state.stats.streakDays).toBe(24);
    expect(repair.state.stats.lostStreakDays).toBeNull();
    expect(repair.state.economy.gems).toBe(47);
    expect(repair.state.economy.transactions[0]?.type).toBe('STREAK_REPAIR');

    // Duplicate repair call is a safe no-op
    const retry = restoreLostStreak(repair.state, day3Ms);
    expect(retry.applied).toBe(false);
  });

  it('prevents stale cloud streakDays from erasing a newer local multi-day loss alert in mergeCloudProgress', () => {
    const day3Ms = Date.UTC(2026, 10, 13, 12, 0, 0);
    const localBase = createInitialPlayerState(day3Ms);
    const localWithLoss = {
      ...localBase,
      stats: {
        ...localBase.stats,
        streakDays: 1,
        lastActiveDayKey: '2026-11-13',
        lostStreakDays: 18,
        lostStreakDayKey: '2026-11-13',
      },
    };

    const staleCloud: CloudPlayerRecord = {
      ownerId: 'uid_test',
      displayName: 'Explorer',
      currentLevelNumber: 1,
      gems: 20,
      xp: 100,
      cumulativeScore: 500,
      levelsAttempted: 1,
      levelsCleared: 1,
      totalMatchesMade: 20,
      bestComboEver: 3,
      streakDays: 18,
      lastActiveDayKey: '2026-11-10',
      lostStreakDays: undefined,
      lostStreakDayKey: undefined,
      completedLevels: [],
      ownedCosmetics: [],
      equippedBoardId: 'board_emerald_botanical',
      equippedBackgroundId: 'bg_emerald_canopy',
      equippedTileId: 'tile_warm_ivory',
      equippedEffectId: 'effect_gold_ember',
      equippedParticleId: 'particle_golden_spark',
      musicTrackId: 'forest_stream',
      hintsRemaining: 3,
      undosRemaining: 3,
      shufflesRemaining: 2,
      cosmeticAdProgress: {},
      language: 'en',
    };

    const merged = mergeCloudProgress(localWithLoss, staleCloud, day3Ms);
    expect(merged.stats.streakDays).toBe(1);
    expect(merged.stats.lostStreakDays).toBe(18);
    expect(merged.stats.lastActiveDayKey).toBe('2026-11-13');
  });
});

describe('Progressive Strategy Mechanics (Crown Guard, Twin Chains, Ember Countdown)', () => {
  const mkFace = (id: string): TileFace => ({
    id,
    suit: 'BAMBOO',
    rank: id,
    matchGroup: id,
    labelEn: id,
    labelAr: id,
    cornerCode: id.slice(0, 2).toUpperCase(),
  });

  it('unlocks Crown Guard (15), Twin Chains (17), and Ember Countdown (19) and cycles endlessly from Lv 21+', () => {
    expect(getStagePlanUnlockLevel('CROWN_GUARD')).toBe(15);
    expect(getStagePlanUnlockLevel('TWIN_CHAINS')).toBe(17);
    expect(getStagePlanUnlockLevel('EMBER_COUNTDOWN')).toBe(19);

    expect(getStagePlanForLevel(15)).toBe('CROWN_GUARD');
    expect(getStagePlanForLevel(16)).toBe('SOLAR_LUNAR');
    expect(getStagePlanForLevel(17)).toBe('TWIN_CHAINS');
    expect(getStagePlanForLevel(18)).toBe('CROWN_GUARD');
    expect(getStagePlanForLevel(19)).toBe('EMBER_COUNTDOWN');
    expect(getStagePlanForLevel(20)).toBe('ROYAL_GAUNTLET');

    const endlessSample = new Set<string>();
    for (let lv = 21; lv <= 28; lv++) {
      endlessSample.add(getStagePlanForLevel(lv));
    }
    expect(endlessSample.has('CROWN_GUARD')).toBe(true);
    expect(endlessSample.has('TWIN_CHAINS')).toBe(true);
    expect(endlessSample.has('EMBER_COUNTDOWN')).toBe(true);
    expect(endlessSample.has('ROYAL_GAUNTLET')).toBe(true);
  });

  it('enforces Crown Guard shields until top Crown keys are removed and restores on undo', () => {
    const faceA = mkFace('A');
    const faceB = mkFace('B');
    const tiles: BoardTile[] = [
      { id: 'crown1', x: 4, y: 2, z: 2, face: faceA, removed: false, isCrownKey: true },
      { id: 'crown2', x: 6, y: 2, z: 2, face: faceA, removed: false, isCrownKey: true },
      { id: 'base1', x: 0, y: 0, z: 0, face: faceB, removed: false, crownGuarded: true },
      { id: 'base2', x: 10, y: 0, z: 0, face: faceB, removed: false, crownGuarded: true },
    ];

    expect(getActiveCrownKeyCount(tiles)).toBe(2);
    expect(getTileLockReason(tiles[2], tiles)).toBe('CROWN_GUARD');
    expect(isTileSelectable(tiles[2], tiles)).toBe(false);
    expect(isTileSelectable(tiles[0], tiles)).toBe(true);

    // Clear one crown key -> still shielded because 1 remains
    const oneRemoved = tiles.map((t) => (t.id === 'crown1' ? { ...t, removed: true } : t));
    expect(getActiveCrownKeyCount(oneRemoved)).toBe(1);
    expect(getTileLockReason(oneRemoved[2], oneRemoved)).toBe('CROWN_GUARD');

    // Clear both crown keys -> base shields drop immediately
    const allCleared = tiles.map((t) => (t.isCrownKey ? { ...t, removed: true } : t));
    expect(getActiveCrownKeyCount(allCleared)).toBe(0);
    expect(getTileLockReason(allCleared[2], allCleared)).toBeNull();
    expect(isTileSelectable(allCleared[2], allCleared)).toBe(true);
  });

  it('enforces Twin Chains dual-wing unlock and snaps immediately once partner leaves', () => {
    const faceA = mkFace('A');
    const faceB = mkFace('B');
    const tiles: BoardTile[] = [
      // Left wing chain endpoint (physically free)
      {
        id: 'chainL',
        x: 0,
        y: 0,
        z: 0,
        face: faceA,
        removed: false,
        chainPartnerId: 'chainR',
        chainGroupNumber: 1,
      },
      // Right wing chain endpoint sandwiched between blockL & blockR
      { id: 'blockL', x: 8, y: 0, z: 0, face: faceB, removed: false },
      {
        id: 'chainR',
        x: 10,
        y: 0,
        z: 0,
        face: faceA,
        removed: false,
        chainPartnerId: 'chainL',
        chainGroupNumber: 1,
      },
      { id: 'blockR', x: 12, y: 0, z: 0, face: faceB, removed: false },
    ];

    expect(getTileLockReason(tiles[0], tiles)).toBe('CHAIN_LINK');
    expect(getTileLockReason(tiles[2], tiles)).toBe('SIDE');
    expect(isTileSelectable(tiles[0], tiles)).toBe(false);

    // Clear right blocker -> BOTH chainL and chainR become selectable simultaneously
    const unblocked = tiles.map((t) => (t.id === 'blockR' ? { ...t, removed: true } : t));
    expect(getTileLockReason(unblocked[0], unblocked)).toBeNull();
    expect(getTileLockReason(unblocked[2], unblocked)).toBeNull();
    expect(isTileSelectable(unblocked[0], unblocked)).toBe(true);
    expect(isTileSelectable(unblocked[2], unblocked)).toBe(true);

    // Picking/removing chainL snaps the chain off chainR even independently
    const snapped = unblocked.map((t) => (t.id === 'chainL' ? { ...t, removed: true } : t));
    expect(isTileSelectable(snapped[2], snapped)).toBe(true);
  });

  it('evaluates Ember Countdown defusal bonuses, 2-turn ash cooldown, reopening, and endgame override', () => {
    const faceA = mkFace('A');
    const faceB = mkFace('B');
    // >6 active tiles so endgame safeguard does not immediately bypass cooldown
    const tiles: BoardTile[] = [
      { id: 'e1', x: 0, y: 0, z: 0, face: faceA, removed: false, emberDeadlineMatches: 4 },
      { id: 'e2', x: 10, y: 0, z: 0, face: faceA, removed: false },
      { id: 'p1', x: 0, y: 2, z: 0, face: faceB, removed: false },
      { id: 'p2', x: 2, y: 2, z: 0, face: faceB, removed: false },
      { id: 'p3', x: 4, y: 2, z: 0, face: faceB, removed: false },
      { id: 'p4', x: 6, y: 2, z: 0, face: faceB, removed: false },
      { id: 'p5', x: 8, y: 2, z: 0, face: faceB, removed: false },
      { id: 'p6', x: 10, y: 2, z: 0, face: faceB, removed: false },
    ];

    expect(getEmberRemainingMatches(tiles[0], 2)).toBe(2);
    expect(getTileLockReason(tiles[0], tiles, { matchesCompleted: 2 })).toBeNull();

    // Defusal score bonus (+120 per defused ember tile cleanly inside specialBonus)
    const noEmber = calculateMatchScoreBreakdown(tiles[0], tiles[1], 'STRATEGIC', 1, {
      stagePlan: 'EMBER_COUNTDOWN',
      emberDefusedCount: 0,
    });
    const withEmber = calculateMatchScoreBreakdown(tiles[0], tiles[1], 'STRATEGIC', 1, {
      stagePlan: 'EMBER_COUNTDOWN',
      emberDefusedCount: 1,
    });
    expect(withEmber.specialBonus - noEmber.specialBonus).toBe(120);
    expect(withEmber.totalPoints - noEmber.totalPoints).toBe(120);

    // At deadline (matchesCompleted = 4 and 5) it hardens into ash for 2 turns
    expect(getTileLockReason(tiles[0], tiles, { matchesCompleted: 4 })).toBe('EMBER_COOLED');
    expect(getEmberCoolRemaining(tiles[0], tiles, 4)).toBe(2);
    expect(getEmberCoolRemaining(tiles[0], tiles, 5)).toBe(1);

    // At matchesCompleted = 6 crust shatters automatically
    expect(getTileLockReason(tiles[0], tiles, { matchesCompleted: 6 })).toBeNull();

    // Endgame safeguard (<= 6 active tiles) lifts cooldown cleanly
    const endgameTiles = tiles.slice(0, 6);
    expect(getTileLockReason(endgameTiles[0], endgameTiles, { matchesCompleted: 4 })).toBeNull();
  });

  it('scores strategic hints higher for Crown Key / urgent Ember moves than passive edge pairs', () => {
    const faceA = mkFace('A');
    const faceB = mkFace('B');
    const tiles: BoardTile[] = [
      { id: 'c1', x: 4, y: 2, z: 2, face: faceA, removed: false, isCrownKey: true },
      { id: 'c2', x: 6, y: 2, z: 2, face: faceA, removed: false, isCrownKey: true },
      { id: 'b1', x: 0, y: 0, z: 0, face: faceB, removed: false, crownGuarded: true },
      { id: 'b2', x: 10, y: 0, z: 0, face: faceB, removed: false, crownGuarded: true },
      { id: 'p1', x: 0, y: 4, z: 0, face: faceB, removed: false },
      { id: 'p2', x: 10, y: 4, z: 0, face: faceB, removed: false },
    ];

    const crownScore = scoreStrategicMove(tiles[0], tiles[1], tiles, { matchesCompleted: 0 });
    const passiveScore = scoreStrategicMove(tiles[4], tiles[5], tiles, { matchesCompleted: 0 });
    expect(crownScore).toBeGreaterThan(passiveScore);
  });

  it('generates and mid-game shuffles solvable boards for stages 15, 17, 19, 20, and 21', () => {
    for (const lv of [15, 17, 19, 20, 21]) {
      const level = generateValidatedLevel(lv, lv * 1217);
      const solved = solveBoard(level.tiles);
      expect(solved.solvable).toBe(true);
      expect(solved.solutionPath.length).toBeGreaterThanOrEqual(2);

      const stepPairA = solved.solutionPath[0];
      const stepPairB = solved.solutionPath[1];
      const midBoard = level.tiles.map((t) =>
        t.id === stepPairA[0] ||
        t.id === stepPairA[1] ||
        t.id === stepPairB[0] ||
        t.id === stepPairB[1]
          ? { ...t, removed: true }
          : t
      );
      const completed = getMatchesCompleted(midBoard, []);
      const shuffled = shuffleRemainingTiles(midBoard, lv * 1499, completed);
      expect(shuffled).not.toBeNull();
      expect(
        solveBoard(shuffled!, { initialMatchesCompleted: completed }).solvable
      ).toBe(true);
    }
  });
});

describe('Expanded Tile Suits & Procedurally Generated Mini-Games', () => {
  it('includes vibrant FLOWER 5-8, AQUATIC, and GEOMETRIC tile pairs with zero CJK characters', () => {
    const pairs = createFullMahjongPairs();
    expect(pairs.length).toBe(96);

    const suitsSeen = new Set<string>();
    const cjkRegex = /[\u4E00-\u9FFF\u3400-\u4DBF]/;

    for (const [a, b] of pairs) {
      expect(a.id).toBe(b.id);
      expect(a.matchGroup).toBe(a.id);
      expect(cjkRegex.test(a.labelEn)).toBe(false);
      expect(cjkRegex.test(a.labelAr)).toBe(false);
      expect(cjkRegex.test(a.cornerCode)).toBe(false);
      suitsSeen.add(a.suit);
    }

    expect(suitsSeen.has('FLOWER')).toBe(true);
    expect(suitsSeen.has('AQUATIC')).toBe(true);
    expect(suitsSeen.has('GEOMETRIC')).toBe(true);

    const flowerPairs = pairs.filter(([a]) => a.suit === 'FLOWER');
    const aquaticPairs = pairs.filter(([a]) => a.suit === 'AQUATIC');
    const geometricPairs = pairs.filter(([a]) => a.suit === 'GEOMETRIC');
    expect(flowerPairs.length).toBe(8);
    expect(aquaticPairs.length).toBe(8);
    expect(geometricPairs.length).toBe(8);
  });

  it('auto-generates Pattern Matrix puzzles and validates exact + wrong answers', () => {
    for (const tier of ['EXPLORE', 'ADEPT', 'MASTER'] as const) {
      const seeds = tier === 'EXPLORE' ? [1948697336, 777 + tier.length, 12345] : [777 + tier.length, 98765];
      for (const seed of seeds) {
        const puzzle = createPatternMatrixPuzzle(tier, seed);
        expect(puzzle.grid.length).toBe(9);
        expect(puzzle.grid[puzzle.missingIndex]).toBeNull();
        expect(puzzle.options.length).toBe(4);
        expect(new Set(puzzle.options.map((o) => o.id)).size).toBe(4);
        expect(puzzle.options.some((o) => o.id === puzzle.answerFace.id)).toBe(true);

        const distractor = puzzle.options.find((o) => o.id !== puzzle.answerFace.id)!;
        const wrongRes = answerPatternMatrix(puzzle, distractor.id);
        expect(wrongRes.correct).toBe(false);
        expect(wrongRes.puzzle.solved).toBe(false);
        expect(wrongRes.puzzle.wrongChoiceIds).toContain(distractor.id);

        const rightRes = answerPatternMatrix(wrongRes.puzzle, puzzle.answerFace.id);
        expect(rightRes.correct).toBe(true);
        expect(rightRes.puzzle.solved).toBe(true);
        expect(rightRes.puzzle.grid[puzzle.missingIndex]?.id).toBe(puzzle.answerFace.id);
      }
    }
  });

  it('generates approachable 3x3 Sliding Mosaic grids with undo and A* hint solving', () => {
    const puzzle = createSlidingMosaicPuzzle('EXPLORE', 4242);
    expect(puzzle.size).toBe(3);
    expect(puzzle.cells.length).toBe(9);
    expect(puzzle.cells.filter((c) => c === null).length).toBe(1);

    const blankIdx = puzzle.cells.indexOf(null);
    const movableIdx = puzzle.cells.findIndex((_, i) => canSlideTile(puzzle.cells, puzzle.size, i));
    expect(movableIdx).toBeGreaterThanOrEqual(0);
    expect(movableIdx).not.toBe(blankIdx);

    const movedRes = moveSlidingTile(puzzle, movableIdx);
    expect(movedRes.moved).toBe(true);
    expect(movedRes.puzzle.moves).toBe(1);
    expect(movedRes.puzzle.cells[movableIdx]).toBeNull();

    // Undo restores exact prior board state
    const undoRes = undoSlidingTile(movedRes.puzzle);
    expect(undoRes.undone).toBe(true);
    expect(undoRes.puzzle.moves).toBe(0);
    expect(undoRes.puzzle.cells).toEqual(puzzle.cells);

    // Master tier remains crisp 3x3 and A* hint solver solves it completely
    let master = createSlidingMosaicPuzzle('MASTER', 1357);
    expect(master.size).toBe(3);
    let steps = 0;
    while (!master.solved && steps < 40) {
      const nextTile = getSlidingMosaicHintIndex(master);
      expect(nextTile).not.toBeNull();
      const stepRes = moveSlidingTile(master, nextTile!);
      expect(stepRes.moved).toBe(true);
      master = stepRes.puzzle;
      steps += 1;
    }
    expect(master.solved).toBe(true);
  });

  it('schedules the 3 remaining puzzle modes cleanly between regular campaign stages', () => {
    expect(MINI_GAME_MODES).not.toContain('CIPHER_VAULT');
    expect(getMiniGameStageModeForLevel(1)).toBeNull();
    expect(getMiniGameStageModeForLevel(3)).toBeNull();
    expect(getMiniGameStageModeForLevel(4)).toBe('MEMORY_SANCTUARY');
    expect(getMiniGameStageModeForLevel(5)).toBeNull();
    expect(getMiniGameStageModeForLevel(8)).toBe('SLIDING_MOSAIC');
    expect(getMiniGameStageModeForLevel(12)).toBe('PATTERN_MATRIX');
    expect(getMiniGameStageModeForLevel(15)).toBeNull();
    expect(getMiniGameStageModeForLevel(16)).toBe('MEMORY_SANCTUARY');
    expect(getMiniGameStageModeForLevel(17)).toBeNull();
    expect(getMiniGameStageModeForLevel(19)).toBeNull();
    expect(getMiniGameStageModeForLevel(22)).toBe('SLIDING_MOSAIC');
    expect(getMiniGameStageModeForLevel(27)).toBe('PATTERN_MATRIX');
  });

  it('runs Memory Sanctuary pair flips, mismatch reset, and full clear detection', () => {
    let mem = createMemorySanctuaryPuzzle('EXPLORE', 5151);
    expect(mem.cards.length).toBe(12);

    // Find a mismatching pair first
    const first = 0;
    const mismatchTarget = mem.cards.findIndex(
      (c, i) => i !== first && c.face.matchGroup !== mem.cards[first].face.matchGroup
    );
    const f1 = flipMemoryCard(mem, first);
    expect(f1.outcome).toBe('OPENED_FIRST');
    const f2 = flipMemoryCard(f1.puzzle, mismatchTarget);
    expect(f2.outcome).toBe('MISMATCH');
    expect(f2.puzzle.mistakes).toBe(1);
    mem = clearMemoryMismatch(f2.puzzle);

    // Clear all pairs systematically
    while (!mem.solved) {
      const idxA = mem.cards.findIndex((c) => !c.matched);
      const idxB = mem.cards.findIndex(
        (c, i) => i !== idxA && !c.matched && c.face.matchGroup === mem.cards[idxA].face.matchGroup
      );
      const s1 = flipMemoryCard(mem, idxA);
      const s2 = flipMemoryCard(s1.puzzle, idxB);
      expect(s2.outcome).toBe('MATCHED');
      mem = s2.puzzle;
    }
    expect(mem.solved).toBe(true);
  });

  it('rotates auto-generated mini-game modes and credits prize chest rewards idempotently', () => {
    const nextSpec = getNextAutoMiniGameSpec('MEMORY_SANCTUARY', 3);
    expect(nextSpec.mode).toBe('SLIDING_MOSAIC');
    expect(nextSpec.difficulty).toBe('ADEPT');

    const raw = createPatternMatrixPuzzle('MASTER', 8888);
    const solved = answerPatternMatrix(raw, raw.answerFace.id).puzzle;
    const prize = rollMiniGamePrize(solved, 4);
    expect(prize.stars).toBe(3);
    expect(prize.gems).toBeGreaterThanOrEqual(15);
    expect(prize.xp).toBeGreaterThanOrEqual(100);
    expect(prize.assistType).toBeDefined();

    const eco0 = createInitialEconomyState(1_000_000);
    const claim1 = claimMiniGameReward(eco0, {
      puzzleId: prize.puzzleId,
      gems: prize.gems,
      assistType: prize.assistType,
      assistAmount: prize.assistAmount,
      labelEn: prize.titleEn,
      labelAr: prize.titleAr,
      nowMs: 1_000_500,
    });
    expect(claim1.applied).toBe(true);
    expect(claim1.state.gems).toBe(eco0.gems + prize.gems);

    // Duplicate claim on identical puzzleId must be blocked
    const claim2 = claimMiniGameReward(claim1.state, {
      puzzleId: prize.puzzleId,
      gems: prize.gems,
      assistType: prize.assistType,
      assistAmount: prize.assistAmount,
      labelEn: prize.titleEn,
      labelAr: prize.titleAr,
      nowMs: 1_001_000,
    });
    expect(claim2.applied).toBe(false);
    expect(claim2.state.gems).toBe(claim1.state.gems);

    // Smoke test auto factory & headless sound triggers
    expect(createAutoMiniGame('SLIDING_MOSAIC', 'EXPLORE', 333).mode).toBe('SLIDING_MOSAIC');
    expect(() => {
      soundEngine.playMiniGameSlide();
      soundEngine.playMiniGameClue();
      soundEngine.playMiniGameWin();
    }).not.toThrow();
  });

  it('streamlines Royal Gauntlet boards to at most 2 complementary mechanics with zero face-down clutter', () => {
    const royalLevels = Array.from({ length: 36 }, (_, i) => i + 1)
      .filter((lv) => getStagePlanForLevel(lv) === 'ROYAL_GAUNTLET')
      .slice(0, 3);
    expect(royalLevels.length).toBeGreaterThanOrEqual(2);

    for (const lv of royalLevels) {
      const level = generateValidatedLevel(lv, 900 + lv);
      const tiles = level.tiles;

      const hasVault = tiles.some((t) => typeof t.sealUnlockAtMatches === 'number');
      const hasFrost = tiles.some(
        (t) => Array.isArray(t.frostAnchorNeighborIds) && t.frostAnchorNeighborIds.length > 0
      );
      const hasCrown = tiles.some((t) => Boolean(t.isCrownKey || t.crownGuarded));
      const hasSolar = tiles.some((t) => Boolean(t.celestialPhase));
      const hasChain = tiles.some(
        (t) => typeof t.chainGroupNumber === 'number' || Boolean(t.chainPartnerId)
      );
      const hasEmber = tiles.some((t) => typeof t.emberDeadlineMatches === 'number');
      const hasFaceDown = tiles.some((t) => Boolean(t.faceDown));

      const activeRuleCount = [hasVault, hasFrost, hasCrown, hasSolar, hasChain, hasEmber].filter(
        Boolean
      ).length;
      expect(activeRuleCount).toBeGreaterThanOrEqual(1);
      expect(activeRuleCount).toBeLessThanOrEqual(2);
      expect(hasFaceDown).toBe(false);
      expect(solveBoard(tiles).solvable).toBe(true);
    }
  });

  it('guarantees all background music tracks exceed 1 minute (>60s), compose non-repeating sections, and rotate without repeating', () => {
    expect(MIN_MUSIC_CYCLE_DURATION_MS).toBeGreaterThan(60_000);
    for (const track of MUSIC_TRACKS) {
      const steps = getTrackCycleSteps(track);
      const durationMs = getTrackCycleDurationMs(track);
      expect(steps).toBeGreaterThanOrEqual(192);
      expect(durationMs).toBeGreaterThan(60_000);
      expect(durationMs).toBeGreaterThanOrEqual(MIN_MUSIC_CYCLE_DURATION_MS);

      const phraseLen = track.melody.length;
      const sectionA = Array.from({ length: phraseLen }, (_, i) => getTrackStepNote(track, i)).join(',');
      const sectionB = Array.from({ length: phraseLen }, (_, i) =>
        getTrackStepNote(track, phraseLen + i)
      ).join(',');
      const sectionC = Array.from({ length: phraseLen }, (_, i) =>
        getTrackStepNote(track, phraseLen * 2 + i)
      ).join(',');
      const sectionD = Array.from({ length: phraseLen }, (_, i) =>
        getTrackStepNote(track, phraseLen * 3 + i)
      ).join(',');

      expect(sectionB).not.toBe(sectionA);
      expect(sectionC).not.toBe(sectionA);
      expect(sectionD).not.toBe(sectionA);
      expect(sectionC).not.toBe(sectionB);
    }

    // Verify nextTrack advances through distinct tracks without immediately repeating the same piece
    const seenIds = new Set<string>();
    const initialId = soundEngine.getCurrentTrack().id;
    seenIds.add(initialId);
    for (let i = 0; i < 6; i++) {
      const nextId = soundEngine.nextTrack();
      expect(seenIds.has(nextId)).toBe(false);
      seenIds.add(nextId);
    }

    expect(() => {
      for (const tp of TOUCH_SFX_PACKS) {
        soundEngine.previewTouchPack(tp.id);
      }
      for (const cp of CRUSH_SFX_PACKS) {
        soundEngine.previewCrushPack(cp.id);
      }
    }).not.toThrow();
  });
});



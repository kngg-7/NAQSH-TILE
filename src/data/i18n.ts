import type { StagePlanId } from '../engine/types.ts';
import { DE, KU, TR } from './i18nExtra.ts';

export type Language = 'en' | 'ar' | 'tr' | 'de' | 'ku';

export interface LanguageOption {
  code: Language;
  nativeLabel: string;
  shortLabel: string;
  rtl: boolean;
}

export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', shortLabel: 'EN', rtl: false },
  { code: 'ar', nativeLabel: 'العربية', shortLabel: 'AR', rtl: true },
  { code: 'tr', nativeLabel: 'Türkçe', shortLabel: 'TR', rtl: false },
  { code: 'de', nativeLabel: 'Deutsch', shortLabel: 'DE', rtl: false },
  { code: 'ku', nativeLabel: 'کوردی', shortLabel: 'KU', rtl: true },
] as const;

export function isRtlLanguage(lang: Language): boolean {
  return lang === 'ar' || lang === 'ku';
}

export function getNextLanguage(lang: Language): Language {
  const idx = SUPPORTED_LANGUAGES.findIndex((item) => item.code === lang);
  return SUPPORTED_LANGUAGES[(idx + 1) % SUPPORTED_LANGUAGES.length].code;
}

export interface Translations {
  brandName: string;
  tagline: string;
  continueLevel: string;
  startGame: string;
  splashStart: string;
  levelsMap: string;
  store: string;
  missions: string;
  profile: string;
  settings: string;
  howToPlay: string;
  controlHint: string;
  level: string;
  tilesLeft: string;
  legalPairs: string;
  score: string;
  combo: string;
  gems: string;
  undo: string;
  hint: string;
  shuffle: string;
  restart: string;
  pause: string;
  resume: string;
  returnTitle: string;
  pausedTitle: string;
  pausedSubtitle: string;
  victoryTitle: string;
  victorySubtitle: string;
  nextLevel: string;
  replayLevel: string;
  deadEndTitle: string;
  deadEndSubtitle: string;
  trayLossTitle: string;
  trayLossSubtitle: string;
  tryAgain: string;
  useShuffle: string;
  undoLastMove: string;
  watchAdRescue: string;
  adLoading: string;
  adWatching: string;
  adRewardGranted: string;
  adUnavailable: string;
  timeElapsed: string;
  maxCombo: string;
  xpEarned: string;
  gemsEarned: string;
  newBest: string;
  boardThemes: string;
  tileStyles: string;
  matchEffects: string;
  symbolCollections: string;
  gemBundles: string;
  equipped: string;
  equip: string;
  owned: string;
  unlockWithGems: string;
  unlockByMilestone: string;
  preview: string;
  stopPreview: string;
  dailyMissions: string;
  weeklyMissions: string;
  achievements: string;
  claimReward: string;
  claimed: string;
  inProgress: string;
  dailyStreak: string;
  days: string;
  dailyAssistReset: string;
  playerProfile: string;
  statistics: string;
  transactions: string;
  privacyData: string;
  totalScore: string;
  highestScore: string;
  bestTime: string;
  totalGemsEarned: string;
  favoriteTheme: string;
  levelsCleared: string;
  matchesMade: string;
  bestComboRecord: string;
  winRate: string;
  playerRank: string;
  exportSave: string;
  resetProgress: string;
  confirmReset: string;
  cancel: string;
  language: string;
  soundEffects: string;
  ambientMusic: string;
  musicVolume: string;
  sfxVolume: string;
  musicTrack: string;
  musicShuffle: string;
  nextTrack: string;
  hapticFeedback: string;
  hapticProfileTitle: string;
  hapticProfileDesc: string;
  sfxSpecialTestTitle: string;
  sfxTestCombo3: string;
  sfxTestCombo6: string;
  sfxTestCrown: string;
  sfxTestChain: string;
  sfxTestEmber: string;
  sfxTestFrost: string;
  sfxTestVault: string;
  animationIntensity: string;
  intensityLow: string;
  intensityBalanced: string;
  intensityHigh: string;
  notifications: string;
  reducedMotion: string;
  highlightFreeTiles: string;
  showTileCodes: string;
  replayTutorial: string;
  aiStudioTitle: string;
  aiStudioDesc: string;
  generateAiBoard: string;
  generating: string;
  aiFallbackNote: string;
  curatedCampaign: string;
  endlessProcedural: string;
  playSeed: string;
  difficultySerene: string;
  difficultyBalanced: string;
  difficultyStrategic: string;
  difficultyMaster: string;
  next: string;
  finish: string;
  skip: string;
  onboardingStep1Title: string;
  onboardingStep1Body: string;
  onboardingStep2Title: string;
  onboardingStep2Body: string;
  onboardingStep3Title: string;
  onboardingStep3Body: string;
  blockedFeedback: string;
  coveredFeedback: string;
  trayFullFeedback: string;
  mismatchFeedback: string;
  rareDropBanner: string;
  noHintsLeft: string;
  noUndosLeft: string;
  noShufflesLeft: string;
  shufflingBoard: string;
  undoRestored: string;
  clockTamperWarning: string;
  offlineReady: string;
  syncLedger: string;
  syncedOk: string;
  rarityCommon: string;
  rarityRare: string;
  rarityEpic: string;
  rarityLegend: string;
  emptyTransactions: string;
  nativeScopeTitle: string;
  nativeScopeBody: string;
  adOptInTitle: string;
  adOptInBody: string;
  confirmWatchAd: string;
  // Upgrade: Mobile Nav, Daily Challenge, Album, Seasonal Events, Photo Mode, Interactive Tutorial
  navPlay: string;
  navStages: string;
  navAtelier: string;
  navJournal: string;
  dailyChallenge: string;
  dailyChallengeDesc: string;
  dailyCompletedBadge: string;
  dailyPersonalBest: string;
  playDailyChallenge: string;
  collectionBook: string;
  collectionProgress: string;
  catAnimals: string;
  catNature: string;
  catGeometric: string;
  catSpecial: string;
  claimAlbumBonus: string;
  seasonalEvents: string;
  activeEvent: string;
  photoMode: string;
  chooseFrame: string;
  downloadCard: string;
  shareCard: string;
  shareSuccess: string;
  privacyNoPersonalData: string;
  tutorialTitle: string;
  tutStep1: string;
  tutStep2: string;
  tutStep3: string;
  tutBlockedHint: string;
  tutTryPowerups: string;
  tutComplete: string;
  achievementUnlockedToast: string;
  comboSmall: string;
  comboMedium: string;
  comboHigh: string;
  comboExceptional: string;
  // Custom Audio, Cloud Save & Rewarded Unlocks
  copyrightFreeLabel: string;
  customMusicSection: string;
  uploadCustomMusic: string;
  customMusicActive: string;
  removeCustomMusic: string;
  customMusicHint: string;
  useCustomTrack: string;
  cloudSaveTitle: string;
  cloudSaveDesc: string;
  signInGoogle: string;
  signOutGoogle: string;
  cloudSyncNow: string;
  cloudSyncedSuccess: string;
  cloudSignedInAs: string;
  cloudSyncError: string;
  googlePlayWebNote: string;
  watchAdUnlockTheme: string;
  watchAdRefillAssist: string;
  watchAdRescueLoss: string;
  adModalTitle: string;
  adModalAssistSubtitle: string;
  adStartWatch: string;
  assistRefillGranted: string;
  themeUnlockedByAd: string;
  stageTransitionEntering: string;
  touchSfxSection: string;
  touchSfxSubtitle: string;
  homeMusicTrack: string;
  gameMusicTrack: string;
  levelSelectTitle: string;
  levelSelectSubtitle: string;
  levelReachedBadge: string;
  levelCompletedBadge: string;
  levelUpcomingLocked: string;
  levelLockedHint: string;
  levelInProgress: string;
  jumpToCurrent: string;
  doublePointsLabel: string;
  doublePointsActivated: string;
  baseScoreLabel: string;
  comboBonusLabel: string;
  specialBonusLabel: string;
  finalScoreLabel: string;
  jackpotVictoryTitle: string;
  jackpotVictorySubtitle: string;
  missionsCompletedToday: string;
  storeLivePreview: string;
  storeAllTypes: string;
  insufficientGemsNotice: string;
  crushSfxSection: string;
  crushSfxSubtitle: string;
  musicRepeat: string;
  allCategories: string;
  specialTilesQuotaTitle: string;
  specialBonusBanner: string;
  specialAssistBanner: string;
  specialTreasureBanner: string;
  specialJackpotBanner: string;
  // Cosmetic Store Redesign + Strict AdMob Flow
  catTileDesigns: string;
  catBoardThemes: string;
  catBackgrounds: string;
  catMatchEffects: string;
  catParticleEffects: string;
  inspectDesign: string;
  closePreview: string;
  originalPrice: string;
  discountedPrice: string;
  discountAppliedLabel: string;
  freeWithDiscount: string;
  adProgressLabel: string;
  watchAdProgress: string;
  adUnlockProgressMsg: string;
  adEnvironmentBrowserNote: string;
  adEnvironmentAndroidNote: string;
  unlockCelebration: string;
  triggerEffectPreview: string;
  unlockFreeNow: string;
  methodATitle: string;
  methodBTitle: string;
  availableToUnlock: string;
  checkingAdStatus: string;
  adPresentingNow: string;
  adVerifiedBanner: string;
  previewOnLiveBoard: string;
  stageCompleteTitle: string;
  stageCompleteSubtitle: string;
  tasksDropdownTitle: string;
  taskCompletedToast: string;
  nextTaskInLabel: string;
  rotatesEvery2hLabel: string;
  newTaskBadge: string;
  fullJournalLink: string;
  streakMilestoneNext: string;
  streakDedicatedLabel: string;
  dailyGiftTitle: string;
  dailyGiftSubtitle: string;
  dailyGiftClaimBtn: string;
  dailyGiftReadyBadge: string;
  dailyGiftNextIn: string;
  dailyGiftLastReceived: string;
  dailyGiftClaimedTitle: string;
  dailyGiftContinue: string;
  pauseAudioTitle: string;
  catHomeWallpapers: string;
  catGameWallpapers: string;
  storeTabCosmetics: string;
  storeTabAidsGifts: string;
  storeTabGemPacks: string;
  dailyAidsSectionTitle: string;
  shopGiftsSectionTitle: string;
  gemPacksSectionTitle: string;
  gemPacksSubtitle: string;
  buyWithGems: string;
  buyRealMoney: string;
  openTreasuryBtn: string;
  assistOrPurchaseTitle: string;
  concealedTileAria: string;
  faceDownPeekHint: string;
  aidRefillPurchased: string;
  giftBoxOpened: string;
  iapEnvironmentNote: string;
  tutorialPlayBtn: string;
  // 3-Star Stage Completion & Global Leaderboards
  starsEarnedLabel: string;
  starDurationCriteria: string;
  starMatchRecordCriteria: string;
  threeStarPerfectionTitle: string;
  twoStarMasteryTitle: string;
  oneStarClearTitle: string;
  globalRankingTitle: string;
  unifiedGlobalTab: string;
  stageGlobalTab: string;
  topThreePodiumLabel: string;
  stageChampionLabel: string;
  stageTopRecordsLabel: string;
  viewStageRanking: string;
  yourGlobalRankLabel: string;
  unrankedYet: string;
  noRecordsYet: string;
  rankGoldBadge: string;
  rankSilverBadge: string;
  rankBronzeBadge: string;
  matchesRecordLabel: string;
  totalStarsLabel: string;
  signInToPublishRank: string;
  refreshRankings: string;
  // Progressive Stage Plans & Mechanics
  newMechanicBadge: string;
  stagePlanLabel: string;
  sunTurnLabel: string;
  moonTurnLabel: string;
  eclipseAlignedLabel: string;
  lockedSealedFeedback: string;
  lockedFrostFeedback: string;
  lockedSunPhaseFeedback: string;
  lockedMoonPhaseFeedback: string;
  lockedCrownGuardFeedback: string;
  lockedChainLinkFeedback: string;
  lockedEmberCooledFeedback: string;
  planClassicName: string;
  planClassicDesc: string;
  planKeystoneName: string;
  planKeystoneDesc: string;
  planVeiledName: string;
  planVeiledDesc: string;
  planSolarLunarName: string;
  planSolarLunarDesc: string;
  planFrostName: string;
  planFrostDesc: string;
  planCrownGuardName: string;
  planCrownGuardDesc: string;
  planTwinChainsName: string;
  planTwinChainsDesc: string;
  planEmberName: string;
  planEmberDesc: string;
  planRoyalName: string;
  planRoyalDesc: string;
  emberDefusedBanner: string;
  chainSnappedBanner: string;
  crownShieldsDroppedBanner: string;
  syncTileSounds: string;
  pressSoundLabel: string;
  collisionSoundLabel: string;
  customizeTileSoundsBtn: string;
  dailyStreakTitle: string;
  dailyStreakSubtitle: string;
  streakCurrentLabel: string;
  streakIntervalPrizesTitle: string;
  streakClaimPrize: string;
  streakPrizeClaimed: string;
  streakDaysRemaining: string;
  streakPrizeClaimedBanner: string;
  settingsVolumeMenu: string;
  settingsTileSoundsMenu: string;
  settingsMusicMenu: string;
  settingsGameplayMenu: string;
  settingsPlaybackSub: string;
  captionStages: string;
  captionRankings: string;
  captionStore: string;
  captionGuide: string;
  captionCloud: string;
  captionLanguage: string;
  settingsTabGeneral: string;
  settingsTabAudio: string;
  settingsTabTileSfx: string;
  settingsTabMusic: string;
  storeTabSoundEffects: string;
  storeSfxPreview: string;
  storeSfxApplyPair: string;
  storeSfxApply: string;
  storeSfxSubtitle: string;
  victoryNewScoreLabel: string;
  victoryOldScoreLabel: string;
  victoryEncWorldRecord: string;
  victoryEncPersonalRecord: string;
  storePreviewLiveBtn: string;
  storeStopLivePreviewBtn: string;
  storePreviewingBanner: string;
  storeBackToStore: string;
  storeActiveSetupLabel: string;
  storeSectionTilesDesc: string;
  storeSectionBoardsDesc: string;
  storeSectionHomeBgDesc: string;
  storeSectionGameBgDesc: string;
  storeSectionMatchFxDesc: string;
  storeSectionParticlesDesc: string;
  storeInspectBtn: string;
  storeTapCardHint: string;
  guideModalBadgeMethod: string;
  guideModalBadgeDifficulty: string;
  guideModalReviewBadge: string;
  stageGuideBtnLabel: string;
  guideModalTitle: string;
  guideModalRuleLabel: string;
  guideModalHowToSolve: string;
  guideModalGotItBtn: string;
  guideMethodClassicDetail: string;
  guideMethodClassicSolve: string;
  guideMethodKeystoneDetail: string;
  guideMethodKeystoneSolve: string;
  guideMethodVeiledDetail: string;
  guideMethodVeiledSolve: string;
  guideMethodSolarLunarDetail: string;
  guideMethodSolarLunarSolve: string;
  guideMethodFrostDetail: string;
  guideMethodFrostSolve: string;
  guideMethodCrownDetail: string;
  guideMethodCrownSolve: string;
  guideMethodChainsDetail: string;
  guideMethodChainsSolve: string;
  guideMethodEmberDetail: string;
  guideMethodEmberSolve: string;
  guideMethodRoyalDetail: string;
  guideMethodRoyalSolve: string;
  guideDiffSereneDetail: string;
  guideDiffBalancedDetail: string;
  guideDiffStrategicDetail: string;
  guideDiffMasterDetail: string;
  tutorialReplayBtn: string;
  tutorialRedoPartBtn: string;
  tutorialNextStepBtn: string;
  tutorialContinueBtn: string;
  guideNextDiffDemoBtn: string;
  tutorialVideoBadge: string;
  tutorialAct1Title: string;
  tutorialAct1Caption: string;
  tutorialAct2Title: string;
  tutorialAct2Caption: string;
  tutorialAct3Title: string;
  tutorialAct3Caption: string;
  guideClipMethodTab: string;
  guideClipDiffTab: string;
  guideVideoLabel: string;
  // Daily Login Sequence Recovery & Redesigned Streak / Tasks UI
  streakLostWarningTitle: string;
  streakLostWarningBody: string;
  streakLostBadge: string;
  streakRepairBtn: string;
  streakRepairRuleNote: string;
  streakRestoredBanner: string;
  streakInsufficientGems: string;
  streakGetMoreGemsBtn: string;
  streakDismissWarning: string;
  streakFlameActiveHint: string;
  streakStepsTitle: string;
  tasksTabDaily: string;
  tasksTabWeekly: string;
  tasksTabAchievements: string;
  tasksWeeklySubtitle: string;
  tasksAchievementsSubtitle: string;
  tasksAllDoneLabel: string;
  tasksSpecialQuotaShort: string;
  animatedWallpaperBadge: string;
  backToStages: string;
  storeShopPreviewToggle: string;
  storeShopPreviewActiveHint: string;
  storeShopPreviewBg: string;
  storeShopPreviewBoard: string;
  streakCounterLabel: string;
  // Auto-Generated Mini-Games Arcade & Prizes
  miniGamesCardTitle: string;
  miniGamesCardSubtitle: string;
  miniGamesWonShort: string;
  miniGamesStreakLabel: string;
  miniGamesHeaderTitle: string;
  miniGamesHeaderSubtitle: string;
  miniGameTierExplore: string;
  miniGameTierAdept: string;
  miniGameTierMaster: string;
  miniGameModeMatrixTitle: string;
  miniGameModeMatrixMethod: string;
  miniGameModeMatrixHint: string;
  miniGameModeSlidingTitle: string;
  miniGameModeSlidingMethod: string;
  miniGameModeSlidingHint: string;
  miniGameModeCipherTitle: string;
  miniGameModeCipherMethod: string;
  miniGameModeCipherHint: string;
  miniGameModeMemoryTitle: string;
  miniGameModeMemoryMethod: string;
  miniGameModeMemoryHint: string;
  miniGameMovesLabel: string;
  miniGameParLabel: string;
  miniGameAttemptsLeft: string;
  miniGameTargetOrder: string;
  miniGameSelectTilePrompt: string;
  miniGameSubmitGuess: string;
  miniGameClearGuess: string;
  miniGameExactClue: string;
  miniGameMisplacedClue: string;
  miniGameVaultLockedTitle: string;
  miniGameVaultLockedBody: string;
  miniGameNewPuzzleBtn: string;
  miniGameNextAutoBtn: string;
  miniGamePrizeUnlocked: string;
  miniGameRewardClaimedBanner: string;
  miniGameAutoGeneratedBadge: string;
  miniGameXpLabel: string;
  miniGameShowRuleBtn: string;
  symbolCueCrownShield: string;
  symbolCueKeySeal: string;
  symbolCueFrost: string;
  symbolCueChain: string;
  symbolCueEmber: string;
  symbolCueVeiled: string;
  // New features: Daily Challenge, Win Streak Chests, Ad Streak Restore, High Focus & Neon Tiles
  dailyChallengeDoubleRewardBadge: string;
  dailyChallengeResetIn: string;
  winStreakLabel: string;
  winStreakChestProgress: string;
  winStreakChestReadyTitle: string;
  winStreakChestOpenBtn: string;
  winStreakChestModalTitle: string;
  winStreakChestModalSubtitle: string;
  winStreakChestOpenedTitle: string;
  winStreakLostTitle: string;
  winStreakLostBody: string;
  watchAdRestoreDailyStreak: string;
  watchAdKeepWinStreak: string;
  winStreakRestoredBanner: string;
  highFocusModeLabel: string;
  highFocusModeDesc: string;
  neonTileStyleLabel: string;
  neonTileStyleDesc: string;
  dailyChallengeVictoryTitle: string;
  dailyChallengeRewardNote: string;
  // Integrated Material Tile Packs & Color Customization
  settingsTabTilePacks: string;
  tilePacksTitle: string;
  tilePacksSubtitle: string;
  tilePackActiveBadge: string;
  tilePackApplyBtn: string;
  tilePackSoundTag: string;
  tileColorSectionTitle: string;
  tileColorResetBtn: string;
  tileColorCustomLabel: string;
  quickTileStyleBtn: string;
  backBtnLabel: string;
  streakResetConfirmTitle: string;
  streakResetConfirmBody: string;
  streakResetConfirmAccept: string;
  streakResetConfirmReject: string;
  streakResetDoneBanner: string;
  pwaInstallBtn: string;
  pwaInstallDesc: string;
  pwaIOSGuideTitle: string;
  pwaIOSGuideStep1: string;
  pwaIOSGuideStep2: string;
  pwaOfflineBadge: string;
  largeTilesModeLabel: string;
  largeTilesModeDesc: string;
  monthlyCalendarTitle: string;
  monthlyTrophiesLabel: string;
  sanctuaryTitle: string;
  sanctuarySubtitle: string;
  sanctuaryProgressLabel: string;
  sanctuaryClaimBtn: string;
  sanctuaryRestoredLabel: string;
  sanctuaryBtnLabel: string;
  hintReasonTray: string;
  hintReasonEmber: string;
  hintReasonCrown: string;
  hintReasonChain: string;
  hintReasonFrost: string;
  hintReasonUnlocks: string;
  hintReasonTopLayer: string;
  hintReasonBestOpen: string;
  tipsModalBadge: string;
  tipsModalDontShowAgain: string;
  tipsModalNextBtn: string;
  tipsModalPrevBtn: string;
  tipsModalDoneBtn: string;
  tipsModalOpenSettingsBtn: string;
  tipSanctuaryTitle: string;
  tipSanctuaryBody: string;
  tipSanctuaryCta: string;
  tipCalendarTitle: string;
  tipCalendarBody: string;
  tipCalendarCta: string;
  tipCustomizeTitle: string;
  tipCustomizeBody: string;
  tipCustomizeCta: string;
  tipSmartHintTitle: string;
  tipSmartHintBody: string;
  tipSmartHintCta: string;
  tipOfflineTitle: string;
  tipOfflineBody: string;
  tipOfflineCta: string;
}

const EN: Translations = {
  brandName: 'MARMAR',
  tagline: 'MATCH. MASTER. REPEAT.',
  continueLevel: 'Continue Level',
  startGame: 'Start Playing',
  splashStart: 'Start',
  levelsMap: 'Smart Stage',
  store: 'Atelier Store',
  missions: 'Journal',
  profile: 'Profile',
  settings: 'Settings',
  howToPlay: 'Interactive Tutorial',
  controlHint: 'Tap matching free symbols · H Hint · Z Undo · R Shuffle · Esc Pause',
  level: 'Level',
  tilesLeft: 'Tiles',
  legalPairs: 'Moves',
  score: 'Score',
  combo: 'Combo',
  gems: 'Gems',
  undo: 'Undo',
  hint: 'Hint',
  shuffle: 'Shuffle',
  restart: 'Restart',
  pause: 'Pause',
  resume: 'Resume',
  returnTitle: 'Home Sanctuary',
  pausedTitle: 'Game Paused',
  pausedSubtitle: 'Board state, audio, and combo timer preserved.',
  victoryTitle: 'Board Cleared',
  victorySubtitle: 'Every pair harmonized.',
  nextLevel: 'Next Level',
  replayLevel: 'Replay',
  deadEndTitle: 'No Moves Remaining',
  deadEndSubtitle: 'No matching free pairs remain on the board.',
  trayLossTitle: 'You Lost',
  trayLossSubtitle: 'The top tray filled up with no matches.',
  tryAgain: 'Try Again',
  useShuffle: 'Swirl & Shuffle',
  undoLastMove: 'Undo Last Move',
  watchAdRescue: 'Watch Rewarded Preview (+1 Shuffle)',
  adLoading: 'Preparing rewarded preview...',
  adWatching: 'Rewarded preview playing',
  adRewardGranted: 'Reward verified and granted',
  adUnavailable: 'Preview unavailable offline',
  timeElapsed: 'Time',
  maxCombo: 'Max Combo',
  xpEarned: 'XP',
  gemsEarned: 'Gems',
  newBest: 'New Record',
  boardThemes: 'Boards',
  tileStyles: 'Tiles',
  matchEffects: 'Effects',
  symbolCollections: 'Symbols',
  gemBundles: 'Treasury',
  equipped: 'Equipped',
  equip: 'Equip',
  owned: 'Owned',
  unlockWithGems: 'Unlock',
  unlockByMilestone: 'Milestone',
  preview: 'Preview',
  stopPreview: 'Exit Preview',
  dailyMissions: 'Daily Missions',
  weeklyMissions: 'Weekly Missions',
  achievements: 'Achievements',
  claimReward: 'Claim',
  claimed: 'Claimed',
  inProgress: 'Active',
  dailyStreak: 'Streak',
  days: 'd',
  dailyAssistReset: 'Daily Allowance',
  playerProfile: 'Artisan Profile',
  statistics: 'Statistics',
  transactions: 'Gem Ledger',
  privacyData: 'Storage & Scope',
  totalScore: 'Total Score',
  highestScore: 'Best Score',
  bestTime: 'Fastest Clear',
  totalGemsEarned: 'Gems Earned',
  favoriteTheme: 'Favorite Board',
  levelsCleared: 'Cleared',
  matchesMade: 'Pairs Matched',
  bestComboRecord: 'Best Combo',
  winRate: 'Clear Rate',
  playerRank: 'Craft Rank',
  exportSave: 'Export Save',
  resetProgress: 'Reset Save',
  confirmReset: 'Confirm Reset',
  cancel: 'Cancel',
  language: 'Language / اللغة',
  soundEffects: 'Sound Effects',
  ambientMusic: 'Background Music',
  musicVolume: 'Music Volume',
  sfxVolume: 'Effects Volume',
  musicTrack: 'Music Track',
  musicShuffle: 'Shuffle Tracks',
  nextTrack: 'Next Track',
  hapticFeedback: 'Haptic Feedback',
  hapticProfileTitle: 'Haptic Feedback Profile',
  hapticProfileDesc: 'Shapes touch, combo, and special trigger vibrations',
  sfxSpecialTestTitle: 'Combos & Special Triggers Audio Test',
  sfxTestCombo3: 'Combo ×3',
  sfxTestCombo6: 'Combo ×6+',
  sfxTestCrown: 'Crown Drop',
  sfxTestChain: 'Chain Snap',
  sfxTestEmber: 'Ember Defuse',
  sfxTestFrost: 'Frost Melt',
  sfxTestVault: 'Vault Open',
  animationIntensity: 'Animation Intensity',
  intensityLow: 'Light',
  intensityBalanced: 'Balanced',
  intensityHigh: 'Rich',
  notifications: 'Daily Reminders',
  reducedMotion: 'Reduced Motion',
  highlightFreeTiles: 'Dim Blocked Tiles',
  showTileCodes: 'Numeric Corner Dots',
  replayTutorial: 'Replay Interactive Tutorial',
  aiStudioTitle: 'Smart Stage Generator',
  aiStudioDesc: 'Describe any shape or theme to compose an original, solver-verified symmetric stage.',
  generateAiBoard: 'Generate Smart Stage',
  generating: 'Validating...',
  aiFallbackNote: 'Smart local synthesis works reliably even offline.',
  curatedCampaign: 'Sanctuary Formations',
  endlessProcedural: 'Endless Chambers',
  playSeed: 'Play',
  difficultySerene: 'Serene',
  difficultyBalanced: 'Balanced',
  difficultyStrategic: 'Strategic',
  difficultyMaster: 'Master',
  next: 'Next',
  finish: 'Enter Game',
  skip: 'Close',
  onboardingStep1Title: 'Pick Open Tiles',
  onboardingStep1Body:
    'Tap any tile that is not covered from above and has at least one open side (left or right). Blocked tiles display twin golden padlocks.',
  onboardingStep2Title: '4-Slot Match Tray',
  onboardingStep2Body:
    'Picked tiles rest in the 4-slot tray above the board. Tap an open tile with the same symbol to match and clear the pair.',
  onboardingStep3Title: 'Shuffle, Hint & Undo',
  onboardingStep3Body:
    'Use the three emerald controls below the board anytime: Shuffle swaps remaining tiles cleanly, Hint highlights a match, and Undo steps back.',
  blockedFeedback: 'locked by left and right',
  coveredFeedback: 'covered by tile above',
  trayFullFeedback: 'Tray full — Undo or Shuffle',
  mismatchFeedback: 'Symbols do not match',
  rareDropBanner: 'Rare Gem +2',
  noHintsLeft: 'No daily hints left',
  noUndosLeft: 'No daily undos left',
  noShufflesLeft: 'No daily shuffles left',
  shufflingBoard: 'Tiles swirled and verified solvable',
  undoRestored: 'Previous state & combo restored',
  clockTamperWarning: 'Clock rollback detected; daily reset paused.',
  offlineReady: 'Offline Persistence Active',
  syncLedger: 'Sync Ledger',
  syncedOk: 'Synced',
  rarityCommon: 'Standard',
  rarityRare: 'Fine',
  rarityEpic: 'Artisan',
  rarityLegend: 'Imperial',
  emptyTransactions: 'No transactions yet.',
  nativeScopeTitle: 'Runtime & Packaging Note',
  nativeScopeBody: 'Runs interactively in React/TypeScript with offline persistence and smart layout generation. Native Android APK packaging (Kotlin, Jetpack Compose, Room, AdMob SDK, Play Billing) requires an Android Gradle toolchain.',
  adOptInTitle: 'Optional Rewarded Preview',
  adOptInBody: 'Rewards grant strictly after completion is verified.',
  confirmWatchAd: 'Rewarded Preview',
  navPlay: 'Play',
  navStages: 'Stages',
  navAtelier: 'Atelier',
  navJournal: 'Journal',
  dailyChallenge: 'Daily Challenge',
  dailyChallengeDesc: 'Today’s fixed sanctuary board with bonus Gems.',
  dailyCompletedBadge: 'Cleared Today',
  dailyPersonalBest: 'Today’s Best',
  playDailyChallenge: 'Play Daily Board',
  collectionBook: 'Collection Book',
  collectionProgress: 'Discovered',
  catAnimals: 'Animals',
  catNature: 'Nature',
  catGeometric: 'Geometric',
  catSpecial: 'Special',
  claimAlbumBonus: 'Claim +15 Gems',
  seasonalEvents: 'Seasonal Events',
  activeEvent: 'Featured Event',
  photoMode: 'Photo Mode',
  chooseFrame: 'Select Decorative Frame',
  downloadCard: 'Save Image',
  shareCard: 'Share Result',
  shareSuccess: 'Commemorative image ready',
  privacyNoPersonalData: 'Shared cards contain zero personal information.',
  tutorialTitle: 'Interactive Guide',
  tutStep1: 'Tap the two outer matching Owl tiles. The center tile is blocked on both sides.',
  tutStep2: 'Great! Now match the Lotus pair quickly to build a Combo multiplier.',
  tutStep3: 'Test Hint, Undo, or Shuffle below, or finish to enter MarMar.',
  tutBlockedHint: 'That tile is blocked! Try an open outer tile.',
  tutTryPowerups: 'Try Hint or Undo anytime during play!',
  tutComplete: 'Sanctuary Mastery Unlocked!',
  achievementUnlockedToast: 'Achievement Ready',
  comboSmall: 'Harmonic',
  comboMedium: 'Flowing',
  comboHigh: 'Radiant',
  comboExceptional: 'Mastery',
  copyrightFreeLabel: 'Open-Source · Royalty-Free',
  customMusicSection: 'Your Custom Music',
  uploadCustomMusic: 'Add Music From Device',
  customMusicActive: 'Playing Custom Track',
  removeCustomMusic: 'Remove',
  customMusicHint: 'Supports MP3, WAV, OGG, M4A stored privately on your device.',
  useCustomTrack: 'Use My Music',
  cloudSaveTitle: 'Google Account Cloud Save',
  cloudSaveDesc: 'Back up your level, gems, unlocked themes, and stats across devices.',
  signInGoogle: 'Sign in with Google',
  signOutGoogle: 'Sign Out',
  cloudSyncNow: 'Sync Cloud Progress',
  cloudSyncedSuccess: 'Cloud progress synchronized',
  cloudSignedInAs: 'Signed in as',
  cloudSyncError: 'Cloud sync unavailable offline',
  googlePlayWebNote: 'Web build syncs via Google Account & Cloud Firestore; native Google Play Games SDK requires Android APK packaging.',
  watchAdUnlockTheme: 'Watch Ad · Unlock Free',
  watchAdRefillAssist: 'Watch Ad (+1 Assist)',
  watchAdRescueLoss: 'Watch Ad · Rescue Round (+1 Undo & Shuffle)',
  adModalTitle: 'Optional Rewarded Preview',
  adModalAssistSubtitle: 'Watch a brief optional preview to replenish assists and continue playing.',
  adStartWatch: 'Watch Optional Ad (3s)',
  assistRefillGranted: '+1 Assist Added',
  themeUnlockedByAd: 'Theme unlocked & equipped!',
  stageTransitionEntering: 'Entering Stage',
  touchSfxSection: 'Tile Press-Down Sound',
  touchSfxSubtitle: 'Tap any material to preview',
  homeMusicTrack: 'Main Screen Music',
  gameMusicTrack: 'In-Game Music',
  levelSelectTitle: 'Select Level',
  levelSelectSubtitle: 'Scroll to choose an unlocked stage or view upcoming levels',
  levelReachedBadge: 'Reached',
  levelCompletedBadge: 'Cleared',
  levelUpcomingLocked: 'Locked · Upcoming',
  levelLockedHint: 'Clear the current level to unlock this stage',
  levelInProgress: 'In Progress',
  jumpToCurrent: 'Current',
  doublePointsLabel: 'DOUBLE POINTS!',
  doublePointsActivated: 'DOUBLE SCORE ACTIVE · x2!',
  baseScoreLabel: 'Base Match Score',
  comboBonusLabel: 'Combo Multipliers',
  specialBonusLabel: 'Special & Double Bonus',
  finalScoreLabel: 'Final Total Score',
  jackpotVictoryTitle: 'GRAND JACKPOT CLEAR!',
  jackpotVictorySubtitle: 'Imperial Crown triggered an instant board-wide sweep!',
  missionsCompletedToday: 'Daily Missions Ready / Cleared',
  storeLivePreview: 'Live Atelier Stage',
  storeAllTypes: 'All Types',
  insufficientGemsNotice: 'Not enough Gems — clear boards or watch an optional preview!',
  crushSfxSection: 'Tile Collision Sound',
  crushSfxSubtitle: 'Two-tile impact · tap to preview',
  musicRepeat: 'Repeat Track',
  allCategories: 'All Styles',
  specialTilesQuotaTitle: "Today's Rare Special Tile Allowance",
  specialBonusBanner: '★ Golden Seal +250 & x2 Score!',
  specialAssistBanner: '✦ Free Assist Granted!',
  specialTreasureBanner: '❖ Rare Treasure +5 Gems & +500!',
  specialJackpotBanner: '♛ GRAND JACKPOT! +12 Gems & Full Clear!',
  catTileDesigns: 'Tile Designs',
  catBoardThemes: 'Board Themes',
  catBackgrounds: 'Backgrounds',
  catMatchEffects: 'Match Effects',
  catParticleEffects: 'Particles & FX',
  inspectDesign: 'Inspect Design',
  closePreview: 'Back to Store',
  originalPrice: 'Original Price',
  discountedPrice: 'Remaining Price',
  discountAppliedLabel: 'Ad Discount',
  freeWithDiscount: 'Free Unlock Ready!',
  adProgressLabel: 'Rewarded Ads Progress',
  watchAdProgress: 'Watch Rewarded Ad',
  adUnlockProgressMsg: 'Verified ad counted toward unlock & Gem discount!',
  adEnvironmentBrowserNote: 'Browser Preview Mode · Native rewarded ads require the installed Android APK (no rewards granted in browser).',
  adEnvironmentAndroidNote: 'Android APK Mode · Native rewarded advertisements active.',
  unlockCelebration: 'Cosmetic unlocked & equipped!',
  triggerEffectPreview: 'Replay Effect',
  unlockFreeNow: 'Unlock Free (0 Gems)',
  methodATitle: 'Method A · Watch 3 Verified Ads',
  methodBTitle: 'Method B · Unlock with Gems',
  availableToUnlock: 'Locked · Inspect Methods',
  checkingAdStatus: 'Checking AdMob availability...',
  adPresentingNow: 'Displaying rewarded advertisement...',
  adVerifiedBanner: 'AdMob reward verified!',
  previewOnLiveBoard: 'Live Board Preview',
  stageCompleteTitle: 'Stage Cleared!',
  stageCompleteSubtitle: 'Every matching shape harmonized across the board.',
  tasksDropdownTitle: 'Tasks',
  taskCompletedToast: 'Task completed!',
  nextTaskInLabel: 'New task in',
  rotatesEvery2hLabel: 'New task rotates in every 2 hours',
  newTaskBadge: 'New',
  fullJournalLink: 'Weekly & Achievements',
  streakMilestoneNext: 'Next goal',
  streakDedicatedLabel: 'Daily Dedication',
  dailyGiftTitle: '24h Bamboo Gift',
  dailyGiftSubtitle: 'Every 24 hours, claim a surprise gift of Gems or Gameplay Assists.',
  dailyGiftClaimBtn: 'Open & Claim Gift',
  dailyGiftReadyBadge: 'Daily Gift Ready',
  dailyGiftNextIn: 'Next gift in',
  dailyGiftLastReceived: 'Today’s gift',
  dailyGiftClaimedTitle: 'Gift Claimed!',
  dailyGiftContinue: 'Continue',
  pauseAudioTitle: 'Stage Volume',
  catHomeWallpapers: 'Home Wallpapers',
  catGameWallpapers: 'Game Wallpapers',
  storeTabCosmetics: 'Cosmetics',
  storeTabAidsGifts: 'Daily Aids & Gifts',
  storeTabGemPacks: 'Gem Packs',
  dailyAidsSectionTitle: 'Daily Gameplay Aids',
  shopGiftsSectionTitle: 'Curated Gifts & Surprise Chests',
  gemPacksSectionTitle: 'Faceted Gem Collections ($0.99 – $9.99)',
  gemPacksSubtitle: 'Naturally arranged faceted gemstones on studio linen, travertine, walnut & slate.',
  buyWithGems: 'Get with Gems',
  buyRealMoney: 'Purchase',
  openTreasuryBtn: 'Get More Gems',
  assistOrPurchaseTitle: 'Out of Assists · Watch Ad or Use Gems',
  concealedTileAria: 'Upside-down tile (tap to peek for 2 seconds)',
  faceDownPeekHint: 'Peeking · 2s before flip back',
  aidRefillPurchased: 'Assists replenished!',
  giftBoxOpened: 'Gift bundle opened!',
  iapEnvironmentNote: 'Android Play Billing processes $0.99–$9.99 bundles on APK.',
  tutorialPlayBtn: 'Play Level 1',
  starsEarnedLabel: 'Stage Rating',
  starDurationCriteria: 'Duration Target',
  starMatchRecordCriteria: 'Match & Combo Record',
  threeStarPerfectionTitle: 'Three-Star Mastery!',
  twoStarMasteryTitle: 'Two-Star Distinction!',
  oneStarClearTitle: 'Stage Cleared!',
  globalRankingTitle: 'Global Rankings',
  unifiedGlobalTab: 'Global All-Stages',
  stageGlobalTab: 'By Stage',
  topThreePodiumLabel: 'Top 3 Podium · Gold · Silver · Bronze',
  stageChampionLabel: 'Stage #1',
  stageTopRecordsLabel: 'Stage Top 3',
  viewStageRanking: 'Rankings',
  yourGlobalRankLabel: 'Your Rank',
  unrankedYet: 'Unranked',
  noRecordsYet: 'No global records for this stage yet — be the first!',
  rankGoldBadge: '1st · Gold',
  rankSilverBadge: '2nd · Silver',
  rankBronzeBadge: '3rd · Bronze',
  matchesRecordLabel: 'Matches',
  totalStarsLabel: 'Stars',
  signInToPublishRank: 'Sign in with Google to publish your score worldwide',
  refreshRankings: 'Refresh',
  newMechanicBadge: 'New Idea Unlocked',
  stagePlanLabel: 'Stage Plan',
  sunTurnLabel: 'Sun Turn',
  moonTurnLabel: 'Moon Turn',
  eclipseAlignedLabel: 'Eclipse · All Open',
  lockedSealedFeedback: 'Frozen tile · clear {n} more pair(s) to crack the ice',
  lockedFrostFeedback: 'Frozen · match {n} adjacent tile(s) to crack the ice',
  lockedSunPhaseFeedback: 'Sun Crest · opens on Sun turn',
  lockedMoonPhaseFeedback: 'Moon Crest · opens on Moon turn',
  lockedCrownGuardFeedback: 'Crown Shield · clear {n} golden peak tile(s) first',
  lockedChainLinkFeedback: 'Linked twin #{n} · unblock its chained partner first',
  lockedEmberCooledFeedback: 'Hardened ash · clear {n} pair(s) to shatter crust',
  planClassicName: 'Classic Sanctuary',
  planClassicDesc: 'Classic rules: match any tile with a free top and open side.',
  planKeystoneName: 'Glacial Seals',
  planKeystoneDesc: 'Frozen ice tiles crack with each match until they shatter open (+10% score).',
  planVeiledName: 'Veiled Mystery',
  planVeiledDesc: 'Face-down tiles stay hidden until surrounding tiles clear (+10% score).',
  planSolarLunarName: 'Solar & Lunar',
  planSolarLunarDesc: 'Turns swap between Sun and Moon after every match (+15% score).',
  planFrostName: 'Cracking Ice',
  planFrostDesc: 'Frozen tiles crack every time an adjacent tile is matched until free (+15% score).',
  planCrownGuardName: 'Crown Decree',
  planCrownGuardDesc: 'Clear golden Crown tiles on top first to unlock shielded tiles below (+20% score).',
  planTwinChainsName: 'Twin Chains',
  planTwinChainsDesc: 'Unblock both chained tiles at the same time to snap the link (+20% score).',
  planEmberName: 'Ember Fuse',
  planEmberDesc: 'Match numbered Ember tiles before 0 for +120 bonus points (+25% score).',
  planRoyalName: 'Royal Gauntlet',
  planRoyalDesc: 'Pairs two complementary stage rules cleanly per level (+25% score).',
  emberDefusedBanner: 'Ember Defused! +120 Bonus',
  chainSnappedBanner: 'Twin Chain Snapped!',
  crownShieldsDroppedBanner: 'Crown Peak Cleared — Shields Dropped!',
  syncTileSounds: 'Match Both',
  pressSoundLabel: 'Press Sound',
  collisionSoundLabel: 'Collision Sound',
  customizeTileSoundsBtn: 'All Tile Sounds',
  dailyStreakTitle: 'Daily Streak & Prizes',
  dailyStreakSubtitle: 'Play daily to build your streak and unlock milestone prizes at set day intervals.',
  streakCurrentLabel: 'Current Streak',
  streakIntervalPrizesTitle: 'Milestone Interval Prizes',
  streakClaimPrize: 'Claim Prize',
  streakPrizeClaimed: 'Claimed',
  streakDaysRemaining: '{n}d left',
  streakPrizeClaimedBanner: 'Daily streak milestone prize claimed!',
  settingsVolumeMenu: 'Volume',
  settingsTileSoundsMenu: 'Tile Sounds',
  settingsMusicMenu: 'Music',
  settingsGameplayMenu: 'Gameplay',
  settingsPlaybackSub: 'Playback',
  captionStages: 'Smart Stage',
  captionRankings: 'Rankings',
  captionStore: 'Store',
  captionGuide: 'Guide',
  captionCloud: 'Cloud',
  captionLanguage: 'Language',
  settingsTabGeneral: 'General',
  settingsTabAudio: 'Audio',
  settingsTabTileSfx: 'Tile SFX',
  settingsTabMusic: 'Music',
  storeTabSoundEffects: 'Sound Effects',
  storeSfxPreview: 'Preview',
  storeSfxApplyPair: 'Apply Both',
  storeSfxApply: 'Apply',
  storeSfxSubtitle: 'Customize press-down and collision material sounds with live preview.',
  victoryNewScoreLabel: 'Score',
  victoryOldScoreLabel: 'Previous',
  victoryEncWorldRecord: 'New World Record! Legendary!',
  victoryEncPersonalRecord: 'New Personal Best! Brilliant!',
  storePreviewLiveBtn: 'Live Preview',
  storeStopLivePreviewBtn: 'Exit Preview',
  storePreviewingBanner: 'Live Previewing',
  storeBackToStore: 'Back to Store',
  storeActiveSetupLabel: 'Currently Equipped',
  storeSectionTilesDesc: 'Changes the material, color, and 3D edges of every tile on the board.',
  storeSectionBoardsDesc: 'Changes the decorative frame and felt surface under your puzzle.',
  storeSectionHomeBgDesc: 'Changes the full-screen scenery behind the Home menu.',
  storeSectionGameBgDesc: 'Changes the room tabletop surrounding your board while playing.',
  storeSectionMatchFxDesc: 'Changes the glowing shockwave shape when two matching tiles collide.',
  storeSectionParticlesDesc: 'Changes the particle shapes and sparks released on every match.',
  storeInspectBtn: 'Details',
  storeTapCardHint: 'Tap any item to inspect & unlock with Gems or ads.',
  guideModalBadgeMethod: 'New Strategy Unlocked',
  guideModalBadgeDifficulty: 'New Difficulty Tier',
  guideModalReviewBadge: 'Stage Guide',
  stageGuideBtnLabel: 'Strategy Instructions & Demo',
  guideModalTitle: 'How This Stage Works',
  guideModalRuleLabel: 'The Rule',
  guideModalHowToSolve: 'Best Strategy',
  guideModalGotItBtn: 'Got It, Let’s Play',
  guideMethodClassicDetail:
    'You can only pick a tile if nothing sits on top of it and at least one side (left or right) is open.',
  guideMethodClassicSolve:
    'Clear top layers and long rows early so buried pairs underneath open up quickly.',
  guideMethodKeystoneDetail:
    'Tiles with a golden number stay sealed until you complete that many matches anywhere else on the board.',
  guideMethodKeystoneSolve:
    'Match easy open pairs first to bring the counter down to 0, then clear the unlocked tiles right away.',
  guideMethodVeiledDetail:
    'Face-down tiles hide their symbol until surrounding tiles clear—or tap one directly for a 2-second peek.',
  guideMethodVeiledSolve:
    'Open nearby tiles first to uncover hidden faces before placing single tiles into your 4-slot tray.',
  guideMethodSolarLunarDetail:
    'After every match, the active turn flips between Sun ☀️ and Moon 🌙. Only tiles matching the active icon can be picked.',
  guideMethodSolarLunarSolve:
    'Check the top Sun/Moon icon before putting a single tile in the tray so its pair stays usable on the next turn.',
  guideMethodFrostDetail:
    'Frozen tiles ❄️ stay locked until you match an open neighboring tile touching them to melt the ice.',
  guideMethodFrostSolve:
    'Spot open tiles touching frozen ones and match those neighbors first to thaw locked pairs fast.',
  guideMethodCrownDetail:
    'Bottom tiles with golden shields 🛡️ stay locked until every golden Crown tile 👑 on top is removed.',
  guideMethodCrownSolve:
    'Work top-down: clear all Crown peak tiles early so every shielded base tile opens together.',
  guideMethodChainsDetail:
    'Two tiles linked by a chain 🔗 cannot be picked until BOTH linked tiles are unblocked at the same time.',
  guideMethodChainsSolve:
    'Open both left and right sides of the board together; once both links glow green, picking either breaks the chain.',
  guideMethodEmberDetail:
    'Ember tiles 🔥 count down by 1 per match. Match them before 0 for +120 bonus points, or they harden into ash for 2 turns.',
  guideMethodEmberSolve:
    'Match low-number Ember tiles ahead of easy edge pairs; if one hardens, complete 2 other matches to crack it open.',
  guideMethodRoyalDetail:
    'Combines multiple stage locks—Vaults, Frost, Sun/Moon, Crowns, Chains, and Embers—into one tactical board.',
  guideMethodRoyalSolve:
    'Keep at least 2 tray slots open, handle low Embers and top Crowns first, and save Undo or Shuffle for tight spots.',
  guideDiffSereneDetail:
    'Wide-open edges and plenty of easy pairs—great for smooth flow and chaining quick matches.',
  guideDiffBalancedDetail:
    'A steady mix of layered tiles. Clear outer edges inward so the middle opens cleanly.',
  guideDiffStrategicDetail:
    'Taller stacks where pulling low sides early can trap pairs underneath. Clear higher top tiles before low edges.',
  guideDiffMasterDetail:
    'Tight interlocking stacks with fewer openings. Break central overlapping tiles first and save Undo/Shuffle wisely.',
  tutorialReplayBtn: 'Replay',
  tutorialRedoPartBtn: 'Redo Part',
  tutorialNextStepBtn: 'Next Step',
  tutorialContinueBtn: 'Continue',
  guideNextDiffDemoBtn: 'Next: Difficulty',
  tutorialVideoBadge: 'Quick Visual Guide',
  tutorialAct1Title: '1. Open Edges & Match',
  tutorialAct1Caption:
    'Tiles covered on top or squeezed on both sides stay locked. Pick open-edge pairs to clear them.',
  tutorialAct2Title: '2. Keep the Tray Clear',
  tutorialAct2Caption:
    'Match quickly to raise your combo flame and never let 4 unmatched tiles fill the tray.',
  tutorialAct3Title: '3. Peek Hidden Tiles',
  tutorialAct3Caption:
    'Tap a face-down tile to peek for 2 seconds, then match its twin right away.',
  guideClipMethodTab: 'Method Demo',
  guideClipDiffTab: 'Difficulty Demo',
  guideVideoLabel: 'Animated Demo',
  streakLostWarningTitle: 'Daily Sequence Lost',
  streakLostWarningBody:
    'You were away for a few days, so your {n}-day sequence reset to Day 1.',
  streakLostBadge: 'Sequence Lost',
  streakRepairBtn: 'Fix Sequence',
  streakRepairRuleNote: '1 Gem per 10 days of streak (max 15 Gems)',
  streakRestoredBanner: 'Sequence restored to {n} days!',
  streakInsufficientGems: 'You need {n} Gems to restore your sequence.',
  streakGetMoreGemsBtn: 'Get Gems',
  streakDismissWarning: 'Dismiss',
  streakFlameActiveHint: 'Return each day to keep your flame burning.',
  streakStepsTitle: 'Your Sequence Rhythm',
  tasksTabDaily: 'Daily',
  tasksTabWeekly: 'Weekly',
  tasksTabAchievements: 'Milestones',
  tasksWeeklySubtitle: 'Resets weekly',
  tasksAchievementsSubtitle: 'Lifetime craft milestones',
  tasksAllDoneLabel: 'All Claimed',
  tasksSpecialQuotaShort: 'Special Tiles Today',
  animatedWallpaperBadge: 'Animated',
  backToStages: 'Stages Menu',
  storeShopPreviewToggle: 'Shop Preview',
  storeShopPreviewActiveHint: 'Live overlay on shop backdrop',
  storeShopPreviewBg: 'Backdrop',
  storeShopPreviewBoard: 'Board',
  streakCounterLabel: 'Daily streak sequence',
  miniGamesCardTitle: 'Side Puzzles & Chests',
  miniGamesCardSubtitle: 'Auto-generated logic, pattern & memory mini-games with Gem prizes',
  miniGamesWonShort: 'Solved',
  miniGamesStreakLabel: 'Streak',
  miniGamesHeaderTitle: 'Sanctuary Mini-Games',
  miniGamesHeaderSubtitle: 'Optional auto-generated puzzles with varied solving styles & chest prizes',
  miniGameTierExplore: 'Gentle',
  miniGameTierAdept: 'Clever',
  miniGameTierMaster: 'Grand',
  miniGameModeMatrixTitle: 'Pattern Matrix',
  miniGameModeMatrixMethod: 'Visual Rule Deduction',
  miniGameModeMatrixHint: 'Study the 3×3 board symmetry or row harmony and pick the missing tile.',
  miniGameModeSlidingTitle: 'Sliding Mosaic',
  miniGameModeSlidingMethod: 'Spatial Path Ordering',
  miniGameModeSlidingHint: 'Tap tiles beside the empty slot to slide them into the target order.',
  miniGameModeCipherTitle: 'Cipher Vault',
  miniGameModeCipherMethod: 'Codebreaking Logic',
  miniGameModeCipherHint: 'Crack the hidden tile sequence using exact & misplaced positional clues.',
  miniGameModeMemoryTitle: 'Pair Sanctuary',
  miniGameModeMemoryMethod: 'Spatial Recall',
  miniGameModeMemoryHint: 'Flip and pair twin flowers, fish, and geometric tiles in minimal moves.',
  miniGameMovesLabel: 'Moves',
  miniGameParLabel: 'Par',
  miniGameAttemptsLeft: 'Tries left',
  miniGameTargetOrder: 'Target order',
  miniGameSelectTilePrompt: 'Pick tiles below to fill the cipher slots',
  miniGameSubmitGuess: 'Test Sequence',
  miniGameClearGuess: 'Clear',
  miniGameExactClue: 'Exact spot',
  miniGameMisplacedClue: 'In code (wrong spot)',
  miniGameVaultLockedTitle: 'Cipher Sealed!',
  miniGameVaultLockedBody: 'Out of tries — a fresh puzzle is ready whenever you want to try again.',
  miniGameNewPuzzleBtn: 'Fresh Puzzle',
  miniGameNextAutoBtn: 'Next Auto Challenge',
  miniGamePrizeUnlocked: 'Prize Chest Unlocked!',
  miniGameRewardClaimedBanner: 'Mini-game prize claimed!',
  miniGameAutoGeneratedBadge: 'Auto-Generated',
  miniGameXpLabel: 'XP',
  miniGameShowRuleBtn: 'Clue',
  symbolCueCrownShield: 'Crown unlocks Shield',
  symbolCueKeySeal: 'Ice cracks every match',
  symbolCueFrost: 'Match beside Ice to crack it',
  symbolCueChain: 'Free both Linked twins',
  symbolCueEmber: 'Match Flame before 0',
  symbolCueVeiled: 'Tap Hidden tiles to peek',
  dailyChallengeDoubleRewardBadge: '2× Gems · +120',
  dailyChallengeResetIn: 'Resets in',
  winStreakLabel: 'Win Streak',
  winStreakChestProgress: 'Chest {n}/5',
  winStreakChestReadyTitle: 'Streak Chest Ready!',
  winStreakChestOpenBtn: 'Open Chest',
  winStreakChestModalTitle: '5-Win Reward Chest',
  winStreakChestModalSubtitle: 'Your winning streak unlocked a bonus chest of Gems and assists!',
  winStreakChestOpenedTitle: 'Chest Claimed!',
  winStreakLostTitle: 'Win Streak Paused',
  winStreakLostBody: 'Watch an ad to keep your {n}-win streak alive.',
  watchAdRestoreDailyStreak: 'Watch Ad · Restore Free',
  watchAdKeepWinStreak: 'Watch Ad · Keep Win Streak',
  winStreakRestoredBanner: 'Win streak restored to {n} wins!',
  highFocusModeLabel: 'High-Focus Mode',
  highFocusModeDesc: 'Bright golden ring on free tiles & deeper dim on blocked ones.',
  neonTileStyleLabel: 'Neon Tiles Style',
  neonTileStyleDesc: 'Switch between classic ivory and glowing cyan neon tiles.',
  dailyChallengeVictoryTitle: 'Daily Board Cleared!',
  dailyChallengeRewardNote: '+120 Double Gems Earned',
  settingsTabTilePacks: 'Tile Packs',
  tilePacksTitle: 'Complete Tile Packs',
  tilePacksSubtitle: 'One tap sets the tile material, texture, sound, haptics, and match effect together.',
  tilePackActiveBadge: 'Active',
  tilePackApplyBtn: 'Equip Pack',
  tilePackSoundTag: 'Sound',
  tileColorSectionTitle: 'Custom Tile Color',
  tileColorResetBtn: 'Pack Default',
  tileColorCustomLabel: 'Custom',
  quickTileStyleBtn: 'Tiles & Store',
  backBtnLabel: 'Back',
  streakResetConfirmTitle: 'Reset Daily Streak?',
  streakResetConfirmBody:
    'If you dismiss this notice, your {n}-day streak will be permanently lost and reset to 0 to start fresh.',
  streakResetConfirmAccept: 'Accept & Reset',
  streakResetConfirmReject: 'Keep Notice',
  streakResetDoneBanner: 'Daily streak reset to 0. A new sequence begins today.',
  pwaInstallBtn: 'Install MarMar App',
  pwaInstallDesc: 'Add to your home screen for instant offline play.',
  pwaIOSGuideTitle: 'Install on iPhone / iPad',
  pwaIOSGuideStep1: 'Tap the Share button in Safari.',
  pwaIOSGuideStep2: 'Scroll down and choose "Add to Home Screen".',
  pwaOfflineBadge: 'Offline Mode — Progress Saved Locally',
  largeTilesModeLabel: 'Large High-Contrast Tiles',
  largeTilesModeDesc: 'Bigger, bolder tile symbols with stronger contrast for effortless reading.',
  monthlyCalendarTitle: 'Monthly Challenge Calendar',
  monthlyTrophiesLabel: 'Monthly Trophies',
  sanctuaryTitle: 'Marble Sanctuary Album',
  sanctuarySubtitle: 'Restore ornate marble relics as you clear chapters.',
  sanctuaryProgressLabel: 'Stages Cleared',
  sanctuaryClaimBtn: 'Restore',
  sanctuaryRestoredLabel: 'Restored',
  sanctuaryBtnLabel: 'Sanctuary',
  hintReasonTray: 'Smart Hint: Clears the tile waiting in your tray',
  hintReasonEmber: 'Smart Hint: Defuses an urgent Ember tile',
  hintReasonCrown: 'Smart Hint: Removes a Crown key shielding locked tiles',
  hintReasonChain: 'Smart Hint: Releases a linked Twin Chain',
  hintReasonFrost: 'Smart Hint: Cracks ice on neighboring frozen tiles',
  hintReasonUnlocks: 'Smart Hint: Unlocks {n} blocked tiles',
  hintReasonTopLayer: 'Smart Hint: Clears upper floor to open the board',
  hintReasonBestOpen: 'Smart Hint: Safe open pair to keep momentum',
  tipsModalBadge: 'NEW',
  tipsModalDontShowAgain: "Don't show again",
  tipsModalNextBtn: 'Next',
  tipsModalPrevBtn: 'Back',
  tipsModalDoneBtn: 'Play',
  tipsModalOpenSettingsBtn: 'New Features & Visual Tips',
  tipSanctuaryTitle: 'Marble Sanctuary Room',
  tipSanctuaryBody: 'Clear stages to restore 6 marble relics and claim bonus gems.',
  tipSanctuaryCta: 'Open Sanctuary',
  tipCalendarTitle: 'Monthly Challenge & Trophies',
  tipCalendarBody: 'Track your daily challenge streak and unlock 4 seasonal trophies.',
  tipCalendarCta: 'Open Calendar',
  tipCustomizeTitle: 'Customize Tiles & Clarity',
  tipCustomizeBody: 'Pick new tile styles or toggle Large High-Contrast tiles for crisp play.',
  tipCustomizeCta: 'Customize Now',
  tipSmartHintTitle: 'Smart Hints Explain Why',
  tipSmartHintBody: 'Hints now show why a pair helps—clearing buried tiles or saving your tray.',
  tipSmartHintCta: 'Got It',
  tipOfflineTitle: 'Install & Play Offline',
  tipOfflineBody: 'Add MarMar to your home screen to play anytime, even without internet.',
  tipOfflineCta: 'Open Settings',
};

const AR: Translations = {
  brandName: 'مرمر',
  tagline: 'طابق. أتقن. كرّر.',
  continueLevel: 'متابعة المرحلة',
  startGame: 'ابدأ اللعب',
  splashStart: 'ابدأ',
  levelsMap: 'التوليد الذكي',
  store: 'متجر الزخارف',
  missions: 'السجل',
  profile: 'الملف',
  settings: 'الإعدادات',
  howToPlay: 'التدريب التفاعلي',
  controlHint: 'اضغط على رمزين حرّين متطابقين · H تلميح · Z تراجع · R خلط · Esc إيقاف',
  level: 'المرحلة',
  tilesLeft: 'البلاط',
  legalPairs: 'متاح',
  score: 'النقاط',
  combo: 'تتابع',
  gems: 'جواهر',
  undo: 'تراجع',
  hint: 'تلميح',
  shuffle: 'خلط',
  restart: 'إعادة',
  pause: 'إيقاف',
  resume: 'استئناف',
  returnTitle: 'الشاشة الرئيسية',
  pausedTitle: 'اللعبة متوقفة',
  pausedSubtitle: 'تم حفظ اللوح والموسيقى ومؤقت التتابع.',
  victoryTitle: 'اكتمل اللوح',
  victorySubtitle: 'تمت مطابقة جميع الرموز بتناغم.',
  nextLevel: 'المرحلة التالية',
  replayLevel: 'إعادة',
  deadEndTitle: 'لا توجد حركات',
  deadEndSubtitle: 'لا تتوفر أزواج حرة متطابقة حاليًا.',
  trayLossTitle: 'خسرت!',
  trayLossSubtitle: 'امتلأ الشريط العلوي بالكامل بدون تطابقات.',
  tryAgain: 'حاول مرة أخرى',
  useShuffle: 'خلط دوّار آمن',
  undoLastMove: 'تراجع عن آخر حركة',
  watchAdRescue: 'معاينة مكافأة اختيارية (+1 خلط)',
  adLoading: 'جاري التجهيز...',
  adWatching: 'عرض المكافأة جارٍ',
  adRewardGranted: 'تم منح المكافأة بنجاح',
  adUnavailable: 'غير متاح دون اتصال',
  timeElapsed: 'الوقت',
  maxCombo: 'أعلى تتابع',
  xpEarned: 'خبرة',
  gemsEarned: 'جواهر',
  newBest: 'رقم قياسي',
  boardThemes: 'الألواح',
  tileStyles: 'البلاط',
  matchEffects: 'التأثيرات',
  symbolCollections: 'الرموز',
  gemBundles: 'الخزينة',
  equipped: 'مُفعّل',
  equip: 'تفعيل',
  owned: 'مملوك',
  unlockWithGems: 'فتح',
  unlockByMilestone: 'إنجاز',
  preview: 'معاينة',
  stopPreview: 'إنهاء',
  dailyMissions: 'مهام اليوم',
  weeklyMissions: 'مهام الأسبوع',
  achievements: 'الإنجازات',
  claimReward: 'استلام',
  claimed: 'مُستلم',
  inProgress: 'نشط',
  dailyStreak: 'سلسلة',
  days: 'ي',
  dailyAssistReset: 'رصيد اليوم',
  playerProfile: 'ملف الحِرفي',
  statistics: 'الإحصائيات',
  transactions: 'سجل الجواهر',
  privacyData: 'التخزين والنطاق',
  totalScore: 'إجمالي النقاط',
  highestScore: 'أعلى نتيجة',
  bestTime: 'أسرع إتمام',
  totalGemsEarned: 'الجواهر المكتسبة',
  favoriteTheme: 'اللوح المفضل',
  levelsCleared: 'المكتملة',
  matchesMade: 'المطابقات',
  bestComboRecord: 'أفضل تتابع',
  winRate: 'نسبة الفوز',
  playerRank: 'الرتبة',
  exportSave: 'تصدير الحفظ',
  resetProgress: 'إعادة ضبط',
  confirmReset: 'تأكيد المسح',
  cancel: 'إلغاء',
  language: 'اللغة / Language',
  soundEffects: 'المؤثرات الصوتية',
  ambientMusic: 'موسيقى الخلفية',
  musicVolume: 'صوت الموسيقى',
  sfxVolume: 'صوت المؤثرات',
  musicTrack: 'المقطوعة الموسيقية',
  musicShuffle: 'تبديل تلقائي للألحان',
  nextTrack: 'اللحن التالي',
  hapticFeedback: 'الاهتزاز التفاعلي',
  hapticProfileTitle: 'نمط الاهتزاز التفاعلي',
  hapticProfileDesc: 'يخصّص إحساس الاهتزاز عند اللمس والتتابعات والبلاط الخاص',
  sfxSpecialTestTitle: 'تجربة مؤثرات التتابع والبلاط الخاص',
  sfxTestCombo3: 'تتابع ×3',
  sfxTestCombo6: 'تتابع ×6+',
  sfxTestCrown: 'سقوط الدروع',
  sfxTestChain: 'فك السلسلة',
  sfxTestEmber: 'إطفاء الجمر',
  sfxTestFrost: 'ذوبان الجليد',
  sfxTestVault: 'فتح الختم',
  animationIntensity: 'كثافة الحركة',
  intensityLow: 'خفيفة',
  intensityBalanced: 'متوازنة',
  intensityHigh: 'غنية',
  notifications: 'تذكير يومي',
  reducedMotion: 'تقليل الحركة',
  highlightFreeTiles: 'تعتيم البلاط المحجوب',
  showTileCodes: 'نقاط الترتيب السفلية',
  replayTutorial: 'إعادة التدريب التفاعلي',
  aiStudioTitle: 'التوليد الذكي للمراحل',
  aiStudioDesc: 'صف شكل التشكيل المطلوب لتوليد مرحلة متناظرة فريدة ومضمونة الحل.',
  generateAiBoard: 'توليد مرحلة ذكية',
  generating: 'جاري التحقق...',
  aiFallbackNote: 'التوليد الذكي المحلي يعمل بثبات حتى بدون إنترنت.',
  curatedCampaign: 'التشكيلات المختارة',
  endlessProcedural: 'غرف لا نهائية',
  playSeed: 'العب',
  difficultySerene: 'هادئة',
  difficultyBalanced: 'متوازنة',
  difficultyStrategic: 'استراتيجية',
  difficultyMaster: 'أستاذ',
  next: 'التالي',
  finish: 'ادخل اللعبة',
  skip: 'إغلاق',
  onboardingStep1Title: 'اختر البلاطات الحرة',
  onboardingStep1Body:
    'اضغط على أي بلاطة غير مغطاة من الأعلى ولها جانب واحد مفتوح على الأقل (يمين أو يسار). البلاطات المحجوبة تُظهر قفلين ذهبيين.',
  onboardingStep2Title: 'شريط المطابقة (4 خانات)',
  onboardingStep2Body:
    'تنتقل البلاطة المختارة إلى الشريط العلوي المكون من 4 خانات. اضغط على بلاطة حرة مطابقة لها لمسح الزوج.',
  onboardingStep3Title: 'الخلط والتلميح والتراجع',
  onboardingStep3Body:
    'استخدم الأزرار الدائرية الثلاثة أسفل اللوح في أي وقت: الخلط لإعادة ترتيب البلاط بأمان، والتلميح لإظهار زوج متاح، والتراجع للعودة خطوة.',
  blockedFeedback: 'مقفلة من اليمين واليسار',
  coveredFeedback: 'مغطاة ببلاطة من الأعلى',
  trayFullFeedback: 'الشريط ممتلئ — استخدم التراجع أو الخلط',
  mismatchFeedback: 'الرمزان غير متطابقين',
  rareDropBanner: 'جوهرة نادرة +2',
  noHintsLeft: 'نفد رصيد التلميحات',
  noUndosLeft: 'نفد رصيد التراجع',
  noShufflesLeft: 'نفد رصيد الخلط',
  shufflingBoard: 'تم خلط اللوح والتحقق من قابليته للحل',
  undoRestored: 'تمت استعادة الحالة والتتابع السابقين',
  clockTamperWarning: 'تم رصد رجوع الساعة؛ التصفير اليومي معلّق.',
  offlineReady: 'الحفظ دون اتصال نشط',
  syncLedger: 'مزامنة السجل',
  syncedOk: 'متزامن',
  rarityCommon: 'قياسي',
  rarityRare: 'رفيع',
  rarityEpic: 'حِرفي',
  rarityLegend: 'إمبراطوري',
  emptyTransactions: 'لا توجد معاملات بعد.',
  nativeScopeTitle: 'ملاحظة بيئة التشغيل',
  nativeScopeBody: 'تعمل النسخة التفاعلية على الويب بـ React/TypeScript مع حفظ محلي وتوليد ذكي للمراحل. يتطلب بناء حزمة Android الأصلية (Kotlin وCompose وAdMob وPlay Billing) بيئة Gradle أصلية.',
  adOptInTitle: 'معاينة مكافأة اختيارية',
  adOptInBody: 'تُمنح المكافآت بعد إتمام المعاينة بالكامل.',
  confirmWatchAd: 'معاينة مكافأة',
  navPlay: 'اللعب',
  navStages: 'المراحل',
  navAtelier: 'المتجر',
  navJournal: 'السجل',
  dailyChallenge: 'التحدي اليومي',
  dailyChallengeDesc: 'لوح اليوم الثابت بمكافأة جواهر إضافية.',
  dailyCompletedBadge: 'مكتمل اليوم',
  dailyPersonalBest: 'أفضل نتيجة اليوم',
  playDailyChallenge: 'العب لوح اليوم',
  collectionBook: 'كتاب المجموعات',
  collectionProgress: 'المكتشف',
  catAnimals: 'الحيوانات',
  catNature: 'الطبيعة',
  catGeometric: 'الهندسة',
  catSpecial: 'مجموعات خاصة',
  claimAlbumBonus: 'استلام +15 جوهرة',
  seasonalEvents: 'الفعاليات الموسمية',
  activeEvent: 'الفعالية الحالية',
  photoMode: 'وضع التصوير',
  chooseFrame: 'اختر الإطار الزخرفي',
  downloadCard: 'حفظ الصورة',
  shareCard: 'مشاركة النتيجة',
  shareSuccess: 'تم تجهيز البطاقة التذكارية',
  privacyNoPersonalData: 'الصورة المشاركة خالية من أي بيانات شخصية.',
  tutorialTitle: 'التدريب التفاعلي',
  tutStep1: 'اضغط على بلاطتي البومة على الأطراف. البلاطة الوسطى محجوبة من الجانبين.',
  tutStep2: 'أحسنت! طابق زهرتي اللوتس سريعًا لبدء مضاعف التتابع.',
  tutStep3: 'جرّب التلميح أو التراجع أدناه، أو ابدأ اللعب الآن.',
  tutBlockedHint: 'هذه البلاطة محجوبة! اختر بلاطة حرة من الطرف.',
  tutTryPowerups: 'يمكنك استخدام التلميح والتراجع في أي وقت!',
  tutComplete: 'أنت جاهز لإتقان مرمر!',
  achievementUnlockedToast: 'إنجاز جاهز للاستلام',
  comboSmall: 'متناغم',
  comboMedium: 'متدفق',
  comboHigh: 'متألق',
  comboExceptional: 'إتقان',
  copyrightFreeLabel: 'مفتوحة المصدر · بدون حقوق طبع',
  customMusicSection: 'موسيقاك الخاصة',
  uploadCustomMusic: 'إضافة موسيقى من جهازك',
  customMusicActive: 'قيد التشغيل (ملفك الخاص)',
  removeCustomMusic: 'إزالة',
  customMusicHint: 'يدعم MP3 وWAV وOGG وM4A ويُحفظ محليًا على جهازك.',
  useCustomTrack: 'تشغيل موسيقاي',
  cloudSaveTitle: 'حفظ التقدم عبر حساب Google',
  cloudSaveDesc: 'احفظ تقدم المراحل والجواهر والمظاهر والإحصائيات عبر أجهزتك.',
  signInGoogle: 'تسجيل الدخول بحساب Google',
  signOutGoogle: 'تسجيل الخروج',
  cloudSyncNow: 'مزامنة التقدم الآن',
  cloudSyncedSuccess: 'تمت مزامنة التقدم سحابيًا',
  cloudSignedInAs: 'متصل بالحساب',
  cloudSyncError: 'تعذرت المزامنة دون اتصال',
  googlePlayWebNote: 'في نسخة الويب يتم الحفظ عبر حساب Google وCloud Firestore؛ أما ربط Google Play Games الأصلي فيتطلب بناء حزمة Android APK.',
  watchAdUnlockTheme: 'شاهد إعلان · افتح مجانًا',
  watchAdRefillAssist: 'شاهد إعلان (+1 مساعدة)',
  watchAdRescueLoss: 'شاهد إعلان · أنقذ الجولة (تراجع وخلط)',
  adModalTitle: 'مشاهدة إعلان اختياري',
  adModalAssistSubtitle: 'شاهد معاينة اختيارية قصيرة لفتح المساعدات وتجنب الخسارة.',
  adStartWatch: 'مشاهدة الإعلان (3 ثوانٍ)',
  assistRefillGranted: 'تمت إضافة +1 مساعدة',
  themeUnlockedByAd: 'تم فتح المظهر وتفعيله!',
  stageTransitionEntering: 'الدخول إلى المرحلة',
  touchSfxSection: 'صوت ضغط البلاط',
  touchSfxSubtitle: 'اضغط على أي خامة لتجربة الصوت',
  homeMusicTrack: 'موسيقى الواجهة الرئيسية',
  gameMusicTrack: 'موسيقى داخل اللعب',
  levelSelectTitle: 'اختر المرحلة',
  levelSelectSubtitle: 'اسحب للأعلى والأسفل لاختيار المرحلة المفتوحة أو استعراض المراحل القادمة',
  levelReachedBadge: 'وصلت هنا',
  levelCompletedBadge: 'مكتملة',
  levelUpcomingLocked: 'مقفلة · قادمة',
  levelLockedHint: 'أكمل المرحلة الحالية لفتح هذه المرحلة',
  levelInProgress: 'قيد اللعب',
  jumpToCurrent: 'الحالية',
  doublePointsLabel: 'نقاط مضاعفة!',
  doublePointsActivated: 'تفعيل مضاعفة النقاط · 2×!',
  baseScoreLabel: 'نقاط المطابقة الأساسية',
  comboBonusLabel: 'مكافآت التتابع',
  specialBonusLabel: 'مكافآت البلاطات والمضاعفة',
  finalScoreLabel: 'المجموع النهائي للنقاط',
  jackpotVictoryTitle: 'الجائزة الكبرى الملكية!',
  jackpotVictorySubtitle: 'ختم التاج مسح اللوح بالكامل ومنحك الفوز الفوري!',
  missionsCompletedToday: 'مهام يومية مكتملة اليوم',
  storeLivePreview: 'معاينة حية للتصميم',
  storeAllTypes: 'الكل',
  insufficientGemsNotice: 'الجواهر غير كافية — أكمل مراحل أو شاهد إعلانًا اختياريًا!',
  crushSfxSection: 'صوت تصادم البلاط',
  crushSfxSubtitle: 'تصادم قطعتين · اضغط للتجربة',
  musicRepeat: 'تكرار المقطوعة',
  allCategories: 'جميع الأنماط',
  specialTilesQuotaTitle: 'حصة البلاطات النادرة المتاحة اليوم',
  specialBonusBanner: '★ ختم ذهبي +250 نقطة ونقاط مضاعفة!',
  specialAssistBanner: '✦ تم منح أداة مساعدة مجانية!',
  specialTreasureBanner: '❖ كنز نادر +5 جواهر و+500 نقطة!',
  specialJackpotBanner: '♛ الجائزة الكبرى! +12 جوهرة ومسح شامل!',
  catTileDesigns: 'تصاميم البلاط',
  catBoardThemes: 'سمات الألواح',
  catBackgrounds: 'الخلفيات',
  catMatchEffects: 'تأثيرات المطابقة',
  catParticleEffects: 'الجزيئات والوميض',
  inspectDesign: 'معاينة التفاصيل',
  closePreview: 'العودة للمتجر',
  originalPrice: 'السعر الأصلي',
  discountedPrice: 'السعر المتبقي',
  discountAppliedLabel: 'خصم الإعلانات',
  freeWithDiscount: 'فتح مجاني متاح!',
  adProgressLabel: 'تقدم الإعلانات الموثقة',
  watchAdProgress: 'شاهد إعلان مكافأة',
  adUnlockProgressMsg: 'تم احتساب مشاهدة الإعلان لفتح العنصر وخصم الجواهر!',
  adEnvironmentBrowserNote: 'وضع معاينة المتصفح · الإعلانات بمكافأة تتطلب تثبيت تطبيق الأندرويد (APK) ولا تُمنح مكافآت في المتصفح.',
  adEnvironmentAndroidNote: 'وضع تطبيق الأندرويد (APK) · نظام الإعلانات بمكافأة الحقيقي مفعل.',
  unlockCelebration: 'تم فتح المظهر وتفعيله بنجاح!',
  triggerEffectPreview: 'إعادة تشغيل التأثير',
  unlockFreeNow: 'فتح مجاني (0 جوهرة)',
  methodATitle: 'الطريقة أ · شاهد 3 إعلانات موثقة',
  methodBTitle: 'الطريقة ب · الفتح بالجواهر',
  availableToUnlock: 'مقفل · استعرض طرق الفتح',
  checkingAdStatus: 'جاري فحص توفر الإعلان...',
  adPresentingNow: 'جاري عرض الإعلان بمكافأة...',
  adVerifiedBanner: 'تم توثيق مكافأة الإعلان بنجاح!',
  previewOnLiveBoard: 'معاينة على اللوح الحي',
  stageCompleteTitle: 'اكتملت المرحلة!',
  stageCompleteSubtitle: 'تمت مطابقة جميع الأشكال المتماثلة على اللوح بنجاح.',
  tasksDropdownTitle: 'المهام',
  taskCompletedToast: 'اكتملت مهمة!',
  nextTaskInLabel: 'مهمة جديدة خلال',
  rotatesEvery2hLabel: 'تُستبدل مهمة جديدة كل ساعتين',
  newTaskBadge: 'جديدة',
  fullJournalLink: 'الأسبوعية والإنجازات',
  streakMilestoneNext: 'الهدف التالي',
  streakDedicatedLabel: 'الالتزام اليومي',
  dailyGiftTitle: 'هدية اليوم (كل 24 ساعة)',
  dailyGiftSubtitle: 'كل 24 ساعة تحصل تلقائيًا على هدية عشوائية من الجواهر أو المساعدات.',
  dailyGiftClaimBtn: 'افتح واستلم الهدية',
  dailyGiftReadyBadge: 'هديتك اليومية جاهزة',
  dailyGiftNextIn: 'الهدية القادمة خلال',
  dailyGiftLastReceived: 'هدية اليوم',
  dailyGiftClaimedTitle: 'تم استلام هديتك!',
  dailyGiftContinue: 'متابعة',
  pauseAudioTitle: 'صوت المرحلة',
  catHomeWallpapers: 'خلفيات الرئيسية',
  catGameWallpapers: 'خلفيات اللعب',
  storeTabCosmetics: 'الزخارف والخلفيات',
  storeTabAidsGifts: 'المساعدات والهدايا',
  storeTabGemPacks: 'باقات الجواهر',
  dailyAidsSectionTitle: 'أدوات المساعدة اليومية',
  shopGiftsSectionTitle: 'الهدايا وصناديق الحظ',
  gemPacksSectionTitle: 'مجموعات الجواهر المصقولة ($0.99 – $9.99)',
  gemPacksSubtitle: 'جواهر متعددة الأوجه مرتبة بعناية على الكتان والترافرتين والجوز والإردواز.',
  buyWithGems: 'شراء بالجواهر',
  buyRealMoney: 'شراء',
  openTreasuryBtn: 'شراء جواهر',
  assistOrPurchaseTitle: 'نفد الرصيد · شاهد إعلانًا أو استخدم الجواهر',
  concealedTileAria: 'بلاطة مقلوبة (اضغط لكشفها ثانيتين)',
  faceDownPeekHint: 'معاينة مؤقتة · ثانيتان',
  aidRefillPurchased: 'تمت إضافة المساعدات بنجاح!',
  giftBoxOpened: 'تم فتح الهدية وإضافة المحتويات!',
  iapEnvironmentNote: 'تُعالج حزم $0.99–$9.99 عبر فوترة Google Play داخل تطبيق الأندرويد.',
  tutorialPlayBtn: 'ابدأ المرحلة 1',
  starsEarnedLabel: 'تقييم المرحلة',
  starDurationCriteria: 'معيار المدة الزمنية',
  starMatchRecordCriteria: 'الرقم القياسي للمطابقات',
  threeStarPerfectionTitle: 'إتقان ثلاث نجوم!',
  twoStarMasteryTitle: 'أداء مميز بنجمتين!',
  oneStarClearTitle: 'اكتملت المرحلة بنجاح!',
  globalRankingTitle: 'التصنيف العالمي',
  unifiedGlobalTab: 'التصنيف العالمي الموحد',
  stageGlobalTab: 'حسب المرحلة',
  topThreePodiumLabel: 'المراكز الثلاثة الأولى · ذهبي · فضي · برونزي',
  stageChampionLabel: 'الأول عالميًا',
  stageTopRecordsLabel: 'أفضل 3 بالمرحلة',
  viewStageRanking: 'الترتيب',
  yourGlobalRankLabel: 'مركزك',
  unrankedYet: 'غير مصنف',
  noRecordsYet: 'لا توجد أرقام مسجلة لهذه المرحلة بعد — كن الأول!',
  rankGoldBadge: 'الأول · ذهبي',
  rankSilverBadge: 'الثاني · فضي',
  rankBronzeBadge: 'الثالث · برونزي',
  matchesRecordLabel: 'المطابقات',
  totalStarsLabel: 'النجوم',
  signInToPublishRank: 'سجّل الدخول بحساب Google لنشر رقمك القياسي عالميًا',
  refreshRankings: 'تحديث',
  newMechanicBadge: 'فكرة جديدة مفتوحة',
  stagePlanLabel: 'خطة المرحلة',
  sunTurnLabel: 'دور الشمس',
  moonTurnLabel: 'دور القمر',
  eclipseAlignedLabel: 'توافق · الكل متاح',
  lockedSealedFeedback: 'بلاطة مجمدة · أتمّ {n} مطابقة إضافية لكسر الجليد',
  lockedFrostFeedback: 'بلاطة مجمدة · طابق {n} بلاطة مجاورة لكسر الجليد',
  lockedSunPhaseFeedback: 'شعار الشمس · يُفتح في دور الشمس',
  lockedMoonPhaseFeedback: 'شعار القمر · يُفتح في دور القمر',
  lockedCrownGuardFeedback: 'درع القمة · أزل {n} بلاطة تاج عليا أولًا',
  lockedChainLinkFeedback: 'سلسلة توأم #{n} · حرّر شريكها المربوط أولًا',
  lockedEmberCooledFeedback: 'قشرة متصلبة · أتمّ {n} مطابقة لكسرها',
  planClassicName: 'الملاذ الكلاسيكي',
  planClassicDesc: 'قواعد واضحة: طابق أي بلاطة حرة من الأعلى ومن أحد الجانبين.',
  planKeystoneName: 'الأختام الجليدية',
  planKeystoneDesc: 'بلاطات مجمدة يتشقق جليدها مع كل مطابقة حتى ينكسر وتُفتح (+10٪ نقاط).',
  planVeiledName: 'الغموض المقلوب',
  planVeiledDesc: 'بلاطات مقلوبة تخفي رمزها حتى تتكشف بإزالة ما حولها (+10٪ نقاط).',
  planSolarLunarName: 'الشمس والقمر',
  planSolarLunarDesc: 'يتبدل الدور بين الشمس والقمر بعد كل مطابقة (+15٪ نقاط).',
  planFrostName: 'تكسر الجليد',
  planFrostDesc: 'بلاطات مجمدة يتشقق ثلجها عند مطابقة أي بلاطة مجاورة حتى تتحرر (+15٪ نقاط).',
  planCrownGuardName: 'مرسوم القمة',
  planCrownGuardDesc: 'أزل تيجان القمة أولًا لتسقط دروع القاعدة بالأسفل (+20٪ نقاط).',
  planTwinChainsName: 'السلاسل المتصلة',
  planTwinChainsDesc: 'افتح طرفي السلسلة معًا في الوقت نفسه لفك الرابط (+20٪ نقاط).',
  planEmberName: 'فتيل الجمر',
  planEmberDesc: 'طابق بلاطات الجمر المرقّمة قبل الصفر لتربح +120 نقطة إضافية (+25٪ نقاط).',
  planRoyalName: 'التحدي الملكي',
  planRoyalDesc: 'يجمع قاعدتين متناغمتين في كل مرحلة لتحدٍ واضح ومنظّم (+25٪ نقاط).',
  emberDefusedBanner: 'تم إطفاء الجمر! +120 مكافأة',
  chainSnappedBanner: 'انفكّت السلسلة التوأم!',
  crownShieldsDroppedBanner: 'اكتملت القمة — سقطت الدروع!',
  syncTileSounds: 'توحيد الخامة',
  pressSoundLabel: 'صوت الضغط',
  collisionSoundLabel: 'صوت التصادم',
  customizeTileSoundsBtn: 'كل أصوات البلاط',
  dailyStreakTitle: 'السلسلة اليومية والجوائز',
  dailyStreakSubtitle: 'العب يوميًا لرفع سلسلتك وافتح جوائز قيّمة عند الوصول إلى كل فترة محددة.',
  streakCurrentLabel: 'السلسلة الحالية',
  streakIntervalPrizesTitle: 'جوائز الفترات الزمنية',
  streakClaimPrize: 'استلام الجائزة',
  streakPrizeClaimed: 'تم الاستلام',
  streakDaysRemaining: 'متبقي {n} ي',
  streakPrizeClaimedBanner: 'تم استلام جائزة السلسلة اليومية!',
  settingsVolumeMenu: 'مستوى الصوت',
  settingsTileSoundsMenu: 'أصوات البلاط',
  settingsMusicMenu: 'الموسيقى',
  settingsGameplayMenu: 'اللعب والعرض',
  settingsPlaybackSub: 'خيارات التشغيل',
  captionStages: 'توليد ذكي',
  captionRankings: 'التصنيف',
  captionStore: 'المتجر',
  captionGuide: 'الشرح',
  captionCloud: 'السحابة',
  captionLanguage: 'اللغة',
  settingsTabGeneral: 'عام',
  settingsTabAudio: 'الصوت',
  settingsTabTileSfx: 'نغمات البلاط',
  settingsTabMusic: 'الموسيقى',
  storeTabSoundEffects: 'المؤثرات الصوتية',
  storeSfxPreview: 'تجربة',
  storeSfxApplyPair: 'تطبيق الثنائي',
  storeSfxApply: 'تفعيل',
  storeSfxSubtitle: 'خصّص أصوات الضغط والتصادم بخامات متنوعة مع معاينة فورية.',
  victoryNewScoreLabel: 'النتيجة',
  victoryOldScoreLabel: 'الرقم السابق',
  victoryEncWorldRecord: 'رقم عالمي جديد! أداء أسطوري!',
  victoryEncPersonalRecord: 'رقم شخصي جديد! أحسنت!',
  storePreviewLiveBtn: 'معاينة حية',
  storeStopLivePreviewBtn: 'إنهاء المعاينة',
  storePreviewingBanner: 'معاينة حية الآن',
  storeBackToStore: 'العودة للمتجر',
  storeActiveSetupLabel: 'المُفعّل حاليًا',
  storeSectionTilesDesc: 'يغيّر لون وخامة وحواف كل البلاطات داخل اللوح.',
  storeSectionBoardsDesc: 'يغيّر إطار الطاولة والزخرفة أسفل البلاطات.',
  storeSectionHomeBgDesc: 'يغيّر خلفية الشاشة الرئيسية بالكامل.',
  storeSectionGameBgDesc: 'يغيّر الطاولة أو البيئة المحيطة بلوح اللعب.',
  storeSectionMatchFxDesc: 'يغيّر شكل حلقة التوهج عند تصادم البلاطتين.',
  storeSectionParticlesDesc: 'يغيّر أشكال الشرارات والجزيئات المتناثرة عند التطابق.',
  storeInspectBtn: 'التفاصيل',
  storeTapCardHint: 'اضغط على أي عنصر لعرض التفاصيل أو الفتح بالجواهر.',
  guideModalBadgeMethod: 'استراتيجية جديدة',
  guideModalBadgeDifficulty: 'مستوى صعوبة جديد',
  guideModalReviewBadge: 'دليل المرحلة',
  stageGuideBtnLabel: 'شرح الاستراتيجية والعرض التوضيحي',
  guideModalTitle: 'شرح طريقة اللعب بوضوح',
  guideModalRuleLabel: 'القاعدة',
  guideModalHowToSolve: 'أفضل خطة',
  guideModalGotItBtn: 'فهمت، ابدأ اللعب',
  guideMethodClassicDetail:
    'لا يمكنك اختيار البلاطة إلا إذا لم تغطِّها بلاطة من الأعلى وكان أحد جانبيها (اليمين أو اليسار) مفتوحًا.',
  guideMethodClassicSolve:
    'ابدأ بإزالة البلاطات العلوية والصفوف الطويلة أولًا لتنكشف البلاطات المخفية تحتها بسرعة.',
  guideMethodKeystoneDetail:
    'البلاطة ذات الرقم الذهبي تبقى مقفلة حتى تُكمل نفس هذا العدد من المطابقات في أي مكان آخر باللوح.',
  guideMethodKeystoneSolve:
    'طابق الأزواج السهلة أولًا حتى ينخفض الرقم إلى 0، ثم اسحب البلاطات المفتوحة قبل امتلاء الشريط.',
  guideMethodVeiledDetail:
    'البلاطات المقلوبة تخفي صورتها وتنكشف تلقائيًا فور تحرّرها، أو اضغط عليها لكشفها لثانيتين.',
  guideMethodVeiledSolve:
    'افتح البلاطات المكشوفة المحيطة بها أولًا لتظهر رموزها قبل وضع بلاطات منفردة في الشريط.',
  guideMethodSolarLunarDetail:
    'يتبدل الدور بعد كل مطابقة بين الشمس ☀️ والقمر 🌙؛ وتُتاح فقط البلاطات التي تحمل رمز الدور النشط.',
  guideMethodSolarLunarSolve:
    'راجع رمز الشمس أو القمر بالأعلى قبل سحب أي بلاطة منفردة للشريط كي لا تتعطل في الدور التالي.',
  guideMethodFrostDetail:
    'البلاطة المتجمدة ❄️ تبقى مقفلة حتى تطابق أي بلاطة حرة تلامسها ليذوب الجليد عنها فورًا.',
  guideMethodFrostSolve:
    'ابحث عن البلاطات الحرة الملاصقة للجليد وطابقها أولًا لتحرير البلاطات المتجمدة بسرعة.',
  guideMethodCrownDetail:
    'البلاطات المحمية بالدرع 🛡️ في الأسفل تبقى مقفلة حتى تُزيل كل بلاطات التاج الذهبي 👑 الموجودة في القمة.',
  guideMethodCrownSolve:
    'ابدأ من الأعلى للأسفل: أزل بلاطات التاج كلها مبكرًا لتسقط الدروع وتنفتح القاعدة معًا.',
  guideMethodChainsDetail:
    'البلاطتان المربوطتان بسلسلة 🔗 تظلان مقفلتين حتى يصبح الطرفان حرَّين معًا في الوقت نفسه.',
  guideMethodChainsSolve:
    'افتح جانبي اللوح معًا ولا تركّز على طرف واحد؛ وعندما يضيء الرابط بالأخضر يكفي سحب أي طرف لفكّه.',
  guideMethodEmberDetail:
    'بلاطة الجمر 🔥 ينقص رقمها 1 مع كل مطابقة؛ إطفاؤها قبل الصفر يمنحك +120 نقطة، وإن وصلت للصفر تتصلب لدورين.',
  guideMethodEmberSolve:
    'قدّم إطفاء الجمر ذي الرقم الأصغر قبل الأزواج العادية؛ وإن تصلبت فطابق أي زوجين آخرين لكسر قشرتها.',
  guideMethodRoyalDetail:
    'لوح متكامل يجمع عدة تحديات معًا: الأختام الذهبية، الجليد، الشمس والقمر، التاج، السلاسل، والجمر.',
  guideMethodRoyalSolve:
    'اترك خانتين فارغتين في الشريط دائمًا، وقدّم الجمر العاجل وتيجان القمة أولًا، واحتفظ بالتراجع والخلط للطوارئ.',
  guideDiffSereneDetail:
    'أطراف واسعة والكثير من الأزواج الواضحة—مثالية للعب هادئ وسلاسل تطابق سريعة.',
  guideDiffBalancedDetail:
    'توازن مريح بين الطبقات. نظّف الأطراف الخارجية أولًا لينفتح وسط اللوح بسلاسة.',
  guideDiffStrategicDetail:
    'طبقات أعلى حيث قد يغلق سحب الأطراف السفلية ما تحتها. أزل الأكوام العالية أولًا قبل الأطراف المنخفضة.',
  guideDiffMasterDetail:
    'طبقات متشابكة تحتاج دقة: افتح البلاطات الوسطى المتداخلة أولًا واحتفظ بالتراجع والخلط للمواقف الحرجة.',
  tutorialReplayBtn: 'إعادة العرض',
  tutorialRedoPartBtn: 'إعادة هذا الجزء',
  tutorialNextStepBtn: 'الخطوة التالية',
  tutorialContinueBtn: 'متابعة',
  guideNextDiffDemoBtn: 'التالي: الصعوبة',
  tutorialVideoBadge: 'شرح مرئي سريع',
  tutorialAct1Title: '1. اختر الأطراف الحرة',
  tutorialAct1Caption:
    'البلاط المغطى من الأعلى أو المحصور بين بلاطتين مقفل؛ اسحب الأزواج ذات الطرف المفتوح لتطابقها.',
  tutorialAct2Title: '2. حافظ على فراغ الشريط',
  tutorialAct2Caption:
    'طابق بسرعة لرفع شعلة المضاعفة دون أن يمتلئ الشريط بأربع بلاطات غير متطابقة.',
  tutorialAct3Title: '3. اكشف البلاط المقلوب',
  tutorialAct3Caption:
    'اضغط البلاط المقلوب لكشفه ثانيتين ثم طابقه مباشرة مع نظيره المكشوف.',
  guideClipMethodTab: 'عرض الطريقة',
  guideClipDiffTab: 'عرض الصعوبة',
  guideVideoLabel: 'عرض توضيحي متحرك',
  streakLostWarningTitle: 'تنبيه: فقدت السلسلة اليومية',
  streakLostWarningBody:
    'تغيّبت لعدة أيام، لذا عادت سلسلتك السابقة ({n} يومًا) إلى اليوم 1.',
  streakLostBadge: 'سلسلة مفقودة',
  streakRepairBtn: 'إصلاح السلسلة',
  streakRepairRuleNote: 'جوهرة واحدة لكل 10 أيام من السلسلة (بحد أقصى 15 جوهرة)',
  streakRestoredBanner: 'تمت استعادة السلسلة إلى {n} يومًا بنجاح!',
  streakInsufficientGems: 'تحتاج إلى {n} جواهر لإصلاح سلسلتك.',
  streakGetMoreGemsBtn: 'الحصول على جواهر',
  streakDismissWarning: 'إخفاء',
  streakFlameActiveHint: 'ادخل يوميًا للحفاظ على اشتعال شعلتك.',
  streakStepsTitle: 'إيقاع حضورك اليومي',
  tasksTabDaily: 'اليومية',
  tasksTabWeekly: 'الأسبوعية',
  tasksTabAchievements: 'الإنجازات',
  tasksWeeklySubtitle: 'تتجدد أسبوعيًا',
  tasksAchievementsSubtitle: 'إنجازات المسيرة الدائمة',
  tasksAllDoneLabel: 'مكتمل',
  tasksSpecialQuotaShort: 'بلاطات اليوم الخاصة',
  animatedWallpaperBadge: 'متحركة',
  backToStages: 'قائمة المراحل',
  storeShopPreviewToggle: 'معاينة بالمتجر',
  storeShopPreviewActiveHint: 'معاينة مباشرة على خلفية المتجر',
  storeShopPreviewBg: 'الخلفية',
  storeShopPreviewBoard: 'اللوح',
  streakCounterLabel: 'سلسلة الأيام المتتالية',
  miniGamesCardTitle: 'ألعاب ذكاء وصناديق جوائز',
  miniGamesCardSubtitle: 'تحديات متجددة تلقائيًا بأساليب حل متنوعة وجوائز مثيرة',
  miniGamesWonShort: 'منجزة',
  miniGamesStreakLabel: 'سلسلة',
  miniGamesHeaderTitle: 'ملاذ الألعاب المصغّرة',
  miniGamesHeaderSubtitle: 'أحاجٍ اختيارية متولدة تلقائيًا بطرق تفكير مختلفة وصناديق جوائز',
  miniGameTierExplore: 'هادئ',
  miniGameTierAdept: 'متقن',
  miniGameTierMaster: 'ملكي',
  miniGameModeMatrixTitle: 'مصفوفة الأنماط',
  miniGameModeMatrixMethod: 'استنتاج القاعدة البصرية',
  miniGameModeMatrixHint: 'تأمّل تناظر اللوحة 3×3 أو نسق الصفوف واختر البلاطة المفقودة.',
  miniGameModeSlidingTitle: 'الفسيفساء المنزلقة',
  miniGameModeSlidingMethod: 'الترتيب المكاني الذكي',
  miniGameModeSlidingHint: 'حرّك البلاطات المجاورة للفراغ حتى تكتمل حسب الترتيب الهدف.',
  miniGameModeCipherTitle: 'خزينة الشيفرة',
  miniGameModeCipherMethod: 'فك التشفير المنطقي',
  miniGameModeCipherHint: 'اكتشف التسلسل السري بالاعتماد على إشارات الموضع الصحيح والرمز الصحيح.',
  miniGameModeMemoryTitle: 'ذاكرة الأزواج',
  miniGameModeMemoryMethod: 'الاسترجاع المكاني',
  miniGameModeMemoryHint: 'اقلب وطابق أزواج الزهور والأسماك والأشكال الهندسية بأقل حركات.',
  miniGameMovesLabel: 'الحركات',
  miniGameParLabel: 'الهدف',
  miniGameAttemptsLeft: 'المحاولات المتبقية',
  miniGameTargetOrder: 'الترتيب المطلوب',
  miniGameSelectTilePrompt: 'اختر الرموز بالأسفل لملء خانات الشيفرة',
  miniGameSubmitGuess: 'فحص الشيفرة',
  miniGameClearGuess: 'مسح',
  miniGameExactClue: 'في مكانه الصحيح',
  miniGameMisplacedClue: 'موجود بموضع آخر',
  miniGameVaultLockedTitle: 'أُغلقت الخزينة!',
  miniGameVaultLockedBody: 'نفدت المحاولات — يمكنك توليد شيفرة جديدة تلقائيًا والمحاولة مجددًا.',
  miniGameNewPuzzleBtn: 'توليد لغز جديد',
  miniGameNextAutoBtn: 'التحدي التلقائي التالي',
  miniGamePrizeUnlocked: 'فُتح صندوق الجوائز!',
  miniGameRewardClaimedBanner: 'تمت إضافة جائزة اللعبة المصغّرة!',
  miniGameAutoGeneratedBadge: 'توليد تلقائي',
  miniGameXpLabel: 'خبرة',
  miniGameShowRuleBtn: 'تلميح القاعدة',
  symbolCueCrownShield: 'التاج يفك الدرع',
  symbolCueKeySeal: 'يتكسر الجليد مع كل مطابقة',
  symbolCueFrost: 'طابق الجوار لتكسير الجليد',
  symbolCueChain: 'حرّر طرفي السلسلة معًا',
  symbolCueEmber: 'طابق الجمر قبل الصفر',
  symbolCueVeiled: 'اضغط المقلوب لكشفه',
  dailyChallengeDoubleRewardBadge: 'جوائز مضاعفة · +120',
  dailyChallengeResetIn: 'يتجدد خلال',
  winStreakLabel: 'سلسلة الفوز',
  winStreakChestProgress: 'الصندوق {n}/5',
  winStreakChestReadyTitle: 'صندوق المكافأة جاهز!',
  winStreakChestOpenBtn: 'افتح الصندوق',
  winStreakChestModalTitle: 'صندوق سلسلة 5 انتصارات',
  winStreakChestModalSubtitle: 'أحسنت! حققت 5 انتصارات متتالية واستحققت جواهر ومساعدات مجانية.',
  winStreakChestOpenedTitle: 'تم استلام الصندوق!',
  winStreakLostTitle: 'توقفت سلسلة الفوز',
  winStreakLostBody: 'شاهد إعلانًا للحفاظ على سلسلة {n} فوز متتالي.',
  watchAdRestoreDailyStreak: 'شاهد إعلان · استعادة مجانية',
  watchAdKeepWinStreak: 'شاهد إعلان · حفاظ على سلسلة الفوز',
  winStreakRestoredBanner: 'تمت استعادة سلسلة {n} فوز متتالي!',
  highFocusModeLabel: 'مضاعف التركيز البصري',
  highFocusModeDesc: 'إطار مضيء واضح للبلاطات الحرّة وتعتيم أعمق للمغلقة.',
  neonTileStyleLabel: 'نمط بلاطات النيون',
  neonTileStyleDesc: 'التبديل الفوري بين العاج الكلاسيكي وبلاطات النيون المضيئة.',
  dailyChallengeVictoryTitle: 'أُنجز تحدّي اليوم!',
  dailyChallengeRewardNote: 'مكافأة مضاعفة +120 جوهرة',
  settingsTabTilePacks: 'حزم البلاط',
  tilePacksTitle: 'حزم البلاط المتكاملة',
  tilePacksSubtitle: 'ضغطة واحدة تطبّق شكل البلاطة وخامتها وصوتها ونمطها وتأثير المطابقة معًا.',
  tilePackActiveBadge: 'مُفعّلة',
  tilePackApplyBtn: 'تفعيل الحزمة',
  tilePackSoundTag: 'الصوت',
  tileColorSectionTitle: 'تخصيص لون البلاط',
  tileColorResetBtn: 'لون الحزمة الأصلي',
  tileColorCustomLabel: 'لون مخصص',
  quickTileStyleBtn: 'البلاط والمتجر',
  backBtnLabel: 'رجوع',
  streakResetConfirmTitle: 'إعادة السلسلة اليومية من الصفر؟',
  streakResetConfirmBody:
    'إذا ألغيت هذا الإشعار ستخسر سلسلتك السابقة ({n} يومًا) نهائيًا وتبدأ سلسلة جديدة من الصفر.',
  streakResetConfirmAccept: 'موافقة وإعادة من الصفر',
  streakResetConfirmReject: 'رفض والبقاء',
  streakResetDoneBanner: 'تمت إعادة السلسلة اليومية إلى 0، بدأت سلسلة جديدة.',
  pwaInstallBtn: 'تثبيت تطبيق مرمر',
  pwaInstallDesc: 'أضف اللعبة لشاشة الجوال لتعمل فوراً حتى دون إنترنت.',
  pwaIOSGuideTitle: 'التثبيت على iPhone / iPad',
  pwaIOSGuideStep1: 'اضغط على زر المشاركة (Share) في سفاري.',
  pwaIOSGuideStep2: 'اختر «إضافة إلى الشاشة الرئيسية».',
  pwaOfflineBadge: 'وضع بدون إنترنت — يتم حفظ تقدمك محلياً',
  largeTilesModeLabel: 'بلاط كبير وعالي التباين',
  largeTilesModeDesc: 'رموز أكبر وأكثر وضوحاً وتبايناً لراحة العين على كل الشاشات.',
  monthlyCalendarTitle: 'تقويم التحدي الشهري',
  monthlyTrophiesLabel: 'كؤوس الشهر',
  sanctuaryTitle: 'ألبوم ترميم مرمر',
  sanctuarySubtitle: 'رمّم تحف المرمر تدريجياً مع تقدمك في المراحل.',
  sanctuaryProgressLabel: 'المراحل المكتملة',
  sanctuaryClaimBtn: 'ترميم واستلام',
  sanctuaryRestoredLabel: 'مُرمَّم',
  sanctuaryBtnLabel: 'الترميم',
  hintReasonTray: 'تلميح ذكي: يطابق البلاطة المنتظرة في الشريط',
  hintReasonEmber: 'تلميح ذكي: يطفئ بلاطة الجمر قبل نفاد عدادها',
  hintReasonCrown: 'تلميح ذكي: يزيل مفتاح التاج لفك الدرع',
  hintReasonChain: 'تلميح ذكي: يحرر طرف السلسلة المرتبطة',
  hintReasonFrost: 'تلميح ذكي: يكسر جليد البلاطات المجاورة',
  hintReasonUnlocks: 'تلميح ذكي: يفتح {n} بلاطة مغلقة',
  hintReasonTopLayer: 'تلميح ذكي: ينظّف الطبقة العليا لفتح اللوح',
  hintReasonBestOpen: 'تلميح ذكي: أفضل زوج آمن لإكمال التتابع',
  tipsModalBadge: 'جديد',
  tipsModalDontShowAgain: 'لا تعرضها مرة أخرى',
  tipsModalNextBtn: 'التالي',
  tipsModalPrevBtn: 'السابق',
  tipsModalDoneBtn: 'ابدأ اللعب',
  tipsModalOpenSettingsBtn: 'عرض الجديد والتلميحات البصرية',
  tipSanctuaryTitle: 'غرفة ترميم المرمر',
  tipSanctuaryBody: 'أكمل المراحل لترميم 6 تحف مرمرية والحصول على جواهر إضافية.',
  tipSanctuaryCta: 'افتح غرفة الترميم',
  tipCalendarTitle: 'روزنامة التحدي والكؤوس',
  tipCalendarBody: 'تابع أيام التحدي اليومي واجمع 4 كؤوس شهرية مميزة.',
  tipCalendarCta: 'افتح الروزنامة',
  tipCustomizeTitle: 'تخصيص الأحجار ووضوح أكبر',
  tipCustomizeBody: 'بدّل تصاميم الأحجار أو فعّل وضع الأحجار الكبيرة عالية التباين.',
  tipCustomizeCta: 'خصّص الآن',
  tipSmartHintTitle: 'تلميح ذكي يوضح السبب',
  tipSmartHintBody: 'عند طلب تلميح، سيظهر لك سبب اختيار الزوج وما الذي يفتحه على اللوح.',
  tipSmartHintCta: 'فهمت',
  tipOfflineTitle: 'ثبّت اللعبة والعب بلا إنترنت',
  tipOfflineBody: 'أضف مرمر للشاشة الرئيسية واستمتع باللعب في أي وقت دون اتصال.',
  tipOfflineCta: 'الإعدادات',
};

export function getTranslations(lang: Language): Translations {
  switch (lang) {
    case 'ar':
      return AR;
    case 'tr':
      return TR;
    case 'de':
      return DE;
    case 'ku':
      return KU;
    case 'en':
    default:
      return EN;
  }
}

export function formatLocalizedNumber(value: number, _lang?: Language): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatLocalizedTime(seconds: number, _lang?: Language): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const formattedMins = String(mins).padStart(2, '0');
  const formattedSecs = String(secs).padStart(2, '0');
  return `${formattedMins}:${formattedSecs}`;
}

export function formatLocalizedDate(epochMs: number, lang: Language): string {
  const localeMap: Record<Language, string> = {
    en: 'en-US',
    ar: 'ar-EG-u-nu-latn',
    tr: 'tr-TR',
    de: 'de-DE',
    ku: 'ckb-IQ-u-nu-latn',
  };
  try {
    return new Intl.DateTimeFormat(localeMap[lang] ?? 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(epochMs));
  } catch {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(epochMs));
  }
}

export function getStagePlanMeta(
  plan: StagePlanId,
  t: Translations
): { name: string; desc: string; bonusTag?: string } {
  switch (plan) {
    case 'KEYSTONE_VAULT':
      return { name: t.planKeystoneName, desc: t.planKeystoneDesc, bonusTag: '+10%' };
    case 'VEILED_MYSTERY':
      return { name: t.planVeiledName, desc: t.planVeiledDesc, bonusTag: '+10%' };
    case 'SOLAR_LUNAR':
      return { name: t.planSolarLunarName, desc: t.planSolarLunarDesc, bonusTag: '+15%' };
    case 'FROST_SHATTER':
      return { name: t.planFrostName, desc: t.planFrostDesc, bonusTag: '+15%' };
    case 'CROWN_GUARD':
      return { name: t.planCrownGuardName, desc: t.planCrownGuardDesc, bonusTag: '+20%' };
    case 'TWIN_CHAINS':
      return { name: t.planTwinChainsName, desc: t.planTwinChainsDesc, bonusTag: '+20%' };
    case 'EMBER_COUNTDOWN':
      return { name: t.planEmberName, desc: t.planEmberDesc, bonusTag: '+25%' };
    case 'ROYAL_GAUNTLET':
      return { name: t.planRoyalName, desc: t.planRoyalDesc, bonusTag: '+25%' };
    case 'CLASSIC_SANCTUARY':
    default:
      return { name: t.planClassicName, desc: t.planClassicDesc };
  }
}

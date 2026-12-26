export const ADMOB_TEST_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
export const ADMOB_TEST_REWARDED_UNIT_ID = 'ca-app-pub-3940256099942544/5224354917';
export const DEFAULT_REWARDED_AD_TIMEOUT_MS = 90_000;

export type AdMobEnvironment = 'ANDROID_NATIVE' | 'BROWSER_PREVIEW';

export type FreeWebToApkAdControlMode =
  | 'APP_MINT_DEVELOPER'
  | 'WEB_TO_APK_AUTO'
  | 'ANDROID_ADMOB_BRIDGE'
  | 'CAPACITOR_ADMOB'
  | 'NONE';

export type RewardedAdPhase =
  | 'IDLE'
  | 'CHECKING'
  | 'LOADING'
  | 'READY'
  | 'SHOWING'
  | 'FAILED';

export type RewardedAdOutcomeStatus =
  | 'REWARD_EARNED'
  | 'DISMISSED_WITHOUT_REWARD'
  | 'OFFLINE'
  | 'NO_AD_AVAILABLE'
  | 'LOAD_FAILED'
  | 'SHOW_FAILED'
  | 'UNAVAILABLE_IN_BROWSER'
  | 'BUSY_DUPLICATE_TAP';

export interface RewardedAdTarget {
  kind:
    | 'COSMETIC_AD'
    | 'STORE_GEMS'
    | 'ASSIST_REFILL'
    | 'LOSS_RESCUE'
    | 'STREAK_RESTORE'
    | 'WIN_STREAK_RESTORE';
  cosmeticId?: string;
  assistType?: 'SHUFFLE' | 'HINT' | 'UNDO';
}

export interface AdMobRewardItem {
  type: string;
  amount: number;
}

export interface RewardedAdResult {
  earned: boolean;
  status: RewardedAdOutcomeStatus;
  nonce: string;
  environment: AdMobEnvironment;
  bridgeMode?: FreeWebToApkAdControlMode;
  target?: RewardedAdTarget;
  messageEn: string;
  messageAr: string;
  rewardItem?: AdMobRewardItem;
}

export interface AppMintAdsShowResult {
  earned?: boolean;
  shown?: boolean;
  available?: boolean;
  unavailable?: boolean;
  loaded?: boolean;
  status?: string;
  reason?: string;
  error?: string;
  reward?: AdMobRewardItem;
  type?: string;
  amount?: number;
}

export interface AppMintAdsBridge {
  mode?: 'developer' | 'automatic' | string;
  getMode?: () => string;
  isReady?: (adType?: 'rewarded' | 'interstitial' | string) => boolean | Promise<boolean>;
  load?: (adType?: 'rewarded' | 'interstitial' | string) => unknown;
  show: (
    adType: 'rewarded' | 'interstitial' | string
  ) => AppMintAdsShowResult | Promise<AppMintAdsShowResult>;
}

export interface WebToApkBridge {
  adControlMode?: 'developer' | 'automatic' | string;
  isRewardedAdReady?: () => boolean;
  isRewardedAdLoaded?: () => boolean;
  showRewardedAd: () => unknown;
}

export interface AndroidAdMobBridge {
  initialize?: (appId: string) => void;
  isRewardedAdLoaded?: () => boolean;
  loadRewardedAd: (adUnitId: string, sessionNonce: string) => void;
  showRewardedAd: (sessionNonce: string) => void;
}

export interface CapacitorAdMobPlugin {
  initialize?: (options?: Record<string, unknown>) => Promise<void>;
  prepareRewardVideoAd?: (options: { adId: string; isTesting?: boolean }) => Promise<void>;
  showRewardVideoAd?: () => Promise<AdMobRewardItem | null>;
}

export interface AppMintEventDetail {
  adType?: string;
  earned?: boolean;
  type?: string;
  amount?: number;
  reason?: string;
  error?: string;
}

declare global {
  interface Window {
    AppMintAds?: AppMintAdsBridge;
    WebToApk?: WebToApkBridge;
    AndroidAdMob?: AndroidAdMobBridge;
    Capacitor?: {
      Plugins?: {
        AdMob?: CapacitorAdMobPlugin;
      };
    };
    __naqshAdMobBridge?: {
      onAdLoaded: (nonce: string) => void;
      onAdFailedToLoad: (nonce: string, code?: number, message?: string) => void;
      onAdShowedFullScreenContent: (nonce: string) => void;
      onAdFailedToShowFullScreenContent: (nonce: string, code?: number, message?: string) => void;
      onAdDismissedFullScreenContent: (nonce: string) => void;
      onUserEarnedReward: (nonce: string, reward?: AdMobRewardItem) => void;
    };
  }
}

export interface AdMobNativeAdapter {
  isOnline: () => boolean;
  getEnvironment: () => AdMobEnvironment;
  getBridgeMode?: () => FreeWebToApkAdControlMode;
  isAdLoaded: () => boolean;
  loadRewardedAd: (adUnitId: string, sessionNonce: string) => void;
  showRewardedAd: (sessionNonce: string) => void;
  verifyNonceWithServer?: (nonce: string, target: RewardedAdTarget) => Promise<boolean>;
}

function createNonce(): string {
  return `ad_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function defaultIsOnline(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine !== false;
}

/**
 * Strictly detects the active native bridge configuration without mixing APIs:
 * 1. FreeWebToApk Developer-Controlled Mode (`window.AppMintAds.show`)
 * 2. FreeWebToApk Automatic Mode (`window.WebToApk.showRewardedAd` + `appmint:*` events)
 * 3. Direct Android WebView bridge (`window.AndroidAdMob`)
 * 4. Capacitor AdMob plugin (`window.Capacitor.Plugins.AdMob`)
 * 5. Standard browser preview (`NONE`)
 */
export function detectFreeWebToApkBridgeMode(): FreeWebToApkAdControlMode {
  if (typeof window === 'undefined') return 'NONE';

  const appMint = window.AppMintAds;
  const webToApk = window.WebToApk;

  const hasAppMintDeveloper = Boolean(appMint && typeof appMint.show === 'function');
  const hasWebToApkAuto = Boolean(
    webToApk && typeof webToApk.showRewardedAd === 'function'
  );

  let declaredMode = '';
  try {
    if (appMint && typeof appMint.getMode === 'function') {
      declaredMode = String(appMint.getMode() ?? '').toLowerCase();
    } else if (appMint?.mode) {
      declaredMode = String(appMint.mode).toLowerCase();
    } else if (webToApk?.adControlMode) {
      declaredMode = String(webToApk.adControlMode).toLowerCase();
    }
  } catch {
    declaredMode = '';
  }

  if (declaredMode.includes('auto') && hasWebToApkAuto) {
    return 'WEB_TO_APK_AUTO';
  }
  if (declaredMode.includes('dev') && hasAppMintDeveloper) {
    return 'APP_MINT_DEVELOPER';
  }

  if (hasAppMintDeveloper) {
    return 'APP_MINT_DEVELOPER';
  }
  if (hasWebToApkAuto) {
    return 'WEB_TO_APK_AUTO';
  }
  if (window.AndroidAdMob) {
    return 'ANDROID_ADMOB_BRIDGE';
  }
  if (window.Capacitor?.Plugins?.AdMob) {
    return 'CAPACITOR_ADMOB';
  }
  return 'NONE';
}

function detectEnvironment(): AdMobEnvironment {
  return detectFreeWebToApkBridgeMode() !== 'NONE'
    ? 'ANDROID_NATIVE'
    : 'BROWSER_PREVIEW';
}

async function verifyRewardNonceOnServer(
  nonce: string,
  target: RewardedAdTarget
): Promise<boolean> {
  if (typeof fetch !== 'function' || typeof window === 'undefined') {
    return true;
  }
  try {
    const res = await fetch('/api/admob/verify-reward', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nonce,
        targetKind: target.kind,
        cosmeticId: target.cosmeticId ?? null,
        assistType: target.assistType ?? null,
      }),
    });
    // Explicit server duplicate or validation rejection
    if (res.status === 409 || res.status === 400) {
      return false;
    }
    // Static APK hosting or offline bundle without Express /api route
    if (!res.ok) {
      return true;
    }
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return true;
    }
    const data = (await res.json()) as { verified?: boolean };
    return data.verified === true;
  } catch {
    // Allow native-callback-verified offline fallback if preview server route is unreachable on device APK
    return true;
  }
}

function cloneTarget(target: RewardedAdTarget | null): RewardedAdTarget | undefined {
  if (!target) return undefined;
  return {
    kind: target.kind,
    ...(target.cosmeticId ? { cosmeticId: target.cosmeticId } : {}),
    ...(target.assistType ? { assistType: target.assistType } : {}),
  };
}

function readEventDetail(event: Event): AppMintEventDetail | undefined {
  const custom = event as CustomEvent<unknown>;
  if (!custom || !custom.detail || typeof custom.detail !== 'object') {
    return undefined;
  }
  return custom.detail as AppMintEventDetail;
}

export class AdMobRewardedController {
  private adUnitId: string;
  private appId: string;
  private adapter: AdMobNativeAdapter;
  private initialized = false;
  private phase: RewardedAdPhase = 'IDLE';
  private adLoaded = false;
  private inFlight = false;
  private activeNonce: string | null = null;
  private activeTarget: RewardedAdTarget | null = null;
  private activeBridgeMode: FreeWebToApkAdControlMode = 'NONE';
  private rewardEarnedForNonce = false;
  private rewardedItem: AdMobRewardItem | undefined = undefined;
  private pendingResolve: ((result: RewardedAdResult) => void) | null = null;
  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private autoCloseGraceTimerId: ReturnType<typeof setTimeout> | null = null;
  private cleanupSessionListeners: (() => void) | null = null;
  private phaseListeners = new Set<(phase: RewardedAdPhase) => void>();
  private consumedNonces = new Set<string>();

  constructor(
    options?: {
      appId?: string;
      adUnitId?: string;
      adapter?: AdMobNativeAdapter;
    }
  ) {
    this.appId = options?.appId ?? ADMOB_TEST_APP_ID;
    this.adUnitId = options?.adUnitId ?? ADMOB_TEST_REWARDED_UNIT_ID;
    this.adapter = options?.adapter ?? this.createDefaultAdapter();
    this.registerGlobalBridge();
  }

  private createDefaultAdapter(): AdMobNativeAdapter {
    return {
      isOnline: defaultIsOnline,
      getEnvironment: detectEnvironment,
      getBridgeMode: detectFreeWebToApkBridgeMode,
      isAdLoaded: () => {
        const mode = detectFreeWebToApkBridgeMode();
        if (mode === 'APP_MINT_DEVELOPER') {
          const isReady = window.AppMintAds?.isReady;
          if (typeof isReady === 'function') {
            const val = isReady('rewarded');
            return typeof val === 'boolean' ? val : true;
          }
          return true;
        }
        if (mode === 'WEB_TO_APK_AUTO') {
          return true;
        }
        if (typeof window !== 'undefined' && window.AndroidAdMob?.isRewardedAdLoaded) {
          return Boolean(window.AndroidAdMob.isRewardedAdLoaded());
        }
        return this.adLoaded;
      },
      loadRewardedAd: (adUnitId, sessionNonce) => {
        if (typeof window === 'undefined') return;
        const mode = detectFreeWebToApkBridgeMode();
        if (mode === 'APP_MINT_DEVELOPER') {
          void this.prepareAppMintDeveloperAd(sessionNonce);
          return;
        }
        if (mode === 'WEB_TO_APK_AUTO') {
          this.onAdLoaded(sessionNonce);
          return;
        }
        if (mode === 'ANDROID_ADMOB_BRIDGE' && window.AndroidAdMob?.loadRewardedAd) {
          window.AndroidAdMob.loadRewardedAd(adUnitId, sessionNonce);
          return;
        }
        const capAdMob = window.Capacitor?.Plugins?.AdMob;
        if (mode === 'CAPACITOR_ADMOB' && capAdMob?.prepareRewardVideoAd) {
          void capAdMob
            .prepareRewardVideoAd({ adId: adUnitId, isTesting: true })
            .then(() => this.onAdLoaded(sessionNonce))
            .catch((err: unknown) =>
              this.onAdFailedToLoad(
                sessionNonce,
                -1,
                err instanceof Error ? err.message : 'Capacitor prepareRewardVideoAd failed'
              )
            );
          return;
        }
        // Standard Browser Preview has no native bridge attached
        this.onAdFailedToLoad(sessionNonce, 404, 'BROWSER_PREVIEW_NO_NATIVE_ADMOB_SDK');
      },
      showRewardedAd: (sessionNonce) => {
        if (typeof window === 'undefined') return;
        const mode = detectFreeWebToApkBridgeMode();
        if (mode === 'APP_MINT_DEVELOPER') {
          void this.runAppMintDeveloperShow(sessionNonce);
          return;
        }
        if (mode === 'WEB_TO_APK_AUTO') {
          this.runWebToApkAutomaticShow(sessionNonce);
          return;
        }
        if (mode === 'ANDROID_ADMOB_BRIDGE' && window.AndroidAdMob?.showRewardedAd) {
          window.AndroidAdMob.showRewardedAd(sessionNonce);
          return;
        }
        const capAdMob = window.Capacitor?.Plugins?.AdMob;
        if (mode === 'CAPACITOR_ADMOB' && capAdMob?.showRewardVideoAd) {
          this.onAdShowedFullScreenContent(sessionNonce);
          void capAdMob
            .showRewardVideoAd()
            .then((reward) => {
              if (reward && typeof reward.amount === 'number' && reward.amount > 0) {
                this.onUserEarnedReward(sessionNonce, reward);
              }
              this.onAdDismissedFullScreenContent(sessionNonce);
            })
            .catch((err: unknown) =>
              this.onAdFailedToShowFullScreenContent(
                sessionNonce,
                -1,
                err instanceof Error ? err.message : 'Capacitor showRewardVideoAd failed'
              )
            );
          return;
        }
        this.onAdFailedToShowFullScreenContent(sessionNonce, 404, 'NO_AD_LOADED');
      },
      verifyNonceWithServer: verifyRewardNonceOnServer,
    };
  }

  private async prepareAppMintDeveloperAd(sessionNonce: string): Promise<void> {
    if (typeof window === 'undefined' || !window.AppMintAds) {
      this.onAdFailedToLoad(sessionNonce, 404, 'APP_MINT_ADS_MISSING');
      return;
    }
    const appMint = window.AppMintAds;
    try {
      if (typeof appMint.isReady === 'function') {
        let ready = Boolean(await Promise.resolve(appMint.isReady('rewarded')));
        if (!ready && typeof appMint.load === 'function') {
          await Promise.resolve(appMint.load('rewarded'));
          ready = Boolean(await Promise.resolve(appMint.isReady('rewarded')));
          const startedAt = Date.now();
          while (
            !ready &&
            Date.now() - startedAt < 8000 &&
            this.inFlight &&
            this.activeNonce === sessionNonce
          ) {
            await new Promise<void>((r) => setTimeout(r, 250));
            ready = Boolean(await Promise.resolve(appMint.isReady('rewarded')));
          }
        }
        if (!ready) {
          if (this.inFlight && this.activeNonce === sessionNonce) {
            this.finishSession({
              earned: false,
              status: 'NO_AD_AVAILABLE',
              nonce: sessionNonce,
              environment: 'ANDROID_NATIVE',
              bridgeMode: 'APP_MINT_DEVELOPER',
              target: cloneTarget(this.activeTarget),
              messageEn: 'No rewarded advertisement is currently ready. Please try again shortly.',
              messageAr: 'لا يتوفر إعلان بمكافأة جاهز حاليًا. يرجى المحاولة بعد قليل.',
            });
          }
          return;
        }
      }
      this.onAdLoaded(sessionNonce);
    } catch (err) {
      this.onAdFailedToLoad(
        sessionNonce,
        -1,
        err instanceof Error ? err.message : 'AppMintAds load failed'
      );
    }
  }

  private async runAppMintDeveloperShow(sessionNonce: string): Promise<void> {
    if (
      typeof window === 'undefined' ||
      !window.AppMintAds ||
      typeof window.AppMintAds.show !== 'function'
    ) {
      this.onAdFailedToShowFullScreenContent(sessionNonce, 404, 'APP_MINT_ADS_UNAVAILABLE');
      return;
    }

    const appMint = window.AppMintAds;
    try {
      if (typeof appMint.isReady === 'function') {
        const ready = Boolean(await Promise.resolve(appMint.isReady('rewarded')));
        if (!ready) {
          if (typeof appMint.load === 'function') {
            this.setPhase('LOADING');
            await Promise.resolve(appMint.load('rewarded'));
            const retryReady = Boolean(await Promise.resolve(appMint.isReady('rewarded')));
            if (!retryReady) {
              if (this.inFlight && this.activeNonce === sessionNonce) {
                this.finishSession({
                  earned: false,
                  status: 'NO_AD_AVAILABLE',
                  nonce: sessionNonce,
                  environment: 'ANDROID_NATIVE',
                  bridgeMode: 'APP_MINT_DEVELOPER',
                  target: cloneTarget(this.activeTarget),
                  messageEn: 'No rewarded advertisement is currently available. Please try again shortly.',
                  messageAr: 'لا يتوفر إعلان بمكافأة حاليًا. يرجى المحاولة بعد قليل.',
                });
              }
              return;
            }
          } else {
            if (this.inFlight && this.activeNonce === sessionNonce) {
              this.finishSession({
                earned: false,
                status: 'NO_AD_AVAILABLE',
                nonce: sessionNonce,
                environment: 'ANDROID_NATIVE',
                bridgeMode: 'APP_MINT_DEVELOPER',
                target: cloneTarget(this.activeTarget),
                messageEn: 'No rewarded advertisement is currently available. Please try again shortly.',
                messageAr: 'لا يتوفر إعلان بمكافأة حاليًا. يرجى المحاولة بعد قليل.',
              });
            }
            return;
          }
        }
      }

      if (!this.inFlight || this.activeNonce !== sessionNonce) return;
      this.setPhase('SHOWING');

      const rawResult = await Promise.resolve(appMint.show('rewarded'));
      if (!this.inFlight || this.activeNonce !== sessionNonce) return;

      const isObj = Boolean(rawResult && typeof rawResult === 'object');
      const resultObj: AppMintAdsShowResult = isObj ? rawResult : {};
      const explicitlyEarned = resultObj.earned === true && resultObj.shown !== false;

      if (explicitlyEarned) {
        const reward: AdMobRewardItem = resultObj.reward ?? {
          type: resultObj.type ?? 'reward',
          amount: typeof resultObj.amount === 'number' && resultObj.amount > 0 ? resultObj.amount : 1,
        };
        this.onUserEarnedReward(sessionNonce, reward);
        this.onAdDismissedFullScreenContent(sessionNonce);
        return;
      }

      const reasonStr = `${resultObj.reason ?? ''} ${resultObj.status ?? ''} ${resultObj.error ?? ''}`.toLowerCase();
      const unavailable =
        resultObj.unavailable === true ||
        resultObj.available === false ||
        resultObj.loaded === false ||
        reasonStr.includes('unavail') ||
        reasonStr.includes('no_fill') ||
        reasonStr.includes('not_ready') ||
        reasonStr.includes('not ready');

      if (unavailable) {
        this.finishSession({
          earned: false,
          status: 'NO_AD_AVAILABLE',
          nonce: sessionNonce,
          environment: 'ANDROID_NATIVE',
          bridgeMode: 'APP_MINT_DEVELOPER',
          target: cloneTarget(this.activeTarget),
          messageEn: 'No rewarded advertisement is currently available. Try again shortly.',
          messageAr: 'لا يتوفر إعلان بمكافأة حاليًا. يرجى المحاولة بعد قليل.',
        });
        return;
      }

      if (resultObj.shown === false || Boolean(resultObj.error)) {
        this.onAdFailedToShowFullScreenContent(
          sessionNonce,
          -1,
          resultObj.error ?? 'APP_MINT_SHOW_FAILED'
        );
        return;
      }

      // Ad was shown, user dismissed early without earning reward
      this.onAdDismissedFullScreenContent(sessionNonce);
    } catch (err) {
      this.onAdFailedToShowFullScreenContent(
        sessionNonce,
        -1,
        err instanceof Error ? err.message : 'AppMintAds show failed'
      );
    }
  }

  private runWebToApkAutomaticShow(sessionNonce: string): void {
    if (
      typeof window === 'undefined' ||
      !window.WebToApk ||
      typeof window.WebToApk.showRewardedAd !== 'function'
    ) {
      this.onAdFailedToShowFullScreenContent(sessionNonce, 404, 'WEBTOAPK_UNAVAILABLE');
      return;
    }

    this.detachSessionListeners();

    const onReward = (event: Event) => {
      if (!this.inFlight || this.activeNonce !== sessionNonce) return;
      if (this.activeBridgeMode !== 'WEB_TO_APK_AUTO') return;
      const detail = readEventDetail(event);
      if (detail?.adType && detail.adType.toLowerCase() !== 'rewarded') return;
      if (detail?.earned === false) return;

      const reward: AdMobRewardItem = {
        type: detail?.type ?? 'reward',
        amount:
          typeof detail?.amount === 'number' && detail.amount > 0 ? detail.amount : 1,
      };
      this.onUserEarnedReward(sessionNonce, reward);

      if (this.autoCloseGraceTimerId !== null) {
        clearTimeout(this.autoCloseGraceTimerId);
        this.autoCloseGraceTimerId = null;
        this.onAdDismissedFullScreenContent(sessionNonce);
      }
    };

    const onClosed = (event: Event) => {
      if (!this.inFlight || this.activeNonce !== sessionNonce) return;
      if (this.activeBridgeMode !== 'WEB_TO_APK_AUTO') return;
      const detail = readEventDetail(event);
      if (detail?.adType && detail.adType.toLowerCase() !== 'rewarded') return;

      if (detail?.earned === false) {
        // Explicit early close -> revoke any unfinalized flag & reject strictly
        this.rewardEarnedForNonce = false;
        this.onAdDismissedFullScreenContent(sessionNonce);
        return;
      }

      if (detail?.earned === true) {
        if (!this.rewardEarnedForNonce) {
          this.onUserEarnedReward(sessionNonce, {
            type: detail?.type ?? 'reward',
            amount:
              typeof detail?.amount === 'number' && detail.amount > 0 ? detail.amount : 1,
          });
        }
        this.onAdDismissedFullScreenContent(sessionNonce);
        return;
      }

      if (this.rewardEarnedForNonce) {
        this.onAdDismissedFullScreenContent(sessionNonce);
        return;
      }

      // Some WebView bridges dispatch `appmint:ad-closed` right before `appmint:reward`
      if (this.autoCloseGraceTimerId !== null) {
        clearTimeout(this.autoCloseGraceTimerId);
      }
      this.autoCloseGraceTimerId = setTimeout(() => {
        this.autoCloseGraceTimerId = null;
        if (!this.inFlight || this.activeNonce !== sessionNonce) return;
        this.onAdDismissedFullScreenContent(sessionNonce);
      }, 120);
    };

    const onUnavailable = (event: Event) => {
      if (!this.inFlight || this.activeNonce !== sessionNonce) return;
      if (this.activeBridgeMode !== 'WEB_TO_APK_AUTO') return;
      const detail = readEventDetail(event);
      if (detail?.adType && detail.adType.toLowerCase() !== 'rewarded') return;
      this.finishSession({
        earned: false,
        status: 'NO_AD_AVAILABLE',
        nonce: sessionNonce,
        environment: 'ANDROID_NATIVE',
        bridgeMode: 'WEB_TO_APK_AUTO',
        target: cloneTarget(this.activeTarget),
        messageEn: 'No rewarded advertisement is currently available. Try again shortly.',
        messageAr: 'لا يتوفر إعلان بمكافأة حاليًا. يرجى المحاولة بعد قليل.',
      });
    };

    window.addEventListener('appmint:reward', onReward);
    window.addEventListener('appmint:ad-closed', onClosed);
    window.addEventListener('appmint:ad-unavailable', onUnavailable);

    this.cleanupSessionListeners = () => {
      window.removeEventListener('appmint:reward', onReward);
      window.removeEventListener('appmint:ad-closed', onClosed);
      window.removeEventListener('appmint:ad-unavailable', onUnavailable);
    };

    try {
      this.setPhase('SHOWING');
      const invokeResult = window.WebToApk.showRewardedAd();
      if (invokeResult === false) {
        this.finishSession({
          earned: false,
          status: 'NO_AD_AVAILABLE',
          nonce: sessionNonce,
          environment: 'ANDROID_NATIVE',
          bridgeMode: 'WEB_TO_APK_AUTO',
          target: cloneTarget(this.activeTarget),
          messageEn: 'No rewarded advertisement is currently available. Try again shortly.',
          messageAr: 'لا يتوفر إعلان بمكافأة حاليًا. يرجى المحاولة بعد قليل.',
        });
        return;
      }
      if (
        invokeResult &&
        typeof invokeResult === 'object' &&
        ('shown' in invokeResult || 'available' in invokeResult)
      ) {
        const obj = invokeResult as { shown?: boolean; available?: boolean };
        if (obj.shown === false || obj.available === false) {
          this.finishSession({
            earned: false,
            status: 'NO_AD_AVAILABLE',
            nonce: sessionNonce,
            environment: 'ANDROID_NATIVE',
            bridgeMode: 'WEB_TO_APK_AUTO',
            target: cloneTarget(this.activeTarget),
            messageEn: 'No rewarded advertisement is currently available. Try again shortly.',
            messageAr: 'لا يتوفر إعلان بمكافأة حاليًا. يرجى المحاولة بعد قليل.',
          });
          return;
        }
      }
      if (invokeResult && typeof (invokeResult as Promise<unknown>).catch === 'function') {
        void (invokeResult as Promise<unknown>).catch((err: unknown) => {
          this.onAdFailedToShowFullScreenContent(
            sessionNonce,
            -1,
            err instanceof Error ? err.message : 'WebToApk.showRewardedAd rejected'
          );
        });
      }
    } catch (err) {
      this.onAdFailedToShowFullScreenContent(
        sessionNonce,
        -1,
        err instanceof Error ? err.message : 'WebToApk.showRewardedAd failed'
      );
    }
  }

  private detachSessionListeners(): void {
    if (this.autoCloseGraceTimerId !== null) {
      clearTimeout(this.autoCloseGraceTimerId);
      this.autoCloseGraceTimerId = null;
    }
    if (this.cleanupSessionListeners) {
      this.cleanupSessionListeners();
      this.cleanupSessionListeners = null;
    }
  }

  private registerGlobalBridge(): void {
    if (typeof window === 'undefined') return;
    window.__naqshAdMobBridge = {
      onAdLoaded: (nonce) => this.onAdLoaded(nonce),
      onAdFailedToLoad: (nonce, code, msg) => this.onAdFailedToLoad(nonce, code, msg),
      onAdShowedFullScreenContent: (nonce) => this.onAdShowedFullScreenContent(nonce),
      onAdFailedToShowFullScreenContent: (nonce, code, msg) =>
        this.onAdFailedToShowFullScreenContent(nonce, code, msg),
      onAdDismissedFullScreenContent: (nonce) =>
        this.onAdDismissedFullScreenContent(nonce),
      onUserEarnedReward: (nonce, reward) => this.onUserEarnedReward(nonce, reward),
    };
  }

  public setAdapter(adapter: AdMobNativeAdapter): void {
    this.adapter = adapter;
  }

  public getAppId(): string {
    return this.appId;
  }

  public getRewardedUnitId(): string {
    return this.adUnitId;
  }

  public getBridgeMode(): FreeWebToApkAdControlMode {
    if (this.adapter.getBridgeMode) {
      return this.adapter.getBridgeMode();
    }
    return this.adapter.getEnvironment() === 'ANDROID_NATIVE'
      ? detectFreeWebToApkBridgeMode()
      : 'NONE';
  }

  public getEnvironment(): AdMobEnvironment {
    return this.adapter.getEnvironment();
  }

  public getPhase(): RewardedAdPhase {
    return this.phase;
  }

  public isBusy(): boolean {
    return this.inFlight;
  }

  public subscribePhase(listener: (phase: RewardedAdPhase) => void): () => void {
    this.phaseListeners.add(listener);
    return () => this.phaseListeners.delete(listener);
  }

  private setPhase(next: RewardedAdPhase): void {
    this.phase = next;
    for (const listener of this.phaseListeners) {
      listener(next);
    }
  }

  public initialize(): void {
    if (this.initialized) return;
    this.initialized = true;
    if (typeof window !== 'undefined') {
      const mode = detectFreeWebToApkBridgeMode();
      if (mode === 'APP_MINT_DEVELOPER' && window.AppMintAds?.load) {
        try {
          if (!window.AppMintAds.isReady?.('rewarded')) {
            void window.AppMintAds.load('rewarded');
          }
        } catch {
          // ignore preload failures
        }
      } else if (mode === 'ANDROID_ADMOB_BRIDGE') {
        window.AndroidAdMob?.initialize?.(this.appId);
      } else if (mode === 'CAPACITOR_ADMOB' && window.Capacitor?.Plugins?.AdMob?.initialize) {
        void window.Capacitor.Plugins.AdMob.initialize({
          initializeForTesting: true,
        });
      }
    }
    this.preloadNextAd();
  }

  public preloadNextAd(): void {
    if (this.adapter.getEnvironment() !== 'ANDROID_NATIVE') return;
    const mode = this.getBridgeMode();
    if (mode === 'WEB_TO_APK_AUTO') {
      // Automatic mode manages ad preloading natively inside WebToApk
      return;
    }
    if (mode === 'APP_MINT_DEVELOPER') {
      if (typeof window !== 'undefined' && window.AppMintAds?.load) {
        try {
          if (!window.AppMintAds.isReady?.('rewarded')) {
            void window.AppMintAds.load('rewarded');
          }
        } catch {
          // ignore
        }
      }
      return;
    }
    if (!this.adapter.isOnline() || this.adapter.isAdLoaded() || this.inFlight) return;
    const preloadNonce = createNonce();
    this.activeNonce = preloadNonce;
    this.adapter.loadRewardedAd(this.adUnitId, preloadNonce);
  }

  private clearTimeoutSafe(): void {
    if (this.timeoutId !== null) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  private finishSession(result: RewardedAdResult): void {
    this.clearTimeoutSafe();
    this.detachSessionListeners();
    const resolve = this.pendingResolve;
    this.pendingResolve = null;
    this.inFlight = false;
    this.activeNonce = null;
    this.activeTarget = null;
    this.activeBridgeMode = 'NONE';
    this.rewardEarnedForNonce = false;
    this.rewardedItem = undefined;
    this.setPhase(result.earned ? 'IDLE' : 'FAILED');
    if (resolve) resolve(result);
    this.preloadNextAd();
  }

  /**
   * Implements the strict centralized Rewarded Advertisement flow across all rewarded actions:
   * Tap -> Lock duplicate taps -> Offline check -> Native bridge mode detection ->
   * Present ad (FreeWebToApk Developer AppMintAds OR Automatic WebToApk + events) ->
   * Wait strictly for verified completion (`earned === true`) -> Grant matching target ONCE.
   */
  public requestAndShowRewardedAd(
    target: RewardedAdTarget,
    timeoutMs = DEFAULT_REWARDED_AD_TIMEOUT_MS
  ): Promise<RewardedAdResult> {
    if (!this.initialized) {
      this.initialize();
    }

    const env = this.adapter.getEnvironment();
    const mode = this.getBridgeMode();
    const nonce = createNonce();
    const safeTarget = cloneTarget(target);

    // 1. Prevent rapid duplicate taps while a session is active
    if (this.inFlight) {
      return Promise.resolve({
        earned: false,
        status: 'BUSY_DUPLICATE_TAP',
        nonce,
        environment: env,
        bridgeMode: mode,
        target: safeTarget,
        messageEn: 'An advertisement request is already in progress.',
        messageAr: 'يتم تجهيز الإعلان حاليًا، يرجى الانتظار قليلًا.',
      });
    }

    // 2. Network check: Offline -> strictly NO reward
    if (!this.adapter.isOnline()) {
      return Promise.resolve({
        earned: false,
        status: 'OFFLINE',
        nonce,
        environment: env,
        bridgeMode: mode,
        target: safeTarget,
        messageEn: 'No internet connection. Connect online to load a rewarded ad.',
        messageAr: 'لا يوجد اتصال بالإنترنت. يرجى الاتصال لعرض الإعلان والحصول على المكافأة.',
      });
    }

    // 3. Browser Preview safety gate: never simulate a rewarded ad or grant rewards in browser
    if (env === 'BROWSER_PREVIEW') {
      return Promise.resolve({
        earned: false,
        status: 'UNAVAILABLE_IN_BROWSER',
        nonce,
        environment: env,
        bridgeMode: mode,
        target: safeTarget,
        messageEn:
          'Native rewarded ads require the installed Android APK. No reward is granted in browser preview.',
        messageAr:
          'الإعلانات بمكافأة تتطلب تثبيت تطبيق الأندرويد (APK). لا يمكن منح المكافآت في معاينة المتصفح.',
      });
    }

    this.inFlight = true;
    this.activeNonce = nonce;
    this.activeTarget = safeTarget ?? target;
    this.activeBridgeMode = mode;
    this.rewardEarnedForNonce = false;
    this.rewardedItem = undefined;
    this.setPhase('CHECKING');

    return new Promise<RewardedAdResult>((resolve) => {
      this.pendingResolve = resolve;
      this.timeoutId = setTimeout(() => {
        if (!this.inFlight || this.activeNonce !== nonce) return;
        this.adLoaded = false;
        this.finishSession({
          earned: false,
          status: 'NO_AD_AVAILABLE',
          nonce,
          environment: env,
          bridgeMode: mode,
          target: cloneTarget(this.activeTarget),
          messageEn: 'No rewarded advertisement is currently available. Try again shortly.',
          messageAr: 'لا يتوفر إعلان بمكافأة حاليًا. يرجى المحاولة بعد قليل.',
        });
      }, timeoutMs);

      if (this.adapter.isAdLoaded()) {
        this.setPhase('SHOWING');
        this.adapter.showRewardedAd(nonce);
      } else {
        this.setPhase('LOADING');
        this.adapter.loadRewardedAd(this.adUnitId, nonce);
      }
    });
  }

  /** Callback: Ad loaded — transitions to SHOWING if active session awaits it; NEVER grants reward! */
  public onAdLoaded(nonce: string): void {
    this.adLoaded = true;
    if (!this.inFlight || this.activeNonce !== nonce) return;
    if (this.phase === 'LOADING' || this.phase === 'CHECKING') {
      this.setPhase('SHOWING');
      this.adapter.showRewardedAd(nonce);
    }
  }

  /** Callback: Ad failed to load — strictly NO reward */
  public onAdFailedToLoad(
    nonce: string,
    _code?: number,
    _errorMessage?: string
  ): void {
    this.adLoaded = false;
    if (!this.inFlight || this.activeNonce !== nonce) return;
    const env = this.adapter.getEnvironment();
    this.finishSession({
      earned: false,
      status: 'LOAD_FAILED',
      nonce,
      environment: env,
      bridgeMode: this.activeBridgeMode,
      target: cloneTarget(this.activeTarget),
      messageEn: 'Failed to load rewarded advertisement. No reward granted.',
      messageAr: 'تعذر تحميل الإعلان الآن. لم تُمنح أي مكافأة.',
    });
  }

  /** Callback: Ad displayed on screen — strictly NO reward yet */
  public onAdShowedFullScreenContent(nonce: string): void {
    this.adLoaded = false;
    if (!this.inFlight || this.activeNonce !== nonce) return;
    this.setPhase('SHOWING');
  }

  /** Callback: Ad failed to display — strictly NO reward */
  public onAdFailedToShowFullScreenContent(
    nonce: string,
    _code?: number,
    _errorMessage?: string
  ): void {
    this.adLoaded = false;
    if (!this.inFlight || this.activeNonce !== nonce) return;
    const env = this.adapter.getEnvironment();
    this.finishSession({
      earned: false,
      status: 'SHOW_FAILED',
      nonce,
      environment: env,
      bridgeMode: this.activeBridgeMode,
      target: cloneTarget(this.activeTarget),
      messageEn: 'Unable to display advertisement. No reward granted.',
      messageAr: 'تعذر عرض الإعلان حاليًا. لم تُمنح أي مكافأة.',
    });
  }

  /**
   * OFFICIAL REWARD AUTHORIZATION CALLBACK:
   * Only verified completion (`onUserEarnedReward` / `appmint:reward` / `AppMintAds.show(...).earned === true`)
   * may mark `rewardEarnedForNonce = true` once per active nonce.
   */
  public onUserEarnedReward(
    nonce: string,
    reward: AdMobRewardItem = { type: 'reward', amount: 1 }
  ): void {
    if (!this.inFlight || this.activeNonce !== nonce) return;
    if (this.rewardEarnedForNonce || this.consumedNonces.has(nonce)) return;
    this.rewardEarnedForNonce = true;
    this.rewardedItem = reward;
  }

  /**
   * Callback: Full-screen ad closed/dismissed by player.
   * - If earned previously confirmed for this active nonce -> verify & grant reward ONCE.
   * - If player closed early without earning reward -> strictly NO reward!
   */
  public onAdDismissedFullScreenContent(nonce: string): void {
    this.adLoaded = false;
    if (!this.inFlight || this.activeNonce !== nonce) return;
    const env = this.adapter.getEnvironment();
    const mode = this.activeBridgeMode;
    const earned = this.rewardEarnedForNonce;
    const rewardItem = this.rewardedItem;
    const target = cloneTarget(this.activeTarget);

    if (!earned || this.consumedNonces.has(nonce)) {
      this.finishSession({
        earned: false,
        status: 'DISMISSED_WITHOUT_REWARD',
        nonce,
        environment: env,
        bridgeMode: mode,
        target,
        messageEn: 'Advertisement closed before completion. No reward granted.',
        messageAr: 'تم إغلاق الإعلان قبل إكماله. لم تُمنح أي مكافأة.',
      });
      return;
    }

    this.consumedNonces.add(nonce);

    const finalize = (verified: boolean) => {
      if (!verified) {
        this.finishSession({
          earned: false,
          status: 'SHOW_FAILED',
          nonce,
          environment: env,
          bridgeMode: mode,
          target,
          messageEn: 'Duplicate or unverified ad reward rejected.',
          messageAr: 'تم رفض مكافأة الإعلان غير الموثقة أو المكررة.',
        });
        return;
      }
      this.finishSession({
        earned: true,
        status: 'REWARD_EARNED',
        nonce,
        environment: env,
        bridgeMode: mode,
        target,
        messageEn: 'Rewarded advertisement verified and granted!',
        messageAr: 'تم التحقق من الإعلان ومنح المكافأة بنجاح!',
        rewardItem,
      });
    };

    if (this.adapter.verifyNonceWithServer && target) {
      void this.adapter.verifyNonceWithServer(nonce, target).then(finalize);
    } else {
      finalize(true);
    }
  }

  public destroy(): void {
    this.clearTimeoutSafe();
    this.detachSessionListeners();
    this.inFlight = false;
    this.pendingResolve = null;
    this.activeNonce = null;
    this.activeTarget = null;
    this.activeBridgeMode = 'NONE';
    this.rewardEarnedForNonce = false;
    this.phaseListeners.clear();
  }
}

export const admobService = new AdMobRewardedController();

export type PlayBillingEnvironment = 'ANDROID_BILLING' | 'BROWSER_PREVIEW';

export type PlayBillingBridgeMode =
  | 'APP_MINT_BILLING'
  | 'ANDROID_PLAY_BILLING'
  | 'WEB_TO_APK_BILLING'
  | 'NONE';

export interface NativeBillingPurchaseResult {
  purchased?: boolean;
  cancelled?: boolean;
  pending?: boolean;
  orderId?: string;
  purchaseToken?: string;
  productId?: string;
  error?: string;
}

export interface AppMintBillingBridge {
  isAvailable?: () => boolean | Promise<boolean>;
  purchase: (
    productId: string
  ) => NativeBillingPurchaseResult | Promise<NativeBillingPurchaseResult>;
}

export interface AndroidPlayBillingBridge {
  isBillingReady?: () => boolean;
  launchPurchaseFlow: (
    productId: string,
    nonce: string
  ) => NativeBillingPurchaseResult | Promise<NativeBillingPurchaseResult>;
}

declare global {
  interface Window {
    AppMintBilling?: AppMintBillingBridge;
    AndroidPlayBilling?: AndroidPlayBillingBridge;
  }
}

export type PlayBillingOutcomeStatus =
  | 'PURCHASED'
  | 'CANCELLED'
  | 'OFFLINE'
  | 'UNAVAILABLE_IN_BROWSER'
  | 'FAILED'
  | 'BUSY_DUPLICATE_TAP';

export interface PlayBillingOutcome {
  purchased: boolean;
  status: PlayBillingOutcomeStatus;
  environment: PlayBillingEnvironment;
  bridgeMode: PlayBillingBridgeMode;
  productId: string;
  transactionId: string;
  messageEn: string;
  messageAr: string;
}

export function detectPlayBillingBridgeMode(): PlayBillingBridgeMode {
  if (typeof window === 'undefined') return 'NONE';
  if (window.AppMintBilling && typeof window.AppMintBilling.purchase === 'function') {
    return 'APP_MINT_BILLING';
  }
  if (
    window.AndroidPlayBilling &&
    typeof window.AndroidPlayBilling.launchPurchaseFlow === 'function'
  ) {
    return 'ANDROID_PLAY_BILLING';
  }
  return 'NONE';
}

export function getPlayBillingEnvironment(): PlayBillingEnvironment {
  return detectPlayBillingBridgeMode() !== 'NONE'
    ? 'ANDROID_BILLING'
    : 'BROWSER_PREVIEW';
}

class PlayBillingController {
  private inFlight = false;

  public getEnvironment(): PlayBillingEnvironment {
    return getPlayBillingEnvironment();
  }

  public isBusy(): boolean {
    return this.inFlight;
  }

  public async purchaseProduct(productId: string): Promise<PlayBillingOutcome> {
    const env = getPlayBillingEnvironment();
    const mode = detectPlayBillingBridgeMode();
    const nonce = `iap_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

    if (this.inFlight) {
      return {
        purchased: false,
        status: 'BUSY_DUPLICATE_TAP',
        environment: env,
        bridgeMode: mode,
        productId,
        transactionId: nonce,
        messageEn: 'A store transaction is already in progress.',
        messageAr: 'هناك عملية شراء قيد التنفيذ بالفعل، يرجى الانتظار.',
      };
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return {
        purchased: false,
        status: 'OFFLINE',
        environment: env,
        bridgeMode: mode,
        productId,
        transactionId: nonce,
        messageEn: 'Internet connection is required to verify Google Play purchases.',
        messageAr: 'يلزم الاتصال بالإنترنت للتحقق من عمليات شراء Google Play.',
      };
    }

    if (env === 'BROWSER_PREVIEW') {
      return {
        purchased: false,
        status: 'UNAVAILABLE_IN_BROWSER',
        environment: env,
        bridgeMode: mode,
        productId,
        transactionId: nonce,
        messageEn:
          'Real-money packs ($0.99–$9.99) process through Google Play Billing inside the Android APK. Use Gems or Rewarded Ads in browser preview.',
        messageAr:
          'تتم عمليات الشراء بالمال الحقيقي (0.99$ – 9.99$) عبر Google Play داخل تطبيق الأندرويد (APK). يمكنك الشراء بالجواهر في معاينة المتصفح.',
      };
    }

    this.inFlight = true;
    try {
      let raw: NativeBillingPurchaseResult | undefined;
      if (mode === 'APP_MINT_BILLING' && window.AppMintBilling) {
        raw = await Promise.resolve(window.AppMintBilling.purchase(productId));
      } else if (mode === 'ANDROID_PLAY_BILLING' && window.AndroidPlayBilling) {
        raw = await Promise.resolve(
          window.AndroidPlayBilling.launchPurchaseFlow(productId, nonce)
        );
      }

      if (raw?.purchased === true) {
        return {
          purchased: true,
          status: 'PURCHASED',
          environment: env,
          bridgeMode: mode,
          productId,
          transactionId: raw.orderId || raw.purchaseToken || nonce,
          messageEn: 'Google Play purchase verified and credited!',
          messageAr: 'تم توثيق عملية الشراء وإضافة المحتوى بنجاح!',
        };
      }

      if (raw?.cancelled) {
        return {
          purchased: false,
          status: 'CANCELLED',
          environment: env,
          bridgeMode: mode,
          productId,
          transactionId: nonce,
          messageEn: 'Purchase cancelled. No charge was made.',
          messageAr: 'تم إلغاء عملية الشراء. لم يتم خصم أي مبلغ.',
        };
      }

      return {
        purchased: false,
        status: 'FAILED',
        environment: env,
        bridgeMode: mode,
        productId,
        transactionId: nonce,
        messageEn: raw?.error || 'Google Play purchase could not be completed.',
        messageAr: raw?.error || 'تعذر إتمام عملية الشراء عبر Google Play.',
      };
    } catch (err) {
      return {
        purchased: false,
        status: 'FAILED',
        environment: env,
        bridgeMode: mode,
        productId,
        transactionId: nonce,
        messageEn: err instanceof Error ? err.message : 'Billing error occurred.',
        messageAr: err instanceof Error ? err.message : 'حدث خطأ أثناء معالجة الشراء.',
      };
    } finally {
      this.inFlight = false;
    }
  }
}

export const playBillingService = new PlayBillingController();

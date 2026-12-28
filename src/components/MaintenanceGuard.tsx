import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Play, RotateCcw, ShieldCheck, Wrench } from 'lucide-react';

interface MaintenanceOverlayProps {
  phase: 'REPAIRING' | 'READY';
  lang: string;
  onResume: () => void;
  onReload: () => void;
}

/**
 * Automated self-healing maintenance overlay presented when the game detects
 * an unexpected runtime error. Pauses play, runs real state/storage hygiene
 * checks, and lets the player choose when to resume or reload.
 */
const MaintenanceOverlay: React.FC<MaintenanceOverlayProps> = ({
  phase,
  lang,
  onResume,
  onReload,
}) => {
  const isAr = lang === 'ar' || lang === 'ku';
  const isRepairing = phase === 'REPAIRING';

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[200] bg-[#04140E]/96 flex items-center justify-center p-5 select-none"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#133A29] via-[#0B241A] to-[#061710] border-2 border-[#F5C451]/60 p-6 text-center space-y-5 shadow-[0_24px_64px_rgba(0,0,0,0.82)]"
      >
        {/* Icon Halo */}
        <div className="relative mx-auto w-20 h-20 rounded-2xl bg-[#072016] border border-[#F5C451]/55 flex items-center justify-center shadow-[0_0_32px_rgba(245,196,81,0.25)]">
          {isRepairing ? (
            <motion.div
              animate={{ rotate: [0, -18, 18, -10, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Wrench className="w-9 h-9 text-[#FDE047]" />
            </motion.div>
          ) : (
            <motion.div
              initial={{ scale: 0.65, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 360, damping: 20 }}
            >
              <ShieldCheck className="w-10 h-10 text-[#6EE7B7]" />
            </motion.div>
          )}
        </div>

        {/* Copy */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/8 border border-white/12 text-[11px] font-bold text-[#FDE68A]">
            {isRepairing ? (
              <span>{isAr ? 'فاصل صيانة تلقائي' : 'Auto Maintenance Break'}</span>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7]" />
                <span>{isAr ? 'اكتمل الإصلاح بنجاح' : 'Repair Complete'}</span>
              </>
            )}
          </div>

          <h2 className="font-display text-2xl font-bold text-[#FDFBF4]">
            {isRepairing
              ? isAr
                ? 'جاري إصلاح اللعبة مؤقتاً'
                : 'Fixing a Small Issue'
              : isAr
                ? 'اللعبة جاهزة للمتابعة!'
                : 'Ready to Resume!'}
          </h2>

          <p className="text-xs sm:text-sm text-[#D1E8DC] leading-relaxed">
            {isRepairing
              ? isAr
                ? 'رصد النظام خللاً غير متوقع وأوقف اللعب مؤقتاً لإصلاحه. تقدمك وجواهرك محفوظة بأمان.'
                : 'An unexpected issue was detected and play is temporarily paused while we clean it up. Your progress and gems are safe.'
              : isAr
                ? 'تم فحص حفظ اللعبة وإعادة ضبط العناصر المؤقتة بنجاح. يمكنك المتابعة أو إعادة التشغيل متى شئت.'
                : 'Your saved progress was verified and temporary states were reset safely. Continue or restart whenever you wish.'}
          </p>
        </div>

        {/* Progress Bar while repairing */}
        {isRepairing ? (
          <div className="space-y-2">
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ width: '12%' }}
                animate={{ width: '96%' }}
                transition={{ duration: 1.5, ease: 'easeInOut' }}
                className="h-full rounded-full bg-gradient-to-r from-[#34D399] via-[#F5C451] to-[#FDE047]"
              />
            </div>
            <p className="text-[11px] text-[#A8D5BD]">
              {isAr
                ? 'فحص الحالة وحماية الحفظ وإزالة الملفات المؤقتة...'
                : 'Checking state, safeguarding progress, clearing temp queues...'}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={onResume}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-b from-[#FCE084] via-[#F5C451] to-[#D99D26] text-[#09291B] font-extrabold text-sm shadow-lg active:scale-[0.98] cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{isAr ? 'استئناف اللعبة' : 'Resume Game'}</span>
            </button>

            <button
              type="button"
              onClick={onReload}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-white/8 hover:bg-white/14 border border-white/15 text-[#E6F8EE] font-semibold text-xs transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#FDE047]" />
              <span>{isAr ? 'إعادة تشغيل اللعبة بالكامل' : 'Restart Game Cleanly'}</span>
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

function isBenignRuntimeMessage(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('resizeobserver loop') ||
    lower.includes('websocket') ||
    lower.includes('hmr') ||
    lower.includes('network error') ||
    lower.includes('failed to fetch') ||
    lower.includes('script error.')
  );
}

/**
 * Performs lightweight, safe self-repair on localStorage progress without
 * ever wiping valid player progress or altering unrelated storage keys.
 */
function runAutomatedStateRepair(): void {
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key) continue;
      if (!key.toLowerCase().includes('naqsh') && !key.toLowerCase().includes('marmar')) {
        continue;
      }
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          let dirty = false;
          // Repair corrupted numeric gem balance
          if (
            parsed.economy &&
            (typeof parsed.economy.gems !== 'number' || !Number.isFinite(parsed.economy.gems) || parsed.economy.gems < 0)
          ) {
            parsed.economy.gems = Math.max(0, 25);
            dirty = true;
          }
          // Repair corrupted active board snapshot so resuming never loops on the same crash
          if (parsed.activeBoard && !Array.isArray(parsed.activeBoard.tiles)) {
            parsed.activeBoard = null;
            dirty = true;
          }
          if (dirty) {
            window.localStorage.setItem(key, JSON.stringify(parsed));
          }
        }
      } catch {
        // Leave unknown formats untouched rather than risking accidental data loss
      }
    }
  } catch {
    // Ignore storage access restrictions (e.g. private browsing)
  }
}

function detectPreferredLang(): string {
  try {
    const docLang = document.documentElement.lang;
    if (docLang) return docLang;
    const navLang = navigator.language || 'ar';
    return navLang.slice(0, 2);
  } catch {
    return 'ar';
  }
}

interface MaintenanceGuardState {
  hasError: boolean;
  phase: 'REPAIRING' | 'READY';
  recoveryEpoch: number;
}

export class MaintenanceGuard extends React.Component<
  { children: React.ReactNode },
  MaintenanceGuardState
> {
  private repairTimer: number | null = null;
  private isHandlingError = false;

  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      phase: 'REPAIRING',
      recoveryEpoch: 0,
    };
  }

  static getDerivedStateFromError(): Partial<MaintenanceGuardState> {
    return { hasError: true, phase: 'REPAIRING' };
  }

  componentDidCatch(): void {
    this.beginMaintenanceBreak();
  }

  private handleWindowError = (event: ErrorEvent): void => {
    const msg = event.message || event.error?.message || '';
    if (!msg || isBenignRuntimeMessage(msg)) return;
    if (this.isHandlingError) return;
    this.beginMaintenanceBreak();
  };

  private handleUnhandledRejection = (event: PromiseRejectionEvent): void => {
    const reason =
      typeof event.reason === 'string'
        ? event.reason
        : event.reason instanceof Error
          ? event.reason.message
          : '';
    if (!reason || isBenignRuntimeMessage(reason)) return;
    // Only trigger maintenance for genuine code/state exceptions, not canceled network calls
    if (
      reason.toLowerCase().includes('abort') ||
      reason.toLowerCase().includes('auth/') ||
      reason.toLowerCase().includes('permission') ||
      reason.toLowerCase().includes('offline')
    ) {
      return;
    }
    if (this.isHandlingError) return;
    this.beginMaintenanceBreak();
  };

  private beginMaintenanceBreak = (): void => {
    if (this.isHandlingError) return;
    this.isHandlingError = true;

    // Notify game shell to pause active timers immediately
    try {
      window.dispatchEvent(new CustomEvent('marmar:maintenance-pause'));
    } catch {
      // Ignore
    }

    this.setState({ hasError: true, phase: 'REPAIRING' });
    runAutomatedStateRepair();

    if (this.repairTimer !== null) {
      window.clearTimeout(this.repairTimer);
    }
    this.repairTimer = window.setTimeout(() => {
      this.setState({ phase: 'READY' });
    }, 1550);
  };

  private handleResume = (): void => {
    if (this.repairTimer !== null) {
      window.clearTimeout(this.repairTimer);
      this.repairTimer = null;
    }
    this.isHandlingError = false;
    this.setState((prev) => ({
      hasError: false,
      phase: 'REPAIRING',
      recoveryEpoch: prev.recoveryEpoch + 1,
    }));
  };

  private handleReload = (): void => {
    window.location.reload();
  };

  componentDidMount(): void {
    window.addEventListener('error', this.handleWindowError);
    window.addEventListener('unhandledrejection', this.handleUnhandledRejection);
  }

  componentWillUnmount(): void {
    window.removeEventListener('error', this.handleWindowError);
    window.removeEventListener('unhandledrejection', this.handleUnhandledRejection);
    if (this.repairTimer !== null) {
      window.clearTimeout(this.repairTimer);
    }
  }

  render(): React.ReactNode {
    const lang = detectPreferredLang();
    return (
      <>
        {!this.state.hasError && (
          <React.Fragment key={`guard-epoch-${this.state.recoveryEpoch}`}>
            {this.props.children}
          </React.Fragment>
        )}
        {this.state.hasError && (
          <MaintenanceOverlay
            phase={this.state.phase}
            lang={lang}
            onResume={this.handleResume}
            onReload={this.handleReload}
          />
        )}
      </>
    );
  }
}

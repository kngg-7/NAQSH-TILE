import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error',
    };
  }

  override componentDidCatch(error: Error): void {
    console.error('Application boundary caught error:', error);
  }

  override render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let friendlyMessage = this.state.message;
    try {
      const parsed = JSON.parse(this.state.message) as { error?: string };
      if (parsed?.error) {
        friendlyMessage = parsed.error;
      }
    } catch {
      // keep plain message
    }

    const isRtl =
      typeof document !== 'undefined' &&
      (document.documentElement.lang === 'ar' ||
        document.documentElement.lang === 'ku');
    const isArabic = isRtl;

    return (
      <div className="min-h-screen w-full bg-[#062519] text-[#FDFBF4] flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-[#112B20] border border-[#F5C451]/35 p-6 text-center space-y-4 shadow-2xl">
          <h1 className="font-display text-2xl font-semibold text-[#F5C451]">
            {isArabic ? 'حدث خطأ غير متوقع' : 'Something went wrong'}
          </h1>
          <p className="text-xs text-[#D5E9DE] break-words leading-relaxed">
            {friendlyMessage}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-full bg-[#F5C451] hover:bg-[#F7CF6C] text-[#09291B] text-sm font-semibold transition-colors"
          >
            {isArabic ? 'إعادة تحميل اللعبة' : 'Reload Game'}
          </button>
        </div>
      </div>
    );
  }
}

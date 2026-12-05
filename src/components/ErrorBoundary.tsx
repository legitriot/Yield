import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      const isFa =
        typeof document !== 'undefined' && document.documentElement.getAttribute('lang') === 'fa';
      let friendlyText = isFa
        ? 'در همگام‌سازی با ابر مشکلی پیش آمد.'
        : 'Something went wrong while syncing with the cloud.';
      if (this.state.message.includes('Quota exceeded')) {
        friendlyText = isFa
          ? 'سقف سهمیه روزانه Firestore پر شده است. فردا دوباره در دسترس خواهد بود.'
          : 'Daily Firestore free-tier quota has been reached. Quota resets tomorrow.';
      } else if (this.state.message.includes('Missing or insufficient permissions')) {
        friendlyText = isFa
          ? 'خطای دسترسی ذخیره ابری. لطفاً دوباره وارد حساب شوید.'
          : 'Cloud sync permission error. Please sign in again to continue.';
      }

      return (
        <div
          dir={isFa ? 'rtl' : 'ltr'}
          className="min-h-screen bg-bg text-ink flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full rounded-2xl border border-line bg-surface p-6 space-y-4">
            <h1 dir="ltr" className="text-lg font-bold tracking-tight inline-block">
              Yield<span className="text-accent">.</span>
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">{friendlyText}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-5 rounded-xl bg-accent text-accent-ink text-xs font-semibold cursor-pointer"
            >
              {isFa ? 'بارگذاری مجدد' : 'Reload App'}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

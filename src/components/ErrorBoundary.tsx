import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      const isRtl =
        typeof document !== 'undefined' && document.documentElement.dir === 'rtl';
      return (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="min-h-screen flex items-center justify-center bg-[#F7F5EE] dark:bg-[#090E0C] px-4"
        >
          <div className="max-w-md w-full rounded-2xl border border-[#DFDBD0] dark:border-[#1D2B25] bg-white dark:bg-[#101A16] p-6 text-center space-y-4 shadow-sm">
            <h1 className="font-display text-xl font-semibold text-[#141A17] dark:text-[#EDF2EF]">
              {isRtl ? 'حدث خطأ غير متوقع' : 'Something went wrong'}
            </h1>
            <p className="text-sm text-[#54605A] dark:text-[#98A69F]">
              {isRtl
                ? 'تعذر مزامنة البيانات حالياً. يرجى تحديث الصفحة والمحاولة مجدداً.'
                : 'Unable to sync session data right now. Please reload the page and try again.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-gradient-to-r from-[#0F5E47] to-[#0E7490] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer hover:opacity-95"
            >
              {isRtl ? 'إعادة تحميل التطبيق' : 'Reload Application'}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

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
      message: error?.message || 'An unexpected clinical workspace error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('RadTeaching ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center p-6 bg-slate-50 dark:bg-[#041434] text-slate-900 dark:text-white">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#071c46] border border-rose-300 dark:border-rose-500/40 p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-extrabold">Session Interrupted</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  RADMANAGEMENT LLC · RadTeaching
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 break-words bg-slate-50 dark:bg-[#041434] p-3 rounded-xl border border-slate-200 dark:border-sky-500/20">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload RadTeaching</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

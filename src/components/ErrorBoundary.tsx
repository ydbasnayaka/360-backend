import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application render error:', error, info.componentStack);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center px-6">
          <div className="max-w-md w-full rounded-2xl border border-white/15 bg-[#121212] p-8 text-center space-y-5">
            <img
              src="/assets/logo/360_Logo_-_Black_Text__PNG__a57518a5_e4752958.png"
              alt="360 Management"
              className="w-12 h-12 mx-auto object-contain"
            />
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-bold text-white">
                Unable to Display Page
              </h1>
              <p className="text-sm text-neutral-300 leading-relaxed">
                Something unexpected happened while loading this page. Reload or return to the 360
                Management homepage.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-full bg-[#e51b32] text-white text-xs font-bold hover:bg-[#c81529] transition-colors cursor-pointer"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-5 py-2.5 rounded-full border border-white/25 text-white text-xs font-bold hover:bg-white/10 transition-colors"
              >
                Go to Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

import React from 'react';
import { RefreshCw } from 'lucide-react';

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
      message: error.message || 'An unexpected error occurred.',
    };
  }

  override render() {
    if (this.state.hasError) {
      let friendly = 'Something went wrong while syncing HydroLux data.';
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string };
        if (parsed?.error) {
          friendly = parsed.error.includes('Missing or insufficient permissions')
            ? 'Access requires signing in with an authorized Google account.'
            : parsed.error;
        }
      } catch {
        if (this.state.message) friendly = this.state.message;
      }

      return (
        <div className="min-h-screen bg-[#F6FAFC] flex items-center justify-center p-4">
          <div className="glass-modal max-w-md w-full rounded-2xl border border-[#DCE7EE] p-6 text-center space-y-4">
            <h1 className="font-display text-xl font-bold text-black">Unable to load view</h1>
            <p className="text-sm text-black/75 leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="glossy-clickable-dark inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0D9488] text-white text-xs font-bold cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

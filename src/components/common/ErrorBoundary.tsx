// ============================================================
// BIST Analiz — ErrorBoundary Component
// ============================================================

'use client';

import React, { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex items-center justify-center rounded-lg border border-red-900/30 bg-red-950/20 p-8">
          <div className="text-center">
            <AlertTriangle className="mx-auto h-8 w-8 text-red-400" />
            <h3 className="mt-3 text-sm font-medium text-red-300">Bir hata oluştu</h3>
            <p className="mt-1 text-xs text-red-400/70">
              {this.state.error?.message || 'Beklenmeyen bir hata oluştu'}
            </p>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600/20 px-4 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-600/30"
            >
              <RefreshCw className="h-3 w-3" />
              Tekrar Dene
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

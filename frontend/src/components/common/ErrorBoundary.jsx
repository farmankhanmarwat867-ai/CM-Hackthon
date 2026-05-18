import React, { Component } from 'react';
import { AlertOctagon } from 'lucide-react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="bg-white p-8 rounded-xl shadow-lg border border-slate-200 text-center max-w-md w-full space-y-6">
            <AlertOctagon className="w-16 h-16 text-red-500 mx-auto animate-bounce" />
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-900">Application Rendering Exception</h2>
              <p className="text-slate-500 text-sm">An unexpected runtime exception was caught by our guardrails. Please refresh your browser or try again later.</p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded font-bold text-sm transition-colors shadow-sm"
            >
              Reload System
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

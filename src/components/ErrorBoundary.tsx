import { Component, useState, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  retryKey: number;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    retryKey: 0,
  };

  static getDerivedStateFromError(): Partial<ErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Weather Dashboard render error:', error, errorInfo);
  }

  handleRetry = (): void => {
    this.setState((state) => ({
      hasError: false,
      retryKey: state.retryKey + 1,
    }));
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="dashboard">
          <div className="error-fallback">
            <h1>Weather Dashboard unavailable</h1>
            <p>Something went wrong while rendering the dashboard.</p>
            <button type="button" onClick={this.handleRetry}>
              Try again
            </button>
          </div>
        </main>
      );
    }

    return <div key={this.state.retryKey}>{this.props.children}</div>;
  }
}

export function RenderErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test render error');
  }

  return (
    <button type="button" className="danger" onClick={() => setShouldThrow(true)}>
      Simulate render error
    </button>
  );
}

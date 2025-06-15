
import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center w-full h-full p-4 text-center bg-destructive/10 border border-destructive rounded-lg text-destructive">
          <p>
            Ocurrió un error al cargar este componente.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

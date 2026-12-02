import type { FallbackProps } from "react-error-boundary";

/** Shown when the whole app crashes. Never shows the raw error or a stack trace. */
export function RootErrorFallback({ resetErrorBoundary }: FallbackProps) {
  return (
    <main className="flex h-full items-center justify-center p-6">
      <div role="alert" className="max-w-md rounded-panel border border-border bg-surface p-6">
        <h1 className="text-lg font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-fg-muted">
          The page hit an unexpected error. Reload to try again.
        </p>
        <button
          type="button"
          onClick={resetErrorBoundary}
          className="mt-4 rounded-panel bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg"
        >
          Try again
        </button>
      </div>
    </main>
  );
}

import type { FallbackProps } from "react-error-boundary";

/** Shown when one panel crashes; the rest of the page keeps working. */
export function PanelErrorFallback({ resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert" className="rounded-panel border border-border bg-surface p-4 text-sm">
      <p className="font-medium">This panel failed to load.</p>
      <button
        type="button"
        onClick={resetErrorBoundary}
        className="mt-2 rounded-panel border border-border px-3 py-1"
      >
        Retry
      </button>
    </div>
  );
}

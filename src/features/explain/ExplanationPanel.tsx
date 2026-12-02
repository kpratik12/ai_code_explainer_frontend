import { LiveRegion } from "@/components/ui/LiveRegion";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";

import { ExplainError } from "./ExplainError";
import { ExplanationResult } from "./ExplanationResult";
import { useWorkspace, type ExplainState } from "./workspaceContext";

const LOADING_LINES = 4;

function announcement(state: ExplainState): string {
  switch (state.status) {
    case "idle":
      return "";
    case "loading":
      return "Explaining the code…";
    case "error":
      return `Explanation failed: ${state.error.message}`;
    case "ok":
      return state.data.status === "degraded"
        ? "AI explanation unavailable. Showing the code structure."
        : "Explanation ready.";
  }
}

/** Empty, loading, success, low-confidence, degraded, error and rate-limited states. */
export function ExplanationPanel() {
  const workspace = useWorkspace();
  const state = workspace.explainState;

  return (
    <Panel titleId="explanation-panel-title" title="Explanation">
      <LiveRegion message={announcement(state)} />
      {state.status === "idle" ? (
        <div className="p-6 text-sm text-fg-muted">
          <p>Paste Python or JavaScript code and press Explain.</p>
          <p className="mt-1">
            Shortcut: <kbd className="font-mono">Ctrl</kbd>+<kbd className="font-mono">Enter</kbd> (
            <kbd className="font-mono">⌘</kbd>+<kbd className="font-mono">Enter</kbd> on Mac).
          </p>
        </div>
      ) : null}
      {state.status === "loading" ? (
        <Skeleton lines={LOADING_LINES} label="Loading explanation" />
      ) : null}
      {state.status === "error" ? (
        <div className="p-3">
          <ExplainError error={state.error} onRetry={workspace.explain} />
        </div>
      ) : null}
      {state.status === "ok" ? <ExplanationResult explanation={state.data} /> : null}
    </Panel>
  );
}

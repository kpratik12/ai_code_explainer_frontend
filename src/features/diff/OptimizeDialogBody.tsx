import type { ModelInfo } from "@/api/client";
import { LiveRegion } from "@/components/ui/LiveRegion";
import { Skeleton } from "@/components/ui/Skeleton";

import { OptimizationView } from "./OptimizationView";
import { OptimizeError } from "./OptimizeError";
import type { OptimizeState } from "./optimizeState";

const LOADING_LINES = 6;

function announcement(state: OptimizeState): string {
  switch (state.status) {
    case "loading":
      return "Optimizing the code…";
    case "error":
      return `Optimization failed: ${state.error.message}`;
    case "ok":
      return state.data.status === "degraded"
        ? "AI suggestion unavailable."
        : "AI suggestion ready. It is not verified.";
  }
}

type Props = {
  state: OptimizeState;
  models: readonly ModelInfo[] | undefined;
  onRetry: () => void;
};

/** Modal content (lazy chunk): loading, error, rate-limited, degraded and success states. */
export function OptimizeDialogBody({ state, models, onRetry }: Props) {
  return (
    <>
      <LiveRegion message={announcement(state)} />
      {state.status === "loading" ? (
        <Skeleton lines={LOADING_LINES} label="Loading suggestion" />
      ) : null}
      {state.status === "error" ? (
        <div className="p-4">
          <OptimizeError error={state.error} onRetry={onRetry} />
        </div>
      ) : null}
      {state.status === "ok" ? (
        <OptimizationView optimization={state.data} models={models} />
      ) : null}
    </>
  );
}

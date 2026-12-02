import { lazy, Suspense, useState } from "react";

import type { ModelInfo } from "@/api/client";
import { useOptimizeMutation } from "@/api/queries/explanations";
import { Badge } from "@/components/ui/Badge";
import { SECONDARY_BUTTON } from "@/components/ui/buttonStyles";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";

import { optimizeState } from "./optimizeState";

// The dialog body pulls in Monaco's DiffEditor, so it loads only when the modal opens.
const OptimizeDialogBody = lazy(() =>
  import("./OptimizeDialogBody").then((module) => ({ default: module.OptimizeDialogBody })),
);

type Props = {
  explanationId: string;
  /** The selected model (already checked against the current list), or undefined for the server default. */
  modelId: string | undefined;
  models: readonly ModelInfo[] | undefined;
};

/** "Optimize" button: requests a suggestion and shows it in a diff modal. */
export function OptimizeButton({ explanationId, modelId, models }: Props) {
  const [open, setOpen] = useState(false);
  const optimize = useOptimizeMutation();

  function run() {
    optimize.mutate({ explanationId, request: modelId === undefined ? {} : { model: modelId } });
  }

  function close() {
    setOpen(false);
    optimize.reset();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          run();
        }}
        className={SECONDARY_BUTTON}
      >
        <span aria-hidden="true">⚡</span>
        Optimize
      </button>
      {open ? (
        <Modal
          title="AI-optimized version"
          onClose={close}
          headerExtra={<Badge tone="warning">⚠ AI suggestion — not verified</Badge>}
        >
          <Suspense fallback={<Skeleton label="Loading suggestion" />}>
            <OptimizeDialogBody state={optimizeState(optimize)} models={models} onRetry={run} />
          </Suspense>
        </Modal>
      ) : null}
    </>
  );
}

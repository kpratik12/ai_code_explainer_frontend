import type { ModelInfo } from "@/api/client";
import { Notice } from "@/components/ui/Notice";

import { modelLabel } from "./modelLabel";

type Props = {
  model: string | null;
  requestedModel: string;
  fallbackUsed: boolean;
  models: readonly ModelInfo[] | undefined;
};

/** Explains that another model answered because the requested one was unavailable. */
export function FallbackNotice({ model, requestedModel, fallbackUsed, models }: Props) {
  if (!fallbackUsed || model === null) {
    return null;
  }
  return (
    <Notice tone="info">
      Answered by {modelLabel(models, model)} because {modelLabel(models, requestedModel)} was
      unavailable.
    </Notice>
  );
}

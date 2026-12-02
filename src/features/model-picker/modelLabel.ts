import type { ModelInfo } from "@/api/client";
import { formatClockTime } from "@/lib/format";

/** The display label for a model ID, or the raw ID if it is no longer in the list. */
export function modelLabel(models: readonly ModelInfo[] | undefined, id: string): string {
  return models?.find((model) => model.id === id)?.label ?? id;
}

/** Why a model can't be picked right now, e.g. "Rate-limited until 14:05". */
export function unavailableReason(model: ModelInfo): string | null {
  if (model.available) {
    return null;
  }
  return model.available_after
    ? `Rate-limited until ${formatClockTime(model.available_after)}`
    : "Unavailable";
}

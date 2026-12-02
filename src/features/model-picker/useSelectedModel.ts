import { useState } from "react";
import { z } from "zod";

import type { ModelInfo } from "@/api/client";
import { readStored, writeStored } from "@/lib/storage";

import { modelLabel } from "./modelLabel";

export const MODEL_STORAGE_KEY = "ce.selectedModel";
const MAX_MODEL_ID_LENGTH = 128;
const savedModelSchema = z.string().min(1).max(MAX_MODEL_ID_LENGTH);

export type SelectedModel = {
  /** The model to send, or undefined to let the server use its default. */
  selectedId: string | undefined;
  select: (id: string) => void;
  /** One-time message when the saved model is no longer available. */
  notice: string | null;
  dismissNotice: () => void;
};

/**
 * The user's model choice: the saved ID if it is listed and available, otherwise the
 * entry flagged `is_default`. Changing the choice never sends a request by itself.
 */
export function useSelectedModel(models: readonly ModelInfo[] | undefined): SelectedModel {
  const [savedId, setSavedId] = useState(() => readStored(MODEL_STORAGE_KEY, savedModelSchema));
  const [noticeDismissed, setNoticeDismissed] = useState(false);

  const saved = models?.find((model) => model.id === savedId);
  const savedUsable = saved?.available === true;
  const fallback = models?.find((model) => model.is_default);
  const selectedId = savedUsable ? saved.id : fallback?.id;

  const showNotice =
    models !== undefined && savedId !== undefined && !savedUsable && !noticeDismissed;
  const notice =
    showNotice && fallback
      ? `Your saved model “${modelLabel(models, savedId)}” isn't available, so ${fallback.label} will be used.`
      : null;

  return {
    selectedId,
    select: (id) => {
      setSavedId(id);
      setNoticeDismissed(true);
      writeStored(MODEL_STORAGE_KEY, id);
    },
    notice,
    dismissNotice: () => {
      setNoticeDismissed(true);
    },
  };
}

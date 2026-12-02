import { useId } from "react";

import type { ModelInfo } from "@/api/client";
import { Badge } from "@/components/ui/Badge";

import { unavailableReason } from "./modelLabel";

type Props = {
  models: readonly ModelInfo[] | undefined;
  isLoading: boolean;
  selectedId: string | undefined;
  onSelect: (id: string) => void;
};

function optionText(model: ModelInfo): string {
  const preview = model.status === "preview" ? " (Preview)" : "";
  const reason = unavailableReason(model);
  return `${model.label}${preview}${reason ? ` — ${reason}` : ""}`;
}

/** Labelled, keyboard-operable model combobox fed only by GET /models. */
export function ModelPicker({ models, isLoading, selectedId, onSelect }: Props) {
  const id = useId();
  const selected = models?.find((model) => model.id === selectedId);
  const unavailable = models === undefined && !isLoading;

  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        Model
      </label>
      <select
        id={id}
        value={selectedId ?? ""}
        disabled={models === undefined}
        onChange={(event) => {
          onSelect(event.target.value);
        }}
        className="rounded-panel border border-border bg-surface px-2 py-1 text-sm"
      >
        {models === undefined ? (
          <option value="">{unavailable ? "Models unavailable" : "Loading models…"}</option>
        ) : (
          models.map((model) => (
            <option key={model.id} value={model.id} disabled={!model.available}>
              {optionText(model)}
            </option>
          ))
        )}
      </select>
      {selected?.status === "preview" ? <Badge tone="warning">Preview</Badge> : null}
    </div>
  );
}

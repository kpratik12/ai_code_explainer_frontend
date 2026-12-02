import { useId, useRef, useState } from "react";

import type { ModelInfo } from "@/api/client";
import { SECONDARY_BUTTON } from "@/components/ui/buttonStyles";

type Props = {
  models: readonly ModelInfo[] | undefined;
  currentModel: string | null;
  disabled: boolean;
  onReExplain: (modelId: string) => void;
};

/** "Re-explain with…" disclosure listing the other available models. */
export function ReExplainMenu({ models, currentModel, disabled, onReExplain }: Props) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const others = (models ?? []).filter((model) => model.available && model.id !== currentModel);

  if (others.length === 0) {
    return null;
  }

  function close() {
    setOpen(false);
    toggleRef.current?.focus();
  }

  return (
    <div className="relative">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        disabled={disabled}
        onClick={() => {
          setOpen((value) => !value);
        }}
        className={SECONDARY_BUTTON}
      >
        <span aria-hidden="true">↻</span>
        Re-explain with…
      </button>
      {open ? (
        <ul
          id={listId}
          aria-label="Models"
          className="absolute right-0 z-10 mt-1 min-w-48 rounded-panel border border-border bg-surface p-1 shadow"
        >
          {others.map((model) => (
            <li key={model.id}>
              <button
                type="button"
                onClick={() => {
                  close();
                  onReExplain(model.id);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") close();
                }}
                className="w-full rounded px-2 py-1 text-left text-sm hover:bg-surface-muted"
              >
                {model.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

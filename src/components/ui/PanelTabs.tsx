import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type TabPanel = { id: string; label: string; content: ReactNode };

type Props = { panels: readonly TabPanel[]; label: string };

/**
 * Accessible tabs (arrow keys, Home, End). Inactive panels stay mounted but hidden so the
 * editor keeps its state.
 */
export function PanelTabs({ panels, label }: Props) {
  const baseId = useId();
  const [active, setActive] = useState(panels[0]?.id ?? "");
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());

  function focusTab(index: number) {
    const panel = panels[(index + panels.length) % panels.length];
    if (panel) {
      setActive(panel.id);
      tabRefs.current.get(panel.id)?.focus();
    }
  }

  function onKeyDown(event: KeyboardEvent, index: number) {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: panels.length - 1,
    };
    const target = moves[event.key];
    if (target !== undefined) {
      event.preventDefault();
      focusTab(target);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div role="tablist" aria-label={label} className="flex gap-1">
        {panels.map((panel, index) => {
          const selected = panel.id === active;
          return (
            <button
              key={panel.id}
              ref={(node) => {
                if (node) tabRefs.current.set(panel.id, node);
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${panel.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${panel.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => {
                setActive(panel.id);
              }}
              onKeyDown={(event) => {
                onKeyDown(event, index);
              }}
              className={`rounded-panel px-3 py-1.5 text-sm font-medium ${
                selected ? "bg-accent text-accent-fg" : "bg-surface-muted text-fg"
              }`}
            >
              {panel.label}
            </button>
          );
        })}
      </div>
      {panels.map((panel) => (
        <div
          key={panel.id}
          role="tabpanel"
          id={`${baseId}-panel-${panel.id}`}
          aria-labelledby={`${baseId}-tab-${panel.id}`}
          hidden={panel.id !== active}
          className="min-h-0 flex-1"
        >
          {panel.content}
        </div>
      ))}
    </div>
  );
}

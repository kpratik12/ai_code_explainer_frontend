import { useId, useState, type ReactNode } from "react";

import { SECONDARY_BUTTON } from "@/components/ui/buttonStyles";
import { PanelTabs } from "@/components/ui/PanelTabs";
import { useMediaQuery } from "@/hooks/useMediaQuery";

export const WIDE_QUERY = "(min-width: 1200px)";
export const MEDIUM_QUERY = "(min-width: 900px)";

type Slot = { label: string; content: ReactNode };

type Props = {
  header: ReactNode;
  editor: Slot;
  explanation: Slot;
  history?: Slot | undefined;
};

/**
 * Three panels at ≥1200 px; a collapsible history panel at ≥900 px; stacked tabs below.
 */
export function WorkspaceLayout({ header, editor, explanation, history }: Props) {
  const wide = useMediaQuery(WIDE_QUERY);
  const medium = useMediaQuery(MEDIUM_QUERY);
  const [historyOpen, setHistoryOpen] = useState(false);
  const historyRegionId = useId();

  if (!medium) {
    const panels = [
      { id: "editor", label: editor.label, content: editor.content },
      { id: "explanation", label: explanation.label, content: explanation.content },
      ...(history ? [{ id: "history", label: history.label, content: history.content }] : []),
    ];
    return (
      <div className="flex h-full flex-col gap-2 p-2">
        {header}
        <main className="min-h-0 flex-1">
          <PanelTabs panels={panels} label="Workspace" />
        </main>
      </div>
    );
  }

  const showHistory = history !== undefined && (wide || historyOpen);
  const toggle =
    history !== undefined && !wide ? (
      <button
        type="button"
        aria-expanded={historyOpen}
        aria-controls={historyRegionId}
        onClick={() => {
          setHistoryOpen((open) => !open);
        }}
        className={SECONDARY_BUTTON}
      >
        {historyOpen
          ? `Hide ${history.label.toLowerCase()}`
          : `Show ${history.label.toLowerCase()}`}
      </button>
    ) : null;

  return (
    <div className="flex h-full flex-col gap-2 p-2">
      <div className="flex items-center gap-2">
        <div className="flex-1">{header}</div>
        {toggle}
      </div>
      <main
        className={`grid min-h-0 flex-1 gap-2 ${
          showHistory
            ? "grid-cols-[minmax(220px,280px)_minmax(0,1fr)_minmax(0,1fr)]"
            : "grid-cols-2"
        }`}
      >
        {showHistory ? (
          <div id={historyRegionId} className="min-h-0">
            {history.content}
          </div>
        ) : null}
        <div className="min-h-0">{editor.content}</div>
        <div className="min-h-0">{explanation.content}</div>
      </main>
    </div>
  );
}

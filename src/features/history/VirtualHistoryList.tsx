import { useState } from "react";

import type { HistoryItem, ModelInfo } from "@/api/client";

import { HistoryRow } from "./HistoryRow";

/** Rows have a fixed height (preview, two clamped summary lines, meta line). */
export const HISTORY_ROW_HEIGHT_PX = 112;
const OVERSCAN_ROWS = 6;
const INITIAL_VIEWPORT_PX = 800;

type Props = {
  items: readonly HistoryItem[];
  models: readonly ModelInfo[] | undefined;
  currentId: string | undefined;
};

/** Windowed list for long histories: only rows near the viewport are rendered. */
export function VirtualHistoryList({ items, models, currentId }: Props) {
  const [viewport, setViewport] = useState({ top: 0, height: INITIAL_VIEWPORT_PX });
  const first = Math.max(0, Math.floor(viewport.top / HISTORY_ROW_HEIGHT_PX) - OVERSCAN_ROWS);
  const last = Math.min(
    items.length,
    Math.ceil((viewport.top + viewport.height) / HISTORY_ROW_HEIGHT_PX) + OVERSCAN_ROWS,
  );

  return (
    <div
      className="h-full overflow-auto"
      onScroll={(event) => {
        const target = event.currentTarget;
        setViewport({ top: target.scrollTop, height: target.clientHeight });
      }}
    >
      <ul
        className="relative"
        style={{ height: `${String(items.length * HISTORY_ROW_HEIGHT_PX)}px` }}
      >
        {items.slice(first, last).map((item, offset) => (
          <li
            key={item.id}
            className="absolute inset-x-0 overflow-hidden px-2 pb-1"
            style={{
              top: `${String((first + offset) * HISTORY_ROW_HEIGHT_PX)}px`,
              height: `${String(HISTORY_ROW_HEIGHT_PX)}px`,
            }}
          >
            <HistoryRow item={item} models={models} current={item.id === currentId} />
          </li>
        ))}
      </ul>
    </div>
  );
}

import { Link } from "react-router-dom";

import type { HistoryItem, ModelInfo } from "@/api/client";
import { ModelChip } from "@/features/model-picker";
import { formatDateTime } from "@/lib/format";
import { parseInlineCode } from "@/lib/inlineCode";

const STATUS_LABELS: Record<HistoryItem["status"], string> = {
  ok: "",
  low_confidence: "⚠ Low confidence",
  degraded: "⚠ AST only",
};

type Props = { item: HistoryItem; models: readonly ModelInfo[] | undefined; current: boolean };

/** One history entry; opens the stored result at /e/:id. */
export function HistoryRow({ item, models, current }: Props) {
  return (
    <Link
      to={`/e/${item.id}`}
      aria-current={current ? "page" : undefined}
      className={`block rounded-panel border px-3 py-2 text-sm ${
        current ? "border-accent bg-surface-muted" : "border-border hover:bg-surface-muted"
      }`}
    >
      <code className="block truncate font-mono text-xs">{item.preview || "(empty)"}</code>
      {item.summary ? (
        <span className="mt-1 line-clamp-2 block">
          {/* Same restricted rendering as explanations: text plus inline code, never HTML. */}
          {parseInlineCode(item.summary).map((part) =>
            part.kind === "code" ? (
              <code key={part.start} className="font-mono text-[0.9em]">
                {part.value}
              </code>
            ) : (
              <span key={part.start}>{part.value}</span>
            ),
          )}
        </span>
      ) : null}
      <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-fg-muted">
        <ModelChip modelId={item.model} models={models} />
        <span>{item.language === "python" ? "Python" : "JavaScript"}</span>
        {STATUS_LABELS[item.status] ? <span>{STATUS_LABELS[item.status]}</span> : null}
        <time dateTime={item.created_at}>{formatDateTime(item.created_at)}</time>
      </span>
    </Link>
  );
}

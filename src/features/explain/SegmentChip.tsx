import type { Segment } from "@/api/client";
import { formatLineSpan } from "@/lib/ranges";
import { segmentKindLabel } from "@/lib/format";

type Props = {
  segment: Segment;
  active: boolean;
  onHighlight: (segmentIds: readonly string[]) => void;
  onClear: () => void;
};

/** A focusable chip naming one code segment; hover or focus highlights it in the editor. */
export function SegmentChip({ segment, active, onHighlight, onClear }: Props) {
  const label = `${segmentKindLabel(segment.kind)}${segment.name ? ` ${segment.name}` : ""}`;
  return (
    <button
      type="button"
      aria-pressed={active}
      onMouseEnter={() => {
        onHighlight([segment.id]);
      }}
      onMouseLeave={onClear}
      onFocus={() => {
        onHighlight([segment.id]);
      }}
      onBlur={onClear}
      onClick={() => {
        onHighlight([segment.id]);
      }}
      className={`rounded-full border px-2 py-0.5 text-xs ${
        active ? "border-highlight-strong bg-highlight" : "border-border bg-surface-muted"
      }`}
    >
      {active ? <span aria-hidden="true">▶ </span> : null}
      {label} · {formatLineSpan(segment)}
    </button>
  );
}

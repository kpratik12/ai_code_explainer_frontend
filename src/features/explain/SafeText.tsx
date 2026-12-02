import { parseInlineCode } from "@/lib/inlineCode";

type Props = {
  text: string;
  /** Segment IDs an identifier refers to (empty → not interactive). */
  resolveIdentifier: (identifier: string) => readonly string[];
  onHighlight: (segmentIds: readonly string[]) => void;
  onClear: () => void;
};

/**
 * Restricted renderer for LLM text: plain text plus inline `code` only. Nothing is ever
 * rendered as HTML. Identifiers that match a returned segment become focusable highlights.
 */
export function SafeText({ text, resolveIdentifier, onHighlight, onClear }: Props) {
  return (
    <>
      {parseInlineCode(text).map((part) => {
        const key = `${part.kind}-${String(part.start)}`;
        if (part.kind === "text") {
          return <span key={key}>{part.value}</span>;
        }
        const segmentIds = resolveIdentifier(part.value);
        const code = (
          <code className="rounded bg-surface-muted px-1 font-mono text-[0.9em] wrap-anywhere">
            {part.value}
          </code>
        );
        if (segmentIds.length === 0) {
          return <span key={key}>{code}</span>;
        }
        return (
          <button
            key={key}
            type="button"
            aria-label={`Highlight ${part.value} in the code`}
            onMouseEnter={() => {
              onHighlight(segmentIds);
            }}
            onMouseLeave={onClear}
            onFocus={() => {
              onHighlight(segmentIds);
            }}
            onBlur={onClear}
            className="underline decoration-dotted underline-offset-2"
          >
            {code}
          </button>
        );
      })}
    </>
  );
}

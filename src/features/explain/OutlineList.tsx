import type { Analysis } from "@/api/client";
import { formatLineSpan } from "@/lib/ranges";
import { segmentKindLabel } from "@/lib/format";

type Props = { analysis: Analysis | undefined };

const MAX_OUTLINE_ITEMS = 12;

/** Live structure of the code from /analyze, plus syntax errors. */
export function OutlineList({ analysis }: Props) {
  if (analysis === undefined) {
    return <p className="px-3 py-2 text-xs text-fg-muted">The outline appears as you type.</p>;
  }
  if (analysis.syntax_errors.length > 0) {
    return (
      <div className="px-3 py-2 text-xs text-danger" role="status">
        <p className="font-medium">
          <span aria-hidden="true">✖ </span>
          {analysis.syntax_errors.length} syntax error
          {analysis.syntax_errors.length === 1 ? "" : "s"} (marked in the editor)
        </p>
        <ul>
          {analysis.syntax_errors.map((issue) => (
            <li key={`${String(issue.line)}:${String(issue.col)}`}>
              Line {issue.line}: {issue.message}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  const topLevel = analysis.segments.filter((segment) => segment.parent_id === null);
  return (
    <div className="px-3 py-2 text-xs">
      <p className="font-medium text-fg-muted">Outline</p>
      <ul className="mt-1 flex flex-wrap gap-1">
        {topLevel.slice(0, MAX_OUTLINE_ITEMS).map((segment) => (
          <li key={segment.id} className="rounded bg-surface-muted px-1.5 py-0.5">
            {segmentKindLabel(segment.kind)}
            {segment.name ? ` ${segment.name}` : ""} · {formatLineSpan(segment)}
          </li>
        ))}
      </ul>
    </div>
  );
}

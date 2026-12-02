import { useState, type ReactNode } from "react";

type Props = { title: string; detail: string; traceId: string | null; action?: ReactNode };

/** A short, safe error message with the trace ID and a copy button. */
export function ProblemMessage({ title, detail, traceId, action }: Props) {
  const [copied, setCopied] = useState(false);

  async function copyTraceId() {
    if (traceId === null) return;
    try {
      await navigator.clipboard.writeText(traceId);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div role="alert" className="rounded-panel border border-danger bg-danger-bg p-3 text-sm">
      <p className="font-medium text-danger">
        <span aria-hidden="true">✖ </span>
        {title}
      </p>
      <p className="mt-1 text-fg">{detail}</p>
      {traceId !== null ? (
        <p className="mt-2 flex items-center gap-2 text-xs text-fg-muted">
          <span>
            Trace ID: <code className="font-mono">{traceId}</code>
          </span>
          <button
            type="button"
            onClick={() => void copyTraceId()}
            className="rounded border border-border px-2 py-0.5"
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

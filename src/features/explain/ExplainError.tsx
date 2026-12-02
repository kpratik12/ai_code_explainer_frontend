import type { ApiError } from "@/api/client";
import { ProblemMessage } from "@/components/ui/ProblemMessage";

import { RateLimitNotice } from "./RateLimitNotice";

type Props = { error: ApiError; onRetry: () => void };

function titleFor(error: ApiError): string {
  if (error.type === "/problems/code-syntax-error") return "Fix the syntax errors first";
  if (error.status === 413) return "Code is too large";
  if (error.status === 404) return "Explanation not found";
  if (error.status === 400 || error.status === 422) return "Request needs a change";
  return "Something went wrong";
}

/** Short, actionable error with the trace ID; 429 gets a countdown. */
export function ExplainError({ error, onRetry }: Props) {
  if (error.isRateLimited) {
    return <RateLimitNotice error={error} onRetry={onRetry} />;
  }
  const retryable = error.status === 0 || error.status >= 500;
  return (
    <ProblemMessage
      title={titleFor(error)}
      detail={error.message}
      traceId={error.traceId}
      action={
        retryable ? (
          <button type="button" onClick={onRetry} className="rounded border px-2 py-0.5 text-sm">
            Try again
          </button>
        ) : undefined
      }
    />
  );
}

import type { ApiError } from "@/api/client";
import { Notice } from "@/components/ui/Notice";
import { useCountdown } from "@/hooks/useCountdown";
import { formatSeconds } from "@/lib/format";

const DEFAULT_RETRY_AFTER_S = 60;

type Props = { error: ApiError; onRetry: () => void };

/** 429 state with a Retry-After countdown. */
export function RateLimitNotice({ error, onRetry }: Props) {
  const remaining = useCountdown(error.retryAfterSeconds ?? DEFAULT_RETRY_AFTER_S, error);
  return (
    <Notice tone="warning" title="Too many requests">
      {remaining > 0 ? (
        <p>You can try again in {formatSeconds(remaining)}.</p>
      ) : (
        <div className="flex items-center gap-2">
          <p>You can try again now.</p>
          <button type="button" onClick={onRetry} className="rounded border px-2 py-0.5">
            Try again
          </button>
        </div>
      )}
      {error.traceId ? <p className="mt-1 text-xs">Trace ID: {error.traceId}</p> : null}
    </Notice>
  );
}

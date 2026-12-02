import { asApiError } from "@/api/client";
import { useHistory } from "@/api/queries/explanations";
import { useModels } from "@/api/queries/models";
import { Panel } from "@/components/ui/Panel";
import { ProblemMessage } from "@/components/ui/ProblemMessage";
import { Skeleton } from "@/components/ui/Skeleton";

import { HistoryRow } from "./HistoryRow";
import { VirtualHistoryList } from "./VirtualHistoryList";

export const VIRTUALIZE_AFTER_ROWS = 100;

type Props = { currentId: string | undefined };

/** This session's past explanations, newest first, with the answering model. */
export function HistoryPanel({ currentId }: Props) {
  const history = useHistory(true);
  const models = useModels().data;
  const items = history.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <Panel titleId="history-panel-title" title="History">
      {history.isPending ? <Skeleton label="Loading history" /> : null}
      {history.isError && items.length === 0 ? (
        <div className="p-3">
          <ProblemMessage
            title="History is unavailable"
            detail={asApiError(history.error).message}
            traceId={asApiError(history.error).traceId}
            action={
              <button
                type="button"
                onClick={() => void history.refetch()}
                className="rounded border px-2 py-0.5 text-sm"
              >
                Try again
              </button>
            }
          />
        </div>
      ) : null}
      {history.isSuccess && items.length === 0 ? (
        <p className="p-3 text-sm text-fg-muted">No explanations yet.</p>
      ) : null}
      {items.length > VIRTUALIZE_AFTER_ROWS ? (
        <VirtualHistoryList items={items} models={models} currentId={currentId} />
      ) : (
        <ul className="flex flex-col gap-1 p-2">
          {items.map((item) => (
            <li key={item.id}>
              <HistoryRow item={item} models={models} current={item.id === currentId} />
            </li>
          ))}
        </ul>
      )}
      {history.hasNextPage ? (
        <div className="p-2">
          <button
            type="button"
            onClick={() => void history.fetchNextPage()}
            disabled={history.isFetchingNextPage}
            className="w-full rounded-panel border border-border px-3 py-1.5 text-sm"
          >
            {history.isFetchingNextPage ? "Loading…" : "Load more"}
          </button>
        </div>
      ) : null}
    </Panel>
  );
}

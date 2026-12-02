import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, type ExplainRequest, type Explanation, type OptimizeRequest } from "@/api/client";

export const HISTORY_PAGE_SIZE = 20;

export const explanationKeys = {
  all: ["explanations"] as const,
  detail: (id: string) => [...explanationKeys.all, "detail", id] as const,
  history: () => [...explanationKeys.all, "history"] as const,
};

/** One stored explanation (GET /api/v1/explanations/{id}). */
export function useExplanation(id: string | undefined) {
  return useQuery({
    queryKey: explanationKeys.detail(id ?? ""),
    queryFn: ({ signal }) => api.getExplanation(id ?? "", signal),
    enabled: id !== undefined,
    staleTime: Infinity,
  });
}

/** Explain code. Seeds the detail cache and refreshes history on success. */
export function useExplainMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: ExplainRequest) => api.explain(request),
    onSuccess: (explanation: Explanation) => {
      queryClient.setQueryData(explanationKeys.detail(explanation.id), explanation);
      void queryClient.invalidateQueries({ queryKey: explanationKeys.history() });
    },
  });
}

export type OptimizeVariables = { explanationId: string; request: OptimizeRequest };

/**
 * Ask for an AI-optimized version of a stored explanation's code. Suggestions are not stored
 * server-side, so no cached query changes.
 */
export function useOptimizeMutation() {
  return useMutation({
    mutationFn: ({ explanationId, request }: OptimizeVariables) =>
      api.optimize(explanationId, request),
  });
}

/** This session's history, newest first, paged with an opaque cursor. */
export function useHistory(enabled: boolean) {
  return useInfiniteQuery({
    queryKey: explanationKeys.history(),
    queryFn: ({ pageParam, signal }) =>
      api.listHistory({ limit: HISTORY_PAGE_SIZE, cursor: pageParam }, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.next_cursor,
    enabled,
  });
}

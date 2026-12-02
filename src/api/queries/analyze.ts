import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { api, type Language } from "@/api/client";

export const analyzeKeys = {
  all: ["analyze"] as const,
  detail: (code: string, language: Language | null) =>
    [...analyzeKeys.all, language ?? "auto", code] as const,
};

/**
 * AST outline for already-debounced code. The query consumes the AbortSignal, so a newer
 * request cancels the in-flight one when the key changes.
 */
export function useAnalyze(code: string, language: Language | null) {
  return useQuery({
    queryKey: analyzeKeys.detail(code, language),
    queryFn: ({ signal }) => api.analyze({ code, language }, signal),
    enabled: code.trim().length > 0,
    placeholderData: keepPreviousData,
    staleTime: Infinity,
  });
}

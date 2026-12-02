import { useQuery } from "@tanstack/react-query";

import { api } from "@/api/client";

const MODELS_STALE_TIME_MS = 60_000;

export const modelKeys = {
  all: ["models"] as const,
};

/** Selectable Groq models from GET /api/v1/models (the only source of model IDs). */
export function useModels() {
  return useQuery({
    queryKey: modelKeys.all,
    queryFn: ({ signal }) => api.listModels(signal),
    select: (response) => response.models,
    staleTime: MODELS_STALE_TIME_MS,
    refetchOnWindowFocus: true,
  });
}

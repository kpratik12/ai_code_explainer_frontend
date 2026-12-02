import { asApiError, type ApiError, type Optimization } from "@/api/client";

/** Optimize request state as a discriminated union. */
export type OptimizeState =
  | { status: "loading" }
  | { status: "ok"; data: Optimization }
  | { status: "error"; error: ApiError };

type MutationLike = {
  isError: boolean;
  isSuccess: boolean;
  error: unknown;
  data: Optimization | undefined;
};

/** Map TanStack mutation flags to `OptimizeState` (idle counts as loading: it starts on open). */
export function optimizeState(mutation: MutationLike): OptimizeState {
  if (mutation.isError) {
    return { status: "error", error: asApiError(mutation.error) };
  }
  if (mutation.isSuccess && mutation.data !== undefined) {
    return { status: "ok", data: mutation.data };
  }
  return { status: "loading" };
}

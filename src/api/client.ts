import { z } from "zod";

import type { components, paths } from "@/api/generated/schema";
import { env } from "@/config/env";
import { getSessionId } from "@/lib/session";

/** Generated API schemas, re-exported under short names (never hand-written). */
export type Schemas = components["schemas"];
export type Explanation = Schemas["ExplanationResponse"];
export type ExplainRequest = Schemas["ExplainRequest"];
export type Sentence = Schemas["SentenceSchema"];
export type Segment = Schemas["SegmentSchema"];
export type ModelInfo = Schemas["ModelSchema"];
export type HistoryPage = Schemas["HistoryResponse"];
export type HistoryItem = Schemas["HistoryItemSchema"];
export type Optimization = Schemas["OptimizationResponse"];
export type OptimizeRequest = Schemas["OptimizeRequest"];
export type AnalyzeRequest = Schemas["AnalyzeRequest"];
export type Analysis = Schemas["AnalyzeResponse"];
export type Language = Explanation["language"];
export type HistoryQuery = NonNullable<paths["/api/v1/explanations"]["get"]["parameters"]["query"]>;

const problemSchema = z.looseObject({
  type: z.string(),
  title: z.string(),
  status: z.number(),
  detail: z.string(),
  trace_id: z.string().nullable(),
});

export const NETWORK_ERROR_TYPE = "/problems/network-error";
const UNKNOWN_ERROR_TYPE = "/problems/unknown";

/** A failed API call, built from an RFC 9457 problem+json body. */
export class ApiError extends Error {
  readonly status: number;
  readonly type: string;
  readonly title: string;
  readonly traceId: string | null;
  readonly retryAfterSeconds: number | null;

  constructor(init: {
    status: number;
    type: string;
    title: string;
    detail: string;
    traceId: string | null;
    retryAfterSeconds: number | null;
  }) {
    super(init.detail);
    this.name = "ApiError";
    this.status = init.status;
    this.type = init.type;
    this.title = init.title;
    this.traceId = init.traceId;
    this.retryAfterSeconds = init.retryAfterSeconds;
  }

  get isRateLimited(): boolean {
    return this.status === 429;
  }
}

/** Normalize anything thrown by a query or mutation into an `ApiError`. */
export function asApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  return new ApiError({
    status: 0,
    type: UNKNOWN_ERROR_TYPE,
    title: "Unexpected error",
    detail: "Something went wrong. Please try again.",
    traceId: null,
    retryAfterSeconds: null,
  });
}

function parseRetryAfter(header: string | null): number | null {
  if (header === null) {
    return null;
  }
  const seconds = Number(header);
  return Number.isFinite(seconds) && seconds >= 0 ? Math.ceil(seconds) : null;
}

async function toApiError(response: Response): Promise<ApiError> {
  const retryAfterSeconds = parseRetryAfter(response.headers.get("Retry-After"));
  const fallbackTraceId = response.headers.get("X-Trace-Id");
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  const problem = problemSchema.safeParse(body);
  if (problem.success) {
    return new ApiError({
      status: problem.data.status,
      type: problem.data.type,
      title: problem.data.title,
      detail: problem.data.detail,
      traceId: problem.data.trace_id ?? fallbackTraceId,
      retryAfterSeconds,
    });
  }
  // Never surface a raw, non-problem body to the user.
  return new ApiError({
    status: response.status,
    type: UNKNOWN_ERROR_TYPE,
    title: "Request failed",
    detail: `The server responded with HTTP ${response.status}.`,
    traceId: fallbackTraceId,
    retryAfterSeconds,
  });
}

type RequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  signal?: AbortSignal | undefined;
};

function buildUrl(path: string, query: RequestOptions["query"]): string {
  const url = new URL(path, env.VITE_API_BASE_URL);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

/**
 * The ONLY fetch wrapper. Adds the base URL, JSON and session headers, and turns error
 * responses into `ApiError` (with trace ID and Retry-After).
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { "X-Session-Id": getSessionId() };
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method: options.method ?? "GET",
      headers,
      body: options.body === undefined ? null : JSON.stringify(options.body),
      signal: options.signal ?? null,
    });
  } catch (error) {
    // Cancellation is not a failure: let TanStack Query see the abort as-is.
    if (options.signal?.aborted === true) {
      throw error;
    }
    throw new ApiError({
      status: 0,
      type: NETWORK_ERROR_TYPE,
      title: "Network error",
      detail: "Could not reach the server. Check your connection and try again.",
      traceId: null,
      retryAfterSeconds: null,
    });
  }
  if (!response.ok) {
    throw await toApiError(response);
  }
  return (await response.json()) as T;
}

/** Typed endpoint calls. */
export const api = {
  explain: (body: ExplainRequest, signal?: AbortSignal) =>
    apiRequest<Explanation>("/api/v1/explanations", { method: "POST", body, signal }),
  getExplanation: (id: string, signal?: AbortSignal) =>
    apiRequest<Explanation>(`/api/v1/explanations/${encodeURIComponent(id)}`, { signal }),
  optimize: (id: string, body: OptimizeRequest, signal?: AbortSignal) =>
    apiRequest<Optimization>(`/api/v1/explanations/${encodeURIComponent(id)}/optimize`, {
      method: "POST",
      body,
      signal,
    }),
  listHistory: (query: HistoryQuery, signal?: AbortSignal) =>
    apiRequest<HistoryPage>("/api/v1/explanations", {
      query: { limit: query.limit, cursor: query.cursor ?? undefined },
      signal,
    }),
  listModels: (signal?: AbortSignal) =>
    apiRequest<Schemas["ModelsResponse"]>("/api/v1/models", { signal }),
  analyze: (body: AnalyzeRequest, signal?: AbortSignal) =>
    apiRequest<Analysis>("/api/v1/analyze", { method: "POST", body, signal }),
};

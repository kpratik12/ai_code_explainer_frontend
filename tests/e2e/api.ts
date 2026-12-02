import type { Page, Route } from "@playwright/test";

const API = "http://api.e2e.test";

/** Synthetic models (test-only IDs; the app never hard-codes model IDs). */
export const MODELS = [
  {
    id: "test/model-a",
    label: "Model A",
    description: null,
    status: "production",
    is_default: true,
    available: true,
    available_after: null,
  },
  {
    id: "test/model-b",
    label: "Model B",
    description: null,
    status: "production",
    is_default: false,
    available: true,
    available_after: null,
  },
];

export const CODE = "def total(values):\n    result = sum(values)\n    return result\n";

type Meta = { model: string | null; requested_model: string; fallback_used: boolean };

/** An explanation for CODE, shaped like the backend's ExplanationResponse. */
export function explanation(id: string, meta: Partial<Meta> = {}, overrides: object = {}) {
  return {
    id,
    snippet_id: `snp_${id}`,
    status: "ok",
    degraded_reason: null,
    language: "python",
    code: CODE,
    sentences: [
      {
        text: "`total` adds up the numbers in `values` with `sum`.",
        segment_ids: ["seg_1", "seg_2"],
        identifiers: ["total", "values", "sum"],
      },
      { text: "It returns `result`.", segment_ids: ["seg_3"], identifiers: ["result"] },
    ],
    confidence: "high",
    assumptions: [],
    segments: [
      {
        id: "seg_1",
        kind: "function",
        name: "total",
        start_line: 1,
        start_col: 0,
        end_line: 3,
        end_col: 17,
        parent_id: null,
      },
      {
        id: "seg_2",
        kind: "assignment",
        name: "result",
        start_line: 2,
        start_col: 4,
        end_line: 2,
        end_col: 24,
        parent_id: "seg_1",
      },
      {
        id: "seg_3",
        kind: "return",
        name: null,
        start_line: 3,
        start_col: 4,
        end_line: 3,
        end_col: 17,
        parent_id: "seg_1",
      },
    ],
    symbols: { definitions: [], calls: ["sum"], names: ["result", "sum", "total", "values"] },
    meta: {
      model: "test/model-a",
      requested_model: "test/model-a",
      fallback_used: false,
      prompt_version: "explain.v1",
      cached: false,
      redactions: 0,
      ...meta,
    },
    created_at: "2026-01-15T12:00:00Z",
    ...overrides,
  };
}

type Handler = (body: Record<string, unknown>) => {
  status: number;
  body: unknown;
  headers?: Record<string, string>;
};

export type ApiMocks = {
  explain?: Handler;
  history?: unknown[];
  details?: Record<string, unknown>;
};

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, X-Session-Id",
  "Access-Control-Allow-Methods": "GET, POST",
  "Access-Control-Expose-Headers": "Retry-After, X-Trace-Id",
};

async function json(
  route: Route,
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
) {
  await route.fulfill({
    status,
    contentType: status >= 400 ? "application/problem+json" : "application/json",
    headers: { ...CORS, ...headers },
    body: JSON.stringify(body),
  });
}

/** Answer every API call from the page with deterministic mocks. */
export async function mockApi(page: Page, mocks: ApiMocks = {}): Promise<void> {
  let created = 0;
  await page.route(`${API}/**`, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: CORS });
      return;
    }
    if (url.pathname === "/api/v1/models") {
      await json(route, 200, { models: MODELS });
    } else if (url.pathname === "/api/v1/analyze") {
      await json(route, 200, {
        language: "python",
        detected: true,
        line_count: 3,
        segments: explanation("x").segments,
        symbols: explanation("x").symbols,
        syntax_errors: [],
        truncated: false,
        redactions: 0,
      });
    } else if (url.pathname === "/api/v1/explanations" && request.method() === "POST") {
      const body = request.postDataJSON() as Record<string, unknown>;
      created += 1;
      const model = typeof body.model === "string" ? body.model : "test/model-a";
      const result = mocks.explain?.(body) ?? {
        status: 200,
        body: explanation(`exp_${String(created)}`, { model, requested_model: model }),
      };
      await json(route, result.status, result.body, result.headers);
    } else if (url.pathname === "/api/v1/explanations") {
      await json(route, 200, { items: mocks.history ?? [], next_cursor: null });
    } else if (url.pathname.endsWith("/optimize")) {
      const body = request.postDataJSON() as Record<string, unknown>;
      const model = typeof body.model === "string" ? body.model : "test/model-a";
      await json(route, 200, optimization(url.pathname.split("/").at(-2) ?? "", model));
    } else {
      const id = url.pathname.split("/").pop() ?? "";
      await json(route, 200, mocks.details?.[id] ?? explanation(id));
    }
  });
}

export const OPTIMIZED_CODE = "def total(values):\n    return sum(values)\n";

/** A suggestion for CODE, shaped like the backend's OptimizationResponse. */
export function optimization(explanationId: string, model: string) {
  return {
    explanation_id: explanationId,
    status: "ok",
    degraded_reason: null,
    language: "python",
    original_code: CODE,
    optimized_code: OPTIMIZED_CODE,
    changes: ["`total` returns the `sum` of `values` directly."],
    confidence: "high",
    assumptions: [],
    meta: {
      model,
      requested_model: model,
      fallback_used: false,
      prompt_version: "optimize.v1",
      cached: false,
      redactions: 0,
    },
  };
}

/** Problem+json body like the backend's. */
export function problemBody(status: number, type: string, detail: string) {
  return { type: `/problems/${type}`, title: detail, status, detail, trace_id: "trace-e2e" };
}

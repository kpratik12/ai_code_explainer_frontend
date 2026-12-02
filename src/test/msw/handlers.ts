import { http, HttpResponse, type HttpHandler } from "msw";

import type { ExplainRequest, Explanation, HistoryPage, Schemas } from "@/api/client";
import { MODELS, makeAnalysis, makeExplanation, makeHistoryItem } from "@/test/fixtures";

/** Base URL configured for tests in vite.config.ts. */
export const API = "http://api.test";

/** problem+json response like the backend's. */
export function problem(
  status: number,
  type: string,
  detail: string,
  headers: Record<string, string> = {},
) {
  return HttpResponse.json(
    { type: `/problems/${type}`, title: detail, status, detail, trace_id: "trace-123" },
    { status, headers: { "Content-Type": "application/problem+json", ...headers } },
  );
}

/** Default happy-path handlers, typed with the generated API types. */
export const handlers: HttpHandler[] = [
  http.get(`${API}/api/v1/models`, () =>
    HttpResponse.json<Schemas["ModelsResponse"]>({ models: MODELS }),
  ),
  http.post(`${API}/api/v1/explanations`, async ({ request }) => {
    const body = (await request.json()) as ExplainRequest;
    const model = body.model ?? "test/model-a";
    return HttpResponse.json<Explanation>(
      makeExplanation({
        id: `exp_${model.replace(/\W/g, "_")}`,
        code: body.code,
        meta: { ...makeExplanation().meta, model, requested_model: model },
      }),
    );
  }),
  http.get(`${API}/api/v1/explanations/:id`, ({ params }) =>
    HttpResponse.json<Explanation>(makeExplanation({ id: String(params.id) })),
  ),
  http.get(`${API}/api/v1/explanations`, () =>
    HttpResponse.json<HistoryPage>({ items: [makeHistoryItem()], next_cursor: null }),
  ),
  http.post(`${API}/api/v1/analyze`, () => HttpResponse.json(makeAnalysis())),
];

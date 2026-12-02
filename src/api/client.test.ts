import { http, HttpResponse } from "msw";

import { ApiError, NETWORK_ERROR_TYPE, api } from "@/api/client";
import { SESSION_STORAGE_KEY } from "@/lib/session";
import { API, problem } from "@/test/msw/handlers";
import { server } from "@/test/msw/server";

describe("api client", () => {
  it("sends JSON with the session header to the configured base URL", async () => {
    let seen: { session: string | null; type: string | null; body: unknown } | undefined;
    server.use(
      http.post(`${API}/api/v1/analyze`, async ({ request }) => {
        seen = {
          session: request.headers.get("X-Session-Id"),
          type: request.headers.get("Content-Type"),
          body: await request.json(),
        };
        return HttpResponse.json({ ok: true });
      }),
    );

    await api.analyze({ code: "x = 1", language: "python" });

    expect(seen?.type).toBe("application/json");
    expect(seen?.body).toEqual({ code: "x = 1", language: "python" });
    expect(seen?.session).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(window.localStorage.getItem(SESSION_STORAGE_KEY)).toContain(seen?.session);
  });

  it("turns problem+json into an ApiError with trace ID and Retry-After", async () => {
    server.use(
      http.post(`${API}/api/v1/explanations`, () =>
        problem(429, "rate-limited", "Too many requests.", { "Retry-After": "17" }),
      ),
    );

    const error = await api.explain({ code: "x" }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    const apiError = error as ApiError;
    expect(apiError.status).toBe(429);
    expect(apiError.isRateLimited).toBe(true);
    expect(apiError.retryAfterSeconds).toBe(17);
    expect(apiError.traceId).toBe("trace-123");
    expect(apiError.type).toBe("/problems/rate-limited");
  });

  it("never exposes a non-problem error body", async () => {
    server.use(
      http.get(`${API}/api/v1/models`, () =>
        HttpResponse.text("<html>secret stack trace</html>", {
          status: 502,
          headers: { "X-Trace-Id": "from-header" },
        }),
      ),
    );

    const error = (await api.listModels().catch((caught: unknown) => caught)) as ApiError;

    expect(error.status).toBe(502);
    expect(error.message).not.toContain("secret");
    expect(error.traceId).toBe("from-header");
  });

  it("maps network failures to a network ApiError", async () => {
    server.use(http.get(`${API}/api/v1/models`, () => HttpResponse.error()));

    const error = (await api.listModels().catch((caught: unknown) => caught)) as ApiError;

    expect(error.type).toBe(NETWORK_ERROR_TYPE);
    expect(error.status).toBe(0);
  });

  it("rethrows aborts untouched", async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(api.listModels(controller.signal)).rejects.toMatchObject({ name: "AbortError" });
  });

  it("passes history paging parameters", async () => {
    let url: URL | undefined;
    server.use(
      http.get(`${API}/api/v1/explanations`, ({ request }) => {
        url = new URL(request.url);
        return HttpResponse.json({ items: [], next_cursor: null });
      }),
    );

    await api.listHistory({ limit: 5, cursor: "abc" });

    expect(url?.searchParams.get("limit")).toBe("5");
    expect(url?.searchParams.get("cursor")).toBe("abc");
  });
});

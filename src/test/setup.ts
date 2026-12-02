import "@testing-library/jest-dom/vitest";

import { cleanup, configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, vi } from "vitest";

import { server } from "@/test/msw/server";

// Lazy route and editor chunks can take over 1 s to resolve when files run in parallel.
const ASYNC_QUERY_TIMEOUT_MS = 5_000;
configure({ asyncUtilTimeout: ASYNC_QUERY_TIMEOUT_MS });

// Monaco needs a real browser; unit tests use a textarea double (E2E covers real Monaco).
vi.mock("@/features/explain/MonacoEditor", async () => {
  const { FakeEditor } = await import("@/test/FakeEditor");
  return { MonacoEditor: FakeEditor };
});
vi.mock("@/features/diff/MonacoDiff", async () => {
  const { FakeDiffEditor } = await import("@/test/FakeDiffEditor");
  return { MonacoDiff: FakeDiffEditor };
});

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  window.localStorage.clear();
});

afterAll(() => {
  server.close();
});

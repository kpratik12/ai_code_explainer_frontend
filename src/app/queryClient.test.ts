import { createQueryClient } from "@/app/queryClient";

type RetryFn = (failureCount: number, error: unknown) => boolean;

describe("query client defaults", () => {
  const client = createQueryClient();
  const retry = client.getDefaultOptions().queries?.retry as RetryFn;

  it("retries server and network errors at most twice", () => {
    expect(retry(0, { status: 500 })).toBe(true);
    expect(retry(1, { status: 0 })).toBe(true);
    expect(retry(2, { status: 503 })).toBe(false);
  });

  it("never retries 4xx errors", () => {
    expect(retry(0, { status: 404 })).toBe(false);
    expect(retry(0, { status: 429 })).toBe(false);
  });

  it("never retries mutations", () => {
    expect(client.getDefaultOptions().mutations?.retry).toBe(false);
  });
});

import { z } from "zod";

import { getSessionId, SESSION_STORAGE_KEY } from "@/lib/session";
import { readStored, writeStored } from "@/lib/storage";

describe("storage", () => {
  it("round-trips validated values", () => {
    writeStored("k", { a: 1 });

    expect(readStored("k", z.object({ a: z.number() }))).toEqual({ a: 1 });
  });

  it("returns undefined for missing, malformed or invalid values", () => {
    window.localStorage.setItem("bad-json", "{");
    window.localStorage.setItem("wrong-shape", JSON.stringify({ a: "x" }));

    expect(readStored("missing", z.string())).toBeUndefined();
    expect(readStored("bad-json", z.string())).toBeUndefined();
    expect(readStored("wrong-shape", z.object({ a: z.number() }))).toBeUndefined();
  });

  it("survives storage that throws", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    expect(writeStored("k", 1)).toBe(false);
    spy.mockRestore();
  });
});

describe("session", () => {
  it("creates one session ID and reuses it", () => {
    const first = getSessionId();

    expect(getSessionId()).toBe(first);
    expect(first).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
  });

  it("replaces a tampered stored ID", () => {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify("bad id!"));

    expect(getSessionId()).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
  });
});

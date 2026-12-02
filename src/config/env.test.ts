import { parseEnv } from "@/config/env";

describe("parseEnv", () => {
  it("accepts a URL and parses boolean flags", () => {
    const env = parseEnv({
      VITE_API_BASE_URL: "http://localhost:8000",
      VITE_FEATURE_HISTORY: "true",
      VITE_FEATURE_OPTIMIZE: "true",
    });

    expect(env).toEqual({
      VITE_API_BASE_URL: "http://localhost:8000",
      VITE_FEATURE_HISTORY: true,
      VITE_FEATURE_OPTIMIZE: true,
    });
  });

  it("defaults flags to off", () => {
    const env = parseEnv({ VITE_API_BASE_URL: "http://a.test" });

    expect(env.VITE_FEATURE_HISTORY).toBe(false);
    expect(env.VITE_FEATURE_OPTIMIZE).toBe(false);
  });

  it("rejects a missing or invalid API URL without echoing values", () => {
    expect(() => parseEnv({ VITE_API_BASE_URL: "not a url" })).toThrow(
      "Invalid frontend configuration: VITE_API_BASE_URL",
    );
  });
});

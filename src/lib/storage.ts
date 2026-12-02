import type { z } from "zod";

/**
 * Reads and validates a JSON value from localStorage. Returns `undefined` when the key is
 * missing, the value is invalid, or storage is unavailable (private mode, blocked cookies).
 */
export function readStored<T>(key: string, schema: z.ZodType<T>): T | undefined {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return undefined;
    }
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

/** Writes a JSON value to localStorage. Returns false if storage is unavailable. */
export function writeStored(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

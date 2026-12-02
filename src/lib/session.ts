import { z } from "zod";

import { readStored, writeStored } from "@/lib/storage";

export const SESSION_STORAGE_KEY = "ce.sessionId";

/** Same pattern the API enforces on `X-Session-Id`. */
export const sessionIdSchema = z.string().regex(/^[A-Za-z0-9_-]{8,64}$/);

let memorySessionId: string | undefined;

/**
 * Returns this browser's anonymous session ID, creating and saving one if needed. Falls back
 * to an in-memory ID when localStorage is unavailable.
 */
export function getSessionId(): string {
  const stored = readStored(SESSION_STORAGE_KEY, sessionIdSchema);
  if (stored !== undefined) {
    return stored;
  }
  memorySessionId ??= crypto.randomUUID();
  writeStored(SESSION_STORAGE_KEY, memorySessionId);
  return memorySessionId;
}

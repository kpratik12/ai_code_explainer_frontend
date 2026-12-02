import { z } from "zod";

const booleanFlag = z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true");

const envSchema = z.object({
  VITE_API_BASE_URL: z.url(),
  VITE_FEATURE_HISTORY: booleanFlag,
  VITE_FEATURE_OPTIMIZE: booleanFlag,
});

export type Env = z.infer<typeof envSchema>;

/**
 * Validates raw build-time variables. Throws with a readable message when invalid.
 */
export function parseEnv(raw: Record<string, unknown>): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Invalid frontend configuration: ${fields}`);
  }
  return result.data;
}

/** The validated environment. This module is the ONLY place `import.meta.env` is read. */
export const env: Env = parseEnv(import.meta.env);

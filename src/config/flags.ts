import { env } from "@/config/env";

/** Feature flags. Every flag defaults to off. */
export const flags = {
  /** Session history panel (needs FEATURE_HISTORY=true on the backend too). */
  history: env.VITE_FEATURE_HISTORY,
} as const;

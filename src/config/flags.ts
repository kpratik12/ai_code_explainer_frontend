import { env } from "@/config/env";

/** Feature flags. Every flag defaults to off. */
export const flags = {
  /** Session history panel (needs FEATURE_HISTORY=true on the backend too). */
  history: env.VITE_FEATURE_HISTORY,
  /** "Optimize" diff view (needs FEATURE_OPTIMIZE_DIFF=true on the backend too). */
  optimize: env.VITE_FEATURE_OPTIMIZE,
} as const;

/**
 * Secondary action buttons (New snippet, Optimize, Re-explain…): accent outline and text so
 * they stand out from panels and borders, filling with the accent on hover. The primary
 * action (Explain) uses a solid accent fill instead. Tokens only, so both themes work.
 */
export const SECONDARY_BUTTON =
  "inline-flex items-center gap-1.5 rounded-panel border border-accent bg-surface px-3 py-1 text-sm font-medium text-accent shadow-sm transition-colors enabled:hover:bg-accent enabled:hover:text-accent-fg disabled:cursor-not-allowed disabled:opacity-50";

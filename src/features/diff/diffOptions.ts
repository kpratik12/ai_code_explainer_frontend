/** All Monaco DiffEditor options in one place. Never change options ad hoc inside components. */
export const DIFF_EDITOR_OPTIONS = {
  automaticLayout: true,
  fontSize: 14,
  minimap: { enabled: false },
  originalEditable: false,
  readOnly: true,
  renderSideBySide: true,
  scrollBeyondLastLine: false,
  originalAriaLabel: "Your code (read only)",
  ariaLabel: "AI suggestion (read only)",
} as const;

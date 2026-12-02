/** All Monaco options in one place. Never change options ad hoc inside components. */
export const EDITOR_OPTIONS = {
  automaticLayout: true,
  fixedOverflowWidgets: true,
  fontSize: 14,
  glyphMargin: true,
  minimap: { enabled: false },
  renderLineHighlight: "line",
  scrollBeyondLastLine: false,
  tabSize: 4,
  wordWrap: "off",
} as const;

export const MARKER_OWNER = "code-explainer";

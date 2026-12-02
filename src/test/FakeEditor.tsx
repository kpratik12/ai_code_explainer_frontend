import type { CodeEditorProps } from "@/features/explain";

/**
 * Test double for the Monaco editor (Monaco needs a real browser). Exposes the props the
 * workspace passes in, so tests can assert on highlights and markers.
 */
export function FakeEditor(props: CodeEditorProps) {
  return (
    <div>
      <textarea
        aria-label={props.ariaLabel}
        value={props.value}
        onChange={(event) => {
          props.onChange(event.target.value);
        }}
        onKeyDown={(event) => {
          if ((event.ctrlKey || event.metaKey) && event.key === "Enter") props.onSubmit();
        }}
      />
      <output data-testid="editor-language">{props.language}</output>
      <output data-testid="editor-highlights">{JSON.stringify(props.highlightRanges)}</output>
      <output data-testid="editor-markers">
        {props.markers.map((marker) => `${String(marker.line)}:${marker.message}`).join("|")}
      </output>
      <button
        type="button"
        onClick={() => {
          props.onPositionChange({ lineNumber: 2, column: 6 });
        }}
      >
        Simulate caret on line 2
      </button>
      <button
        type="button"
        onClick={() => {
          props.onPositionChange({ lineNumber: 9, column: 1 });
        }}
      >
        Simulate caret outside code
      </button>
      <button
        type="button"
        onClick={() => {
          props.onPositionChange(null);
        }}
      >
        Simulate caret leaving
      </button>
    </div>
  );
}

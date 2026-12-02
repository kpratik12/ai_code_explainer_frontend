/**
 * Conversions between backend ranges and Monaco ranges. This is the ONLY place they happen.
 *
 * Backend: 1-based lines, 0-based end-exclusive columns counted in Unicode code points.
 * Monaco:  1-based lines, 1-based end-exclusive columns counted in UTF-16 code units.
 */

export type BackendRange = {
  start_line: number;
  start_col: number;
  end_line: number;
  end_col: number;
};

export type MonacoRange = {
  startLineNumber: number;
  startColumn: number;
  endLineNumber: number;
  endColumn: number;
};

export type MonacoPosition = { lineNumber: number; column: number };

/** Split code into lines the way the backend counts them (CRLF, CR and LF). */
export function splitLines(code: string): string[] {
  return code.split(/\r\n|\r|\n/);
}

/** UTF-16 offset of a code-point column within `line` (clamped to the line length). */
export function codePointToUtf16(line: string, codePointColumn: number): number {
  let utf16 = 0;
  let codePoints = 0;
  for (const char of line) {
    if (codePoints >= codePointColumn) {
      break;
    }
    utf16 += char.length;
    codePoints += 1;
  }
  return utf16;
}

/** Backend range → Monaco range, using the code's lines for astral-plane characters. */
export function toMonacoRange(range: BackendRange, lines: readonly string[]): MonacoRange {
  const startLine = lines[range.start_line - 1] ?? "";
  const endLine = lines[range.end_line - 1] ?? "";
  return {
    startLineNumber: range.start_line,
    startColumn: codePointToUtf16(startLine, range.start_col) + 1,
    endLineNumber: range.end_line,
    endColumn: codePointToUtf16(endLine, range.end_col) + 1,
  };
}

function comparePosition(a: MonacoPosition, line: number, column: number): number {
  return a.lineNumber === line ? a.column - column : a.lineNumber - line;
}

/** Whether a Monaco position falls inside a Monaco range (end-exclusive). */
export function rangeContains(range: MonacoRange, position: MonacoPosition): boolean {
  return (
    comparePosition(position, range.startLineNumber, range.startColumn) >= 0 &&
    comparePosition(position, range.endLineNumber, range.endColumn) < 0
  );
}

function rangeSize(range: MonacoRange): number {
  const LINE_WEIGHT = 1_000_000;
  return (
    (range.endLineNumber - range.startLineNumber) * LINE_WEIGHT +
    (range.endColumn - range.startColumn)
  );
}

/** IDs of the ranges containing `position`, innermost (smallest) first. */
export function idsAtPosition(
  items: readonly (BackendRange & { id: string })[],
  lines: readonly string[],
  position: MonacoPosition,
): string[] {
  return items
    .map((item) => ({ id: item.id, range: toMonacoRange(item, lines) }))
    .filter(({ range }) => rangeContains(range, position))
    .sort((a, b) => rangeSize(a.range) - rangeSize(b.range))
    .map(({ id }) => id);
}

/** "line 3" or "lines 3–7". */
export function formatLineSpan(range: Pick<BackendRange, "start_line" | "end_line">): string {
  return range.start_line === range.end_line
    ? `line ${range.start_line}`
    : `lines ${range.start_line}–${range.end_line}`;
}

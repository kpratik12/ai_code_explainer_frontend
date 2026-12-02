import {
  codePointToUtf16,
  formatLineSpan,
  idsAtPosition,
  rangeContains,
  splitLines,
  toMonacoRange,
} from "@/lib/ranges";

const INNER = { id: "inner", start_line: 2, start_col: 4, end_line: 2, end_col: 12 };
const SEGMENTS = [{ id: "outer", start_line: 1, start_col: 0, end_line: 3, end_col: 10 }, INNER];
const LINES = ["def f():", "    x = g(1)", "    return x"];

describe("ranges", () => {
  it("converts 0-based code-point columns to 1-based Monaco columns", () => {
    expect(toMonacoRange(INNER, LINES)).toEqual({
      startLineNumber: 2,
      startColumn: 5,
      endLineNumber: 2,
      endColumn: 13,
    });
  });

  it("accounts for astral characters that take two UTF-16 units", () => {
    const line = 'x = "😀"; y = 1';
    // "y" is code point 9 but UTF-16 offset 10 (the emoji is two UTF-16 units).
    expect(codePointToUtf16(line, 9)).toBe(10);
    expect(
      toMonacoRange({ start_line: 1, start_col: 9, end_line: 1, end_col: 14 }, [line]),
    ).toEqual({ startLineNumber: 1, startColumn: 11, endLineNumber: 1, endColumn: 16 });
  });

  it("clamps columns past the end of a line and tolerates missing lines", () => {
    expect(codePointToUtf16("ab", 10)).toBe(2);
    expect(toMonacoRange({ start_line: 9, start_col: 2, end_line: 9, end_col: 4 }, [])).toEqual({
      startLineNumber: 9,
      startColumn: 1,
      endLineNumber: 9,
      endColumn: 1,
    });
  });

  it("splits every newline style", () => {
    expect(splitLines("a\r\nb\rc\nd")).toEqual(["a", "b", "c", "d"]);
  });

  it("treats range ends as exclusive", () => {
    const range = { startLineNumber: 2, startColumn: 5, endLineNumber: 2, endColumn: 13 };

    expect(rangeContains(range, { lineNumber: 2, column: 5 })).toBe(true);
    expect(rangeContains(range, { lineNumber: 2, column: 13 })).toBe(false);
    expect(rangeContains(range, { lineNumber: 1, column: 9 })).toBe(false);
  });

  it("returns containing segments innermost first", () => {
    expect(idsAtPosition(SEGMENTS, LINES, { lineNumber: 2, column: 6 })).toEqual([
      "inner",
      "outer",
    ]);
    expect(idsAtPosition(SEGMENTS, LINES, { lineNumber: 3, column: 2 })).toEqual(["outer"]);
    expect(idsAtPosition(SEGMENTS, LINES, { lineNumber: 5, column: 1 })).toEqual([]);
  });

  it("formats line spans", () => {
    expect(formatLineSpan({ start_line: 3, end_line: 3 })).toBe("line 3");
    expect(formatLineSpan({ start_line: 3, end_line: 7 })).toBe("lines 3–7");
  });
});

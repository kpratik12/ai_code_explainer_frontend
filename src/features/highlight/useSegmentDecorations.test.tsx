import { renderHook } from "@testing-library/react";

import {
  HIGHLIGHT_CLASS,
  useSegmentDecorations,
  type DecoratableEditor,
  type DecorationsCollection,
} from "@/features/highlight";
import type { MonacoRange } from "@/lib/ranges";

const RANGE: MonacoRange = { startLineNumber: 1, startColumn: 1, endLineNumber: 1, endColumn: 4 };

function fakeEditor() {
  const collection = { set: vi.fn(), clear: vi.fn() } satisfies DecorationsCollection;
  const editor: DecoratableEditor = { createDecorationsCollection: vi.fn(() => collection) };
  return { editor, collection };
}

describe("useSegmentDecorations", () => {
  it("sets decorations for the ranges and replaces them on change", () => {
    const { editor, collection } = fakeEditor();
    const { rerender } = renderHook(
      ({ ranges }) => {
        useSegmentDecorations(editor, ranges);
      },
      {
        initialProps: { ranges: [RANGE] },
      },
    );

    expect(collection.set).toHaveBeenLastCalledWith([
      expect.objectContaining({
        range: RANGE,
        options: expect.objectContaining({ className: HIGHLIGHT_CLASS }) as unknown,
      }),
    ]);
    rerender({ ranges: [] });
    expect(collection.set).toHaveBeenLastCalledWith([]);
    expect(editor.createDecorationsCollection).toHaveBeenCalledTimes(1);
  });

  it("clears decorations on unmount", () => {
    const { editor, collection } = fakeEditor();
    const { unmount } = renderHook(() => {
      useSegmentDecorations(editor, [RANGE]);
    });

    unmount();

    expect(collection.clear).toHaveBeenCalledTimes(1);
  });

  it("does nothing without an editor", () => {
    expect(() =>
      renderHook(() => {
        useSegmentDecorations(null, [RANGE]);
      }),
    ).not.toThrow();
  });
});

import { useEffect, useRef } from "react";

import type { MonacoRange } from "@/lib/ranges";

export const HIGHLIGHT_CLASS = "ce-segment-highlight";
export const GLYPH_CLASS = "ce-segment-glyph";

/** The subset of Monaco's decorations collection this hook needs. */
export type DecorationsCollection = {
  set: (
    decorations: readonly {
      range: MonacoRange;
      options: { className: string; glyphMarginClassName: string; stickiness: number };
    }[],
  ) => unknown;
  clear: () => void;
};

/** The subset of a Monaco editor this hook needs (keeps it testable without Monaco). */
export type DecoratableEditor = {
  createDecorationsCollection: () => DecorationsCollection;
};

/** Monaco's `NeverGrowsWhenTypingAtEdges`. */
const STICKINESS_NEVER_GROWS = 1;

/**
 * The ONLY place editor decorations are made. Owns one decorations collection per editor
 * (which tracks the decoration IDs), replaces it on every change, and clears it on unmount
 * or when the editor changes.
 */
export function useSegmentDecorations(
  editor: DecoratableEditor | null,
  ranges: readonly MonacoRange[],
): void {
  const collectionRef = useRef<DecorationsCollection | null>(null);

  useEffect(() => {
    if (editor === null) {
      return undefined;
    }
    const collection = editor.createDecorationsCollection();
    collectionRef.current = collection;
    return () => {
      collection.clear();
      collectionRef.current = null;
    };
  }, [editor]);

  useEffect(() => {
    collectionRef.current?.set(
      ranges.map((range) => ({
        range,
        options: {
          className: HIGHLIGHT_CLASS,
          glyphMarginClassName: GLYPH_CLASS,
          stickiness: STICKINESS_NEVER_GROWS,
        },
      })),
    );
  }, [editor, ranges]);
}

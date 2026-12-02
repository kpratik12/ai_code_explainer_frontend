import type { Explanation } from "@/api/client";
import { useHighlight } from "@/features/highlight";
import { idsAtPosition, splitLines, toMonacoRange, type MonacoPosition } from "@/lib/ranges";

/**
 * Connects the editor to the shared highlight state: highlighted segments become editor
 * ranges, and hovering (or moving the caret) in the editor highlights the innermost
 * segment an explanation sentence refers to.
 */
export function useEditorHighlight(code: string, result: Explanation | undefined, active: boolean) {
  const { state, highlight, clear } = useHighlight();
  const lines = splitLines(code);
  const segments = active && result ? result.segments : [];

  const highlightRanges = segments
    .filter((segment) => state.segmentIds.has(segment.id))
    .map((segment) => toMonacoRange(segment, lines));

  function onPositionChange(position: MonacoPosition | null) {
    if (position === null || segments.length === 0 || result === undefined) {
      clear("editor");
      return;
    }
    const referenced = new Set(result.sentences.flatMap((sentence) => sentence.segment_ids));
    const containing = idsAtPosition(segments, lines, position);
    const target = containing.find((id) => referenced.has(id)) ?? containing[0];
    if (target === undefined) {
      clear("editor");
    } else {
      highlight([target], "editor");
    }
  }

  return { highlightRanges, onPositionChange };
}

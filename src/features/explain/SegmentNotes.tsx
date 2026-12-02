import type { Explanation } from "@/api/client";

import { SegmentChip } from "./SegmentChip";

type Props = {
  explanation: Explanation;
  activeIds: ReadonlySet<string>;
  interactive: boolean;
  onHighlight: (segmentIds: readonly string[]) => void;
  onClear: () => void;
};

/**
 * Notes per code segment: which sentences mention it. In degraded mode (no sentences) it
 * lists the whole AST outline, so the user still gets the structure of the code.
 */
export function SegmentNotes({ explanation, activeIds, interactive, onHighlight, onClear }: Props) {
  const mentions = new Map<string, number[]>();
  explanation.sentences.forEach((sentence, index) => {
    for (const id of sentence.segment_ids) {
      mentions.set(id, [...(mentions.get(id) ?? []), index + 1]);
    }
  });
  const degraded = explanation.sentences.length === 0;
  const segments = degraded
    ? explanation.segments
    : explanation.segments.filter((segment) => mentions.has(segment.id));

  if (segments.length === 0) {
    return null;
  }
  return (
    <section aria-labelledby="segment-notes-title" className="mt-4">
      <h3 id="segment-notes-title" className="text-sm font-semibold">
        {degraded ? "Code structure" : "Segment notes"}
      </h3>
      <ul className="mt-2 flex flex-col gap-1">
        {segments.map((segment) => {
          const sentences = mentions.get(segment.id) ?? [];
          return (
            <li key={segment.id} className="flex flex-wrap items-center gap-2 text-sm">
              {interactive ? (
                <SegmentChip
                  segment={segment}
                  active={activeIds.has(segment.id)}
                  onHighlight={onHighlight}
                  onClear={onClear}
                />
              ) : (
                <span className="text-xs">{segment.name ?? segment.kind}</span>
              )}
              {sentences.length > 0 ? (
                <span className="text-xs text-fg-muted">
                  Mentioned in sentence {sentences.join(", ")}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

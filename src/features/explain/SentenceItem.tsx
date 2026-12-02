import type { Segment, Sentence } from "@/api/client";

import { SafeText } from "./SafeText";
import { SegmentChip } from "./SegmentChip";

type Props = {
  index: number;
  sentence: Sentence;
  segments: ReadonlyMap<string, Segment>;
  activeIds: ReadonlySet<string>;
  interactive: boolean;
  resolveIdentifier: (identifier: string) => readonly string[];
  onHighlight: (
    segmentIds: readonly string[],
    source: "sentence" | "segment" | "identifier",
  ) => void;
  onClear: (source: "sentence" | "segment" | "identifier") => void;
};

/** One sentence with its segment chips; hovering or focusing it highlights its code. */
export function SentenceItem(props: Props) {
  const { index, sentence, segments, activeIds, interactive, resolveIdentifier } = props;
  const { onHighlight, onClear } = props;
  const linked = sentence.segment_ids.flatMap((id) => {
    const segment = segments.get(id);
    return segment ? [segment] : [];
  });
  const active = linked.some((segment) => activeIds.has(segment.id));

  return (
    <li>
      <div
        className={`rounded-panel border-l-4 px-3 py-2 ${
          active ? "border-highlight-strong bg-highlight" : "border-transparent"
        }`}
      >
        <p>
          {interactive ? (
            <button
              type="button"
              aria-label={`Highlight the code for sentence ${String(index + 1)}`}
              onMouseEnter={() => {
                onHighlight(sentence.segment_ids, "sentence");
              }}
              onMouseLeave={() => {
                onClear("sentence");
              }}
              onFocus={() => {
                onHighlight(sentence.segment_ids, "sentence");
              }}
              onBlur={() => {
                onClear("sentence");
              }}
              className="mr-1 rounded bg-surface-muted px-1.5 text-xs font-semibold"
            >
              {index + 1}
            </button>
          ) : null}
          {active ? <span className="sr-only">Highlighted: </span> : null}
          <SafeText
            text={sentence.text}
            resolveIdentifier={interactive ? resolveIdentifier : () => []}
            onHighlight={(ids) => {
              onHighlight(ids, "identifier");
            }}
            onClear={() => {
              onClear("identifier");
            }}
          />
        </p>
        {interactive && linked.length > 0 ? (
          <div className="mt-1 flex flex-wrap gap-1">
            {linked.map((segment) => (
              <SegmentChip
                key={segment.id}
                segment={segment}
                active={activeIds.has(segment.id)}
                onHighlight={(ids) => {
                  onHighlight(ids, "segment");
                }}
                onClear={() => {
                  onClear("segment");
                }}
              />
            ))}
          </div>
        ) : null}
      </div>
    </li>
  );
}

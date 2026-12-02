import type { Explanation } from "@/api/client";
import { Notice } from "@/components/ui/Notice";
import { flags } from "@/config/flags";
import { OptimizeButton } from "@/features/diff";
import { useHighlight } from "@/features/highlight";
import { FallbackNotice, ModelChip, ReExplainMenu } from "@/features/model-picker";
import { lastNamePart } from "@/lib/inlineCode";

import { AssumptionsList } from "./AssumptionsList";
import { ConfidenceBadge } from "./ConfidenceBadge";
import { SegmentNotes } from "./SegmentNotes";
import { SentenceItem } from "./SentenceItem";
import { useWorkspace } from "./workspaceContext";

const DEGRADED_REASONS: Record<NonNullable<Explanation["degraded_reason"]>, string> = {
  llm_not_configured: "No AI model is configured on the server.",
  llm_unavailable: "All AI models are busy or rate-limited right now.",
  llm_error: "The AI model returned an error.",
  invalid_output: "The AI answer could not be verified against your code.",
};

type Props = { explanation: Explanation };

/** A loaded result: model chip, notices, sentences, assumptions and segment notes. */
export function ExplanationResult({ explanation }: Props) {
  const workspace = useWorkspace();
  const { state, highlight, clear } = useHighlight();
  const interactive = workspace.resultMatchesCode;
  const segments = new Map(explanation.segments.map((segment) => [segment.id, segment]));
  const resolveIdentifier = (identifier: string) =>
    explanation.segments
      .filter(
        (segment) =>
          segment.name !== null &&
          (segment.name === identifier || lastNamePart(segment.name) === lastNamePart(identifier)),
      )
      .map((segment) => segment.id);
  const { meta } = explanation;

  return (
    <article className="flex flex-col gap-3 p-3" aria-label="Explanation">
      <div className="flex flex-wrap items-center gap-2">
        <ModelChip modelId={meta.model} models={workspace.models} />
        <ConfidenceBadge status={explanation.status} confidence={explanation.confidence} />
        {meta.cached ? <span className="text-xs text-fg-muted">Cached result</span> : null}
        <div className="ml-auto flex items-center gap-2">
          {flags.optimize ? (
            <OptimizeButton
              explanationId={explanation.id}
              modelId={workspace.selectedModelId}
              models={workspace.models}
            />
          ) : null}
          <ReExplainMenu
            models={workspace.models}
            currentModel={meta.model}
            disabled={!workspace.canSubmit}
            onReExplain={workspace.reExplain}
          />
        </div>
      </div>
      <FallbackNotice
        model={meta.model}
        requestedModel={meta.requested_model}
        fallbackUsed={meta.fallback_used}
        models={workspace.models}
      />
      {explanation.status === "degraded" && explanation.degraded_reason !== null ? (
        <Notice tone="warning" title="AI explanation unavailable">
          {DEGRADED_REASONS[explanation.degraded_reason]} Showing the code structure only.
        </Notice>
      ) : null}
      {explanation.status === "low_confidence" ? (
        <Notice tone="warning" title="Low confidence">
          This explanation could not be fully verified. Check it against the code.
        </Notice>
      ) : null}
      {!interactive ? (
        <Notice tone="info">
          The code changed since this explanation. Explain again to update the highlights.
        </Notice>
      ) : null}
      {meta.redactions > 0 ? (
        <Notice tone="info">
          {meta.redactions} secret{meta.redactions === 1 ? " was" : "s were"} redacted before the
          code was analysed.
        </Notice>
      ) : null}
      {explanation.sentences.length > 0 ? (
        <ol className="flex flex-col gap-1">
          {explanation.sentences.map((sentence, index) => (
            <SentenceItem
              key={sentence.text}
              index={index}
              sentence={sentence}
              segments={segments}
              activeIds={state.segmentIds}
              interactive={interactive}
              resolveIdentifier={resolveIdentifier}
              onHighlight={highlight}
              onClear={clear}
            />
          ))}
        </ol>
      ) : null}
      <AssumptionsList assumptions={explanation.assumptions} />
      <SegmentNotes
        explanation={explanation}
        activeIds={state.segmentIds}
        interactive={interactive}
        onHighlight={(ids) => {
          highlight(ids, "segment");
        }}
        onClear={() => {
          clear("segment");
        }}
      />
    </article>
  );
}

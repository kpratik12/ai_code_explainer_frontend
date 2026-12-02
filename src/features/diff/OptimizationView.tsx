import type { ModelInfo, Optimization } from "@/api/client";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Notice } from "@/components/ui/Notice";
import { FallbackNotice, ModelChip } from "@/features/model-picker";

import { MonacoDiff } from "./MonacoDiff";
import { TextList } from "./TextList";

const DEGRADED_REASONS: Record<NonNullable<Optimization["degraded_reason"]>, string> = {
  llm_not_configured: "No AI model is configured on the server.",
  llm_unavailable: "All AI models are busy or rate-limited right now.",
  llm_error: "The AI model returned an error.",
  invalid_output: "The AI suggestion did not pass the checks against your code, so it is hidden.",
};

const CONFIDENCE: Record<
  NonNullable<Optimization["confidence"]>,
  { label: string; tone: BadgeTone }
> = {
  high: { label: "High confidence", tone: "success" },
  medium: { label: "Medium confidence", tone: "neutral" },
  low: { label: "⚠ Low confidence", tone: "warning" },
};

type Props = { optimization: Optimization; models: readonly ModelInfo[] | undefined };

/** A loaded suggestion: model, confidence, notices, the diff, changes and assumptions. */
export function OptimizationView({ optimization, models }: Props) {
  const { meta, confidence, optimized_code: optimizedCode } = optimization;
  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <ModelChip modelId={meta.model} models={models} />
        {confidence !== null ? (
          <Badge tone={CONFIDENCE[confidence].tone}>{CONFIDENCE[confidence].label}</Badge>
        ) : null}
        {meta.cached ? <span className="text-xs text-fg-muted">Cached result</span> : null}
      </div>
      <FallbackNotice
        model={meta.model}
        requestedModel={meta.requested_model}
        fallbackUsed={meta.fallback_used}
        models={models}
      />
      {optimization.degraded_reason !== null ? (
        <Notice tone="warning" title="Optimization unavailable">
          {DEGRADED_REASONS[optimization.degraded_reason]}
        </Notice>
      ) : null}
      {optimization.status === "low_confidence" ? (
        <Notice tone="warning" title="Low confidence">
          The model is unsure this keeps the same behaviour. Review every change.
        </Notice>
      ) : null}
      {optimizedCode !== null ? (
        <>
          <TextList
            title="Changes"
            items={optimization.changes}
            emptyText="No changes suggested: the code already looks good."
          />
          <div className="grid grid-cols-2 gap-2 text-xs font-medium text-fg-muted">
            <span>Your code</span>
            <span>AI suggestion</span>
          </div>
          <div className="h-[60vh] min-h-64 overflow-hidden rounded-panel border border-border">
            <MonacoDiff
              original={optimization.original_code}
              modified={optimizedCode}
              language={optimization.language}
            />
          </div>
        </>
      ) : null}
      <TextList title="Assumptions" items={optimization.assumptions} emptyText="None." />
    </div>
  );
}

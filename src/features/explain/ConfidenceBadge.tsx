import type { Explanation } from "@/api/client";
import { Badge, type BadgeTone } from "@/components/ui/Badge";

type Props = { status: Explanation["status"]; confidence: Explanation["confidence"] };

const CONFIDENCE: Record<
  NonNullable<Explanation["confidence"]>,
  { label: string; tone: BadgeTone }
> = {
  high: { label: "High confidence", tone: "success" },
  medium: { label: "Medium confidence", tone: "neutral" },
  low: { label: "Low confidence", tone: "warning" },
};

/** Always shown: the answer's confidence, or that only the AST analysis is available. */
export function ConfidenceBadge({ status, confidence }: Props) {
  if (status === "degraded" || confidence === null) {
    return <Badge tone="warning">⚠ AST only</Badge>;
  }
  const { label, tone } = CONFIDENCE[confidence];
  return (
    <Badge tone={tone}>
      {confidence === "low" ? "⚠ " : ""}
      {label}
    </Badge>
  );
}

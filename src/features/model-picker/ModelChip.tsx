import type { ModelInfo } from "@/api/client";
import { Badge } from "@/components/ui/Badge";

import { modelLabel } from "./modelLabel";

type Props = { modelId: string | null; models: readonly ModelInfo[] | undefined };

/** Shows which model answered (`meta.model`); raw ID if it was removed from the list. */
export function ModelChip({ modelId, models }: Props) {
  if (modelId === null) {
    return <Badge title="No AI model answered">AST only</Badge>;
  }
  return (
    <Badge tone="accent" title={`Answered by ${modelId}`}>
      <span className="sr-only">Model: </span>
      {modelLabel(models, modelId)}
    </Badge>
  );
}

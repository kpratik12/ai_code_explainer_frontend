import type { Analysis, Explanation, HistoryItem, ModelInfo, Optimization } from "@/api/client";

/** Test-only model fixtures (synthetic IDs; real IDs come only from GET /models). */
export const MODELS: ModelInfo[] = [
  {
    id: "test/model-a",
    label: "Model A",
    description: "Default model.",
    status: "production",
    is_default: true,
    available: true,
    available_after: null,
  },
  {
    id: "test/model-b",
    label: "Model B",
    description: null,
    status: "production",
    is_default: false,
    available: true,
    available_after: null,
  },
  {
    id: "test/model-preview",
    label: "Model Preview",
    description: null,
    status: "preview",
    is_default: false,
    available: true,
    available_after: null,
  },
  {
    id: "test/model-limited",
    label: "Model Limited",
    description: null,
    status: "production",
    is_default: false,
    available: false,
    available_after: "2026-01-15T14:05:00Z",
  },
];

export const CODE = "def total(values):\n    result = sum(values)\n    return result\n";

export function makeExplanation(overrides: Partial<Explanation> = {}): Explanation {
  return {
    id: "exp_01TEST",
    snippet_id: "snp_01TEST",
    status: "ok",
    degraded_reason: null,
    language: "python",
    code: CODE,
    sentences: [
      {
        text: "`total` adds up the numbers in `values`.",
        segment_ids: ["seg_1", "seg_2"],
        identifiers: ["total", "values"],
      },
      { text: "It returns `result`.", segment_ids: ["seg_3"], identifiers: ["result"] },
    ],
    confidence: "high",
    assumptions: [],
    segments: [
      {
        id: "seg_1",
        kind: "function",
        name: "total",
        start_line: 1,
        start_col: 0,
        end_line: 3,
        end_col: 17,
        parent_id: null,
      },
      {
        id: "seg_2",
        kind: "assignment",
        name: "result",
        start_line: 2,
        start_col: 4,
        end_line: 2,
        end_col: 24,
        parent_id: "seg_1",
      },
      {
        id: "seg_3",
        kind: "return",
        name: null,
        start_line: 3,
        start_col: 4,
        end_line: 3,
        end_col: 17,
        parent_id: "seg_1",
      },
    ],
    symbols: {
      definitions: [{ name: "total", kind: "function", line: 1 }],
      calls: ["sum"],
      names: ["result", "sum", "total", "values"],
    },
    meta: {
      model: "test/model-a",
      requested_model: "test/model-a",
      fallback_used: false,
      prompt_version: "explain.v1",
      cached: false,
      redactions: 0,
    },
    created_at: "2026-01-15T12:00:00Z",
    ...overrides,
  };
}

export function makeAnalysis(overrides: Partial<Analysis> = {}): Analysis {
  const explanation = makeExplanation();
  return {
    language: "python",
    detected: true,
    line_count: 3,
    segments: explanation.segments,
    symbols: explanation.symbols,
    syntax_errors: [],
    truncated: false,
    redactions: 0,
    ...overrides,
  };
}

export const OPTIMIZED_CODE = "def total(values):\n    return sum(values)\n";

export function makeOptimization(overrides: Partial<Optimization> = {}): Optimization {
  return {
    explanation_id: "exp_01TEST",
    status: "ok",
    degraded_reason: null,
    language: "python",
    original_code: CODE,
    optimized_code: OPTIMIZED_CODE,
    changes: ["`total` returns the `sum` of `values` directly."],
    confidence: "high",
    assumptions: [],
    meta: { ...makeExplanation().meta, prompt_version: "optimize.v1" },
    ...overrides,
  };
}

export function makeHistoryItem(overrides: Partial<HistoryItem> = {}): HistoryItem {
  return {
    id: "exp_01TEST",
    created_at: "2026-01-15T12:00:00Z",
    language: "python",
    status: "ok",
    model: "test/model-a",
    requested_model: "test/model-a",
    fallback_used: false,
    preview: "def total(values):",
    summary: "`total` adds up the numbers in `values`.",
    ...overrides,
  };
}

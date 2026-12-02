import { createContext, useContext } from "react";

/** Where the current highlight came from (so one source never clears another's). */
export type HighlightSource = "sentence" | "segment" | "identifier" | "editor";

export type HighlightState = {
  segmentIds: ReadonlySet<string>;
  source: HighlightSource | null;
};

export type HighlightApi = {
  state: HighlightState;
  highlight: (segmentIds: readonly string[], source: HighlightSource) => void;
  clear: (source: HighlightSource) => void;
};

export const EMPTY_HIGHLIGHT: HighlightState = { segmentIds: new Set(), source: null };

export const HighlightContext = createContext<HighlightApi | null>(null);

/** Two-way segment ↔ sentence highlight state. Must be used inside `HighlightProvider`. */
export function useHighlight(): HighlightApi {
  const api = useContext(HighlightContext);
  if (api === null) {
    throw new Error("useHighlight must be used inside HighlightProvider");
  }
  return api;
}

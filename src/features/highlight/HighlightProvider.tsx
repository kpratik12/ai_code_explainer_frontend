import { useMemo, useState, type ReactNode } from "react";

import {
  EMPTY_HIGHLIGHT,
  HighlightContext,
  type HighlightApi,
  type HighlightState,
} from "./highlightContext";

function sameIds(a: ReadonlySet<string>, b: readonly string[]): boolean {
  return a.size === b.length && b.every((id) => a.has(id));
}

type Props = {
  /** Identifies the result being viewed; highlights from another scope are ignored. */
  scope: string;
  children: ReactNode;
};

type ScopedState = HighlightState & { scope: string };

/**
 * Holds which segments are highlighted, shared by the editor and the explanation. Scoping
 * (instead of remounting with a key) keeps the editor mounted across navigations.
 */
export function HighlightProvider({ scope, children }: Props) {
  const [scoped, setScoped] = useState<ScopedState>({ ...EMPTY_HIGHLIGHT, scope });
  const state: HighlightState = scoped.scope === scope ? scoped : EMPTY_HIGHLIGHT;

  // Memoized so panels that only read the API don't re-render on unrelated parent renders.
  const api = useMemo<HighlightApi>(
    () => ({
      state,
      highlight: (segmentIds, source) => {
        setScoped((current) =>
          current.scope === scope &&
          current.source === source &&
          sameIds(current.segmentIds, segmentIds)
            ? current
            : { segmentIds: new Set(segmentIds), source, scope },
        );
      },
      clear: (source) => {
        setScoped((current) =>
          current.source === source ? { ...EMPTY_HIGHLIGHT, scope: current.scope } : current,
        );
      },
    }),
    [state, scope],
  );

  return <HighlightContext.Provider value={api}>{children}</HighlightContext.Provider>;
}

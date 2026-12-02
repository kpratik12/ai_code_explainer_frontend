import { useEffect, useState } from "react";

const TICK_MS = 1000;

/** Seconds left from `seconds`, ticking once per second down to 0. Restarts when `seconds` or `resetKey` changes. */
export function useCountdown(seconds: number, resetKey?: unknown): number {
  const [state, setState] = useState({ seconds, resetKey, remaining: seconds });
  if (state.seconds !== seconds || state.resetKey !== resetKey) {
    setState({ seconds, resetKey, remaining: seconds });
  }
  const remaining = state.remaining;
  useEffect(() => {
    if (remaining <= 0) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setState((current) => ({ ...current, remaining: current.remaining - 1 }));
    }, TICK_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [remaining]);
  return remaining;
}

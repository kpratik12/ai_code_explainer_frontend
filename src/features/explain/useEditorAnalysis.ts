import type { Language } from "@/api/client";
import { useAnalyze } from "@/api/queries/analyze";
import { useDebounce } from "@/hooks/useDebounce";

export const ANALYZE_DEBOUNCE_MS = 400;

/** Live AST outline: /analyze on code that has been stable for 400 ms (aborts stale calls). */
export function useEditorAnalysis(code: string, language: Language | null) {
  const debouncedCode = useDebounce(code, ANALYZE_DEBOUNCE_MS);
  const debouncedLanguage = useDebounce(language, ANALYZE_DEBOUNCE_MS);
  return useAnalyze(debouncedCode, debouncedLanguage);
}

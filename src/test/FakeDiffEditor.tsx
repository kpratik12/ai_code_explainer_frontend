import type { Language } from "@/api/client";

type Props = { original: string; modified: string; language: Language };

/** Test double for Monaco's DiffEditor (Monaco needs a real browser; E2E covers it). */
export function FakeDiffEditor({ original, modified, language }: Props) {
  return (
    <div data-testid="diff-editor" data-language={language}>
      <pre aria-label="Original code">{original}</pre>
      <pre aria-label="Suggested code">{modified}</pre>
    </div>
  );
}

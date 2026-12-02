import { DiffEditor, loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor/editor";
import EditorWorker from "monaco-editor/editor/editor.worker?worker";
import "monaco-editor/languages/definitions/javascript/register";
import "monaco-editor/languages/definitions/python/register";

import type { Language } from "@/api/client";
import { useMediaQuery } from "@/hooks/useMediaQuery";

import { DIFF_EDITOR_OPTIONS } from "./diffOptions";

// Same local setup as the explain editor: bundled Monaco (no CDN), the base worker only, and
// only the Python and JavaScript tokenizers. Repeating it is harmless, and it keeps this lazy
// chunk working even if it loads before the main editor.
self.MonacoEnvironment = { getWorker: () => new EditorWorker() };
loader.config({ monaco });

type Props = { original: string; modified: string; language: Language };

/** Read-only side-by-side diff (lazy-loaded chunk; mounted only while the modal is open). */
export function MonacoDiff({ original, modified, language }: Props) {
  const dark = useMediaQuery("(prefers-color-scheme: dark)");
  return (
    <DiffEditor
      original={original}
      modified={modified}
      language={language}
      theme={dark ? "vs-dark" : "vs"}
      options={DIFF_EDITOR_OPTIONS}
    />
  );
}

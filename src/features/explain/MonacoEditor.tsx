import { Editor, loader, type OnMount } from "@monaco-editor/react";
import * as monaco from "monaco-editor/editor";
import EditorWorker from "monaco-editor/editor/editor.worker?worker";
import "monaco-editor/languages/definitions/javascript/register";
import "monaco-editor/languages/definitions/python/register";
import { useEffect, useRef, useState } from "react";

import { useSegmentDecorations } from "@/features/highlight";
import { useMediaQuery } from "@/hooks/useMediaQuery";

import { EDITOR_OPTIONS, MARKER_OWNER } from "./editorOptions";
import type { CodeEditorProps } from "./editorTypes";

// Bundle Monaco locally (no CDN) with only the base editor worker: Python and JavaScript use
// Monarch tokenizers, so no language-service workers are loaded.
self.MonacoEnvironment = { getWorker: () => new EditorWorker() };
loader.config({ monaco });

type StandaloneEditor = monaco.editor.IStandaloneCodeEditor;

/** Monaco editor (lazy-loaded chunk). Decorations go through `useSegmentDecorations`. */
export function MonacoEditor(props: CodeEditorProps) {
  const { value, language, ariaLabel, markers, highlightRanges } = props;
  const [editor, setEditor] = useState<StandaloneEditor | null>(null);
  const dark = useMediaQuery("(prefers-color-scheme: dark)");
  const callbacks = useRef(props);

  useEffect(() => {
    callbacks.current = props;
  });

  useSegmentDecorations(editor, highlightRanges);

  useEffect(() => {
    const model = editor?.getModel();
    if (!model) return undefined;
    monaco.editor.setModelMarkers(
      model,
      MARKER_OWNER,
      markers.map((marker) => ({
        severity: monaco.MarkerSeverity.Error,
        message: marker.message,
        startLineNumber: marker.line,
        startColumn: marker.col + 1,
        endLineNumber: marker.line,
        endColumn: marker.col + 2,
      })),
    );
    return () => {
      monaco.editor.setModelMarkers(model, MARKER_OWNER, []);
    };
  }, [editor, markers]);

  useEffect(() => {
    if (editor === null) return undefined;
    const report = (position: monaco.IPosition | null) => {
      callbacks.current.onPositionChange(position);
    };
    const subscriptions = [
      editor.onMouseMove((event) => {
        report(event.target.position);
      }),
      editor.onMouseLeave(() => {
        report(null);
      }),
      editor.onDidChangeCursorPosition((event) => {
        if (editor.hasTextFocus()) report(event.position);
      }),
      editor.onDidBlurEditorText(() => {
        report(null);
      }),
    ];
    return () => {
      subscriptions.forEach((subscription) => {
        subscription.dispose();
      });
    };
  }, [editor]);

  const onMount: OnMount = (mounted) => {
    mounted.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      callbacks.current.onSubmit();
    });
    setEditor(mounted);
  };

  return (
    <Editor
      value={value}
      language={language}
      theme={dark ? "vs-dark" : "vs"}
      options={{ ...EDITOR_OPTIONS, ariaLabel }}
      onChange={(next) => {
        callbacks.current.onChange(next ?? "");
      }}
      onMount={onMount}
    />
  );
}

import { lazy, Suspense } from "react";

import { Skeleton } from "@/components/ui/Skeleton";

import type { CodeEditorProps } from "./editorTypes";

const MonacoEditor = lazy(() =>
  import("./MonacoEditor").then((module) => ({ default: module.MonacoEditor })),
);

const SKELETON_LINES = 6;

/** Lazy-loads Monaco in its own chunk, with a skeleton while it loads. */
export function CodeEditor(props: CodeEditorProps) {
  return (
    <Suspense fallback={<Skeleton lines={SKELETON_LINES} label="Loading editor" />}>
      <MonacoEditor {...props} />
    </Suspense>
  );
}

import type { Language } from "@/api/client";
import type { MonacoPosition, MonacoRange } from "@/lib/ranges";

export type SyntaxMarker = { line: number; col: number; message: string };

/** Props of the (lazy) Monaco editor and its test double. */
export type CodeEditorProps = {
  value: string;
  language: Language;
  ariaLabel: string;
  markers: readonly SyntaxMarker[];
  highlightRanges: readonly MonacoRange[];
  onChange: (value: string) => void;
  onSubmit: () => void;
  /** Hover or caret position inside the editor; null when it leaves. */
  onPositionChange: (position: MonacoPosition | null) => void;
};

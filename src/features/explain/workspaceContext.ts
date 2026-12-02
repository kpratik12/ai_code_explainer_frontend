import { createContext, useContext } from "react";

import type { Analysis, ApiError, Explanation, Language, ModelInfo } from "@/api/client";

export type LanguageChoice = Language | "auto";

/** Explanation request/result state as a discriminated union. */
export type ExplainState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ok"; data: Explanation }
  | { status: "error"; error: ApiError };

export type Workspace = {
  resultId: string | undefined;
  code: string;
  setCode: (code: string) => void;
  languageChoice: LanguageChoice;
  setLanguageChoice: (choice: LanguageChoice) => void;
  /** Language for syntax highlighting (choice, else detected, else Python). */
  editorLanguage: Language;
  analysis: Analysis | undefined;
  explainState: ExplainState;
  /** True when the editor still shows the code the current result explains. */
  resultMatchesCode: boolean;
  canSubmit: boolean;
  explain: () => void;
  reExplain: (modelId: string) => void;
  startNew: () => void;
  models: ModelInfo[] | undefined;
  modelsLoading: boolean;
  selectedModelId: string | undefined;
  selectModel: (id: string) => void;
  modelNotice: string | null;
  dismissModelNotice: () => void;
};

export const WorkspaceContext = createContext<Workspace | null>(null);

/** The editor/explanation workspace. Must be used inside `WorkspaceProvider`. */
export function useWorkspace(): Workspace {
  const workspace = useContext(WorkspaceContext);
  if (workspace === null) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return workspace;
}

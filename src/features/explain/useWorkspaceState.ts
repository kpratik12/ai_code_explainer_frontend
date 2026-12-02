import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { asApiError, type ApiError, type ExplainRequest, type Explanation } from "@/api/client";
import { useExplainMutation, useExplanation } from "@/api/queries/explanations";
import { useModels } from "@/api/queries/models";
import { useSelectedModel } from "@/features/model-picker";

import { useEditorAnalysis } from "./useEditorAnalysis";
import type { ExplainState, LanguageChoice, Workspace } from "./workspaceContext";

/** Editor text the user typed, tied to the result it started from (null = new snippet). */
type Edits = { baseId: string | null; code: string };
type Submitted = { id: string; code: string };
type Failure = { resultId: string | null; error: ApiError };

function deriveExplainState(
  pending: boolean,
  failure: Failure | null,
  currentId: string | null,
  result: { data: Explanation | undefined; error: unknown; isPending: boolean },
): ExplainState {
  if (pending) return { status: "loading" };
  if (failure !== null && failure.resultId === currentId) {
    return { status: "error", error: failure.error };
  }
  if (currentId === null) return { status: "idle" };
  if (result.data !== undefined) return { status: "ok", data: result.data };
  if (result.error !== null) return { status: "error", error: asApiError(result.error) };
  return { status: "loading" };
}

/** All workspace state. Derived without effects: opening a result shows its code until edited. */
export function useWorkspaceState(resultId: string | undefined): Workspace {
  const navigate = useNavigate();
  const modelsQuery = useModels();
  const selection = useSelectedModel(modelsQuery.data);
  const resultQuery = useExplanation(resultId);
  const mutation = useExplainMutation();
  const [edits, setEdits] = useState<Edits | null>(null);
  const [submitted, setSubmitted] = useState<Submitted | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [languageChoice, setLanguageChoice] = useState<LanguageChoice>("auto");

  const currentId = resultId ?? null;
  const result = resultQuery.data;
  const code =
    edits !== null && edits.baseId === currentId ? edits.code : (result?.code ?? edits?.code ?? "");
  const analysisQuery = useEditorAnalysis(code, languageChoice === "auto" ? null : languageChoice);
  const resultMatchesCode =
    result !== undefined &&
    (code === result.code || (submitted?.id === result.id && submitted.code === code));
  const canSubmit = code.trim().length > 0 && !mutation.isPending;

  function run(request: ExplainRequest, codeAtSubmit: string) {
    mutation.mutate(request, {
      onSuccess: (data) => {
        setEdits({ baseId: data.id, code: codeAtSubmit });
        setSubmitted({ id: data.id, code: codeAtSubmit });
        setFailure(null);
        void navigate(`/e/${data.id}`);
      },
      onError: (error) => {
        setFailure({ resultId: currentId, error: asApiError(error) });
      },
    });
  }

  const model = selection.selectedId;
  return {
    resultId,
    code,
    setCode: (next) => {
      setEdits({ baseId: currentId, code: next });
    },
    languageChoice,
    setLanguageChoice,
    editorLanguage:
      languageChoice === "auto"
        ? (analysisQuery.data?.language ?? result?.language ?? "python")
        : languageChoice,
    analysis: analysisQuery.data,
    explainState: deriveExplainState(mutation.isPending, failure, currentId, {
      data: result,
      error: resultQuery.error,
      isPending: resultQuery.isPending,
    }),
    resultMatchesCode,
    canSubmit,
    explain: () => {
      if (!canSubmit) return;
      const language = languageChoice === "auto" ? null : languageChoice;
      run({ code, language, ...(model !== undefined ? { model } : {}) }, code);
    },
    reExplain: (modelId) => {
      if (result === undefined || mutation.isPending) return;
      run({ code: result.code, language: result.language, model: modelId }, code);
    },
    startNew: () => {
      setEdits({ baseId: null, code: "" });
      setFailure(null);
      mutation.reset();
      void navigate("/");
    },
    models: modelsQuery.data,
    modelsLoading: modelsQuery.isPending,
    selectedModelId: model,
    selectModel: selection.select,
    modelNotice: selection.notice,
    dismissModelNotice: selection.dismissNotice,
  };
}

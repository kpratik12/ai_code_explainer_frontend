import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { ModelPicker } from "@/features/model-picker";

import { CodeEditor } from "./CodeEditor";
import { LanguagePicker } from "./LanguagePicker";
import { OutlineList } from "./OutlineList";
import { useEditorHighlight } from "./useEditorHighlight";
import { useWorkspace } from "./workspaceContext";

/** Code editor with language and model pickers, the Explain button and a live outline. */
export function EditorPanel() {
  const workspace = useWorkspace();
  const result = workspace.explainState.status === "ok" ? workspace.explainState.data : undefined;
  const { highlightRanges, onPositionChange } = useEditorHighlight(
    workspace.code,
    result,
    workspace.resultMatchesCode,
  );
  const markers = workspace.analysis?.syntax_errors ?? [];

  return (
    <Panel titleId="editor-panel-title" title="Code">
      <div className="flex h-full min-h-[24rem] flex-col">
        <div className="flex flex-wrap items-center gap-3 border-b border-border px-3 py-2">
          <LanguagePicker
            value={workspace.languageChoice}
            detected={workspace.analysis?.detected ? workspace.analysis.language : undefined}
            onChange={workspace.setLanguageChoice}
          />
          <ModelPicker
            models={workspace.models}
            isLoading={workspace.modelsLoading}
            selectedId={workspace.selectedModelId}
            onSelect={workspace.selectModel}
          />
          <button
            type="button"
            onClick={workspace.explain}
            disabled={!workspace.canSubmit}
            aria-keyshortcuts="Control+Enter Meta+Enter"
            className="ml-auto rounded-panel bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg disabled:opacity-50"
          >
            Explain
          </button>
        </div>
        {workspace.modelNotice ? (
          <div className="px-3 pt-2">
            <Notice tone="info" onDismiss={workspace.dismissModelNotice}>
              {workspace.modelNotice}
            </Notice>
          </div>
        ) : null}
        <div className="min-h-[16rem] flex-1">
          <CodeEditor
            value={workspace.code}
            language={workspace.editorLanguage}
            ariaLabel="Code editor. Press Control+Enter or Command+Enter to explain."
            markers={markers}
            highlightRanges={highlightRanges}
            onChange={workspace.setCode}
            onSubmit={workspace.explain}
            onPositionChange={onPositionChange}
          />
        </div>
        <OutlineList analysis={workspace.analysis} />
      </div>
    </Panel>
  );
}

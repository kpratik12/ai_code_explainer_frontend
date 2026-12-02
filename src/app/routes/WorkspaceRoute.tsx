import type { ReactNode } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useMatch } from "react-router-dom";

import { PanelErrorFallback } from "@/components/ui/PanelErrorFallback";
import { WorkspaceLayout } from "@/components/ui/WorkspaceLayout";
import { flags } from "@/config/flags";
import { EditorPanel, ExplanationPanel, WorkspaceProvider } from "@/features/explain";
import { HighlightProvider } from "@/features/highlight";
import { HistoryPanel } from "@/features/history";
import { AppHeader } from "@/app/AppHeader";

function guarded(content: ReactNode): ReactNode {
  return <ErrorBoundary FallbackComponent={PanelErrorFallback}>{content}</ErrorBoundary>;
}

/** Lazy route module for `/` and `/e/:id`: the three-panel workspace. */
export default function WorkspaceRoute() {
  // This layout route stays mounted; read the child route's :id from the URL.
  const id = useMatch("/e/:id")?.params.id;
  return (
    <WorkspaceProvider resultId={id}>
      <HighlightProvider scope={id ?? "new"}>
        <WorkspaceLayout
          header={<AppHeader />}
          editor={{ label: "Editor", content: guarded(<EditorPanel />) }}
          explanation={{ label: "Explanation", content: guarded(<ExplanationPanel />) }}
          history={
            flags.history
              ? { label: "History", content: guarded(<HistoryPanel currentId={id} />) }
              : undefined
          }
        />
      </HighlightProvider>
    </WorkspaceProvider>
  );
}

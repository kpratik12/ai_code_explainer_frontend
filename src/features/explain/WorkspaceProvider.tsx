import type { ReactNode } from "react";

import { useWorkspaceState } from "./useWorkspaceState";
import { WorkspaceContext } from "./workspaceContext";

type Props = { resultId: string | undefined; children: ReactNode };

/** Provides the workspace (editor text, model choice, explain state) to its panels. */
export function WorkspaceProvider({ resultId, children }: Props) {
  const workspace = useWorkspaceState(resultId);
  return <WorkspaceContext.Provider value={workspace}>{children}</WorkspaceContext.Provider>;
}

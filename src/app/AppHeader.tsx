import { SECONDARY_BUTTON } from "@/components/ui/buttonStyles";
import { useWorkspace } from "@/features/explain";

/** Title bar with a "New snippet" action. */
export function AppHeader() {
  const { startNew, resultId } = useWorkspace();
  return (
    <header className="flex items-center gap-3">
      <h1 className="text-lg font-semibold">Code Explainer</h1>
      {resultId !== undefined ? (
        <button type="button" onClick={startNew} className={SECONDARY_BUTTON}>
          <span aria-hidden="true">＋</span>
          New snippet
        </button>
      ) : null}
    </header>
  );
}

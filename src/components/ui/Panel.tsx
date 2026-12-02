import type { ReactNode } from "react";

type Props = {
  titleId: string;
  title: string;
  actions?: ReactNode;
  children: ReactNode;
  hideTitle?: boolean;
};

/** A titled workspace panel (a labelled region). */
export function Panel({ titleId, title, actions, children, hideTitle = false }: Props) {
  return (
    <section
      aria-labelledby={titleId}
      className="flex h-full min-h-0 flex-col rounded-panel border border-border bg-surface"
    >
      <header className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
        <h2 id={titleId} className={hideTitle ? "sr-only" : "text-sm font-semibold"}>
          {title}
        </h2>
        {actions}
      </header>
      {/* `relative` makes this the containing block, so absolutely positioned descendants
          (e.g. `sr-only` labels) are clipped here instead of stretching the page. */}
      <div className="relative min-h-0 flex-1 overflow-auto">{children}</div>
    </section>
  );
}

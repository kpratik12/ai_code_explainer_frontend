import { useId } from "react";

import { parseInlineCode } from "@/lib/inlineCode";

type Props = { title: string; items: readonly string[]; emptyText: string };

/** A titled list of model-written text. Plain text plus inline code only, never HTML. */
export function TextList({ title, items, emptyText }: Props) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId}>
      <h3 id={titleId} className="text-sm font-semibold">
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="mt-1 text-sm text-fg-muted">{emptyText}</p>
      ) : (
        <ul className="mt-1 list-disc pl-5 text-sm">
          {items.map((item) => (
            <li key={item}>
              {parseInlineCode(item).map((part) =>
                part.kind === "code" ? (
                  <code
                    key={part.start}
                    className="rounded bg-surface-muted px-1 font-mono text-[0.9em] wrap-anywhere"
                  >
                    {part.value}
                  </code>
                ) : (
                  <span key={part.start}>{part.value}</span>
                ),
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

type Props = { lines?: number; label: string };

const DEFAULT_LINES = 3;

/** Loading placeholder with an accessible label. */
export function Skeleton({ lines = DEFAULT_LINES, label }: Props) {
  return (
    <div role="status" aria-label={label} className="flex flex-col gap-2 p-3">
      {Array.from({ length: lines }, (_, line) => (
        <div
          key={`line-${String(line)}`}
          className="h-3 animate-pulse rounded bg-surface-muted"
          style={{ width: `${String(90 - line * 15)}%` }}
        />
      ))}
    </div>
  );
}

import type { ReactNode } from "react";

type Tone = "info" | "warning" | "danger";

const TONES: Record<Tone, string> = {
  info: "border-border bg-surface-muted text-fg",
  warning: "border-warning bg-warning-bg text-warning",
  danger: "border-danger bg-danger-bg text-danger",
};

const ICONS: Record<Tone, string> = { info: "ℹ", warning: "⚠", danger: "✖" };

type Props = { tone?: Tone; title?: string; children: ReactNode; onDismiss?: () => void };

/** Inline banner. Uses an icon and text, never color alone. */
export function Notice({ tone = "info", title, children, onDismiss }: Props) {
  return (
    <div className={`flex gap-2 rounded-panel border px-3 py-2 text-sm ${TONES[tone]}`}>
      <span aria-hidden="true">{ICONS[tone]}</span>
      <div className="flex-1">
        {title ? <p className="font-medium">{title}</p> : null}
        <div>{children}</div>
      </div>
      {onDismiss ? (
        <button type="button" onClick={onDismiss} aria-label="Dismiss" className="px-1">
          ×
        </button>
      ) : null}
    </div>
  );
}

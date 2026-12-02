import type { ReactNode } from "react";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-surface-muted text-fg",
  accent: "bg-accent text-accent-fg",
  success: "bg-surface-muted text-success",
  warning: "bg-warning-bg text-warning",
  danger: "bg-danger-bg text-danger",
};

type Props = { tone?: BadgeTone; children: ReactNode; title?: string };

/** Small inline label. */
export function Badge({ tone = "neutral", children, title }: Props) {
  return (
    <span
      title={title}
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}

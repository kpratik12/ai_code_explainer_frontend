/** Local time as "14:05" (24h or 12h per the user's locale). */
export function formatClockTime(iso: string, locale?: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
}

/** Short local date-time for history rows. */
export function formatDateTime(iso: string, locale?: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleString(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "1 second" / "12 seconds". */
export function formatSeconds(seconds: number): string {
  return `${seconds} second${seconds === 1 ? "" : "s"}`;
}

const SEGMENT_KIND_LABELS: Record<string, string> = {
  import: "Import",
  function: "Function",
  class: "Class",
  method: "Method",
  loop: "Loop",
  conditional: "Conditional",
  try: "Try block",
  with: "With block",
  assignment: "Assignment",
  return: "Return",
  call: "Call",
};

/** Human label for a segment kind. */
export function segmentKindLabel(kind: string): string {
  return SEGMENT_KIND_LABELS[kind] ?? kind;
}

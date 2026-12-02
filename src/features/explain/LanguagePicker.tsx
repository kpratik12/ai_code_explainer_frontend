import { useId } from "react";

import type { LanguageChoice } from "./workspaceContext";

type Props = {
  value: LanguageChoice;
  detected: string | undefined;
  onChange: (value: LanguageChoice) => void;
};

const LANGUAGE_LABELS: Record<string, string> = { python: "Python", javascript: "JavaScript" };

function isLanguageChoice(value: string): value is LanguageChoice {
  return value === "auto" || value === "python" || value === "javascript";
}

/** Auto-detect, Python or JavaScript. */
export function LanguagePicker({ value, detected, onChange }: Props) {
  const id = useId();
  const autoLabel =
    detected !== undefined ? `Auto (${LANGUAGE_LABELS[detected] ?? detected})` : "Auto-detect";
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        Language
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => {
          if (isLanguageChoice(event.target.value)) onChange(event.target.value);
        }}
        className="rounded-panel border border-border bg-surface px-2 py-1 text-sm"
      >
        <option value="auto">{autoLabel}</option>
        <option value="python">Python</option>
        <option value="javascript">JavaScript</option>
      </select>
    </div>
  );
}

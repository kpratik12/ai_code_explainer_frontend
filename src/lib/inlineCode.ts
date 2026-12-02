/** A piece of explanation text: plain text or an inline-code span, with its start offset. */
export type TextPart = { kind: "text" | "code"; value: string; start: number };

/**
 * Split text on backtick-delimited inline code. Nothing is ever interpreted as HTML or
 * Markdown beyond single-backtick code spans; unmatched backticks stay literal.
 */
export function parseInlineCode(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let buffer = "";
  let bufferStart = 0;
  let index = 0;
  while (index < text.length) {
    const open = text.indexOf("`", index);
    const close = open === -1 ? -1 : text.indexOf("`", open + 1);
    if (open === -1 || close === -1 || close === open + 1) {
      buffer += text.slice(index);
      break;
    }
    buffer += text.slice(index, open);
    if (buffer) {
      parts.push({ kind: "text", value: buffer, start: bufferStart });
      buffer = "";
    }
    parts.push({ kind: "code", value: text.slice(open + 1, close), start: open });
    index = close + 1;
    bufferStart = index;
  }
  if (buffer) {
    parts.push({ kind: "text", value: buffer, start: bufferStart });
  }
  return parts;
}

/** Last part of a dotted name: `self.items.append` → `append`. */
export function lastNamePart(name: string): string {
  const parts = name.split(".");
  return parts[parts.length - 1] ?? name;
}

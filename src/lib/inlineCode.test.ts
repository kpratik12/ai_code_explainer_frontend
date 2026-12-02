import { lastNamePart, parseInlineCode } from "@/lib/inlineCode";

describe("parseInlineCode", () => {
  it("splits text and inline code with offsets", () => {
    expect(parseInlineCode("Calls `sum` on `values`.")).toEqual([
      { kind: "text", value: "Calls ", start: 0 },
      { kind: "code", value: "sum", start: 6 },
      { kind: "text", value: " on ", start: 11 },
      { kind: "code", value: "values", start: 15 },
      { kind: "text", value: ".", start: 23 },
    ]);
  });

  it("keeps unmatched or empty backticks literal", () => {
    expect(parseInlineCode("a ` b")).toEqual([{ kind: "text", value: "a ` b", start: 0 }]);
    expect(parseInlineCode("x `` y")).toEqual([{ kind: "text", value: "x `` y", start: 0 }]);
  });

  it("never interprets HTML", () => {
    const parts = parseInlineCode('<img src=x onerror="alert(1)"> `<b>`');

    expect(parts[0]).toEqual({ kind: "text", value: '<img src=x onerror="alert(1)"> ', start: 0 });
    expect(parts[1]).toEqual({ kind: "code", value: "<b>", start: 31 });
  });

  it("returns the last part of dotted names", () => {
    expect(lastNamePart("self.items.append")).toBe("append");
    expect(lastNamePart("total")).toBe("total");
  });
});

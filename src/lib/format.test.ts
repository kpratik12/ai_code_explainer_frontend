import { formatClockTime, formatDateTime, formatSeconds, segmentKindLabel } from "@/lib/format";

describe("format", () => {
  it("formats clock times and date-times, and ignores invalid input", () => {
    expect(formatClockTime("2026-01-15T14:05:00Z", "en-GB")).toMatch(/\d{2}:\d{2}/);
    expect(formatDateTime("2026-01-15T14:05:00Z", "en-GB")).toContain("Jan");
    expect(formatClockTime("nope")).toBe("");
    expect(formatDateTime("nope")).toBe("");
  });

  it("pluralises seconds", () => {
    expect(formatSeconds(1)).toBe("1 second");
    expect(formatSeconds(12)).toBe("12 seconds");
  });

  it("labels segment kinds and passes unknown kinds through", () => {
    expect(segmentKindLabel("conditional")).toBe("Conditional");
    expect(segmentKindLabel("mystery")).toBe("mystery");
  });
});

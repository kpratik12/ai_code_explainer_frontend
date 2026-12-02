import axe from "axe-core";

/** Fail the test if axe finds WCAG A/AA violations inside `container`. */
export async function expectNoAxeViolations(container: Element): Promise<void> {
  const results = await axe.run(container, {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] },
    // jsdom has no layout engine, so color contrast cannot be computed here.
    rules: { "color-contrast": { enabled: false } },
  });
  const summary = results.violations.map((violation) => `${violation.id}: ${violation.help}`);
  expect(summary).toEqual([]);
}

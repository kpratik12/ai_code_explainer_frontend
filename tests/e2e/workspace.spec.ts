import { expect, test, type Page } from "@playwright/test";

import { CODE, explanation, mockApi, problemBody } from "./api";

async function typeIntoEditor(page: Page, code: string) {
  const editor = page.locator(".monaco-editor").first();
  await expect(editor).toBeVisible();
  await editor.click();
  await page.keyboard.insertText(code);
}

const highlights = (page: Page) => page.locator(".monaco-editor .ce-segment-highlight");

test("paste → explain → hovering a sentence highlights the code", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");

  await typeIntoEditor(page, CODE);
  await page.keyboard.press("Control+Enter");

  await expect(page).toHaveURL(/\/e\/exp_1$/);
  const explanationRegion = page.getByRole("region", { name: "Explanation" });
  await expect(explanationRegion.getByText("adds up the numbers in")).toBeVisible();
  await expect(highlights(page)).toHaveCount(0);
  await explanationRegion
    .getByRole("button", { name: "Highlight the code for sentence 1" })
    .hover();
  await expect(highlights(page).first()).toBeVisible();
});

test("switch model → explain → the model chip matches", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");

  await page.getByLabel("Model").selectOption("test/model-b");
  await typeIntoEditor(page, CODE);
  await page.getByRole("button", { name: "Explain" }).click();

  const explanationRegion = page.getByRole("region", { name: "Explanation" });
  await expect(explanationRegion.getByText(/^Model:\s*Model B$/)).toBeVisible();
});

test("re-explain with another model opens the new result", async ({ page }) => {
  await mockApi(page);
  await page.goto("/e/exp_first");

  const explanationRegion = page.getByRole("region", { name: "Explanation" });
  await explanationRegion.getByRole("button", { name: "Re-explain with…" }).click();
  await explanationRegion.getByRole("button", { name: "Model B" }).click();

  await expect(page).toHaveURL(/\/e\/exp_1$/);
  await expect(explanationRegion.getByText(/^Model:\s*Model B$/)).toBeVisible();
});

test("shows the fallback notice when another model answered", async ({ page }) => {
  await mockApi(page, {
    explain: () => ({
      status: 200,
      body: explanation("exp_fb", {
        model: "test/model-b",
        requested_model: "test/model-a",
        fallback_used: true,
      }),
    }),
  });
  await page.goto("/");

  await typeIntoEditor(page, CODE);
  await page.getByRole("button", { name: "Explain" }).click();

  await expect(
    page.getByText("Answered by Model B because Model A was unavailable."),
  ).toBeVisible();
});

test("reopens a past explanation from history", async ({ page }) => {
  await mockApi(page, {
    history: [
      {
        id: "exp_old",
        created_at: "2026-01-15T12:00:00Z",
        language: "python",
        status: "ok",
        model: "test/model-b",
        requested_model: "test/model-b",
        fallback_used: false,
        preview: "def total(values):",
        summary: "Old explanation summary.",
      },
    ],
    details: {
      exp_old: explanation("exp_old", { model: "test/model-b", requested_model: "test/model-b" }),
    },
  });
  await page.goto("/");

  const history = page.getByRole("region", { name: "History" });
  await history.getByRole("link", { name: /Old explanation summary/ }).click();

  await expect(page).toHaveURL(/\/e\/exp_old$/);
  await expect(page.locator(".monaco-editor").getByText("def total(values):")).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Explanation" }).getByText(/^Model:\s*Model B$/),
  ).toBeVisible();
});

test("degraded mode shows the code structure only", async ({ page }) => {
  await mockApi(page, {
    explain: () => ({
      status: 200,
      body: explanation(
        "exp_deg",
        { model: null },
        { status: "degraded", degraded_reason: "llm_unavailable", sentences: [], confidence: null },
      ),
    }),
  });
  await page.goto("/");

  await typeIntoEditor(page, CODE);
  await page.getByRole("button", { name: "Explain" }).click();

  await expect(page.getByText("AI explanation unavailable", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Code structure" })).toBeVisible();
});

test("rate-limited requests show a Retry-After countdown", async ({ page }) => {
  await mockApi(page, {
    explain: () => ({
      status: 429,
      body: problemBody(429, "rate-limited", "Too many requests."),
      headers: { "Retry-After": "30" },
    }),
  });
  await page.goto("/");

  await typeIntoEditor(page, CODE);
  await page.getByRole("button", { name: "Explain" }).click();

  await expect(page.getByText("Too many requests", { exact: true })).toBeVisible();
  await expect(page.getByText(/You can try again in \d+ seconds?\./)).toBeVisible();
});

const HISTORY_ROWS = 40;
const LONG_IDENTIFIER = `\`${"very_long_identifier_".repeat(8)}\``;

test("long history and explanations stay inside the viewport", async ({ page }) => {
  await mockApi(page, {
    history: Array.from({ length: HISTORY_ROWS }, (_, index) => ({
      id: `exp_h${String(index)}`,
      created_at: "2026-01-15T12:00:00Z",
      language: "python",
      status: "ok",
      model: "test/model-b",
      requested_model: "test/model-b",
      fallback_used: false,
      preview: "def total(values):",
      summary: "A past explanation.",
    })),
    details: {
      exp_long: explanation(
        "exp_long",
        {},
        {
          sentences: [
            { text: `It uses ${LONG_IDENTIFIER}.`, segment_ids: ["seg_1"], identifiers: [] },
          ],
        },
      ),
    },
  });
  await page.goto("/e/exp_long");

  const history = page.getByRole("region", { name: "History" });
  await expect(history.getByRole("link")).toHaveCount(HISTORY_ROWS);
  const explanationRegion = page.getByRole("region", { name: "Explanation" });
  await expect(explanationRegion.getByText(/very_long_identifier_/)).toBeVisible();

  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return { x: doc.scrollWidth - window.innerWidth, y: doc.scrollHeight - window.innerHeight };
  });
  expect(overflow).toEqual({ x: 0, y: 0 });
  const panel = await explanationRegion.boundingBox();
  const code = await explanationRegion.getByText(/very_long_identifier_/).boundingBox();
  expect(panel).not.toBeNull();
  expect(code).not.toBeNull();
  if (panel && code) expect(code.x + code.width).toBeLessThanOrEqual(panel.x + panel.width);
});

test("optimize opens a diff modal with the flag on", async ({ page }) => {
  await mockApi(page);
  await page.goto("/e/exp_first");

  const explanationRegion = page.getByRole("region", { name: "Explanation" });
  const optimizeButton = explanationRegion.getByRole("button", { name: "Optimize" });
  await optimizeButton.click();

  const dialog = page.getByRole("dialog", { name: "AI-optimized version" });
  await expect(dialog.getByText("AI suggestion — not verified")).toBeVisible();
  await expect(dialog.locator(".monaco-diff-editor")).toBeVisible();
  await expect(dialog.locator(".monaco-diff-editor .editor.modified")).toContainText(
    "return sum(values)",
  );
  await expect(dialog.getByText("directly.")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(optimizeButton).toBeFocused();
});

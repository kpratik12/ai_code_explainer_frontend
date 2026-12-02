import { act, screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";

import type { ExplainRequest } from "@/api/client";
import { expectNoAxeViolations } from "@/test/axe";
import { CODE, makeExplanation } from "@/test/fixtures";
import { API, problem } from "@/test/msw/handlers";
import { server } from "@/test/msw/server";
import { renderWorkspace } from "@/test/render";

function respondWith(explanation: ReturnType<typeof makeExplanation>) {
  server.use(
    http.get(`${API}/api/v1/explanations/:id`, () => HttpResponse.json(explanation)),
    http.post(`${API}/api/v1/explanations`, () => HttpResponse.json(explanation)),
  );
}

function highlightedRanges(): unknown[] {
  return JSON.parse(screen.getByTestId("editor-highlights").textContent) as unknown[];
}

async function typeCode(user: ReturnType<typeof renderWorkspace>["user"], code: string) {
  const editor = await screen.findByLabelText(/Code editor/);
  await user.click(editor);
  await user.clear(editor);
  await user.type(
    editor,
    code.replace(/[{[]/g, (char) => char + char),
  );
}

async function findInExplanation(text: RegExp | string) {
  return waitFor(() => within(screen.getByRole("region", { name: "Explanation" })).getByText(text));
}

describe("ExplanationPanel", () => {
  it("shows the empty state with the keyboard shortcut", async () => {
    const { container } = renderWorkspace();

    expect(await screen.findByText(/Paste Python or JavaScript code/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Explain" })).toBeDisabled();
    await expectNoAxeViolations(container);
  });

  it("explains code on Ctrl+Enter, shows loading, then the result at /e/:id", async () => {
    let release: () => void = () => undefined;
    server.use(
      http.post(`${API}/api/v1/explanations`, async () => {
        await new Promise<void>((resolve) => {
          release = resolve;
        });
        return HttpResponse.json(makeExplanation());
      }),
    );
    const { user, router, container } = renderWorkspace();

    await typeCode(user, "x = 1");
    await user.keyboard("{Control>}{Enter}{/Control}");
    expect(await screen.findByRole("status", { name: "Loading explanation" })).toBeInTheDocument();
    act(() => {
      release();
    });

    expect(await findInExplanation(/adds up the numbers in/)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/e/exp_01TEST");
    expect(await findInExplanation("Explanation ready.")).toBeInTheDocument();
    expect(screen.getByText("High confidence")).toBeInTheDocument();
    expect(screen.getByText("Assumptions")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("highlights code when a sentence is hovered or focused, and clears on leave", async () => {
    const { user } = renderWorkspace("/e/exp_01TEST");
    const sentence = await screen.findByRole("button", {
      name: "Highlight the code for sentence 1",
    });

    await user.hover(sentence);
    expect(highlightedRanges()).toHaveLength(2);
    await user.unhover(sentence);
    expect(highlightedRanges()).toHaveLength(0);
    sentence.focus();
    await waitFor(() => {
      expect(highlightedRanges()).toHaveLength(2);
    });
  });

  it("highlights one segment from its chip and from an identifier", async () => {
    const { user } = renderWorkspace("/e/exp_01TEST");
    const [chip] = await screen.findAllByRole("button", { name: /Return · line 3/ });
    if (chip === undefined) throw new Error("missing chip");

    await user.hover(chip);
    expect(highlightedRanges()).toEqual([
      { startLineNumber: 3, startColumn: 5, endLineNumber: 3, endColumn: 18 },
    ]);
    expect(chip).toHaveAttribute("aria-pressed", "true");
    await user.unhover(chip);
    await user.hover(screen.getByRole("button", { name: "Highlight total in the code" }));
    expect(highlightedRanges()).toHaveLength(1);
  });

  it("highlights the sentence for the code under the editor caret", async () => {
    const { user } = renderWorkspace("/e/exp_01TEST");
    await findInExplanation(/adds up the numbers in/);

    await user.click(screen.getByRole("button", { name: "Simulate caret on line 2" }));
    const article = screen.getByRole("article", { name: "Explanation" });
    const items = within(article).getAllByRole("listitem");
    expect(within(items[0] ?? article).getByText("Highlighted:")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Simulate caret outside code" }));
    expect(screen.queryByText("Highlighted:")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Simulate caret on line 2" }));
    await user.click(screen.getByRole("button", { name: "Simulate caret leaving" }));
    expect(screen.queryByText("Highlighted:")).not.toBeInTheDocument();
  });

  it("stops highlighting once the code is edited", async () => {
    const { user } = renderWorkspace("/e/exp_01TEST");
    await findInExplanation(/adds up the numbers in/);

    await user.type(screen.getByLabelText(/Code editor/), "# changed");

    expect(screen.getByText(/The code changed since this explanation/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /sentence 1/ })).not.toBeInTheDocument();
  });

  it("renders degraded results with the code structure only", async () => {
    respondWith(
      makeExplanation({
        status: "degraded",
        degraded_reason: "llm_unavailable",
        sentences: [],
        confidence: null,
        meta: { ...makeExplanation().meta, model: null },
      }),
    );
    const { container } = renderWorkspace("/e/exp_01TEST");

    expect(await screen.findByText("AI explanation unavailable")).toBeInTheDocument();
    expect(screen.getByText(/busy or rate-limited/)).toBeInTheDocument();
    expect(screen.getByText("Code structure")).toBeInTheDocument();
    expect(screen.getAllByText("AST only").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /Function total · lines 1–3/ })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("flags low-confidence results", async () => {
    respondWith(
      makeExplanation({ status: "low_confidence", confidence: "low", assumptions: ["Pure"] }),
    );
    renderWorkspace("/e/exp_01TEST");

    expect(await screen.findByText("Low confidence", { selector: "p" })).toBeInTheDocument();
    expect(screen.getByText(/Low confidence/, { selector: "span" })).toBeInTheDocument();
    expect(screen.getByText("Pure")).toBeInTheDocument();
  });

  it("mentions redacted secrets", async () => {
    respondWith(makeExplanation({ meta: { ...makeExplanation().meta, redactions: 2 } }));
    renderWorkspace("/e/exp_01TEST");

    expect(await screen.findByText(/2 secrets were redacted/)).toBeInTheDocument();
  });

  it("never renders LLM text as HTML", async () => {
    respondWith(
      makeExplanation({
        sentences: [
          {
            text: '<img src=x onerror="alert(1)"> uses `<b>bold</b>`',
            segment_ids: ["seg_1"],
            identifiers: [],
          },
          { text: "Second.", segment_ids: ["seg_3"], identifiers: [] },
        ],
      }),
    );
    const { container } = renderWorkspace("/e/exp_01TEST");

    expect(await screen.findByText(/<img src=x onerror/)).toBeInTheDocument();
    expect(screen.getByText("<b>bold</b>", { selector: "code" })).toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("b")).toBeNull();
  });

  it("shows syntax errors as an actionable message with the trace ID", async () => {
    server.use(
      http.post(`${API}/api/v1/explanations`, () =>
        problem(422, "code-syntax-error", "The code has syntax errors."),
      ),
    );
    const { user } = renderWorkspace();

    await typeCode(user, "def broken(:");
    await user.click(screen.getByRole("button", { name: "Explain" }));

    expect(await screen.findByText("Fix the syntax errors first")).toBeInTheDocument();
    expect(screen.getByText("trace-123")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(screen.getByText(/Explanation failed/)).toBeInTheDocument();
  });

  it.each([
    [413, "input-too-large", "Code is too large"],
    [400, "language-undetected", "Request needs a change"],
    [404, "not-found", "Explanation not found"],
  ])("maps HTTP %i to a short message", async (status, type, title) => {
    server.use(http.post(`${API}/api/v1/explanations`, () => problem(status, type, "Detail.")));
    const { user } = renderWorkspace();

    await typeCode(user, "x = 1");
    await user.click(screen.getByRole("button", { name: "Explain" }));

    expect(await screen.findByText(title)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });

  it("offers a retry after server errors", async () => {
    let calls = 0;
    server.use(
      http.post(`${API}/api/v1/explanations`, () => {
        calls += 1;
        return calls === 1
          ? problem(500, "internal-error", "An unexpected error occurred.")
          : HttpResponse.json(makeExplanation());
      }),
    );
    const { user } = renderWorkspace();

    await typeCode(user, "x = 1");
    await user.click(screen.getByRole("button", { name: "Explain" }));
    await user.click(await screen.findByRole("button", { name: "Try again" }));

    expect(await findInExplanation(/adds up the numbers in/)).toBeInTheDocument();
  });

  it("shows a Retry-After countdown when rate-limited", async () => {
    server.use(
      http.post(`${API}/api/v1/explanations`, () =>
        problem(429, "rate-limited", "Too many requests.", { "Retry-After": "2" }),
      ),
    );
    const { user } = renderWorkspace();
    await typeCode(user, "x = 1");
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      await user.click(screen.getByRole("button", { name: "Explain" }));

      expect(await screen.findByText("You can try again in 2 seconds.")).toBeInTheDocument();
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(screen.getByText("You can try again in 1 second.")).toBeInTheDocument();
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(screen.getByText("You can try again now.")).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("shows a not-found error for an unknown result URL", async () => {
    server.use(
      http.get(`${API}/api/v1/explanations/:id`, () =>
        problem(404, "not-found", "Explanation not found."),
      ),
    );
    renderWorkspace("/e/exp_missing");

    expect(await screen.findByText("Explanation not found", { selector: "p" })).toBeVisible();
  });

  it("sends the chosen language and starts a new snippet", async () => {
    let body: ExplainRequest | undefined;
    server.use(
      http.post(`${API}/api/v1/explanations`, async ({ request }) => {
        body = (await request.json()) as ExplainRequest;
        return HttpResponse.json(makeExplanation({ code: body.code }));
      }),
    );
    const { user, router } = renderWorkspace();

    await user.selectOptions(screen.getByLabelText("Language"), "javascript");
    expect(screen.getByTestId("editor-language")).toHaveTextContent("javascript");
    await typeCode(user, "const a = 1;");
    await user.click(screen.getByRole("button", { name: "Explain" }));
    await findInExplanation(/adds up the numbers in/);
    expect(body).toMatchObject({ code: "const a = 1;", language: "javascript" });

    await user.click(screen.getByRole("button", { name: "New snippet" }));
    expect(router.state.location.pathname).toBe("/");
    expect(screen.getByLabelText(/Code editor/)).toHaveValue("");
  });

  it("loads a stored result's code into the editor", async () => {
    renderWorkspace("/e/exp_01TEST");

    await waitFor(() => {
      expect(screen.getByLabelText(/Code editor/)).toHaveValue(CODE);
    });
  });
});

import { screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";

import type { OptimizeRequest } from "@/api/client";
import { expectNoAxeViolations } from "@/test/axe";
import { CODE, makeOptimization } from "@/test/fixtures";
import { API, problem } from "@/test/msw/handlers";
import { server } from "@/test/msw/server";
import { renderWorkspace } from "@/test/render";

const flagState = vi.hoisted(() => ({ optimize: true }));

vi.mock("@/config/flags", () => ({
  flags: {
    history: true,
    get optimize() {
      return flagState.optimize;
    },
  },
}));

const RESULT_PATH = "/e/exp_01TEST";

function respondWith(response: () => Response) {
  server.use(http.post(`${API}/api/v1/explanations/:id/optimize`, response));
}

async function openOptimize() {
  const rendered = renderWorkspace(RESULT_PATH);
  const explanation = await screen.findByRole("region", { name: "Explanation" });
  const button = await within(explanation).findByRole("button", { name: "Optimize" });
  await rendered.user.click(button);
  const dialog = await screen.findByRole("dialog", { name: "AI-optimized version" });
  return { ...rendered, button, dialog };
}

describe("OptimizeButton", () => {
  beforeEach(() => {
    flagState.optimize = true;
  });

  it("is hidden while the flag is off", async () => {
    flagState.optimize = false;
    renderWorkspace(RESULT_PATH);

    const explanation = await screen.findByRole("region", { name: "Explanation" });
    await within(explanation).findByText(/adds up the numbers in/);
    expect(within(explanation).queryByRole("button", { name: "Optimize" })).toBeNull();
  });

  it("shows the suggestion as a diff, labelled as not verified", async () => {
    const { dialog } = await openOptimize();

    expect(within(dialog).getByText("⚠ AI suggestion — not verified")).toBeInTheDocument();
    expect(await within(dialog).findByLabelText("Suggested code")).toHaveTextContent(
      /^def total\(values\): return sum\(values\)$/,
    );
    expect(within(dialog).getByLabelText("Original code")).toHaveTextContent("result = sum");
    expect(within(dialog).getByText(/directly\./)).toBeInTheDocument();
    expect(within(dialog).getByTitle("Answered by test/model-a")).toHaveTextContent(
      "Model: Model A",
    );
    expect(within(dialog).getByText("High confidence")).toBeInTheDocument();
    await expectNoAxeViolations(dialog);
  });

  it("sends the selected model and never the code", async () => {
    let body: OptimizeRequest | undefined;
    server.use(
      http.post(`${API}/api/v1/explanations/:id/optimize`, async ({ request }) => {
        body = (await request.json()) as OptimizeRequest;
        return HttpResponse.json(makeOptimization());
      }),
    );
    const { user } = renderWorkspace(RESULT_PATH);
    const select = await screen.findByLabelText("Model");
    await waitFor(() => {
      expect(select).toBeEnabled();
    });
    await user.selectOptions(select, "test/model-b");
    await user.click(await screen.findByRole("button", { name: "Optimize" }));

    await waitFor(() => {
      expect(body).toEqual({ model: "test/model-b" });
    });
  });

  it("closes on Escape and returns focus to the Optimize button", async () => {
    const { user, button } = await openOptimize();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(button).toHaveFocus();
  });

  it("keeps keyboard focus inside the dialog", async () => {
    const { user, dialog } = await openOptimize();
    const close = within(dialog).getByRole("button", { name: "Close" });

    close.focus();
    await user.tab();
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it("explains a degraded answer and shows no code", async () => {
    respondWith(() =>
      HttpResponse.json(
        makeOptimization({
          status: "degraded",
          degraded_reason: "invalid_output",
          optimized_code: null,
          changes: [],
          confidence: null,
          meta: { ...makeOptimization().meta, model: null },
        }),
      ),
    );
    const { dialog } = await openOptimize();

    expect(await within(dialog).findByText("Optimization unavailable")).toBeInTheDocument();
    expect(within(dialog).getByText(/did not pass the checks/)).toBeInTheDocument();
    expect(within(dialog).queryByTestId("diff-editor")).toBeNull();
  });

  it("warns about low confidence and fallback answers", async () => {
    respondWith(() =>
      HttpResponse.json(
        makeOptimization({
          status: "low_confidence",
          confidence: "low",
          meta: {
            ...makeOptimization().meta,
            model: "test/model-b",
            requested_model: "test/model-a",
            fallback_used: true,
          },
        }),
      ),
    );
    const { dialog } = await openOptimize();

    expect(await within(dialog).findByText("Low confidence")).toBeInTheDocument();
    expect(
      within(dialog).getByText(/Answered by Model B because Model A was unavailable/),
    ).toBeInTheDocument();
  });

  it("says when no changes were suggested", async () => {
    respondWith(() => HttpResponse.json(makeOptimization({ optimized_code: CODE, changes: [] })));
    const { dialog } = await openOptimize();

    expect(await within(dialog).findByText(/No changes suggested/)).toBeInTheDocument();
  });

  it("shows a server error with its trace ID and retries", async () => {
    respondWith(() => problem(500, "internal-error", "An unexpected error occurred."));
    const { user, dialog } = await openOptimize();

    expect(await within(dialog).findByText("Something went wrong")).toBeInTheDocument();
    expect(within(dialog).getByText("trace-123")).toBeInTheDocument();
    respondWith(() => HttpResponse.json(makeOptimization()));
    await user.click(within(dialog).getByRole("button", { name: "Try again" }));
    expect(await within(dialog).findByLabelText("Suggested code")).toBeInTheDocument();
  });

  it("shows the Retry-After countdown when rate-limited", async () => {
    respondWith(() => problem(429, "rate-limited", "Too many requests.", { "Retry-After": "30" }));
    const { dialog } = await openOptimize();

    expect(await within(dialog).findByText("Too many requests")).toBeInTheDocument();
    expect(within(dialog).getByText("You can try again in 30 seconds.")).toBeInTheDocument();
  });

  it("explains a 404 while the backend feature is off", async () => {
    respondWith(() => problem(404, "not-found", "Optimization is not available."));
    const { dialog } = await openOptimize();

    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Optimization is not available",
    );
    expect(within(dialog).queryByRole("button", { name: "Try again" })).toBeNull();
  });
});

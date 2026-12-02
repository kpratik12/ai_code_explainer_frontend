import { screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";

import type { ExplainRequest } from "@/api/client";
import { MODEL_STORAGE_KEY } from "@/features/model-picker";
import { makeExplanation } from "@/test/fixtures";
import { API, problem } from "@/test/msw/handlers";
import { server } from "@/test/msw/server";
import { renderWorkspace } from "@/test/render";

function captureExplainBodies(): ExplainRequest[] {
  const bodies: ExplainRequest[] = [];
  server.use(
    http.post(`${API}/api/v1/explanations`, async ({ request }) => {
      const body = (await request.json()) as ExplainRequest;
      bodies.push(body);
      const model = body.model ?? "test/model-a";
      return HttpResponse.json(
        makeExplanation({
          id: `exp_${String(bodies.length)}`,
          meta: { ...makeExplanation().meta, model, requested_model: model },
        }),
      );
    }),
  );
  return bodies;
}

async function modelSelect() {
  const select = await screen.findByLabelText("Model");
  await waitFor(() => {
    expect(select).toBeEnabled();
  });
  return select as HTMLSelectElement;
}

describe("ModelPicker", () => {
  it("renders the options from GET /models with the default selected", async () => {
    renderWorkspace();

    const select = await modelSelect();
    const options = within(select)
      .getAllByRole("option")
      .map((option) => option.textContent);

    expect(options).toEqual([
      "Model A",
      "Model B",
      "Model Preview (Preview)",
      expect.stringMatching(/^Model Limited — Rate-limited until \d{1,2}:\d{2}/) as unknown,
    ]);
    expect(select.value).toBe("test/model-a");
  });

  it("disables unavailable models and badges preview models", async () => {
    const { user } = renderWorkspace();
    const select = await modelSelect();

    expect(within(select).getByRole("option", { name: /Model Limited/ })).toBeDisabled();
    await user.selectOptions(select, "test/model-preview");

    expect(within(select.parentElement ?? select).getByText("Preview")).toBeInTheDocument();
  });

  it("falls back to the default and tells the user when the saved model is gone", async () => {
    window.localStorage.setItem(MODEL_STORAGE_KEY, JSON.stringify("test/removed"));
    const { user } = renderWorkspace();

    const select = await modelSelect();

    expect(select.value).toBe("test/model-a");
    expect(screen.getByText(/saved model “test\/removed” isn't available/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText(/isn't available/)).not.toBeInTheDocument();
  });

  it("falls back when the saved model is currently unavailable", async () => {
    window.localStorage.setItem(MODEL_STORAGE_KEY, JSON.stringify("test/model-limited"));
    renderWorkspace();

    expect((await modelSelect()).value).toBe("test/model-a");
    expect(screen.getByText(/“Model Limited” isn't available/)).toBeInTheDocument();
  });

  it("is keyboard reachable, saves the choice and sends it as `model`", async () => {
    const bodies = captureExplainBodies();
    const { user } = renderWorkspace();
    const select = await modelSelect();

    await user.click(screen.getByLabelText(/Code editor/));
    await user.keyboard("x = 1");
    select.focus();
    await user.selectOptions(select, "test/model-b");
    expect(bodies).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Explain" }));

    await waitFor(() => {
      expect(bodies).toHaveLength(1);
    });
    expect(bodies[0]?.model).toBe("test/model-b");
    expect(window.localStorage.getItem(MODEL_STORAGE_KEY)).toBe('"test/model-b"');
    expect(await screen.findByText("Model B", { selector: "span" })).toBeInTheDocument();
  });

  it("restores a saved, available model", async () => {
    window.localStorage.setItem(MODEL_STORAGE_KEY, JSON.stringify("test/model-b"));
    renderWorkspace();

    expect((await modelSelect()).value).toBe("test/model-b");
  });

  it("disables the picker and omits `model` when models cannot be loaded", async () => {
    server.use(
      http.get(`${API}/api/v1/models`, () => problem(503, "service-unavailable", "Down.")),
    );
    const bodies = captureExplainBodies();
    const { user } = renderWorkspace();

    const select = await screen.findByLabelText("Model");
    await screen.findByRole("option", { name: "Models unavailable" });
    expect(select).toBeDisabled();
    await user.click(screen.getByLabelText(/Code editor/));
    await user.keyboard("x = 1");
    await user.click(screen.getByRole("button", { name: "Explain" }));

    await waitFor(() => {
      expect(bodies).toHaveLength(1);
    });
    expect(bodies[0]).not.toHaveProperty("model");
  });

  it("shows the fallback notice when another model answered", async () => {
    server.use(
      http.get(`${API}/api/v1/explanations/:id`, () =>
        HttpResponse.json(
          makeExplanation({
            meta: {
              ...makeExplanation().meta,
              model: "test/model-b",
              requested_model: "test/model-a",
              fallback_used: true,
            },
          }),
        ),
      ),
    );
    renderWorkspace("/e/exp_01TEST");

    expect(
      await screen.findByText("Answered by Model B because Model A was unavailable."),
    ).toBeInTheDocument();
  });

  it("shows the raw ID for a model that is no longer listed", async () => {
    server.use(
      http.get(`${API}/api/v1/explanations/:id`, () =>
        HttpResponse.json(
          makeExplanation({ meta: { ...makeExplanation().meta, model: "test/retired" } }),
        ),
      ),
    );
    renderWorkspace("/e/exp_01TEST");
    await modelSelect();

    expect(await screen.findByText("test/retired")).toBeInTheDocument();
  });

  it("re-explains the same code with another model and opens the new result", async () => {
    const bodies = captureExplainBodies();
    const { user, router } = renderWorkspace("/e/exp_01TEST");
    await modelSelect();

    await user.click(await screen.findByRole("button", { name: "Re-explain with…" }));
    const menu = screen.getByRole("list", { name: "Models" });
    expect(within(menu).queryByRole("button", { name: "Model A" })).not.toBeInTheDocument();
    expect(within(menu).queryByRole("button", { name: "Model Limited" })).not.toBeInTheDocument();
    await user.click(within(menu).getByRole("button", { name: "Model B" }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/e/exp_1");
    });
    expect(bodies[0]).toMatchObject({ model: "test/model-b", language: "python" });
    expect(bodies[0]?.code).toBe(makeExplanation().code);
  });

  it("closes the re-explain menu with Escape and returns focus", async () => {
    const { user } = renderWorkspace("/e/exp_01TEST");
    await modelSelect();
    const toggle = await screen.findByRole("button", { name: "Re-explain with…" });

    await user.click(toggle);
    await user.tab();
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("list", { name: "Models" })).not.toBeInTheDocument();
    expect(toggle).toHaveFocus();
  });
});

import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";

import type { AnalyzeRequest } from "@/api/client";
import { expectNoAxeViolations } from "@/test/axe";
import { makeAnalysis } from "@/test/fixtures";
import { API } from "@/test/msw/handlers";
import { server } from "@/test/msw/server";
import { renderWorkspace } from "@/test/render";

describe("EditorPanel", () => {
  it("debounces /analyze and shows the outline and detected language", async () => {
    const requests: AnalyzeRequest[] = [];
    server.use(
      http.post(`${API}/api/v1/analyze`, async ({ request }) => {
        requests.push((await request.json()) as AnalyzeRequest);
        return HttpResponse.json(makeAnalysis());
      }),
    );
    const { user, container } = renderWorkspace();

    await user.type(await screen.findByLabelText(/Code editor/), "x = 1");

    expect(await screen.findByText("Outline")).toBeInTheDocument();
    expect(requests).toHaveLength(1);
    expect(requests[0]).toEqual({ code: "x = 1", language: null });
    expect(screen.getByRole("option", { name: "Auto (Python)" })).toBeInTheDocument();
    expect(screen.getByText(/Function total · lines 1–3/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("passes syntax errors to the editor as markers", async () => {
    server.use(
      http.post(`${API}/api/v1/analyze`, () =>
        HttpResponse.json(
          makeAnalysis({
            segments: [],
            syntax_errors: [{ line: 1, col: 11, message: "invalid syntax" }],
          }),
        ),
      ),
    );
    const { user } = renderWorkspace();

    await user.type(await screen.findByLabelText(/Code editor/), "def broken(:");

    await waitFor(() => {
      expect(screen.getByTestId("editor-markers")).toHaveTextContent("1:invalid syntax");
    });
    expect(screen.getByText(/1 syntax error/)).toBeInTheDocument();
    expect(screen.getByText("Line 1: invalid syntax")).toBeInTheDocument();
  });

  it("shows a hint before any analysis", () => {
    renderWorkspace();

    expect(screen.getByText("The outline appears as you type.")).toBeInTheDocument();
  });
});

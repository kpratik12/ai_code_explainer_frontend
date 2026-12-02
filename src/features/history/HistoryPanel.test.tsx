import { screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";

import type { HistoryPage } from "@/api/client";
import { expectNoAxeViolations } from "@/test/axe";
import { CODE, makeHistoryItem } from "@/test/fixtures";
import { API, problem } from "@/test/msw/handlers";
import { server } from "@/test/msw/server";
import { renderWorkspace } from "@/test/render";

function historyRegion() {
  return screen.findByRole("region", { name: "History" });
}

describe("HistoryPanel", () => {
  it("lists the session's explanations with the model that answered", async () => {
    server.use(
      http.get(`${API}/api/v1/explanations`, () =>
        HttpResponse.json<HistoryPage>({
          items: [
            makeHistoryItem({ id: "exp_new", model: "test/model-b" }),
            makeHistoryItem({ id: "exp_old", status: "degraded", model: null, summary: null }),
          ],
          next_cursor: null,
        }),
      ),
    );
    const { container } = renderWorkspace();

    const links = await within(await historyRegion()).findAllByRole("link");
    expect(links).toHaveLength(2);
    expect(within(links[0] ?? document.body).getByText("Model B")).toBeInTheDocument();
    expect(within(links[1] ?? document.body).getAllByText(/AST only/).length).toBeGreaterThan(0);
    expect(
      within(links[0] ?? document.body).getByText("total", { selector: "code" }),
    ).toBeVisible();
    expect(links[0]?.textContent).not.toContain("`");
    await expectNoAxeViolations(container);
  });

  it("reopens a past explanation via /e/:id and loads its code", async () => {
    const { user, router } = renderWorkspace();

    await user.click(await within(await historyRegion()).findByRole("link"));

    expect(router.state.location.pathname).toBe("/e/exp_01TEST");
    await waitFor(() => {
      expect(screen.getByLabelText(/Code editor/)).toHaveValue(CODE);
    });
    expect(within(await historyRegion()).getByRole("link")).toHaveAttribute("aria-current", "page");
  });

  it("shows an empty state", async () => {
    server.use(
      http.get(`${API}/api/v1/explanations`, () =>
        HttpResponse.json<HistoryPage>({ items: [], next_cursor: null }),
      ),
    );
    renderWorkspace();

    expect(await screen.findByText("No explanations yet.")).toBeInTheDocument();
  });

  it("shows an error with a retry", async () => {
    let calls = 0;
    server.use(
      http.get(`${API}/api/v1/explanations`, () => {
        calls += 1;
        return calls === 1
          ? problem(404, "not-found", "History is not available.")
          : HttpResponse.json<HistoryPage>({ items: [makeHistoryItem()], next_cursor: null });
      }),
    );
    const { user } = renderWorkspace();

    await user.click(await screen.findByRole("button", { name: "Try again" }));

    expect(await within(await historyRegion()).findByRole("link")).toBeInTheDocument();
  });

  it("loads more pages with the cursor", async () => {
    server.use(
      http.get(`${API}/api/v1/explanations`, ({ request }) => {
        const cursor = new URL(request.url).searchParams.get("cursor");
        return HttpResponse.json<HistoryPage>(
          cursor === "page-2"
            ? { items: [makeHistoryItem({ id: "exp_second" })], next_cursor: null }
            : { items: [makeHistoryItem({ id: "exp_first" })], next_cursor: "page-2" },
        );
      }),
    );
    const { user } = renderWorkspace();

    await user.click(await screen.findByRole("button", { name: "Load more" }));

    const region = await historyRegion();
    await waitFor(() => {
      expect(within(region).getAllByRole("link")).toHaveLength(2);
    });
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  });

  it("renders only a window of rows for long histories", async () => {
    const items = Array.from({ length: 150 }, (_, index) =>
      makeHistoryItem({ id: `exp_${String(index)}` }),
    );
    server.use(
      http.get(`${API}/api/v1/explanations`, () =>
        HttpResponse.json<HistoryPage>({ items, next_cursor: null }),
      ),
    );
    renderWorkspace();

    const links = await within(await historyRegion()).findAllByRole("link");
    expect(links.length).toBeGreaterThan(0);
    expect(links.length).toBeLessThan(items.length);
  });
});

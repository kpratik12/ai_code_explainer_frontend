import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { WorkspaceLayout } from "@/components/ui/WorkspaceLayout";
import { expectNoAxeViolations } from "@/test/axe";
import { setViewportWidth } from "@/test/matchMedia";

function renderLayout(withHistory = true) {
  return render(
    <WorkspaceLayout
      header={<h1>Code Explainer</h1>}
      editor={{ label: "Editor", content: <p>editor body</p> }}
      explanation={{ label: "Explanation", content: <p>explanation body</p> }}
      history={withHistory ? { label: "History", content: <p>history body</p> } : undefined}
    />,
  );
}

describe("WorkspaceLayout", () => {
  it("shows three panels side by side at 1200px and wider", async () => {
    setViewportWidth(1300);
    const { container } = renderLayout();

    expect(screen.getByText("history body")).toBeVisible();
    expect(screen.getByText("editor body")).toBeVisible();
    expect(screen.getByText("explanation body")).toBeVisible();
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("collapses history behind a toggle between 900px and 1199px", async () => {
    setViewportWidth(1000);
    const user = userEvent.setup();
    renderLayout();

    const toggle = screen.getByRole("button", { name: "Show history" });
    expect(screen.queryByText("history body")).not.toBeInTheDocument();
    await user.click(toggle);

    expect(screen.getByText("history body")).toBeVisible();
    expect(screen.getByRole("button", { name: "Hide history" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("stacks panels as keyboard-operable tabs below 900px", async () => {
    setViewportWidth(600);
    const user = userEvent.setup();
    const { container } = renderLayout();

    expect(screen.getByRole("tab", { name: "Editor" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("explanation body")).not.toBeVisible();
    await user.click(screen.getByRole("tab", { name: "Editor" }));
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "Explanation" })).toHaveFocus();
    expect(screen.getByText("explanation body")).toBeVisible();
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "History" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Home}{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "History" })).toHaveFocus();
    await expectNoAxeViolations(container);
  });

  it("omits history entirely when the feature is off", () => {
    setViewportWidth(1000);
    renderLayout(false);

    expect(screen.queryByRole("button", { name: /history/i })).not.toBeInTheDocument();
  });
});

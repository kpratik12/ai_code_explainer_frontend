import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";

import { Modal } from "@/components/ui/Modal";
import { expectNoAxeViolations } from "@/test/axe";

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
      >
        Open
      </button>
      {open ? (
        <Modal
          title="Details"
          onClose={() => {
            setOpen(false);
          }}
        >
          <button type="button">Inside</button>
        </Modal>
      ) : null}
    </>
  );
}

async function openModal() {
  const user = userEvent.setup();
  render(<Harness />);
  const opener = screen.getByRole("button", { name: "Open" });
  await user.click(opener);
  return { user, opener, dialog: screen.getByRole("dialog", { name: "Details" }) };
}

describe("Modal", () => {
  it("is a labelled modal dialog that takes focus", async () => {
    const { dialog } = await openModal();

    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveFocus();
    await expectNoAxeViolations(dialog);
  });

  it("wraps Tab and Shift+Tab inside the dialog", async () => {
    const { user } = await openModal();
    const close = screen.getByRole("button", { name: "Close" });
    const inside = screen.getByRole("button", { name: "Inside" });

    await user.tab();
    expect(close).toHaveFocus();
    await user.tab();
    expect(inside).toHaveFocus();
    await user.tab();
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(inside).toHaveFocus();
  });

  it("closes on Escape and restores focus to the opener", async () => {
    const { user, opener } = await openModal();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(opener).toHaveFocus();
  });

  it("closes with the close button", async () => {
    const { user, opener } = await openModal();

    await user.click(screen.getByRole("button", { name: "Close" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(opener).toHaveFocus();
  });
});

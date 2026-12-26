import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import ConfirmDialog from "./ConfirmDialog";

interface HarnessProps {
  loading?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
}

function Harness({
  loading = false,
  onConfirm = vi.fn(),
  onCancel = vi.fn(),
}: HarnessProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Abrir diálogo
      </button>
      <ConfirmDialog
        open={open}
        title="Eliminar estudiante"
        message="¿Está seguro?"
        confirmLabel="Eliminar"
        loading={loading}
        onConfirm={onConfirm}
        onCancel={() => {
          onCancel();
          setOpen(false);
        }}
      />
    </>
  );
}

describe("ConfirmDialog", () => {
  it("focuses cancel, cycles focus and closes with Escape restoring focus", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<Harness onCancel={onCancel} />);

    const trigger = screen.getByRole("button", { name: "Abrir diálogo" });
    await user.click(trigger);

    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleName("Eliminar estudiante");
    expect(dialog).toHaveAccessibleDescription("¿Está seguro?");
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus();

    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(screen.getByRole("button", { name: "Eliminar" })).toHaveFocus();

    fireEvent.keyDown(document, { key: "Tab" });
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("confirms deletion and supports backdrop cancellation", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<Harness onConfirm={onConfirm} />);

    await user.click(screen.getByRole("button", { name: "Abrir diálogo" }));
    await user.click(screen.getByRole("button", { name: "Eliminar" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Abrir diálogo" }));
    await user.click(screen.getByRole("button", { name: "Cerrar diálogo" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("disables actions and ignores Escape while loading", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<Harness loading onCancel={onCancel} />);

    await user.click(screen.getByRole("button", { name: "Abrir diálogo" }));
    expect(
      screen.getByRole("button", { name: "Eliminando..." }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });
});

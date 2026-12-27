import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ErrorBoundary from "./ErrorBoundary";

function Explosive(): never {
  throw new Error("boom");
}

describe("ErrorBoundary", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders children when there is no error", () => {
    render(
      <ErrorBoundary>
        <p>Contenido seguro</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText("Contenido seguro")).toBeInTheDocument();
  });

  it("renders a fallback when a child throws", () => {
    const consoleSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    render(
      <ErrorBoundary>
        <Explosive />
      </ErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Ocurrió un error inesperado",
    );
    expect(
      screen.getByRole("button", { name: "Recargar página" }),
    ).toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});

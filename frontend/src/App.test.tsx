import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";

const renderAt = (path: string) => {
  window.history.pushState({}, "", path);
  return render(<App />);
};

describe("App routing", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.history.pushState({}, "", "/");
  });

  it("renders the public landing page and navigates to contact", async () => {
    const user = userEvent.setup();
    renderAt("/");

    await waitFor(() =>
      expect(
        screen.getByRole("heading", {
          name: "Bienvenido a la UNM Ricardo Morales Avilés",
        }),
      ).toBeInTheDocument(),
    );
    expect(
      screen.getByRole("link", { name: "Saltar al contenido principal" }),
    ).toHaveAttribute("href", "#main-content");

    await user.click(screen.getByRole("link", { name: /Contáctanos/ }));

    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Contacto" }),
      ).toBeInTheDocument(),
    );
    expect(document.title).toBe("Contacto | UNM Ricardo Morales Avilés");
    expect(document.activeElement?.id).toBe("main-content");
  });

  it("renders the login page on its public route", async () => {
    renderAt("/login");

    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Iniciar sesión" }),
      ).toBeInTheDocument(),
    );
    expect(document.title).toBe("Iniciar sesión | UNM Ricardo Morales Avilés");
  });

  it("redirects protected routes to login when unauthenticated", async () => {
    renderAt("/dashboard");

    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Iniciar sesión" }),
      ).toBeInTheDocument(),
    );
  });

  it("renders the not found page for unknown routes", async () => {
    renderAt("/ruta-inexistente");

    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Página no encontrada" }),
      ).toBeInTheDocument(),
    );
  });
});

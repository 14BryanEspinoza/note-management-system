import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import LandingPage from "./LandingPage";
import NotFound from "./NotFound";

describe("LandingPage", () => {
  it("renders institutional content, CTAs and accessible images", () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", {
        name: "Bienvenido a la UNM Ricardo Morales Avilés",
      }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Inicio | UNM Ricardo Morales Avilés");
    expect(
      document.head
        .querySelector('meta[name="description"]')
        ?.getAttribute("content"),
    ).toContain("Sistema de Gestión Académica");
    expect(
      screen.getByRole("link", { name: /Iniciar sesión/ }),
    ).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: /Contáctanos/ })).toHaveAttribute(
      "href",
      "/contacto",
    );
    expect(
      screen.getByAltText(
        "Campus de la UNM Ricardo Morales Avilés en Diriamba",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Características del Sistema" }),
    ).toBeInTheDocument();
  });
});

describe("NotFound", () => {
  it("renders a 404 state with navigation actions", () => {
    render(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: "Página no encontrada" }),
    ).toBeInTheDocument();
    expect(document.title).toBe(
      "Página no encontrada | UNM Ricardo Morales Avilés",
    );
    expect(
      document.head
        .querySelector('meta[name="robots"]')
        ?.getAttribute("content"),
    ).toBe("noindex, nofollow");
    expect(
      screen.getByRole("link", { name: /Volver al inicio/ }),
    ).toHaveAttribute("href", "/");
  });
});

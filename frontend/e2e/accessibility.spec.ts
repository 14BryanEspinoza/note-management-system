import { expect, test } from "@playwright/test";
import {
  collectPageErrors,
  expectNoAxeViolations,
  expectNoBrowserErrors,
  loginAsAdmin,
  navigateTo,
} from "./helpers";

test.describe("accessibility smoke", () => {
  test("public pages, dark theme and login error state have no axe violations", async ({
    page,
  }) => {
    const errors = collectPageErrors(page);
    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        name: "Bienvenido a la UNM Ricardo Morales Avilés",
      }),
    ).toBeVisible();
    await expectNoAxeViolations(page, "landing page (light theme)");

    const themeToggle = page.getByRole("button", { name: "Modo oscuro" });
    await themeToggle.click();
    await expect(themeToggle).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expectNoAxeViolations(page, "landing page (dark theme)");

    await themeToggle.click();
    await expect(themeToggle).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await page
      .getByRole("navigation", { name: "Navegación principal" })
      .getByRole("link", { name: "Iniciar sesión", exact: true })
      .click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByRole("heading", { name: "Iniciar sesión" }),
    ).toBeVisible();
    await expectNoAxeViolations(page, "login page (light theme)");

    await themeToggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expectNoAxeViolations(page, "login page (dark theme)");

    await page.getByRole("button", { name: "Ingresar" }).click();
    await expect(page.getByRole("alert")).toContainText(
      "Ingrese su usuario y contraseña.",
    );
    await expectNoAxeViolations(page, "login error alert");
    expectNoBrowserErrors(errors);
  });

  test("contact form validation, 404 and dark theme have no axe violations", async ({
    page,
  }) => {
    const errors = collectPageErrors(page);

    await page.goto("/contacto");
    await expect(
      page.getByRole("heading", { name: "Contacto", level: 1 }),
    ).toBeVisible();
    await expectNoAxeViolations(page, "contacto page (light theme)");

    await page.getByRole("button", { name: "Enviar mensaje" }).click();
    await expect(page.getByRole("alert").first()).toContainText(
      "Revise los campos marcados",
    );
    await expectNoAxeViolations(page, "contacto validation errors");

    const themeToggle = page.getByRole("button", { name: "Modo oscuro" });
    await themeToggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expectNoAxeViolations(page, "contacto validation errors (dark)");

    await page.goto("/ruta-inexistente");
    await expect(
      page.getByRole("heading", { name: "Página no encontrada" }),
    ).toBeVisible();
    await expectNoAxeViolations(page, "not found page (dark theme)");

    await page.getByRole("button", { name: "Modo oscuro" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expectNoAxeViolations(page, "not found page (light theme)");
    expectNoBrowserErrors(errors);
  });

  test("authenticated pages, forms, validation errors and dialog have no axe violations", async ({
    page,
  }) => {
    const errors = collectPageErrors(page);
    await loginAsAdmin(page);
    await expectNoAxeViolations(page, "dashboard");

    await navigateTo(page, "Estudiantes", "/estudiantes");
    await expect(
      page.getByRole("cell", { name: "001-250101-1001A" }),
    ).toBeVisible();
    await expectNoAxeViolations(page, "estudiantes list and form");

    await page.getByRole("button", { name: "Crear estudiante" }).click();
    await expect(page.getByRole("alert").first()).toContainText(
      "Revise los campos marcados",
    );
    await expectNoAxeViolations(page, "estudiantes form validation errors");

    await page.getByRole("button", { name: "Eliminar a Ana Martínez" }).click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await expectNoAxeViolations(page, "confirm dialog");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("alertdialog")).toBeHidden();

    await navigateTo(page, "Notas", "/notas");
    await expect(
      page.getByRole("cell", { name: "Programación I" }).first(),
    ).toBeVisible();
    await expectNoAxeViolations(page, "notas list and form");

    await navigateTo(page, "Reportes", "/reportes");
    await expect(
      page.getByRole("cell", { name: "Ana Martínez", exact: true }).first(),
    ).toBeVisible();
    await expect(page.locator(".chart-wrapper canvas")).toBeVisible();
    await expectNoAxeViolations(page, "reportes page");

    await navigateTo(page, "Contactos", "/contactos");
    await expect(
      page.getByRole("heading", { name: "Mensajes de Contacto" }),
    ).toBeVisible();
    await expectNoAxeViolations(page, "contactos page");

    const themeToggle = page.getByRole("button", { name: "Modo oscuro" });
    await themeToggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expectNoAxeViolations(page, "contactos page (dark theme)");

    await navigateTo(page, "Dashboard", "/dashboard");
    await expect(
      page.getByRole("heading", { name: "Panel de Control" }),
    ).toBeVisible();
    await expectNoAxeViolations(page, "dashboard (dark theme)");

    await navigateTo(page, "Estudiantes", "/estudiantes");
    await expect(
      page.getByRole("cell", { name: "001-250101-1001A" }),
    ).toBeVisible();
    await expectNoAxeViolations(page, "estudiantes (dark theme)");

    await navigateTo(page, "Notas", "/notas");
    await expect(
      page.getByRole("cell", { name: "Programación I" }).first(),
    ).toBeVisible();
    await expectNoAxeViolations(page, "notas (dark theme)");

    await navigateTo(page, "Reportes", "/reportes");
    await expect(
      page.getByRole("cell", { name: "Ana Martínez", exact: true }).first(),
    ).toBeVisible();
    await expect(page.locator(".chart-wrapper canvas")).toBeVisible();
    await expectNoAxeViolations(page, "reportes (dark theme)");
    expectNoBrowserErrors(errors);
  });
});

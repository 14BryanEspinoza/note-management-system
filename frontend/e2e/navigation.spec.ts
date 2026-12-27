import { expect, test } from "@playwright/test";
import {
  collectPageErrors,
  expectNoAxeViolations,
  expectNoBrowserErrors,
} from "./helpers";

test.describe("mobile navigation", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("mobile menu supports keyboard, Escape and navigation", async ({
    page,
  }) => {
    const errors = collectPageErrors(page);
    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        name: "Bienvenido a la UNM Ricardo Morales Avilés",
      }),
    ).toBeVisible();

    const menuToggle = page.getByRole("button", {
      name: /menú de navegación/,
    });
    await expect(menuToggle).toHaveAttribute("aria-expanded", "false");
    await expect(menuToggle).toHaveAccessibleName("Abrir menú de navegación");

    await menuToggle.focus();
    await page.keyboard.press("Enter");
    await expect(menuToggle).toHaveAttribute("aria-expanded", "true");
    await expect(menuToggle).toHaveAccessibleName("Cerrar menú de navegación");
    const homeLink = page
      .getByRole("navigation", { name: "Navegación principal" })
      .getByRole("link", { name: "Inicio", exact: true });
    await expect(homeLink).toBeFocused();
    await expectNoAxeViolations(page, "mobile menu open");

    await page.keyboard.press("Escape");
    await expect(menuToggle).toHaveAttribute("aria-expanded", "false");
    await expect(menuToggle).toBeFocused();
    await expectNoAxeViolations(page, "landing page mobile");

    await page.keyboard.press("Enter");
    await expect(menuToggle).toHaveAttribute("aria-expanded", "true");
    await page
      .getByRole("navigation", { name: "Navegación principal" })
      .getByRole("link", { name: "Contacto", exact: true })
      .click();
    await expect(page).toHaveURL(/\/contacto$/);
    await expect(
      page.getByRole("heading", { name: "Contacto", level: 1 }),
    ).toBeVisible();
    await expect(menuToggle).toHaveAttribute("aria-expanded", "false");

    await menuToggle.click();
    const themeToggle = page.getByRole("button", { name: "Modo oscuro" });
    await expect(themeToggle).toHaveAttribute("aria-pressed", "false");
    await themeToggle.click();
    await expect(themeToggle).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expectNoAxeViolations(page, "mobile menu with dark theme");

    await page.keyboard.press("Escape");
    await expect(menuToggle).toHaveAttribute("aria-expanded", "false");
    expectNoBrowserErrors(errors);
  });
});

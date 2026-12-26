import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export const collectPageErrors = (page: Page): string[] => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(`console: ${message.text()}`);
    }
  });
  page.on("pageerror", (error) => {
    errors.push(`pageerror: ${error.message}`);
  });
  return errors;
};

export const expectNoBrowserErrors = (errors: string[]): void => {
  expect(errors, errors.join("\n")).toEqual([]);
};

export const expectNoAxeViolations = async (
  page: Page,
  state: string,
): Promise<void> => {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();

  const summary = results.violations
    .map((violation) => {
      const nodes = violation.nodes
        .map((node) => `    ${node.target.join(" ")}: ${node.failureSummary}`)
        .join("\n");
      return `${violation.id} [${violation.impact}] ${violation.help}\n${nodes}`;
    })
    .join("\n");

  expect(results.violations, `axe violations on ${state}:\n${summary}`).toEqual(
    [],
  );
};

export const loginAsAdmin = async (page: Page): Promise<void> => {
  await page.goto("/login");
  await expect(
    page.getByRole("heading", { name: "Iniciar sesión" }),
  ).toBeVisible();
  await page.getByLabel(/^Usuario/).fill("admin");
  await page.getByLabel(/^Contraseña/).fill("admin123");
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole("heading", { name: "Panel de Control" }),
  ).toBeVisible();
};

export const navigateTo = async (
  page: Page,
  linkName: string,
  expectedPath: string,
): Promise<void> => {
  await page
    .getByRole("navigation", { name: "Navegación principal" })
    .getByRole("link", { name: linkName, exact: true })
    .click();
  await expect(page).toHaveURL(new RegExp(`${expectedPath}$`));
};

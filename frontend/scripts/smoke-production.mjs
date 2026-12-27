import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";

const rawBaseUrl = process.env.SMOKE_BASE_URL ?? "";
const baseUrl = rawBaseUrl.replace(/\/+$/, "");
const adminUser = process.env.SMOKE_ADMIN_USER ?? "";
const adminPassword = process.env.SMOKE_ADMIN_PASSWORD ?? "";
const shotsDir = process.env.SMOKE_SHOTS_DIR ?? "";
const apiOrigin = process.env.SMOKE_API_ORIGIN
  ? new URL(process.env.SMOKE_API_ORIGIN).origin
  : "";

if (!baseUrl || !adminUser || !adminPassword) {
  console.error(
    "Uso: SMOKE_BASE_URL=https://app.example.com SMOKE_ADMIN_USER=... SMOKE_ADMIN_PASSWORD=... pnpm --filter frontend smoke:production",
  );
  process.exit(1);
}

const baseOrigin = new URL(baseUrl).origin;
const results = [];
const browserErrors = [];
const externalRequests = [];

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const expectNoAxeViolations = async (page, state) => {
  const analysis = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const summary = analysis.violations
    .map((violation) => `${violation.id} [${violation.impact}]`)
    .join(", ");
  assert(
    analysis.violations.length === 0,
    `axe violations on ${state}: ${summary}`,
  );
};

const expectNoHorizontalOverflow = async (page, state) => {
  const overflow = await page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  });
  assert(overflow <= 1, `${state} overflows horizontally by ${overflow}px`);
};

const runStep = async (name, fn) => {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`PASS: ${name}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    results.push({ name, ok: false, message });
    console.log(`FAIL: ${name} — ${message}`);
  }
};

if (shotsDir) {
  await mkdir(shotsDir, { recursive: true });
}

let browser;
let exitCode = 0;

try {
  browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: "light",
    locale: "es-NI",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();

  page.on("console", (message) => {
    if (message.type() === "error") {
      browserErrors.push(`console: ${message.text()}`);
    }
  });
  page.on("pageerror", (error) => {
    browserErrors.push(`pageerror: ${error.message}`);
  });
  page.on("request", (request) => {
    const url = request.url();
    if (!url.startsWith("http://") && !url.startsWith("https://")) return;
    const { origin } = new URL(url);
    const allowed = [baseOrigin, apiOrigin].filter(Boolean);
    if (!allowed.includes(origin)) externalRequests.push(url);
  });

  const screenshot = async (name) => {
    if (!shotsDir) return;
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    const filePath = path.join(shotsDir, `${name}.jpg`);
    await page.screenshot({
      path: filePath,
      type: "jpeg",
      quality: 85,
      animations: "disabled",
    });
    const { size } = await stat(filePath);
    console.log(`Captured ${name}.jpg (${Math.round(size / 1024)} kB)`);
  };

  const navigateTo = async (linkName, expectedPath) => {
    await page
      .getByRole("navigation", { name: "Navegación principal" })
      .getByRole("link", { name: linkName, exact: true })
      .click();
    await expect(page).toHaveURL(new RegExp(`${expectedPath}$`));
  };

  await runStep("landing pública carga y cumple axe", async () => {
    await page.goto(`${baseUrl}/`);
    await expect(
      page.getByRole("heading", {
        name: "Bienvenido a la UNM Ricardo Morales Avilés",
      }),
    ).toBeVisible();
    await expectNoAxeViolations(page, "landing");
    await screenshot("landing");
  });

  await runStep("contacto público visible", async () => {
    await page.goto(`${baseUrl}/contacto`);
    await expect(
      page.getByRole("heading", { name: "Contacto", level: 1 }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Enviar mensaje" }),
    ).toBeVisible();
  });

  await runStep("ruta privada redirige a login sin sesión", async () => {
    await page.goto(`${baseUrl}/dashboard`);
    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByRole("heading", { name: "Iniciar sesión" }),
    ).toBeVisible();
  });

  await runStep("login admin demo y panel cargado", async () => {
    await page.getByLabel(/^Usuario/).fill(adminUser);
    await page.getByLabel(/^Contraseña/).fill(adminPassword);
    await page.getByRole("button", { name: "Ingresar" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(
      page.getByRole("heading", { name: "Panel de Control" }),
    ).toBeVisible();
    await page
      .locator(".dashboard-stat__value")
      .first()
      .filter({ hasNotText: "—" })
      .waitFor();
    await expectNoAxeViolations(page, "dashboard");
    await screenshot("dashboard");
  });

  await runStep("estudiantes demo visibles", async () => {
    await navigateTo("Estudiantes", "/estudiantes");
    await expect(
      page.getByRole("heading", { name: "Gestión de Estudiantes" }),
    ).toBeVisible();
    await expect(
      page.getByRole("cell", { name: "001-250101-1001A" }),
    ).toBeVisible();
    await expectNoAxeViolations(page, "estudiantes");
    await screenshot("estudiantes");
  });

  await runStep("notas demo visibles", async () => {
    await navigateTo("Notas", "/notas");
    await expect(
      page.getByRole("heading", { name: "Gestión de Notas" }),
    ).toBeVisible();
    await expect(
      page.getByRole("cell", { name: "Bases de Datos" }).first(),
    ).toBeVisible();
  });

  await runStep("reportes y gráfico cargados", async () => {
    await navigateTo("Reportes", "/reportes");
    await expect(
      page.getByRole("heading", { name: "Reportes y Estadísticas" }),
    ).toBeVisible();
    await expect(
      page.getByRole("cell", { name: "Ana Martínez", exact: true }).first(),
    ).toBeVisible();
    await expect(page.locator(".chart-wrapper canvas")).toBeVisible();
    await expectNoAxeViolations(page, "reportes");
    await screenshot("reportes");
  });

  await runStep("vista móvil sin overflow y menú operativo", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${baseUrl}/dashboard`);
    await expect(
      page.getByRole("heading", { name: "Panel de Control" }),
    ).toBeVisible();
    await expectNoHorizontalOverflow(page, "dashboard 390px");
    const menuToggle = page.getByRole("button", {
      name: /menú de navegación/,
    });
    await menuToggle.click();
    await expect(menuToggle).toHaveAttribute("aria-expanded", "true");
    await expect(
      page
        .getByRole("navigation", { name: "Navegación principal" })
        .getByRole("link", { name: "Inicio", exact: true }),
    ).toBeVisible();
    await expectNoHorizontalOverflow(page, "menú móvil abierto");
    await page.keyboard.press("Escape");
    await expect(menuToggle).toHaveAttribute("aria-expanded", "false");
    await screenshot("dashboard-movil");
  });

  await runStep("logout y bloqueo posterior de ruta privada", async () => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(
      page
        .getByRole("navigation", { name: "Navegación principal" })
        .getByRole("link", { name: "Iniciar sesión", exact: true }),
    ).toBeVisible();
    const token = await page.evaluate(() =>
      window.localStorage.getItem("note-management.auth.token"),
    );
    assert(token === null, "el token de sesión no se limpió");
    await page.goto(`${baseUrl}/dashboard`);
    await expect(page).toHaveURL(/\/login$/);
  });

  await runStep("sin errores de navegador", async () => {
    assert(browserErrors.length === 0, `errores: ${browserErrors.join(" | ")}`);
  });

  await runStep("sin requests externos inesperados", async () => {
    assert(
      externalRequests.length === 0,
      `requests externos: ${externalRequests.join(", ")}`,
    );
  });

  await context.close();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  exitCode = 1;
} finally {
  if (browser) await browser.close();
}

const failed = results.filter((result) => !result.ok);
console.log(
  `\nProduction smoke: ${results.length - failed.length}/${results.length} checks aprobados`,
);
if (failed.length > 0) exitCode = 1;
process.exit(exitCode);

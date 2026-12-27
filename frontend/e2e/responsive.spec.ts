import { expect, test, type Page } from "@playwright/test";
import {
  collectPageErrors,
  expectNoBrowserErrors,
  loginAsAdmin,
} from "./helpers";

const WIDTHS = [320, 375, 768, 1024, 1440] as const;

type Theme = "light" | "dark";

interface PageCheck {
  path: string;
  label: string;
  ready: (page: Page) => Promise<void>;
}

const expectNoOverflow = async (
  page: Page,
  label: string,
  width: number,
  theme: Theme,
): Promise<void> => {
  await page.evaluate(async () => {
    await document.fonts?.ready;
  });

  await expect
    .poll(
      async () => {
        const result = await page.evaluate(() => {
          const root = document.documentElement;
          const viewportWidth = root.clientWidth;
          const overflow = root.scrollWidth - viewportWidth;
          if (overflow <= 1) return "ok";

          const offenders: string[] = [];
          for (const element of document.querySelectorAll("body *")) {
            const rect = element.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            if (rect.right <= viewportWidth + 1 && rect.left >= -1) continue;

            let ancestor = element.parentElement;
            let insideScrollContainer = false;
            while (ancestor && ancestor !== document.body) {
              const overflowX = getComputedStyle(ancestor).overflowX;
              if (
                overflowX === "auto" ||
                overflowX === "scroll" ||
                overflowX === "hidden" ||
                overflowX === "clip"
              ) {
                insideScrollContainer = true;
                break;
              }
              ancestor = ancestor.parentElement;
            }
            if (insideScrollContainer) continue;

            const className =
              typeof element.className === "string"
                ? element.className.trim().split(/\s+/).join(".")
                : "";
            offenders.push(
              `${element.tagName.toLowerCase()}${className ? `.${className}` : ""} (${Math.round(rect.left)}..${Math.round(rect.right)})`,
            );
            if (offenders.length >= 5) break;
          }

          return `overflow ${overflow}px at ${viewportWidth}px viewport: ${offenders.join(", ") || "unknown element"}`;
        });
        return result;
      },
      {
        message: `${label} (${theme}) at ${width}px should not overflow horizontally`,
        timeout: 5_000,
      },
    )
    .toBe("ok");
};

const expectLocalOnlyRequests = (requests: string[]): void => {
  const external = requests.filter((rawUrl) => {
    if (!rawUrl.startsWith("http://") && !rawUrl.startsWith("https://")) {
      return false;
    }
    const url = new URL(rawUrl);
    return url.hostname !== "127.0.0.1" && url.hostname !== "localhost";
  });
  expect(
    external,
    `unexpected external requests:\n${external.join("\n")}`,
  ).toEqual([]);
};

const PUBLIC_PAGES: PageCheck[] = [
  {
    path: "/",
    label: "landing",
    ready: async (page) => {
      await expect(
        page.getByRole("heading", {
          name: "Bienvenido a la UNM Ricardo Morales Avilés",
        }),
      ).toBeVisible();
    },
  },
  {
    path: "/login",
    label: "login",
    ready: async (page) => {
      await expect(
        page.getByRole("heading", { name: "Iniciar sesión" }),
      ).toBeVisible();
    },
  },
  {
    path: "/contacto",
    label: "contacto",
    ready: async (page) => {
      await expect(
        page.getByRole("heading", { name: "Contacto", level: 1 }),
      ).toBeVisible();
    },
  },
  {
    path: "/ruta-inexistente",
    label: "not found",
    ready: async (page) => {
      await expect(
        page.getByRole("heading", { name: "Página no encontrada" }),
      ).toBeVisible();
    },
  },
];

const AUTH_PAGES: PageCheck[] = [
  {
    path: "/dashboard",
    label: "dashboard",
    ready: async (page) => {
      await expect(
        page.getByRole("heading", { name: "Panel de Control" }),
      ).toBeVisible();
      await expect(page.getByText("Total estudiantes")).toBeVisible();
    },
  },
  {
    path: "/estudiantes",
    label: "estudiantes",
    ready: async (page) => {
      await expect(
        page.getByRole("heading", { name: "Gestión de Estudiantes" }),
      ).toBeVisible();
      await expect(
        page.getByRole("cell", { name: "001-250101-1001A" }),
      ).toBeVisible();
    },
  },
  {
    path: "/notas",
    label: "notas",
    ready: async (page) => {
      await expect(
        page.getByRole("heading", { name: "Gestión de Notas" }),
      ).toBeVisible();
      await expect(
        page.getByRole("cell", { name: "Programación I" }).first(),
      ).toBeVisible();
    },
  },
  {
    path: "/reportes",
    label: "reportes",
    ready: async (page) => {
      await expect(
        page.getByRole("heading", { name: "Reportes y Estadísticas" }),
      ).toBeVisible();
      await expect(
        page.getByRole("cell", { name: "Ana Martínez", exact: true }).first(),
      ).toBeVisible();
      await expect(page.locator(".chart-wrapper canvas")).toBeVisible();
    },
  },
  {
    path: "/contactos",
    label: "contactos",
    ready: async (page) => {
      await expect(
        page.getByRole("heading", { name: "Mensajes de Contacto" }),
      ).toBeVisible();
    },
  },
];

const setStoredTheme = async (page: Page, theme: Theme): Promise<void> => {
  await page.addInitScript((value) => {
    window.localStorage.setItem("note-management.theme", value);
  }, theme);
};

for (const theme of ["light", "dark"] as const) {
  test(`public pages have no horizontal overflow in ${theme} theme`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await setStoredTheme(page, theme);
    const errors = collectPageErrors(page);
    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      for (const pageCheck of PUBLIC_PAGES) {
        await page.goto(pageCheck.path);
        await pageCheck.ready(page);
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await expectNoOverflow(page, pageCheck.label, width, theme);
      }
    }

    expectLocalOnlyRequests(requests);
    expectNoBrowserErrors(errors);
  });

  test(`authenticated pages have no horizontal overflow in ${theme} theme`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await setStoredTheme(page, theme);
    const errors = collectPageErrors(page);
    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));

    await loginAsAdmin(page);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      for (const pageCheck of AUTH_PAGES) {
        await page.goto(pageCheck.path);
        await pageCheck.ready(page);
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await expectNoOverflow(page, pageCheck.label, width, theme);
      }
    }

    expectLocalOnlyRequests(requests);
    expectNoBrowserErrors(errors);
  });
}

test("mobile menu opens without overflow and collapses at desktop width", async ({
  page,
}) => {
  await setStoredTheme(page, "light");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: "Bienvenido a la UNM Ricardo Morales Avilés",
    }),
  ).toBeVisible();

  const menuToggle = page.getByRole("button", { name: /menú de navegación/ });
  await expect(menuToggle).toBeVisible();
  await menuToggle.click();
  await expect(menuToggle).toHaveAttribute("aria-expanded", "true");
  await expect(
    page
      .getByRole("navigation", { name: "Navegación principal" })
      .getByRole("link", { name: "Inicio", exact: true }),
  ).toBeVisible();
  await expectNoOverflow(page, "mobile menu open", 320, "light");

  await page.keyboard.press("Escape");
  await expect(menuToggle).toHaveAttribute("aria-expanded", "false");

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(menuToggle).toBeHidden();
  await expect(
    page
      .getByRole("navigation", { name: "Navegación principal" })
      .getByRole("link", { name: "Inicio", exact: true }),
  ).toBeVisible();
});

test("print media hides navigation and actions on reportes", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("note-management.theme", "dark");
  });
  await loginAsAdmin(page);
  await page.goto("/reportes");
  await expect(
    page.getByRole("cell", { name: "Ana Martínez", exact: true }).first(),
  ).toBeVisible();
  await expect(page.locator(".chart-wrapper canvas")).toBeVisible();

  await page.emulateMedia({ media: "print" });

  await expect(page.locator("header.site-header")).toBeHidden();
  await expect(page.getByRole("button", { name: "Exportar CSV" })).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Imprimir / PDF" }),
  ).toBeHidden();
  await expect(page.locator(".report-print-header")).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();

  const printStyles = await page.evaluate(() => ({
    headerDisplay: getComputedStyle(
      document.querySelector(".site-header") as Element,
    ).display,
    actionsDisplay: getComputedStyle(
      document.querySelector(".report-actions") as Element,
    ).display,
    bodyBackground: getComputedStyle(document.body).backgroundColor,
    bodyColor: getComputedStyle(document.body).color,
  }));
  expect(printStyles.headerDisplay).toBe("none");
  expect(printStyles.actionsDisplay).toBe("none");
  expect(printStyles.bodyBackground).toBe("rgb(255, 255, 255)");
  expect(printStyles.bodyColor).toBe("rgb(0, 0, 0)");
});

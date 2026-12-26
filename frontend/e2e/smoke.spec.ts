import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import {
  collectPageErrors,
  expectNoBrowserErrors,
  loginAsAdmin,
  navigateTo,
} from "./helpers";

test("smoke: login, student, note, report CSV, contact and logout", async ({
  page,
}, testInfo) => {
  const errors = collectPageErrors(page);
  const unique = `${Date.now()}-${testInfo.retry}`;
  const studentName = `Prueba ${unique}`;
  const studentLastName = "E2E";
  const identification = `E2E-${unique}`.slice(0, 20);
  const contactSubject = `Consulta ${unique}`;
  const contactName = "Visitante E2E";

  await loginAsAdmin(page);

  await navigateTo(page, "Estudiantes", "/estudiantes");
  await expect(
    page.getByRole("heading", { name: "Gestión de Estudiantes" }),
  ).toBeVisible();
  await expect(
    page.getByRole("cell", { name: "001-250101-1001A" }),
  ).toBeVisible();

  await page.locator("#estudiante-nombre").fill(studentName);
  await page.locator("#estudiante-apellido").fill(studentLastName);
  await page.locator("#estudiante-identificacion").fill(identification);
  await page.locator("#estudiante-anio").selectOption("3");
  await page.locator("#estudiante-trimestre").selectOption("2");
  await page.locator("#estudiante-correo").fill("prueba.e2e@example.test");
  await page.getByRole("button", { name: "Crear estudiante" }).click();

  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Estudiante creado correctamente." }),
  ).toBeVisible();
  const studentRow = page.getByRole("row").filter({ hasText: identification });
  await expect(studentRow).toContainText(studentName);
  await expect(studentRow).toContainText(studentLastName);

  await navigateTo(page, "Notas", "/notas");
  await expect(
    page.getByRole("heading", { name: "Gestión de Notas" }),
  ).toBeVisible();
  await page
    .locator("#nota-estudiante")
    .selectOption({ label: `${studentName} ${studentLastName}` });
  await page.locator("#nota-materia").selectOption("Bases de Datos");
  await page.locator("#nota-calificacion").fill("77.5");
  await page.getByRole("button", { name: "Crear nota" }).click();

  await expect(
    page.getByRole("status").filter({ hasText: "Nota creada correctamente." }),
  ).toBeVisible();
  const noteRow = page.getByRole("row").filter({ hasText: studentName });
  await expect(noteRow).toContainText("Bases de Datos");
  await expect(noteRow).toContainText("77.5");

  await navigateTo(page, "Reportes", "/reportes");
  await expect(
    page.getByRole("heading", { name: "Reportes y Estadísticas" }),
  ).toBeVisible();
  await expect(
    page.getByRole("cell", {
      name: `${studentName} ${studentLastName}`,
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", {
      name: "Gráfico de líneas con el promedio de calificaciones por estudiante",
    }),
  ).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar CSV" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("reporte-general.csv");
  const downloadPath = await download.path();
  expect(downloadPath).toBeTruthy();
  const csv = readFileSync(downloadPath ?? "", "utf8");
  expect(csv.startsWith("\uFEFF")).toBe(true);
  expect(csv).toContain("Estudiante,Número de identificación");
  expect(csv).toContain(studentName);
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Reporte CSV descargado correctamente." }),
  ).toBeVisible();

  await navigateTo(page, "Contacto", "/contacto");
  await expect(
    page.getByRole("heading", { name: "Contacto", level: 1 }),
  ).toBeVisible();
  await page.locator("#contacto-nombre").fill(contactName);
  await page.locator("#contacto-correo").fill("visitante.e2e@example.test");
  await page.locator("#contacto-asunto").fill(contactSubject);
  await page
    .locator("#contacto-mensaje")
    .fill("Mensaje de prueba enviado desde el smoke E2E.");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Mensaje de contacto registrado correctamente" }),
  ).toBeVisible();

  await navigateTo(page, "Contactos", "/contactos");
  await expect(
    page.getByRole("heading", { name: "Mensajes de Contacto" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: contactSubject, exact: true }),
  ).toBeVisible();
  await expect(page.getByText(contactName)).toBeVisible();

  const deleteButton = page.getByRole("button", {
    name: `Eliminar mensaje de ${contactName} con asunto ${contactSubject}`,
  });
  await deleteButton.click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alertdialog")).toBeHidden();

  await deleteButton.click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Eliminar mensaje", exact: true })
    .click();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Mensaje de contacto eliminado correctamente." }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: contactSubject, exact: true }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(
    page
      .getByRole("navigation", { name: "Navegación principal" })
      .getByRole("link", { name: "Iniciar sesión", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      window.localStorage.getItem("note-management.auth.token"),
    ),
  ).toBeNull();

  expectNoBrowserErrors(errors);
});

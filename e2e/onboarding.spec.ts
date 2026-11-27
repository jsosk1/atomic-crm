import { test, expect } from "./fixtures";

test("user onboarding", async ({ page, isMobile, menu, dismissToast }) => {
  await page.goto("/");

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Atomic CRM/);
  await expect(page.getByText("Bienvenido a tu CRM")).toBeVisible();

  await page.getByLabel("Nombre").fill("John");
  await page.getByLabel("Apellido").fill("Doe");
  await page.getByLabel("Email").fill("john@doe.com");
  await page.getByLabel("Contraseña").fill("password");
  await page.getByRole("button", { name: "Crear cuenta" }).click();

  await expect(page.getByText("¿Qué sigue?")).toBeVisible();
  await expect(page.getByText("1/3 listos")).toBeVisible();
  await expect(page.getByText("Instalar el CRM")).toBeVisible();
  await expect(page.getByText("Agregá tu primer contacto")).toBeVisible();
  await expect(page.getByText("Agregá tu primera nota")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Importar datos" }),
  ).toBeVisible();

  await page
    .getByRole(isMobile ? "button" : "link", { name: "Agregar contacto" })
    .click();
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Nombre *", { exact: true }).fill("Jane");
  await page.getByLabel("Apellido *", { exact: true }).fill("Smith");
  await page.getByLabel("Profesión").fill("CEO");
  await page.getByLabel("Empresa / lugar de trabajo").fill("Smith Corp");
  await page.getByRole("textbox", { name: "Email" }).fill("jane@smithcorp.com");
  await page
    .getByRole("textbox", { name: "Número de celular" })
    .fill("+1234567890");
  await page.getByLabel("Fuente").click();
  await page.getByRole("option", { name: "Referido" }).click();

  await page.getByRole("button", { name: "Guardar" }).click();

  await dismissToast("Elemento creado");

  await expect(page.locator(isMobile ? "h2" : "h5")).toHaveText("Jane Smith");
  if (isMobile) {
    await page.getByRole("tab", { name: "Detalles" }).click();
  }
  await expect(page.getByText("Fuente: Referido")).toBeVisible();
  await expect(page.getByText("Smith Corp")).toBeVisible();

  await menu.goToDashboard();
  await page.waitForLoadState("networkidle");

  await expect(page.getByText("2/3 listos")).toBeVisible();

  await page
    .getByRole(isMobile ? "button" : "link", { name: "Agregar nota" })
    .click();

  await page.waitForLoadState("networkidle");

  await page
    .getByPlaceholder("Agregar una nota")
    .fill("This is a note about Jane.");
  await page
    .getByRole("button", { name: isMobile ? "Guardar" : "Agregar esta nota" })
    .click();

  await dismissToast("Nota agregada");

  await expect(
    page.getByText(isMobile ? "Yo" : "Agregaste una nota", { exact: false }),
  ).toBeVisible();
  await expect(page.getByText("This is a note about Jane.")).toBeVisible();

  await menu.goToDashboard();

  await page.waitForLoadState("networkidle");

  await expect(page.getByText("Actividad reciente")).toBeVisible();
  await expect(
    page.getByText("Actividad reciente").locator("xpath=../.."),
  ).toHaveText(/Agregaste a Jane Smith hoy a las/);

  await expect(
    page.getByText("Actividad reciente").locator("xpath=../.."),
  ).toHaveText(/Agregaste una nota sobre Jane Smith hoy a las/);
});

import { expect, test } from "./fixtures";

test.describe("user adding a task", () => {
  test.beforeEach(async ({ createSales, createContact }) => {
    const sales = await createSales({
      first_name: "John",
      last_name: "Doe",
      email: "john@doe.com",
      password: "password",
    });

    await createContact({
      first_name: "Jane",
      last_name: "Smith",
      title: "CEO",
      sales_id: sales.id,
      notes: [{ text: "Met at a conference." }],
    });

    await createContact({
      first_name: "Bob",
      last_name: "Johnson",
      title: "CTO",
      sales_id: sales.id,
    });

    await createContact({
      first_name: "Alice",
      last_name: "Williams",
      title: "CFO",
      sales_id: sales.id,
    });
  });

  test("user adding a task", async ({ page, isMobile, menu, dismissToast }) => {
    await page.goto("/");
    await page.getByLabel("Email").fill("john@doe.com");
    await page.getByLabel("Contraseña").fill("password");
    await page.getByRole("button", { name: "Iniciar sesión" }).click();

    await expect(page).toHaveTitle(/Atomic CRM/);
    await expect(page.getByRole("link", { name: "Contactos" })).toBeVisible();

    await menu.goToContacts();
    await page.waitForLoadState("networkidle");

    await page.getByText("Jane Smith").click();
    await page.waitForLoadState("networkidle");

    if (isMobile) {
      await page.getByRole("button", { name: "Crear" }).click();
      await page.getByRole("menuitem", { name: "Tarea" }).click();
    } else {
      await page.getByRole("button", { name: "Agregar tarea" }).click();
    }
    await page.getByLabel("Descripción *").fill("Follow up with Jane");
    await page.getByLabel("Vence").fill("2026-04-11T21:00");
    await page.getByLabel("Tipo").click();
    await page.getByRole("option", { name: "Llamada" }).click();

    await page.getByRole("button", { name: "Guardar" }).click();

    await dismissToast("Tarea agregada");

    if (isMobile) {
      await expect(page.getByText("1 tarea")).toBeVisible();
      await page.getByText("1 tarea").click();

      await expect(page.getByText("Follow up with Jane")).toBeVisible();
      await expect(page.getByText("vence 4/11/2026, 9:00:00 PM")).toBeVisible();
    } else {
      await expect(
        page.getByRole("heading", { name: "Tareas", exact: true }),
      ).toBeVisible();
      await expect(page.getByText("Follow up with Jane")).toBeVisible();

      await menu.goToDashboard();

      await expect(page.getByText("Próximas tareas")).toBeVisible();
      await expect(
        page.getByText("Próximas tareas").locator("../.."),
      ).toHaveText(/Follow up with Jane/);
      await expect(
        page.getByText("Follow up with Jane").locator(".."),
      ).toHaveText(
        "Llamada Follow up with Janevence 4/11/2026, 9:00:00 PM (Ref.: Jane Smith)",
      );
    }
  });
});

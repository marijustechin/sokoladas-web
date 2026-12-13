import { expect, test } from "./setup";

test("pirkėjas prisijungia ir mato lojalumo kortelę", async ({ page }) => {
  await page.goto("/prisijungti");

  await page.getByLabel("El. paštas").fill("pirkejas@example.com");
  await page.getByLabel("Slaptažodis").fill("Demo123!");
  await page.getByRole("button", { name: "Prisijungti" }).click();

  await expect(page).toHaveURL(/\/paskyra$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Labas, Demo");
  await expect(page.getByText("Lojalumo kortelė")).toBeVisible();
  await expect(page.getByText("SM202600001")).toBeVisible();
  await expect(page.getByLabel(/Brūkšninis kodas/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Užsakymai" })).toBeVisible();
});

test("naujas pirkėjas gali užsiregistruoti", async ({ page }) => {
  const unique = Date.now();
  await page.goto("/registracija");

  await page.getByLabel("Vardas").fill("E2E Registracija");
  await page.getByLabel("El. paštas").fill(`e2e-${unique}@example.com`);
  await page.getByLabel("Telefonas (neprivaloma)").fill("+37060099999");
  await page.getByLabel("Slaptažodis").fill("Demo123!labai");
  await page.getByLabel(/Sutinku su/).check();
  await page.getByRole("button", { name: "Sukurti paskyrą" }).click();

  await expect(page).toHaveURL(/\/paskyra$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Labas, E2E");
  await expect(page.getByText("Lojalumo kortelė")).toBeVisible();
});

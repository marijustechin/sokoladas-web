import path from "node:path";
import { expect, test } from "./setup";

async function loginAsAdmin(page: import("@playwright/test").Page) {
  await page.goto("/admin/prisijungti");
  await page.getByLabel("El. paštas").fill(
    process.env.SEED_ADMIN_EMAIL ?? "admin@sokoladomeistrai.lt",
  );
  await page.getByLabel("Slaptažodis").fill(process.env.SEED_ADMIN_PASSWORD ?? "Demo123!");
  await page.getByRole("button", { name: "Prisijungti" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { level: 1, name: "Apžvalga" })).toBeVisible();
}

test("administratorius mato apžvalgą ir užsakymus", async ({ page }) => {
  await loginAsAdmin(page);
  await expect(page.getByText("Naujausi užsakymai")).toBeVisible();

  await page.getByRole("link", { name: "Užsakymai", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Užsakymai" })).toBeVisible();
  await expect(page.getByText("SM-2026-100001")).toBeVisible();

  await page.getByText("SM-2026-100001").click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Užsakymas SM-2026-100001");
  await expect(page.getByText("Valdyti užsakymą")).toBeVisible();
  await expect(page.getByText("Demo Pirkėjas").first()).toBeVisible();
});

test("administratorius sukuria gaminį su nuotrauka, patikrina ir ištrina", async ({ page }) => {
  const unique = Date.now();
  const name = `E2E testinis gaminys ${unique}`;

  await loginAsAdmin(page);
  await page.getByRole("link", { name: /Produktai/ }).click();
  await page.getByRole("link", { name: "+ Naujas gaminys" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Naujas gaminys" })).toBeVisible();

  await page.getByLabel("Pavadinimas *").fill(name);
  const slug = await page.locator("#slug").inputValue();
  expect(slug).toMatch(/^e2e-testinis-gaminys-\d+$/);
  await page.getByLabel("Kategorija *").selectOption({ index: 0 });
  await page
    .getByLabel("Trumpas aprašymas (kortelei) *")
    .fill("Automatinio testo sukurtas demonstracinis gaminys.");
  await page
    .getByLabel("Pilnas aprašymas *")
    .fill("Šis gaminys sukurtas Playwright scenarijaus ir po patikros ištrinamas.");
  await page.getByLabel("Įprasta kaina (€) *").fill("9.90");
  await page.getByLabel("Paskelbtas pirkėjams").check();
  await page.getByRole("button", { name: "Sukurti gaminį" }).click();

  await expect(page).toHaveURL(/\/admin\/produktai\/[a-z0-9]+$/);
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

  const fixture = path.resolve(
    __dirname,
    "../../apps/api/prisma/seed-assets/dark-pieces.jpg",
  );
  await page.locator("#image-file").setInputFiles(fixture);
  await page.getByRole("button", { name: "Įkelti nuotrauką" }).click();
  await expect(page.getByText("1 / 8")).toBeVisible({ timeout: 30_000 });

  await page.goto(`/parduotuve/${slug}`);
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(page.getByText("9,90 €").first()).toBeVisible();

  await page.goto("/admin/produktai?q=" + encodeURIComponent(name));
  await page.getByText(name).first().click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Ištrinti gaminį" }).click();
  await expect(page).toHaveURL(/\/admin\/produktai$/);

  await page.goto(`/parduotuve/${slug}`);
  await expect(page.getByText("Šio gabalėlio neradome")).toBeVisible();
});

test("administratorius mato individualių užsakymų užklausas", async ({ page }) => {
  await loginAsAdmin(page);
  await page.getByRole("link", { name: "Užklausos", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Užklausos" })).toBeVisible();
  await expect(page.getByText("Demo Užsakovas")).toBeVisible();
  await expect(page.getByText("Individualus užsakymas").first()).toBeVisible();
});

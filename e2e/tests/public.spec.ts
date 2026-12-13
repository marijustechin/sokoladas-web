import { expect, test } from "./setup";

/**
 * Pirkėjo kelias: nuo pradžios iki apmokėto demonstracinio užsakymo.
 * Scenarijus naudoja seed duomenis ir sukuria naują DEMO užsakymą.
 */
test("pirkėjas randa gaminį, įdeda į krepšelį ir pateikia užsakymą", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Rankų darbo šokoladas",
  );
  await expect(page.getByText("Meistro pasirinkimas")).toBeVisible();

  await page.goto("/parduotuve");
  await expect(page.getByRole("heading", { level: 1, name: "Parduotuvė" })).toBeVisible();
  await expect(page.getByText("Rasta:")).toBeVisible();

  await page.goto("/parduotuve/riesutu-ir-tamsaus-sokolado-plytele");
  await expect(
    page.getByRole("heading", { level: 1, name: /Riešutų ir tamsaus šokolado plytelė/ }),
  ).toBeVisible();
  await expect(page.getByText(/Demonstracinis gaminys/)).toBeVisible();

  await page.getByRole("button", { name: /Į krepšelį/ }).click();
  await expect(page.getByRole("status")).toContainText("Gaminys krepšelyje");

  await page.goto("/krepselis");
  await expect(page.getByRole("heading", { level: 1, name: "Krepšelis" })).toBeVisible();
  await expect(page.getByText("Riešutų ir tamsaus šokolado plytelė").first()).toBeVisible();

  await page.getByRole("link", { name: "Tęsti užsakymą" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Užsakymo patvirtinimas" }),
  ).toBeVisible();

  await page.getByLabel("Vardas ir pavardė *").fill("E2E Pirkėjas");
  await page.getByLabel("Telefonas *").fill("+37060012345");
  await page.getByLabel("El. paštas *").fill("e2e@example.com");
  await page.getByLabel(/Susipažinau su/).check();

  await page.getByRole("button", { name: "Patvirtinti užsakymą" }).click();

  await expect(page).toHaveURL(/\/uzsakymas\/SM-\d{4}-\d{6}\?token=/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Užsakymas SM-");
  await expect(page.getByText("Tai demonstracinis užsakymas")).toBeVisible();

  await page.getByRole("button", { name: "Apmokėti testiniu būdu" }).click();
  await expect(page.getByText("Mokėjimas patvirtintas (demo).")).toBeVisible();
  await expect(page.getByText("Apmokėtas").first()).toBeVisible();
});

test("katalogą galima filtruoti ir ieškoti", async ({ page }) => {
  await page.goto("/parduotuve?category=triufeliai");
  await expect(
    page.getByRole("heading", { level: 1, name: "Triufeliai" }),
  ).toBeVisible();
  await expect(page.getByText("Triufelių rinkinys „Meistro“").first()).toBeVisible();

  await page.goto("/parduotuve?q=karstos");
  await expect(page.getByText("Karštos kakavos rinkinys").first()).toBeVisible();

  await page.goto("/parduotuve?q=nesamoninga-paieska-xyz");
  await expect(page.getByText("Pagal šiuos filtrus gaminių neradome").first()).toBeVisible();
});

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
  await expect(page.getByText(/Demonstracinė prekė/).first()).toBeVisible();

  await page.getByRole("button", { name: /Į krepšelį/ }).click();
  await expect(page.getByRole("status")).toContainText("Prekė krepšelyje");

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
  await expect(page.getByText("Pagal šiuos filtrus prekių neradome").first()).toBeVisible();
});

test("reprezentacinė dalis ir el. parduotuvė atskirtos, hierarchija veikia", async ({
  page,
}) => {
  await page.goto("/");
  const shopLink = page.getByRole("link", { name: "El. parduotuvė", exact: true }).first();
  await expect(shopLink).toBeVisible();

  await page.getByRole("link", { name: "Tortai", exact: true }).first().click();
  await expect(page).toHaveURL(/\/kategorijos\/tortai$/);
  await expect(page.getByRole("heading", { level: 1, name: "Tortai" })).toBeVisible();
  // Tėvinė kategorija rodo ir palikuonių (Proginiai tortai) gaminius.
  await expect(page.getByText("Šokoladinis tortas „Klasika“").first()).toBeVisible();
  await expect(page.locator("main")).not.toContainText("€");
  await expect(page.getByRole("link", { name: "Pirk internetu" })).toBeVisible();

  await page.goto("/gaminiai/sokoladinis-tortas-klasika");
  await expect(
    page.getByRole("heading", { level: 1, name: "Šokoladinis tortas „Klasika“" }),
  ).toBeVisible();
  await expect(page.locator("main")).not.toContainText("€");
  await expect(page.getByRole("button", { name: /Į krepšelį/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Pirk internetu" })).toBeVisible();

  await page.goto("/parduotuve");
  await expect(page.getByText("Riešutų ir tamsaus šokolado plytelė").first()).toBeVisible();
  await expect(page.getByText("Sviestiniai sausainiai su šokoladu")).toHaveCount(0);
  await expect(page.getByText("Tik parduotuvėje")).toHaveCount(0);

  // El. parduotuvės tėvinė kategorija apima vaikinės kategorijos gaminius.
  await page.goto("/parduotuve?category=sokolado-plyteles");
  await expect(page.getByText("Riešutų ir tamsaus šokolado plytelė").first()).toBeVisible();
});

test("pirkėjas perka variantinį gaminį ir mato pasirinktą variantą užsakyme", async ({
  page,
}) => {
  await page.goto("/parduotuve/sokoladine-figura");
  await expect(
    page.getByRole("heading", { level: 1, name: "Šokoladinė figūrėlė" }),
  ).toBeVisible();
  await expect(page.getByText("Šokolado rūšis", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Juodasis", exact: true }).click();
  await expect(page.getByRole("button", { name: "Juodasis", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: /Į krepšelį/ }).click();
  await expect(page.getByRole("status")).toContainText("Prekė krepšelyje");

  await page.goto("/krepselis");
  await expect(page.getByText("Šokoladinė figūrėlė").first()).toBeVisible();
  await expect(page.getByText("Juodasis", { exact: true }).first()).toBeVisible();

  await page.getByRole("link", { name: "Tęsti užsakymą" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Užsakymo patvirtinimas" }),
  ).toBeVisible();
  await page.getByLabel("Vardas ir pavardė *").fill("E2E Varianto Pirkėjas");
  await page.getByLabel("Telefonas *").fill("+37060012346");
  await page.getByLabel("El. paštas *").fill("e2e@example.com");
  await page.getByLabel(/Susipažinau su/).check();
  await page.getByRole("button", { name: "Patvirtinti užsakymą" }).click();

  await expect(page).toHaveURL(/\/uzsakymas\/SM-\d{4}-\d{6}\?token=/);
  await expect(page.getByText("Šokoladinė figūrėlė").first()).toBeVisible();
  await expect(page.getByText("Juodasis", { exact: true }).first()).toBeVisible();
});

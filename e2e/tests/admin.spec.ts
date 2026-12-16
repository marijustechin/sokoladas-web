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

test("administratoriaus sąrašų filtrai veikia automatiškai be viso puslapio perkrovimo", async ({
  page,
}) => {
  await loginAsAdmin(page);
  await page.goto("/admin/produktai");
  await expect(page.getByRole("heading", { level: 1, name: "Prekės" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Filtruoti" })).toHaveCount(0);
  await page.evaluate(() => {
    (window as unknown as { __noReload?: boolean }).__noReload = true;
  });

  await page.locator("#category").selectOption("kepiniai");
  await expect(page).toHaveURL(/category=kepiniai/);
  await expect(page.getByText("Šokoladiniai braunis").first()).toBeVisible();
  await expect(page.getByText("Tamsaus šokolado lūženiai").first()).toHaveCount(0);

  await page.locator("#online").selectOption("showcase");
  await expect(page).toHaveURL(/online=showcase/);
  await expect(page).toHaveURL(/category=kepiniai/);
  const braunisRow = page.getByRole("link", { name: /Šokoladiniai braunis/ }).first();
  await expect(braunisRow).toBeVisible();
  await expect(braunisRow).toContainText("—");
  await expect(braunisRow).not.toContainText("2,80");

  await page.locator("#q").fill("braunis");
  await expect(page).toHaveURL(/q=braunis/);
  await expect(page.getByText("Šokoladiniai braunis").first()).toBeVisible();
  expect(
    await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload),
  ).toBe(true);

  await page.goto("/admin/uzsakymai");
  await expect(page.getByRole("button", { name: "Ieškoti" })).toHaveCount(0);
  await page.evaluate(() => {
    (window as unknown as { __noReload?: boolean }).__noReload = true;
  });
  await page.getByRole("button", { name: "Gauti", exact: true }).click();
  await expect(page).toHaveURL(/status=NEW/);
  await page.locator("#q").fill("Demo");
  await expect(page).toHaveURL(/q=Demo/);
  await expect(page.getByText("SM-2026-100003").first()).toBeVisible();
  expect(
    await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload),
  ).toBe(true);

  await page.goto("/admin/uzklausos");
  await page.evaluate(() => {
    (window as unknown as { __noReload?: boolean }).__noReload = true;
  });
  await page.getByRole("button", { name: "Vykdoma", exact: true }).click();
  await expect(page).toHaveURL(/status=IN_PROGRESS/);
  await expect(page.getByText("Demo Įmonė").first()).toBeVisible();
  await page.locator("#type").selectOption("BUSINESS_GIFT");
  await expect(page).toHaveURL(/type=BUSINESS_GIFT/);
  await expect(page).toHaveURL(/status=IN_PROGRESS/);
  await expect(page.getByText("Demo Įmonė").first()).toBeVisible();
  expect(
    await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload),
  ).toBe(true);
});

test("administratorius sukuria internetinį gaminį su nuotrauka, patikrina ir ištrina", async ({
  page,
}) => {
  const unique = Date.now();
  const name = `E2E testinis gaminys ${unique}`;

  await loginAsAdmin(page);
  await page.getByRole("link", { name: /Prekės/ }).click();
  await page.getByRole("link", { name: "+ Nauja prekė" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Nauja prekė" })).toBeVisible();

  await page.getByLabel("Pavadinimas *").fill(name);
  const slug = await page.locator("#slug").inputValue();
  expect(slug).toMatch(/^e2e-testinis-gaminys-\d+$/);
  await page.getByLabel("Kategorija *").selectOption({ index: 0 });
  await page
    .getByLabel("Aprašymas *")
    .fill("Šis gaminys sukurtas Playwright scenarijaus ir po patikros ištrinamas.");

  // Administravimo forma prisitaiko prie gaminio tipo.
  await expect(page.getByLabel("Įprasta kaina (€) *")).toHaveCount(0);
  await page.getByLabel("Internetinė prekė").check();
  await expect(page.getByLabel("Įprasta kaina (€) *")).toBeVisible();

  await page.getByLabel("Įprasta kaina (€) *").fill("9.90");
  await page.getByLabel("Paskelbtas svetainėje").check();
  await page.getByRole("button", { name: "Sukurti prekę" }).click();

  await expect(page).toHaveURL(/\/admin\/produktai\/(?!naujas(?:\?|$))[a-z0-9]+(?:\?.*)?$/);
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

  const fixture = path.resolve(
    __dirname,
    "../../apps/api/prisma/seed-assets/dark-pieces.jpg",
  );
  const fixture2 = path.resolve(
    __dirname,
    "../../apps/api/prisma/seed-assets/milk-pieces.jpg",
  );
  await page.locator("#product-image-input").setInputFiles([fixture, fixture2]);
  await expect(page.getByText("dark-pieces.jpg")).toBeVisible();
  await expect(page.getByText("milk-pieces.jpg")).toBeVisible();
  await expect(page.getByRole("button", { name: /Įkelti nuotrauk/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Išsaugoti pakeitimus" }).click();
  await expect(page.getByText("Paruoštos įkelti nuotraukos")).toHaveCount(0, {
    timeout: 30_000,
  });
  await expect(page.getByRole("status")).toContainText("Pakeitimai išsaugoti");
  await expect(page.getByRole("button", { name: "Išsaugoti pakeitimus" })).toBeEnabled();
  await expect(page.getByText("2 / 8")).toBeVisible();
  await expect(page.getByText("Pagrindinė", { exact: true })).toHaveCount(1);

  await Promise.all([
    page.waitForResponse(
      (response) =>
        response.url().includes("/images/order") &&
        response.request().method() === "POST" &&
        response.ok(),
    ),
    page.getByRole("button", { name: "Padaryti pagrindine" }).click(),
  ]);
  await expect(page.getByText("Pagrindinė", { exact: true })).toHaveCount(1);

  await Promise.all([
    page.waitForResponse(
      (response) =>
        response.url().includes("/replace") && response.ok(),
    ),
    page.locator('input[id^="replace-image-"]').first().setInputFiles(fixture2),
  ]);

  await Promise.all([
    page.waitForResponse(
      (response) =>
        response.url().includes("/images/") &&
        response.request().method() === "DELETE" &&
        response.ok(),
    ),
    (async () => {
      page.once("dialog", (dialog) => dialog.accept());
      await page.getByRole("button", { name: "Ištrinti nuotrauką" }).first().click();
    })(),
  ]);
  await expect(page.getByText("1 / 8")).toBeVisible({ timeout: 30_000 });

  await page.goto(`/parduotuve/${slug}`);
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(page.getByText("9,90 €").first()).toBeVisible();

  await page.goto("/admin/produktai?q=" + encodeURIComponent(name));
  await page.getByText(name).first().click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Ištrinti prekę" }).click();
  await expect(page).toHaveURL(/\/admin\/produktai$/);

  await page.goto(`/parduotuve/${slug}`);
  await expect(page.getByText("Šio gabalėlio neradome")).toBeVisible();
});

test("administratorius įkelia 1000×500 WebP nuotraukas naujam ir esamam reprezentaciniam gaminiui vien išsaugant", async ({
  page,
}) => {
  const unique = Date.now();
  const name = `E2E reprezentacinis gaminys ${unique}`;
  const fixture = path.resolve(__dirname, "../fixtures/tortas-1000x500.webp");

  await loginAsAdmin(page);
  await page.goto("/admin/produktai/naujas");
  await page.getByLabel("Pavadinimas *").fill(name);
  const slug = await page.locator("#slug").inputValue();
  await page.getByLabel("Kategorija *").selectOption({ index: 0 });
  await page
    .getByLabel("Aprašymas *")
    .fill("Šis gaminys rodomas reprezentacinėje svetainės dalyje ir ištrinamas po patikros.");
  await expect(page.getByRole("textbox", { name: "SEO pavadinimas" })).toHaveCount(0);
  await expect(page.getByRole("textbox", { name: "SEO aprašymas" })).toHaveCount(0);

  await page.locator("#product-image-input").setInputFiles(fixture);
  await expect(page.getByText("tortas-1000x500.webp")).toBeVisible();
  await expect(page.getByRole("button", { name: /Įkelti nuotrauk/ })).toHaveCount(0);

  await page.getByLabel("Paskelbtas svetainėje").check();
  await expect(page.getByLabel("Internetinė prekė")).not.toBeChecked();
  await expect(page.getByLabel("Įprasta kaina (€) *")).toHaveCount(0);
  await page.getByRole("button", { name: "Sukurti prekę" }).click();

  await expect(page).toHaveURL(/\/admin\/produktai\/(?!naujas(?:\?|$))[a-z0-9]+(?:\?.*)?$/);
  const editUrl = page.url().split("?")[0];
  await expect(page.getByText("1 / 8")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("status")).toContainText("Pakeitimai išsaugoti");
  await expect(page.getByRole("button", { name: "Išsaugoti pakeitimus" })).toBeEnabled();

  // Patikriname, kad nuotrauka išliko po puslapio perkrovimo.
  await page.reload();
  await expect(page.getByText("1 / 8")).toBeVisible();
  const gallerySection = page.locator("section", { hasText: "Prekės nuotraukos" });
  await expect(gallerySection.locator("img")).toHaveCount(1);

  await page.goto(`/kategorijos/konditerija`);
  const card = page.getByRole("link", { name, exact: true });
  await expect(card).toBeVisible();
  await expect(card).toContainText(name);
  await expect(card).not.toContainText("Susipažinti");
  await expect(card).not.toContainText("reprezentacinėje svetainės dalyje");
  const cardImageBox = await card.locator("img").first().boundingBox();
  expect(cardImageBox).not.toBeNull();
  expect(cardImageBox!.width / cardImageBox!.height).toBeGreaterThan(1.9);
  expect(cardImageBox!.width / cardImageBox!.height).toBeLessThan(2.1);

  await page.goto(`/gaminiai/${slug}`);
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(page.getByRole("link", { name: "Pirk internetu" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Į krepšelį/ })).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("€");
  const galleryBox = await page.locator("main img").first().boundingBox();
  expect(galleryBox).not.toBeNull();
  expect(galleryBox!.width / galleryBox!.height).toBeGreaterThan(1.9);
  expect(galleryBox!.width / galleryBox!.height).toBeLessThan(2.1);

  // Tas pats scenarijus esamam (jau sukurtam) reprezentaciniam gaminiui:
  // pasirenkame antrą 1000×500 WebP nuotrauką ir spaudžiame tik „Išsaugoti pakeitimus“.
  await page.goto(editUrl);
  await page.locator("#product-image-input").setInputFiles(fixture);
  await expect(page.getByText("tortas-1000x500.webp")).toBeVisible();
  await expect(page.getByRole("button", { name: /Įkelti nuotrauk/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Išsaugoti pakeitimus" }).click();
  await expect(page.getByText("Paruoštos įkelti nuotraukos")).toHaveCount(0, {
    timeout: 30_000,
  });
  await expect(page.getByRole("status")).toContainText("Pakeitimai išsaugoti");
  await expect(page.getByRole("button", { name: "Išsaugoti pakeitimus" })).toBeEnabled();
  await expect(page.getByText("2 / 8")).toBeVisible();
  // Be rankinio puslapio perkrovimo galerija jau atsinaujino.
  await expect(page.locator("section", { hasText: "Prekės nuotraukos" }).locator("img")).toHaveCount(2);
  await page.reload();
  await expect(page.getByText("2 / 8")).toBeVisible();
  await expect(page.locator("section", { hasText: "Prekės nuotraukos" }).locator("img")).toHaveCount(2);

  await page.goto(`/kategorijos/konditerija`);
  await expect(page.getByRole("link", { name, exact: true })).toBeVisible();
  await page.goto(`/gaminiai/${slug}`);
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(page.locator("main").getByRole("button", { name: /Nuotrauka \d/ })).toHaveCount(2);

  // Esamo gaminio redagavimas be naujos nuotraukos, kategorijos pakeitimas ir
  // keli nuoseklūs išsaugojimai neperkraunant puslapio.
  await page.goto(editUrl);
  const categorySelect = page.getByLabel("Kategorija *");
  const kepiniaiValue = await categorySelect
    .locator("option", { hasText: /Kepiniai$/ })
    .first()
    .getAttribute("value");
  expect(kepiniaiValue).toBeTruthy();
  await categorySelect.selectOption(kepiniaiValue!);
  await page.getByRole("button", { name: "Išsaugoti pakeitimus" }).click();
  await expect(page.getByRole("status")).toContainText("Pakeitimai išsaugoti");
  await expect(page.getByRole("button", { name: "Išsaugoti pakeitimus" })).toBeEnabled();
  await expect(page.getByRole("button", { name: "Saugoma…" })).toHaveCount(0);

  const updatedDescription = "Atnaujintas E2E aprašymas po kategorijos pakeitimo.";
  await page.getByLabel("Aprašymas *").fill(updatedDescription);
  await page.getByRole("button", { name: "Išsaugoti pakeitimus" }).click();
  await expect(page.getByRole("status")).toContainText("Pakeitimai išsaugoti");
  await expect(page.getByRole("button", { name: "Išsaugoti pakeitimus" })).toBeEnabled();
  await page.reload();
  await expect(page.getByText("2 / 8")).toBeVisible();
  await expect(page.getByLabel("Kategorija *")).toHaveValue(kepiniaiValue!);
  await expect(page.getByLabel("Aprašymas *")).toHaveValue(updatedDescription);

  await page.goto("/admin/produktai?q=" + encodeURIComponent(name));
  await page.getByText(name).first().click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Ištrinti prekę" }).click();
  await expect(page).toHaveURL(/\/admin\/produktai$/);
});

test("administratorius gauna klaidos pranešimą ir gali pakartoti išsaugojimą po nepavykusio nuotraukos įkėlimo", async ({
  page,
}) => {
  const unique = Date.now();
  const name = `E2E klaidos scenarijus ${unique}`;
  const badFixture = path.resolve(__dirname, "../fixtures/blogas-failas.webp");

  await loginAsAdmin(page);
  await page.goto("/admin/produktai/naujas");
  await page.getByLabel("Pavadinimas *").fill(name);
  await page.getByLabel("Kategorija *").selectOption({ index: 0 });
  await page
    .getByLabel("Aprašymas *")
    .fill("Gaminys klaidos scenarijaus patikrinimui.");
  await page.getByLabel("Paskelbtas svetainėje").check();
  await page.getByRole("button", { name: "Sukurti prekę" }).click();
  await expect(page).toHaveURL(/\/admin\/produktai\/(?!naujas(?:\?|$))[a-z0-9]+(?:\?.*)?$/);
  await expect(page.getByRole("button", { name: "Išsaugoti pakeitimus" })).toBeEnabled();

  await page.locator("#product-image-input").setInputFiles(badFixture);
  await expect(page.getByText("blogas-failas.webp")).toBeVisible();
  await page.getByRole("button", { name: "Išsaugoti pakeitimus" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "nuotraukų įkelti nepavyko" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Išsaugoti pakeitimus" })).toBeEnabled();
  await expect(page.getByText("blogas-failas.webp")).toBeVisible();

  await page.getByRole("button", { name: "Pašalinti blogas-failas.webp" }).click();
  await expect(page.getByText("blogas-failas.webp")).toHaveCount(0);
  await page.getByRole("button", { name: "Išsaugoti pakeitimus" }).click();
  await expect(page.getByRole("status")).toContainText("Pakeitimai išsaugoti");
  await expect(page.getByRole("button", { name: "Išsaugoti pakeitimus" })).toBeEnabled();

  await page.goto("/admin/produktai?q=" + encodeURIComponent(name));
  await page.getByText(name).first().click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Ištrinti prekę" }).click();
  await expect(page).toHaveURL(/\/admin\/produktai$/);
});

test("administratorius valdo variantus, o krepšelis atmeta deaktyvuotą variantą", async ({
  page,
}) => {
  const unique = Date.now();
  const name = `E2E variantinis gaminys ${unique}`;

  await loginAsAdmin(page);
  await page.goto("/admin/produktai/naujas");
  await page.getByLabel("Pavadinimas *").fill(name);
  const slug = await page.locator("#slug").inputValue();
  await page.getByLabel("Kategorija *").selectOption({ index: 0 });
  await page
    .getByLabel("Aprašymas *")
    .fill("Šis variantinis gaminys sukurtas testui ir po patikros ištrinamas.");
  await page.getByLabel("Internetinė prekė").check();
  await page.getByLabel("Įprasta kaina (€) *").fill("12.00");
  await page.getByLabel("Paskelbtas svetainėje").check();
  await page.getByLabel("Varianto požymis").fill("Dydis");
  await page.getByRole("button", { name: "+ Pridėti variantą" }).click();
  await page.getByRole("button", { name: "+ Pridėti variantą" }).click();
  await page.locator("#variant-name-0").fill("Mažas");
  await page.locator("#variant-name-1").fill("Didelis");
  await page.getByRole("button", { name: "Sukurti prekę" }).click();
  await expect(page).toHaveURL(/\/admin\/produktai\/(?!naujas(?:\?|$))[a-z0-9]+(?:\?.*)?$/);

  await page.goto(`/parduotuve/${slug}`);
  await page.getByRole("button", { name: "Mažas", exact: true }).click();
  await page.getByRole("button", { name: /Į krepšelį/ }).click();
  await page.getByRole("button", { name: "Didelis", exact: true }).click();
  await page.getByRole("button", { name: /Į krepšelį/ }).click();

  await page.goto("/krepselis");
  await expect(page.getByText("Mažas", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Didelis", { exact: true }).first()).toBeVisible();

  await page.goto("/admin/produktai?q=" + encodeURIComponent(name));
  await page.getByText(name).first().click();
  await page.getByRole("checkbox", { name: "Didelis aktyvus" }).uncheck();
  await Promise.all([
    page.waitForResponse(
      (response) =>
        response.url().includes("/api/admin/products/") &&
        response.request().method() === "POST" &&
        response.ok(),
    ),
    page.getByRole("button", { name: "Išsaugoti pakeitimus" }).click(),
  ]);

  await page.goto("/krepselis");
  await expect(page.getByRole("button", { name: "Pašalinti neprieinamus" })).toBeVisible();
  await expect(page.locator("main")).toContainText("nebeparduodamas");
  await page.getByRole("button", { name: "Pašalinti neprieinamus" }).click();
  await expect(page.getByText("Mažas", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Didelis", { exact: true })).toHaveCount(0);

  await page.goto("/admin/produktai?q=" + encodeURIComponent(name));
  await page.getByText(name).first().click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Ištrinti prekę" }).click();
  await expect(page).toHaveURL(/\/admin\/produktai$/);
});

test("administratorius priskiria kategorijai tėvinę kategoriją", async ({ page }) => {
  const unique = Date.now();
  const name = `E2E subkategorija ${unique}`;

  await loginAsAdmin(page);
  await page.goto("/admin/kategorijos");
  await page.getByRole("button", { name: "+ Nauja" }).click();
  await page.getByLabel("Pavadinimas *").fill(name);
  const parentSelect = page.getByLabel("Tėvinė kategorija");
  const tortaiValue = await parentSelect
    .locator("option", { hasText: /Tortai$/ })
    .first()
    .getAttribute("value");
  expect(tortaiValue).toBeTruthy();
  await parentSelect.selectOption(tortaiValue!);
  await page.getByRole("button", { name: "Išsaugoti" }).click();
  await expect(page.getByText(name).first()).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Ištrinti" }).click();
  await expect(page.getByText(name)).toHaveCount(0);
});

test("administratorius mato individualių užsakymų užklausas", async ({ page }) => {
  await loginAsAdmin(page);
  await page.getByRole("link", { name: "Užklausos", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Užklausos" })).toBeVisible();
  await expect(page.getByText("Demo Užsakovas")).toBeVisible();
  await expect(
    page.locator("article").getByText("Individualus užsakymas").first(),
  ).toBeVisible();
});

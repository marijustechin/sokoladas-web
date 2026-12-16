import { expect, test } from "./setup";

test.use({ viewport: { width: 390, height: 844 } });

test("mobilusis meniu tamsus, uždaromas pasirinkus nuorodą ir atkuria slinktį", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Atidaryti meniu" }).click();
  const menu = page.getByTestId("mobile-menu");
  await expect(menu).toBeVisible();
  await expect(menu).toHaveCSS("background-color", "rgb(58, 31, 20)");
  await expect(menu).toHaveCSS("color", "rgb(235, 220, 205)");
  const logoSrc = await menu
    .getByRole("img", { name: "Šokolado meistrai" })
    .getAttribute("src");
  expect(logoSrc).toContain("sm-logo-creme.webp");
  await expect(page.getByTestId("mobile-menu-backdrop")).toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");

  await menu.getByRole("link", { name: "Tortai", exact: true }).click();
  await expect(page).toHaveURL(/\/kategorijos\/tortai$/);
  await expect(page.getByRole("heading", { level: 1, name: "Tortai" })).toBeVisible();
  await expect(page.getByTestId("mobile-menu")).toHaveCount(0);
  await expect(page.getByTestId("mobile-menu-backdrop")).toHaveCount(0);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");

  // Pasirinkus jau atidaryto puslapio nuorodą meniu taip pat uždaromas.
  await page.getByRole("button", { name: "Atidaryti meniu" }).click();
  await expect(page.getByTestId("mobile-menu")).toBeVisible();
  await page
    .getByTestId("mobile-menu")
    .getByRole("link", { name: "Tortai", exact: true })
    .click();
  await expect(page.getByTestId("mobile-menu")).toHaveCount(0);
  await expect(page.getByTestId("mobile-menu-backdrop")).toHaveCount(0);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  await expect(page).toHaveURL(/\/kategorijos\/tortai$/);

  // Antrinė navigacijos nuoroda taip pat uždaroma ir grąžina slinktį.
  await page.getByRole("button", { name: "Atidaryti meniu" }).click();
  await page
    .getByTestId("mobile-menu")
    .getByRole("link", { name: "Kontaktai", exact: true })
    .click();
  await expect(page).toHaveURL(/\/kontaktai$/);
  await expect(page.getByTestId("mobile-menu")).toHaveCount(0);
  await expect(page.getByTestId("mobile-menu-backdrop")).toHaveCount(0);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
});

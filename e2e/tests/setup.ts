import { test as base } from "@playwright/test";

/**
 * Visi scenarijai paleidžiami su jau priimtu slapukų pasirinkimu, kad
 * kvietimas netrukdytų sąveikai su forma.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      try {
        window.localStorage.setItem("sm-cookie-choice", "all");
      } catch {
        // ignore
      }
    });
    await use(page);
  },
});

export { expect } from "@playwright/test";

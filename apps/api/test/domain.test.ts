import { describe, expect, it } from "vitest";
import { effectivePrice, isOnlineSellable } from "../src/catalog/pricing";
import { canTransition, calculateShipping } from "../src/orders/shipping";

const base = {
  priceCents: 1000,
  promoPriceCents: null,
  promoStartsAt: null,
  promoEndsAt: null,
};

describe("effectivePrice", () => {
  it("grąžina įprastą kainą, kai akcijos nėra", () => {
    const result = effectivePrice(base);
    expect(result).toMatchObject({
      priceCents: 1000,
      regularPriceCents: 1000,
      isPromo: false,
      discountPercent: 0,
    });
  });

  it("taiko akciją, kai laikas patenka į intervalą", () => {
    const now = new Date("2026-06-10T12:00:00Z");
    const result = effectivePrice(
      {
        priceCents: 1000,
        promoPriceCents: 800,
        promoStartsAt: new Date("2026-06-01T00:00:00Z"),
        promoEndsAt: new Date("2026-06-30T23:59:59Z"),
      },
      now,
    );
    expect(result).toMatchObject({
      priceCents: 800,
      regularPriceCents: 1000,
      isPromo: true,
      discountPercent: 20,
    });
  });

  it("netaiko akcijos prieš jos pradžią", () => {
    const now = new Date("2026-05-31T23:59:00Z");
    const result = effectivePrice(
      {
        priceCents: 1000,
        promoPriceCents: 800,
        promoStartsAt: new Date("2026-06-01T00:00:00Z"),
        promoEndsAt: null,
      },
      now,
    );
    expect(result.isPromo).toBe(false);
    expect(result.priceCents).toBe(1000);
  });

  it("netaiko akcijos pasibaigus laikui", () => {
    const now = new Date("2026-07-01T00:00:01Z");
    const result = effectivePrice(
      {
        priceCents: 1000,
        promoPriceCents: 800,
        promoStartsAt: null,
        promoEndsAt: new Date("2026-07-01T00:00:00Z"),
      },
      now,
    );
    expect(result.isPromo).toBe(false);
  });

  it("ignoruoja akciją, kuri nemažina kainos", () => {
    const result = effectivePrice({
      priceCents: 1000,
      promoPriceCents: 1000,
      promoStartsAt: null,
      promoEndsAt: null,
    });
    expect(result.isPromo).toBe(false);
  });

  it("reprezentaciniam gaminiui be kainos grąžina nulį", () => {
    const result = effectivePrice({
      priceCents: null,
      promoPriceCents: null,
      promoStartsAt: null,
      promoEndsAt: null,
    });
    expect(result.priceCents).toBe(0);
    expect(result.isPromo).toBe(false);
  });
});

describe("isOnlineSellable", () => {
  it("leidžia pirkti tik paskelbtą internetinį gaminį", () => {
    expect(isOnlineSellable({ isPublished: true, isOnline: true })).toBe(true);
    expect(isOnlineSellable({ isPublished: false, isOnline: true })).toBe(false);
    expect(isOnlineSellable({ isPublished: true, isOnline: false })).toBe(false);
  });

  it("neįtraukia variantinio gaminio be aktyvių variantų", () => {
    expect(
      isOnlineSellable({
        isPublished: true,
        isOnline: true,
        variants: [{ isActive: false }],
      }),
    ).toBe(false);
    expect(
      isOnlineSellable({
        isPublished: true,
        isOnline: true,
        variants: [{ isActive: false }, { isActive: true }],
      }),
    ).toBe(true);
  });
});

describe("calculateShipping", () => {
  const rules = { shippingFeeCents: 350, freeShippingThresholdCents: 4000 };

  it("atsiėmimas visada nemokamas", () => {
    expect(calculateShipping("PICKUP", 100, rules)).toBe(0);
    expect(calculateShipping("PICKUP", 10000, rules)).toBe(0);
  });

  it("taiko pristatymo mokestį žemiau slenksčio", () => {
    expect(calculateShipping("DELIVERY", 3999, rules)).toBe(350);
  });

  it("netaiko mokesčio nuo slenksčio", () => {
    expect(calculateShipping("DELIVERY", 4000, rules)).toBe(0);
    expect(calculateShipping("DELIVERY", 5000, rules)).toBe(0);
  });

  it("neturi mokesčio tuščiam krepšeliui", () => {
    expect(calculateShipping("DELIVERY", 0, rules)).toBe(0);
  });
});

describe("canTransition", () => {
  it("leidžia teisėtus būsenų perėjimus", () => {
    expect(canTransition("NEW", "PAID")).toBe(true);
    expect(canTransition("PAID", "PREPARING")).toBe(true);
    expect(canTransition("PREPARING", "SHIPPED")).toBe(true);
    expect(canTransition("SHIPPED", "COMPLETED")).toBe(true);
  });

  it("draudžia šuolį per žingsnius", () => {
    expect(canTransition("NEW", "COMPLETED")).toBe(false);
    expect(canTransition("COMPLETED", "NEW")).toBe(false);
  });

  it("leidžia palikti būseną nepakeistą", () => {
    expect(canTransition("NEW", "NEW")).toBe(true);
  });
});

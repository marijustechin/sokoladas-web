import { describe, expect, it } from "vitest";
import { formatPrice, imageSrcSet, pluralize } from "./format";
import { centsToEuros, eurosToCents, slugifyLt, toDateTimeLocal } from "./admin-format";

describe("formatPrice", () => {
  it("formatuoja centus į eurus", () => {
    expect(formatPrice(1250)).toContain("12,50");
    expect(formatPrice(1250)).toContain("€");
  });

  it("formatuoja nulį", () => {
    expect(formatPrice(0)).toContain("0,00");
  });
});

describe("pluralize", () => {
  const forms: [string, string, string] = ["gaminys", "gaminiai", "gaminių"];

  it("parenka vienaskaitą", () => {
    expect(pluralize(1, forms)).toBe("gaminys");
    expect(pluralize(21, forms)).toBe("gaminys");
  });

  it("parenka daugiskaitą", () => {
    expect(pluralize(2, forms)).toBe("gaminiai");
    expect(pluralize(10, forms)).toBe("gaminių");
    expect(pluralize(11, forms)).toBe("gaminių");
    expect(pluralize(0, forms)).toBe("gaminių");
  });
});

describe("imageSrcSet", () => {
  it("sudaro tvarkingą srcset pagal plotį", () => {
    const result = imageSrcSet({
      id: "1",
      alt: "test",
      path: "/media/a-960.webp",
      width: 960,
      height: 960,
      variants: [
        { width: 960, path: "/media/a-960.webp" },
        { width: 480, path: "/media/a-480.webp" },
      ],
    });
    expect(result).toBe("/media/a-480.webp 480w, /media/a-960.webp 960w");
  });

  it("grąžina undefined be nuotraukos", () => {
    expect(imageSrcSet(null)).toBeUndefined();
  });
});

describe("slugifyLt", () => {
  it("paverčia lietuvišką pavadinimą adresu", () => {
    expect(slugifyLt("Šokolado plytelė su riešutais")).toBe(
      "sokolado-plytele-su-riesutais",
    );
    expect(slugifyLt("  Ąžuolas / 2026  ")).toBe("azuolas-2026");
  });
});

describe("eurosToCents", () => {
  it("konvertuoja eurus su kableliu ir tašku", () => {
    expect(eurosToCents("12,50")).toBe(1250);
    expect(eurosToCents("12.50")).toBe(1250);
    expect(eurosToCents("0.05")).toBe(5);
  });

  it("grąžina NaN neteisingai reikšmei", () => {
    expect(Number.isNaN(eurosToCents("abc"))).toBe(true);
  });
});

describe("centsToEuros", () => {
  it("formatuoja centus redagavimui", () => {
    expect(centsToEuros(1250)).toBe("12.50");
    expect(centsToEuros(null)).toBe("");
  });
});

describe("toDateTimeLocal", () => {
  it("grąžina tuščią reikšmę be datos", () => {
    expect(toDateTimeLocal(null)).toBe("");
  });

  it("grąžina datetime-local formatą", () => {
    expect(toDateTimeLocal("2026-06-01T12:30:00.000Z")).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/,
    );
  });
});

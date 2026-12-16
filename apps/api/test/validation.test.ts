import { describe, expect, it } from "vitest";
import { checkoutSchema, productSchema, registerSchema } from "@sokoladas/contracts";
import { hashPassword, verifyPassword } from "../src/auth/password";

describe("slaptažodžių maišymas", () => {
  it("patikrina teisingą slaptažodį", async () => {
    const hash = await hashPassword("Demo123!labai");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(hash).not.toContain("Demo123!labai");
    expect(await verifyPassword("Demo123!labai", hash)).toBe(true);
  });

  it("atmeta neteisingą slaptažodį", async () => {
    const hash = await hashPassword("Demo123!labai");
    expect(await verifyPassword("Demo123!kita", hash)).toBe(false);
  });

  it("sugeneruoja skirtingus maišus tam pačiam slaptažodžiui", async () => {
    const first = await hashPassword("Demo123!labai");
    const second = await hashPassword("Demo123!labai");
    expect(first).not.toBe(second);
  });
});

describe("užsakymo validacija", () => {
  const base = {
    items: [{ productId: "p1", quantity: 1 }],
    customerName: "Testas Prie Pavardis",
    email: "test@example.com",
    phone: "+37060012345",
    fulfillment: "PICKUP",
    pickupStoreId: "s1",
    notes: "",
    consent: true,
  };

  it("priima atsiėmimą su parduotuve", () => {
    expect(checkoutSchema.safeParse(base).success).toBe(true);
  });

  it("reikalauja parduotuvės atsiėmimui", () => {
    const result = checkoutSchema.safeParse({ ...base, pickupStoreId: null });
    expect(result.success).toBe(false);
  });

  it("reikalauja adreso pristatymui", () => {
    const result = checkoutSchema.safeParse({
      ...base,
      fulfillment: "DELIVERY",
      pickupStoreId: null,
      deliveryCity: "Vilnius",
    });
    expect(result.success).toBe(false);
  });

  it("priima pilną pristatymo adresą", () => {
    const result = checkoutSchema.safeParse({
      ...base,
      fulfillment: "DELIVERY",
      pickupStoreId: null,
      deliveryCity: "Vilnius",
      deliveryAddress: "Gedimino pr. 1",
      deliveryPostalCode: "LT-01103",
    });
    expect(result.success).toBe(true);
  });

  it("atmeta krepšelį be prekių", () => {
    expect(checkoutSchema.safeParse({ ...base, items: [] }).success).toBe(false);
  });
});

describe("gaminio validacija", () => {
  const base = {
    name: "Testinis gaminys",
    slug: "testinis-gaminys",
    categoryId: "c1",
    description: "Ilgesnis aprašymas",
    priceCents: 1000,
    isOnline: true,
    isPublished: false,
    isNew: false,
    isFeatured: false,
  };

  it("priima teisingą gaminį", () => {
    expect(productSchema.safeParse(base).success).toBe(true);
  });

  it("reprezentaciniam gaminiui kaina neprivaloma, o isOnline pagal nutylėjimą false", () => {
    const result = productSchema.safeParse({
      ...base,
      priceCents: null,
      isOnline: undefined,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isOnline).toBe(false);
      expect(result.data.priceCents).toBeNull();
    }
  });

  it("internetinei prekei reikalauja kainos", () => {
    expect(productSchema.safeParse({ ...base, priceCents: null }).success).toBe(false);
  });

  it("neleidžia akcijos kainos didesnės už įprastą", () => {
    expect(productSchema.safeParse({ ...base, promoPriceCents: 1200 }).success).toBe(false);
  });

  it("neleidžia netinkamo slug", () => {
    expect(productSchema.safeParse({ ...base, slug: "Blogas Adresas" }).success).toBe(false);
  });

  it("variantams reikalauja vieno požymio pavadinimo ir unikalių reikšmių", () => {
    const valid = productSchema.safeParse({
      ...base,
      variantName: "Šokolado rūšis",
      variants: [{ name: "Pieninis" }, { name: "Juodasis" }],
    });
    expect(valid.success).toBe(true);
    expect(
      productSchema.safeParse({
        ...base,
        variants: [{ name: "Pieninis" }],
      }).success,
    ).toBe(false);
    expect(
      productSchema.safeParse({
        ...base,
        variantName: "Šokolado rūšis",
        variants: [{ name: "Pieninis" }, { name: "pieninis" }],
      }).success,
    ).toBe(false);
  });

  it("krepšelio eilutėje priima variantą", () => {
    expect(
      checkoutSchema.safeParse({
        items: [{ productId: "p1", variantId: "v1", quantity: 1 }],
        customerName: "Testas Prie Pavardis",
        email: "test@example.com",
        phone: "+37060012345",
        fulfillment: "PICKUP",
        pickupStoreId: "s1",
        consent: true,
      }).success,
    ).toBe(true);
  });
});

describe("registracijos validacija", () => {
  it("reikalauja sutikimo", () => {
    const result = registerSchema.safeParse({
      name: "Testas",
      email: "test@example.com",
      password: "labai-slaptas",
      consent: false,
    });
    expect(result.success).toBe(false);
  });

  it("reikalauja bent 10 simbolių slaptažodžio", () => {
    const result = registerSchema.safeParse({
      name: "Testas",
      email: "test@example.com",
      password: "trumpas",
      consent: true,
    });
    expect(result.success).toBe(false);
  });
});

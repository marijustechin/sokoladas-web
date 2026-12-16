/**
 * Bendros API sutartys (Zod) tarp web ir API.
 *
 * Čia laikomi tik transporto lygmens modeliai ir validacija. Verslo logika
 * (kainos, pristatymas, užsakymo būsenos) lieka API aplikacijoje.
 */
import { z } from "zod";

export const localeText = (max: number) =>
  z
    .string()
    .trim()
    .min(1, "Privalomas laukas")
    .max(max, `Per ilgas tekstas (iki ${max} simbolių)`);

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Įveskite el. paštą")
  .max(254)
  .email("Neteisingas el. pašto formatas");

export const phoneSchema = z
  .string()
  .trim()
  .max(40, "Per ilgas telefono numeris")
  .regex(/^[+0-9()\s-]{6,40}$/, "Neteisingas telefono numeris");

export const passwordSchema = z
  .string()
  .min(10, "Slaptažodis turi būti bent 10 simbolių")
  .max(200, "Slaptažodis per ilgas");

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Naudokite tik lotyniškas raides, skaičius ir brūkšnelius");

export const priceCentsSchema = z
  .number()
  .int("Kaina turi būti sveikasis skaičius centais")
  .min(0)
  .max(10_000_00);

export const quantitySchema = z.number().int().min(1).max(50);

/* ── Autentifikacija ─────────────────────────────────────────── */

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Įveskite slaptažodį").max(200),
});

export const registerSchema = z.object({
  name: localeText(120),
  email: emailSchema,
  password: passwordSchema,
  phone: phoneSchema.optional().or(z.literal("")),
  consent: z.literal(true, { message: "Būtina sutikti su privatumo politika" }),
});

export const passwordResetRequestSchema = z.object({ email: emailSchema });

export const passwordResetSchema = z.object({
  token: z.string().min(10).max(200),
  password: passwordSchema,
});

export const staffCreateSchema = z.object({
  name: localeText(120),
  email: emailSchema,
  password: passwordSchema,
  role: z.enum(["EDITOR", "ADMIN"]),
});

export const staffUpdateSchema = z.object({
  name: localeText(120).optional(),
  role: z.enum(["EDITOR", "ADMIN"]).optional(),
  isActive: z.boolean().optional(),
  password: passwordSchema.optional(),
});

/* ── Katalogas ───────────────────────────────────────────────── */

export const productFlagSchema = z.enum(["isPublished", "isNew", "isFeatured", "isOnline"]);

export const productImageInputSchema = z.object({
  id: z.string().min(1),
  alt: z.string().trim().max(200).optional().default(""),
  position: z.number().int().min(0).max(100),
});

export const productVariantSchema = z.object({
  id: z.string().min(1).optional(),
  name: localeText(120),
  isActive: z.boolean().default(true),
  imageId: z.string().min(1).nullable().optional(),
  composition: z.string().trim().max(2000).optional().default(""),
  allergens: z.string().trim().max(1000).optional().default(""),
  nutrition: z.string().trim().max(2000).optional().default(""),
});

export const productSchema = z.object({
  name: localeText(160),
  slug: slugSchema,
  categoryId: z.string().min(1, "Pasirinkite kategoriją"),
  description: localeText(6000),
  composition: z.string().trim().max(2000).optional().default(""),
  allergens: z.string().trim().max(1000).optional().default(""),
  weightGrams: z.number().int().min(1).max(100_000).optional().nullable(),
  storage: z.string().trim().max(1000).optional().default(""),
  nutrition: z.string().trim().max(2000).optional().default(""),
  priceCents: priceCentsSchema.optional().nullable(),
  promoPriceCents: priceCentsSchema.optional().nullable(),
  promoStartsAt: z.string().datetime({ offset: true }).optional().nullable(),
  promoEndsAt: z.string().datetime({ offset: true }).optional().nullable(),
  isPublished: z.boolean().default(false),
  isOnline: z.boolean().default(false),
  variantName: z.string().trim().max(120).optional().default(""),
  variants: z.array(productVariantSchema).max(100).optional(),
  isNew: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  sku: z.string().trim().max(60).optional().default(""),
  // SEO laukai nėra kasdienio darbuotojo formos dalis, bet lieka DB ir API
  // suderinamumui su būsimu išmaniuoju SEO valdymu.
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(300).optional(),
}).superRefine((value, ctx) => {
  if (value.isOnline && value.priceCents == null) {
    ctx.addIssue({
      code: "custom",
      path: ["priceCents"],
      message: "Internetinei prekei nurodykite kainą",
    });
  }
  if (
    value.promoPriceCents != null &&
    value.priceCents != null &&
    value.promoPriceCents >= value.priceCents
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["promoPriceCents"],
      message: "Akcijos kaina turi būti mažesnė už įprastą kainą",
    });
  }
  if (
    value.promoPriceCents != null &&
    value.promoStartsAt &&
    value.promoEndsAt &&
    new Date(value.promoStartsAt) >= new Date(value.promoEndsAt)
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["promoEndsAt"],
      message: "Akcijos pabaiga turi būti vėlesnė už pradžią",
    });
  }
  const variants = value.variants ?? [];
  if (variants.length > 0 && !value.variantName?.trim()) {
    ctx.addIssue({
      code: "custom",
      path: ["variantName"],
      message: "Įvardykite varianto požymį (pvz., „Šokolado rūšis“)",
    });
  }
  const names = new Set<string>();
  variants.forEach((variant, index) => {
    const key = variant.name.toLocaleLowerCase("lt");
    if (names.has(key)) {
      ctx.addIssue({
        code: "custom",
        path: ["variants", index, "name"],
        message: "Varianto reikšmė turi būti unikali",
      });
    }
    names.add(key);
  });
});

export const categorySchema = z.object({
  name: localeText(120),
  slug: slugSchema,
  description: z.string().trim().max(1000).optional().default(""),
  position: z.number().int().min(0).max(1000).default(0),
  isActive: z.boolean().default(true),
  parentId: z.string().min(1).nullable().optional(),
  seoTitle: z.string().trim().max(160).optional().default(""),
  seoDescription: z.string().trim().max(300).optional().default(""),
});

export const pageSchema = z.object({
  title: localeText(160),
  slug: slugSchema,
  body: localeText(40_000),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  seoTitle: z.string().trim().max(160).optional().default(""),
  seoDescription: z.string().trim().max(300).optional().default(""),
});

export const storeSchema = z.object({
  name: localeText(160),
  city: localeText(80),
  address: localeText(200),
  phone: z.string().trim().max(40).optional().default(""),
  email: z.string().trim().max(254).optional().default(""),
  openingHours: z.string().trim().max(500).optional().default(""),
  mapUrl: z.string().trim().max(500).optional().default(""),
  isActive: z.boolean().default(true),
  position: z.number().int().min(0).max(1000).default(0),
});

export const settingsSchema = z.object({
  heroTitle: localeText(200),
  heroSubtitle: localeText(400),
  announcement: z.string().trim().max(300).optional().default(""),
  shippingFeeCents: priceCentsSchema,
  freeShippingThresholdCents: priceCentsSchema,
  contactEmail: emailSchema,
  contactPhone: z.string().trim().max(40),
  instagramUrl: z.string().trim().max(300).optional().default(""),
  facebookUrl: z.string().trim().max(300).optional().default(""),
  pickupNote: z.string().trim().max(1000).optional().default(""),
  deliveryNote: z.string().trim().max(1000).optional().default(""),
});

/* ── Krepšelis ir užsakymas ──────────────────────────────────── */

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1).nullable().optional(),
  quantity: quantitySchema,
});

export const cartValidateSchema = z.object({
  items: z.array(cartItemSchema).max(40),
});

export const fulfillmentSchema = z.enum(["PICKUP", "DELIVERY"]);

export const checkoutSchema = z.object({
  items: z.array(cartItemSchema).min(1, "Krepšelis tuščias").max(40),
  customerName: localeText(120),
  email: emailSchema,
  phone: phoneSchema,
  fulfillment: fulfillmentSchema,
  pickupStoreId: z.string().min(1).optional().nullable(),
  deliveryCity: z.string().trim().max(120).optional().nullable(),
  deliveryAddress: z.string().trim().max(300).optional().nullable(),
  deliveryPostalCode: z.string().trim().max(20).optional().nullable(),
  notes: z.string().trim().max(1000).optional().default(""),
  consent: z.literal(true, { message: "Būtina sutikti su pirkimo sąlygomis" }),
}).superRefine((value, ctx) => {
  if (value.fulfillment === "PICKUP" && !value.pickupStoreId) {
    ctx.addIssue({ code: "custom", path: ["pickupStoreId"], message: "Pasirinkite atsiėmimo parduotuvę" });
  }
  if (value.fulfillment === "DELIVERY") {
    if (!value.deliveryCity?.trim()) {
      ctx.addIssue({ code: "custom", path: ["deliveryCity"], message: "Nurodykite miestą" });
    }
    if (!value.deliveryAddress?.trim()) {
      ctx.addIssue({ code: "custom", path: ["deliveryAddress"], message: "Nurodykite adresą" });
    }
    if (!value.deliveryPostalCode?.trim()) {
      ctx.addIssue({ code: "custom", path: ["deliveryPostalCode"], message: "Nurodykite pašto kodą" });
    }
  }
});

export const orderStatusSchema = z.enum([
  "NEW",
  "PAID",
  "PREPARING",
  "READY_FOR_PICKUP",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
]);

export const orderUpdateSchema = z.object({
  status: orderStatusSchema.optional(),
  paymentStatus: z.enum(["UNPAID", "PAID", "REFUNDED"]).optional(),
  adminNote: z.string().trim().max(2000).optional(),
});

/* ── Užklausos ───────────────────────────────────────────────── */

export const inquiryTypeSchema = z.enum(["CUSTOM_ORDER", "BUSINESS_GIFT", "CONTACT"]);

export const inquirySchema = z.object({
  type: inquiryTypeSchema,
  name: localeText(120),
  email: emailSchema,
  phone: phoneSchema,
  company: z.string().trim().max(200).optional().default(""),
  preferredDate: z.string().trim().max(40).optional().default(""),
  quantity: z.number().int().min(1).max(100_000).optional().nullable(),
  budget: z.string().trim().max(80).optional().default(""),
  city: z.string().trim().max(120).optional().default(""),
  message: localeText(4000),
  consent: z.literal(true, { message: "Būtina sutikti su privatumo politika" }),
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(["NEW", "IN_PROGRESS", "ANSWERED", "CLOSED"]).optional(),
  adminNote: z.string().trim().max(4000).optional(),
});

/* ── Tipai ───────────────────────────────────────────────────── */

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type PageInput = z.infer<typeof pageSchema>;
export type StoreInput = z.infer<typeof storeSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type InquiryInput = z.infer<typeof inquirySchema>;
export type CartItemInput = z.infer<typeof cartItemSchema>;
export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type ProductVariantInput = z.infer<typeof productVariantSchema>;

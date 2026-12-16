import type { Product } from "@prisma/client";

export interface EffectivePrice {
  priceCents: number;
  regularPriceCents: number;
  isPromo: boolean;
  discountPercent: number;
  promoEndsAt: Date | null;
}

type PriceSource = Pick<
  Product,
  "priceCents" | "promoPriceCents" | "promoStartsAt" | "promoEndsAt"
>;

/**
 * Aktyvi kaina apskaičiuojama kiekvieno užklausimo metu pagal laiko langą, o ne
 * keičiama rankiniu būdu. Tai atitinka PRODUCT.md 5 skyrių.
 *
 * Reprezentaciniai gaminiai gali neturėti kainos (`priceCents = null`).
 */
export function effectivePrice(product: PriceSource, now: Date = new Date()): EffectivePrice {
  const regular = product.priceCents ?? 0;
  const hasPromo =
    product.priceCents != null &&
    product.promoPriceCents != null &&
    product.promoPriceCents < product.priceCents &&
    (!product.promoStartsAt || product.promoStartsAt.getTime() <= now.getTime()) &&
    (!product.promoEndsAt || product.promoEndsAt.getTime() > now.getTime());

  if (!hasPromo) {
    return {
      priceCents: regular,
      regularPriceCents: regular,
      isPromo: false,
      discountPercent: 0,
      promoEndsAt: null,
    };
  }

  const priceCents = product.promoPriceCents!;
  return {
    priceCents,
    regularPriceCents: regular,
    isPromo: true,
    discountPercent: Math.round(((regular - priceCents) / regular) * 100),
    promoEndsAt: product.promoEndsAt,
  };
}

type SellableSource = Pick<Product, "isPublished" | "isOnline"> & {
  variants?: Array<Pick<{ isActive: boolean }, "isActive">>;
};

/**
 * Internetinė prekė parduodama tik jei publikuota, pažymėta `isOnline` ir
 * (jei gaminys variantinis) turi bent vieną aktyvų variantą.
 */
export function isOnlineSellable(product: SellableSource): boolean {
  if (!product.isPublished || !product.isOnline) return false;
  if (!product.variants || product.variants.length === 0) return true;
  return product.variants.some((variant) => variant.isActive);
}

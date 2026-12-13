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
 */
export function effectivePrice(product: PriceSource, now: Date = new Date()): EffectivePrice {
  const hasPromo =
    product.promoPriceCents != null &&
    product.promoPriceCents < product.priceCents &&
    (!product.promoStartsAt || product.promoStartsAt.getTime() <= now.getTime()) &&
    (!product.promoEndsAt || product.promoEndsAt.getTime() > now.getTime());

  if (!hasPromo) {
    return {
      priceCents: product.priceCents,
      regularPriceCents: product.priceCents,
      isPromo: false,
      discountPercent: 0,
      promoEndsAt: null,
    };
  }

  const priceCents = product.promoPriceCents!;
  return {
    priceCents,
    regularPriceCents: product.priceCents,
    isPromo: true,
    discountPercent: Math.round(((product.priceCents - priceCents) / product.priceCents) * 100),
    promoEndsAt: product.promoEndsAt,
  };
}

export function isOnlineSellable(
  product: Pick<Product, "isPublished" | "availability">,
): boolean {
  return product.isPublished && product.availability === "ONLINE";
}

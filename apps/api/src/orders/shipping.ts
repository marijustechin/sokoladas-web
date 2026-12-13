import type { FulfillmentType } from "@prisma/client";

export interface ShippingRules {
  shippingFeeCents: number;
  freeShippingThresholdCents: number;
}

/**
 * Pristatymo kaina. MVP prielaida: fiksuotas pristatymo mokestis Lietuvoje ir
 * nemokamas pristatymas nuo slenksčio. Taisyklės keičiamos administravime
 * (MVP-002).
 */
export function calculateShipping(
  fulfillment: FulfillmentType,
  subtotalCents: number,
  rules: ShippingRules,
): number {
  if (fulfillment === "PICKUP") return 0;
  if (subtotalCents <= 0) return 0;
  if (
    rules.freeShippingThresholdCents > 0 &&
    subtotalCents >= rules.freeShippingThresholdCents
  ) {
    return 0;
  }
  return Math.max(0, rules.shippingFeeCents);
}

export const ORDER_STATUS_FLOW: Record<string, string[]> = {
  NEW: ["PAID", "CANCELLED"],
  PAID: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY_FOR_PICKUP", "SHIPPED", "CANCELLED"],
  READY_FOR_PICKUP: ["COMPLETED"],
  SHIPPED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function canTransition(from: string, to: string): boolean {
  if (from === to) return true;
  return (ORDER_STATUS_FLOW[from] ?? []).includes(to);
}

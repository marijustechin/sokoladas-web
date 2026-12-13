import type { OrderStatus, ProductImage } from "./types";

const currency = new Intl.NumberFormat("lt-LT", {
  style: "currency",
  currency: "EUR",
});

export function formatPrice(cents: number): string {
  return currency.format(cents / 100);
}

export function formatDate(value: string | Date): string {
  return new Intl.DateTimeFormat("lt-LT", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(value));
}

export function formatDateTime(value: string | Date): string {
  return new Intl.DateTimeFormat("lt-LT", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function imageSrcSet(image: ProductImage | null): string | undefined {
  if (!image) return undefined;
  return image.variants
    .slice()
    .sort((a, b) => a.width - b.width)
    .map((variant) => `${variant.path} ${variant.width}w`)
    .join(", ");
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: "Gautas",
  PAID: "Apmokėtas",
  PREPARING: "Ruošiamas",
  READY_FOR_PICKUP: "Paruoštas atsiimti",
  SHIPPED: "Išsiųstas",
  COMPLETED: "Užbaigtas",
  CANCELLED: "Atšauktas",
};

export const ORDER_STATUS_TONES: Record<OrderStatus, string> = {
  NEW: "bg-caramel/15 text-chocolate-800 ring-caramel/30",
  PAID: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  PREPARING: "bg-amber-50 text-amber-800 ring-amber-200",
  READY_FOR_PICKUP: "bg-sky-50 text-sky-800 ring-sky-200",
  SHIPPED: "bg-indigo-50 text-indigo-800 ring-indigo-200",
  COMPLETED: "bg-chocolate-50 text-chocolate-700 ring-chocolate-200",
  CANCELLED: "bg-red-50 text-red-700 ring-red-200",
};

export const AVAILABILITY_LABELS = {
  ONLINE: "Galima užsisakyti",
  IN_STORE_ONLY: "Tik parduotuvėje",
  SOLD_OUT: "Laikinai neprieinama",
} as const;

export function pluralize(count: number, forms: [string, string, string]): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 9 && (mod100 < 10 || mod100 >= 20)) return forms[1];
  return forms[2];
}

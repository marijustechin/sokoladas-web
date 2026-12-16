export const SITE_NAME = "Šokolado meistrai";

export const DEMO_MODE =
  process.env.NEXT_PUBLIC_DEMO_MODE === "1" || process.env.DEMO_MODE === "1";

export const PICKUP_ENABLED = true;

export const INQUIRY_LABELS = {
  CUSTOM_ORDER: "Individualus užsakymas",
  BUSINESS_GIFT: "Verslo dovana",
  CONTACT: "Kontaktas",
} as const;

export const INQUIRY_STATUS_LABELS = {
  NEW: "Nauja",
  IN_PROGRESS: "Vykdoma",
  ANSWERED: "Atsakyta",
  CLOSED: "Uždaryta",
} as const;

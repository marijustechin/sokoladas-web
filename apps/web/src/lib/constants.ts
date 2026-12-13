export const SITE_NAME = "Šokolado meistrai";

export const NAV_LINKS = [
  { href: "/parduotuve", label: "Parduotuvė" },
  { href: "/parduotuve?category=dovanu-rinkiniai", label: "Dovanos" },
  { href: "/individualus-uzsakymai", label: "Individualūs užsakymai" },
  { href: "/verslo-dovanos", label: "Verslui" },
  { href: "/apie-mus", label: "Apie mus" },
  { href: "/parduotuves", label: "Parduotuvės" },
];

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

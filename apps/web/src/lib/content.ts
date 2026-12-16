import { apiServer } from "./api";
import type {
  CatalogResponse,
  CategorySummary,
  PageData,
  SiteSettingsData,
  StoreData,
} from "./types";

export const FALLBACK_SETTINGS: SiteSettingsData = {
  heroTitle: "Rankų darbo šokoladas, kuriam laikas neturi skubėti",
  heroSubtitle:
    "Mažos partijos, atrinkti kakavos skoniai ir dovanos, kurios pasakoja istoriją.",
  announcement: "",
  shippingFeeCents: 350,
  freeShippingThresholdCents: 4000,
  contactEmail: "info@sokoladomeistrai.lt",
  contactPhone: "",
  instagramUrl: "",
  facebookUrl: "",
  pickupNote:
    "Pasirinktoje parduotuvėje užsakymą paruošiame per 1–2 darbo dienas.",
  deliveryNote: "Pristatome Lietuvoje per 2–4 darbo dienas.",
};

export async function getSettings(): Promise<SiteSettingsData> {
  try {
    return await apiServer<SiteSettingsData>("/content/settings");
  } catch {
    return FALLBACK_SETTINGS;
  }
}

export async function getStores(): Promise<StoreData[]> {
  try {
    return await apiServer<StoreData[]>("/content/stores");
  } catch {
    return [];
  }
}

export type CatalogContext = "shop" | "showcase";

export async function getCategories(
  context: CatalogContext = "shop",
): Promise<CategorySummary[]> {
  try {
    return await apiServer<CategorySummary[]>(
      `/catalog/categories?context=${context}`,
    );
  } catch {
    return [];
  }
}

export async function getPage(slug: string): Promise<PageData | null> {
  try {
    return await apiServer<PageData>(`/content/pages/${encodeURIComponent(slug)}`);
  } catch {
    return null;
  }
}

export async function getCatalog(
  query: Record<string, string | undefined>,
): Promise<CatalogResponse> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, value);
  }
  try {
    return await apiServer<CatalogResponse>(`/catalog/products?${params.toString()}`);
  } catch {
    return { items: [], total: 0, page: 1, perPage: 12, pageCount: 1 };
  }
}

export async function getPriceRange(): Promise<{ min: number; max: number }> {
  try {
    return await apiServer<{ min: number; max: number }>("/catalog/price-range");
  } catch {
    return { min: 0, max: 0 };
  }
}

export async function getPublishedPages(): Promise<Array<Pick<PageData, "slug" | "title">>> {
  try {
    return await apiServer<Array<Pick<PageData, "slug" | "title">>>("/content/pages");
  } catch {
    return [];
  }
}

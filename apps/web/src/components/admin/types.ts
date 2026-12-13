import type { ProductImage } from "@/lib/types";

export interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  composition: string;
  allergens: string;
  weightGrams: number | null;
  storage: string;
  nutrition: string;
  priceCents: number;
  promoPriceCents: number | null;
  promoStartsAt: string | null;
  promoEndsAt: string | null;
  availability: "ONLINE" | "IN_STORE_ONLY" | "SOLD_OUT";
  isPublished: boolean;
  isNew: boolean;
  isFeatured: boolean;
  isDemo: boolean;
  sku: string;
  seoTitle: string;
  seoDescription: string;
  images: ProductImage[];
}

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  position: number;
  isActive: boolean;
  seoTitle: string;
  seoDescription: string;
  _count?: { products: number };
}

export interface AdminPage {
  id: string;
  slug: string;
  title: string;
  body: string;
  status: "DRAFT" | "PUBLISHED";
  isSystem: boolean;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export interface AdminStore {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  openingHours: string;
  mapUrl: string;
  isActive: boolean;
  position: number;
}

export interface AdminSettings {
  heroTitle: string;
  heroSubtitle: string;
  announcement: string;
  shippingFeeCents: number;
  freeShippingThresholdCents: number;
  contactEmail: string;
  contactPhone: string;
  instagramUrl: string;
  facebookUrl: string;
  pickupNote: string;
  deliveryNote: string;
}

export interface AdminStaff {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "EDITOR";
  isActive: boolean;
  createdAt: string;
}

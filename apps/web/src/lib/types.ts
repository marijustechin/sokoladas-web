export interface ImageVariant {
  width: number;
  path: string;
}

export interface ProductImage {
  id: string;
  alt: string;
  path: string;
  width: number;
  height: number;
  variants: ImageVariant[];
}

export interface CategorySummary {
  id: string;
  slug: string;
  name: string;
  description: string;
  productCount: number;
}

export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  category: { slug: string; name: string };
  priceCents: number;
  regularPriceCents: number;
  isPromo: boolean;
  discountPercent: number;
  availability: "ONLINE" | "IN_STORE_ONLY" | "SOLD_OUT";
  isNew: boolean;
  isFeatured: boolean;
  primaryImage: ProductImage | null;
}

export interface ProductDetailData extends ProductCardData {
  description: string;
  composition: string;
  allergens: string;
  weightGrams: number | null;
  storage: string;
  nutrition: string;
  images: ProductImage[];
  seoTitle: string;
  seoDescription: string;
  isDemo: boolean;
}

export interface CatalogResponse {
  items: ProductCardData[];
  total: number;
  page: number;
  perPage: number;
  pageCount: number;
}

export interface SiteSettingsData {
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

export interface StoreData {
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

export interface PageData {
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

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "ADMIN" | "EDITOR" | "CUSTOMER";
  loyaltyCardNumber: string | null;
}

export interface CartLine {
  productId: string;
  slug: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  regularPriceCents: number;
  lineTotalCents: number;
  imagePath: string | null;
  imageAlt: string;
  isPromo: boolean;
}

export interface CartValidation {
  items: CartLine[];
  issues: Array<{ productId?: string; message: string }>;
  subtotalCents: number;
  shippingFeeCents: number;
  freeShippingThresholdCents: number;
  pickupNote: string;
  deliveryNote: string;
}

export interface OrderItemData {
  name: string;
  slug: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  imagePath: string | null;
}

export interface OrderData {
  id: string;
  number: string;
  customerName: string;
  email: string;
  phone: string;
  fulfillment: "PICKUP" | "DELIVERY";
  pickupStore: { name: string; city: string; address: string } | null;
  deliveryCity: string | null;
  deliveryAddress: string | null;
  deliveryPostalCode: string | null;
  notes: string;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  status: OrderStatus;
  paymentStatus: "UNPAID" | "PAID" | "REFUNDED";
  isDemo: boolean;
  createdAt: string;
  items: OrderItemData[];
}

export type OrderStatus =
  | "NEW"
  | "PAID"
  | "PREPARING"
  | "READY_FOR_PICKUP"
  | "SHIPPED"
  | "COMPLETED"
  | "CANCELLED";

export interface InquiryData {
  id: string;
  type: "CUSTOM_ORDER" | "BUSINESS_GIFT" | "CONTACT";
  name: string;
  email: string;
  phone: string;
  company: string;
  preferredDate: string;
  quantity: number | null;
  budget: string;
  city: string;
  message: string;
  status: "NEW" | "IN_PROGRESS" | "ANSWERED" | "CLOSED";
  adminNote: string;
  createdAt: string;
}

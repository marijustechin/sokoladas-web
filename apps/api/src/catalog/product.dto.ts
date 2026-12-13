import type { Product, ProductImage } from "@prisma/client";
import { effectivePrice } from "./pricing";

export interface ImageVariant {
  width: number;
  path: string;
}

export interface ProductImageDto {
  id: string;
  alt: string;
  path: string;
  width: number;
  height: number;
  variants: ImageVariant[];
}

export interface ProductCardDto {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  category: { slug: string; name: string };
  priceCents: number;
  regularPriceCents: number;
  isPromo: boolean;
  discountPercent: number;
  availability: Product["availability"];
  isNew: boolean;
  isFeatured: boolean;
  primaryImage: ProductImageDto | null;
}

export interface ProductDetailDto extends ProductCardDto {
  description: string;
  composition: string;
  allergens: string;
  weightGrams: number | null;
  storage: string;
  nutrition: string;
  images: ProductImageDto[];
  seoTitle: string;
  seoDescription: string;
  isDemo: boolean;
  category: { slug: string; name: string };
}

type ProductWithImages = Product & {
  category: { slug: string; name: string };
  images: ProductImage[];
};

export function imageDto(image: ProductImage): ProductImageDto {
  const variants = Array.isArray(image.variants)
    ? (image.variants as unknown as ImageVariant[])
    : [];
  return {
    id: image.id,
    alt: image.alt,
    path: image.path,
    width: image.width,
    height: image.height,
    variants,
  };
}

export function toCard(product: ProductWithImages, now = new Date()): ProductCardDto {
  const price = effectivePrice(product, now);
  const [primary] = product.images;
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    shortDescription: product.shortDescription,
    category: product.category,
    priceCents: price.priceCents,
    regularPriceCents: price.regularPriceCents,
    isPromo: price.isPromo,
    discountPercent: price.discountPercent,
    availability: product.availability,
    isNew: product.isNew,
    isFeatured: product.isFeatured,
    primaryImage: primary ? imageDto(primary) : null,
  };
}

export function toDetail(product: ProductWithImages, now = new Date()): ProductDetailDto {
  return {
    ...toCard(product, now),
    description: product.description,
    composition: product.composition,
    allergens: product.allergens,
    weightGrams: product.weightGrams,
    storage: product.storage,
    nutrition: product.nutrition,
    images: product.images.map(imageDto),
    seoTitle: product.seoTitle,
    seoDescription: product.seoDescription,
    isDemo: product.isDemo,
  };
}

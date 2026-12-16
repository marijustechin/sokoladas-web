import type { Product, ProductImage, ProductVariant } from "@prisma/client";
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

export interface ProductVariantDto {
  id: string;
  name: string;
  isActive: boolean;
  image: ProductImageDto | null;
  composition: string;
  allergens: string;
  nutrition: string;
}

export interface ProductCardDto {
  id: string;
  slug: string;
  name: string;
  category: { slug: string; name: string };
  isOnline: boolean;
  priceCents: number | null;
  regularPriceCents: number | null;
  isPromo: boolean;
  discountPercent: number;
  isNew: boolean;
  isFeatured: boolean;
  hasVariants: boolean;
  variantName: string;
  primaryImage: ProductImageDto | null;
}

export interface ProductDetailDto extends Omit<ProductCardDto, "category"> {
  description: string;
  composition: string;
  allergens: string;
  weightGrams: number | null;
  storage: string;
  nutrition: string;
  images: ProductImageDto[];
  variants: ProductVariantDto[];
  seoTitle: string;
  seoDescription: string;
  isDemo: boolean;
  category: { slug: string; name: string };
}

type ProductWithImages = Product & {
  category: { slug: string; name: string };
  images: ProductImage[];
  variants?: Array<Pick<ProductVariant, "id" | "isActive">>;
};

type ProductWithVariants = Product & {
  category: { slug: string; name: string };
  images: ProductImage[];
  variants: Array<ProductVariant & { image: ProductImage | null }>;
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
  const online = product.isOnline;
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category,
    isOnline: online,
    priceCents: online ? price.priceCents : null,
    regularPriceCents: online ? price.regularPriceCents : null,
    isPromo: online ? price.isPromo : false,
    discountPercent: online ? price.discountPercent : 0,
    isNew: product.isNew,
    isFeatured: product.isFeatured,
    hasVariants: (product.variants?.length ?? 0) > 0,
    variantName: product.variantName,
    primaryImage: primary ? imageDto(primary) : null,
  };
}

export function toDetail(product: ProductWithVariants, now = new Date()): ProductDetailDto {
  return {
    ...toCard(product, now),
    description: product.description,
    composition: product.composition,
    allergens: product.allergens,
    weightGrams: product.weightGrams,
    storage: product.storage,
    nutrition: product.nutrition,
    images: product.images.map(imageDto),
    variants: product.variants
      .filter((variant) => variant.isActive)
      .map((variant) => ({
        id: variant.id,
        name: variant.name,
        isActive: variant.isActive,
        image: variant.image ? imageDto(variant.image) : null,
        composition: variant.composition,
        allergens: variant.allergens,
        nutrition: variant.nutrition,
      })),
    seoTitle: product.seoTitle,
    seoDescription: product.seoDescription,
    isDemo: product.isDemo,
    category: product.category,
  };
}

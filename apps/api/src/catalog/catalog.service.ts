import { Injectable } from "@nestjs/common";
import { z } from "zod";
import { AppError } from "../common/app-error";
import { normalizeSearch } from "../common/search";
import { PrismaService } from "../prisma/prisma.service";
import { buildCategoryTree, type CategoryTree } from "./category-tree";
import { effectivePrice, isOnlineSellable } from "./pricing";
import { toCard, toDetail, type ProductCardDto, type ProductDetailDto } from "./product.dto";

const catalogContextSchema = z.enum(["shop", "showcase"]).default("shop");
export type CatalogContext = z.infer<typeof catalogContextSchema>;

export const catalogQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  category: z.string().trim().max(80).optional(),
  context: catalogContextSchema,
  priceMin: z.coerce.number().int().min(0).max(10_000_000).optional(),
  priceMax: z.coerce.number().int().min(0).max(10_000_000).optional(),
  sort: z.enum(["newest", "name", "price-asc", "price-desc"]).default("newest"),
  page: z.coerce.number().int().min(1).max(500).default(1),
  perPage: z.coerce.number().int().min(1).max(48).default(12),
});

export type CatalogQuery = z.infer<typeof catalogQuerySchema>;

export interface CatalogResult {
  items: ProductCardDto[];
  total: number;
  page: number;
  perPage: number;
  pageCount: number;
}

export interface PublicCategoryDto {
  id: string;
  slug: string;
  name: string;
  description: string;
  parentId: string | null;
  depth: number;
  productCount: number;
  directProductCount: number;
}

function emptyResult(perPage = 12): CatalogResult {
  return { items: [], total: 0, page: 1, perPage, pageCount: 1 };
}

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  private async loadCategoryTree(): Promise<CategoryTree<{
    id: string;
    slug: string;
    name: string;
    description: string;
    parentId: string | null;
    position: number;
    isActive: boolean;
    seoTitle: string;
    seoDescription: string;
  }>> {
    const categories = await this.prisma.category.findMany({
      orderBy: [{ position: "asc" }, { name: "asc" }],
    });
    return buildCategoryTree(categories);
  }

  async list(rawQuery: unknown): Promise<CatalogResult> {
    const query = catalogQuerySchema.parse(rawQuery);
    const tree = await this.loadCategoryTree();

    let categoryIds = new Set(tree.visibleIds);
    if (query.category) {
      const selected = tree.bySlug.get(query.category);
      if (!selected || !tree.visibleIds.has(selected.id)) return emptyResult(query.perPage);
      categoryIds = tree.descendants(selected.id);
    }
    if (categoryIds.size === 0) return emptyResult(query.perPage);

    const products = await this.prisma.product.findMany({
      where: {
        isPublished: true,
        isOnline: query.context === "shop",
        categoryId: { in: [...categoryIds] },
        ...(query.q ? { searchText: { contains: normalizeSearch(query.q) } } : {}),
      },
      include: {
        category: { select: { slug: true, name: true } },
        images: { orderBy: { position: "asc" }, take: 1 },
        variants: { select: { id: true, isActive: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const now = new Date();
    let cards = products
      .filter((product) => (query.context === "shop" ? isOnlineSellable(product) : true))
      .map((product) => toCard(product, now));

    if (query.context === "shop") {
      if (query.priceMin !== undefined) {
        cards = cards.filter(
          (card) => card.priceCents != null && card.priceCents >= query.priceMin!,
        );
      }
      if (query.priceMax !== undefined) {
        cards = cards.filter(
          (card) => card.priceCents != null && card.priceCents <= query.priceMax!,
        );
      }
    }

    const sorted = [...cards].sort((a, b) => {
      if (query.context === "showcase" && (query.sort === "price-asc" || query.sort === "price-desc")) {
        return a.name.localeCompare(b.name, "lt");
      }
      switch (query.sort) {
        case "price-asc":
          return (a.priceCents ?? 0) - (b.priceCents ?? 0);
        case "price-desc":
          return (b.priceCents ?? 0) - (a.priceCents ?? 0);
        case "name":
          return a.name.localeCompare(b.name, "lt");
        default:
          return 0;
      }
    });

    const total = sorted.length;
    const pageCount = Math.max(1, Math.ceil(total / query.perPage));
    const page = Math.min(query.page, pageCount);
    const items = sorted.slice((page - 1) * query.perPage, page * query.perPage);

    return { items, total, page, perPage: query.perPage, pageCount };
  }

  async getBySlug(slug: string): Promise<ProductDetailDto> {
    const tree = await this.loadCategoryTree();
    const product = await this.prisma.product.findFirst({
      where: {
        slug,
        isPublished: true,
        categoryId: { in: [...tree.visibleIds] },
      },
      include: {
        category: { select: { slug: true, name: true } },
        images: { orderBy: { position: "asc" } },
        variants: {
          orderBy: [{ position: "asc" }, { name: "asc" }],
          include: { image: true },
        },
      },
    });
    if (!product) throw AppError.notFound("Prekė nerasta");
    return toDetail(product);
  }

  async featured(limit = 4, rawContext?: unknown): Promise<ProductCardDto[]> {
    const context = catalogContextSchema.parse(rawContext ?? "shop");
    const tree = await this.loadCategoryTree();
    const now = new Date();
    const include = {
      category: { select: { slug: true, name: true } },
      images: { orderBy: { position: "asc" as const }, take: 1 },
      variants: { select: { id: true, isActive: true } },
    };
    const products = await this.prisma.product.findMany({
      where: {
        isPublished: true,
        isOnline: context === "shop",
        isFeatured: true,
        categoryId: { in: [...tree.visibleIds] },
      },
      include,
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    const cards = products
      .filter((product) => (context === "shop" ? isOnlineSellable(product) : true))
      .map((product) => toCard(product, now));
    if (cards.length > 0) return cards;

    const fallback = await this.prisma.product.findMany({
      where: {
        isPublished: true,
        isOnline: context === "shop",
        categoryId: { in: [...tree.visibleIds] },
      },
      include,
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return fallback
      .filter((product) => (context === "shop" ? isOnlineSellable(product) : true))
      .map((product) => toCard(product, now));
  }

  async news(limit = 3, rawContext?: unknown): Promise<ProductCardDto[]> {
    const context = catalogContextSchema.parse(rawContext ?? "shop");
    const tree = await this.loadCategoryTree();
    const now = new Date();
    const products = await this.prisma.product.findMany({
      where: {
        isPublished: true,
        isOnline: context === "shop",
        isNew: true,
        categoryId: { in: [...tree.visibleIds] },
      },
      include: {
        category: { select: { slug: true, name: true } },
        images: { orderBy: { position: "asc" }, take: 1 },
        variants: { select: { id: true, isActive: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return products
      .filter((product) => (context === "shop" ? isOnlineSellable(product) : true))
      .map((product) => toCard(product, now));
  }

  async related(slug: string, limit = 4): Promise<ProductCardDto[]> {
    const tree = await this.loadCategoryTree();
    const product = await this.prisma.product.findFirst({
      where: {
        slug,
        isPublished: true,
        categoryId: { in: [...tree.visibleIds] },
      },
      select: { id: true, categoryId: true, isOnline: true },
    });
    if (!product) return [];

    const now = new Date();
    const products = await this.prisma.product.findMany({
      where: {
        isPublished: true,
        isOnline: product.isOnline,
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      include: {
        category: { select: { slug: true, name: true } },
        images: { orderBy: { position: "asc" }, take: 1 },
        variants: { select: { id: true, isActive: true } },
      },
      orderBy: { createdAt: "desc" },
      take: product.isOnline ? limit * 3 : limit,
    });
    return products
      .filter((item) => (product.isOnline ? isOnlineSellable(item) : true))
      .slice(0, limit)
      .map((item) => toCard(item, now));
  }

  async categories(rawContext?: unknown): Promise<PublicCategoryDto[]> {
    const context = catalogContextSchema.parse(rawContext ?? "shop");
    const tree = await this.loadCategoryTree();

    const products = await this.prisma.product.findMany({
      where: {
        isPublished: true,
        isOnline: context === "shop",
        categoryId: { in: [...tree.visibleIds] },
      },
      select: {
        categoryId: true,
        isPublished: true,
        isOnline: true,
        variants: { select: { id: true, isActive: true } },
      },
    });

    const direct = new Map<string, number>();
    for (const product of products) {
      if (context === "shop" && !isOnlineSellable(product)) continue;
      direct.set(product.categoryId, (direct.get(product.categoryId) ?? 0) + 1);
    }

    const counts = new Map<string, number>();
    for (const category of tree.visible) {
      let total = 0;
      for (const id of tree.descendants(category.id)) {
        total += direct.get(id) ?? 0;
      }
      counts.set(category.id, total);
    }

    return tree.visible
      .map((category) => ({
        id: category.id,
        slug: category.slug,
        name: category.name,
        description: category.description,
        parentId: category.parentId,
        depth: category.depth,
        productCount: counts.get(category.id) ?? 0,
        directProductCount: direct.get(category.id) ?? 0,
      }))
      .filter((category) => category.productCount > 0);
  }

  async priceRange(): Promise<{ min: number; max: number }> {
    const tree = await this.loadCategoryTree();
    const products = await this.prisma.product.findMany({
      where: {
        isPublished: true,
        isOnline: true,
        categoryId: { in: [...tree.visibleIds] },
      },
      select: {
        isPublished: true,
        isOnline: true,
        priceCents: true,
        promoPriceCents: true,
        promoStartsAt: true,
        promoEndsAt: true,
        variants: { select: { id: true, isActive: true } },
      },
    });
    const sellable = products.filter((product) => isOnlineSellable(product));
    if (sellable.length === 0) return { min: 0, max: 0 };
    const prices = sellable.map((product) => effectivePrice(product).priceCents);
    return { min: Math.min(...prices), max: Math.max(...prices) };
  }
}

import { Injectable } from "@nestjs/common";
import { z } from "zod";
import { AppError } from "../common/app-error";
import { normalizeSearch } from "../common/search";
import { PrismaService } from "../prisma/prisma.service";
import { effectivePrice } from "./pricing";
import { toCard, toDetail, type ProductCardDto, type ProductDetailDto } from "./product.dto";

export const catalogQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  category: z.string().trim().max(80).optional(),
  availability: z.enum(["ONLINE", "IN_STORE_ONLY", "SOLD_OUT"]).optional(),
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

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async list(rawQuery: unknown): Promise<CatalogResult> {
    const query = catalogQuerySchema.parse(rawQuery);
    const where = {
      isPublished: true,
      ...(query.category ? { category: { slug: query.category, isActive: true } } : {}),
      ...(query.availability ? { availability: query.availability } : {}),
      ...(query.q
        ? { searchText: { contains: normalizeSearch(query.q) } }
        : {}),
    };

    const products = await this.prisma.product.findMany({
      where,
      include: {
        category: { select: { slug: true, name: true } },
        images: { orderBy: { position: "asc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
    });

    const now = new Date();
    const cards = products.map((product) => toCard(product, now));

    const sorted = [...cards].sort((a, b) => {
      switch (query.sort) {
        case "price-asc":
          return a.priceCents - b.priceCents;
        case "price-desc":
          return b.priceCents - a.priceCents;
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
    const product = await this.prisma.product.findFirst({
      where: { slug, isPublished: true },
      include: {
        category: { select: { slug: true, name: true } },
        images: { orderBy: { position: "asc" } },
      },
    });
    if (!product) throw AppError.notFound("Gaminys nerastas");
    return toDetail(product);
  }

  async featured(limit = 4): Promise<ProductCardDto[]> {
    const now = new Date();
    const products = await this.prisma.product.findMany({
      where: { isPublished: true, isFeatured: true },
      include: {
        category: { select: { slug: true, name: true } },
        images: { orderBy: { position: "asc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    if (products.length > 0) return products.map((product) => toCard(product, now));

    const fallback = await this.prisma.product.findMany({
      where: { isPublished: true },
      include: {
        category: { select: { slug: true, name: true } },
        images: { orderBy: { position: "asc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return fallback.map((product) => toCard(product, now));
  }

  async news(limit = 3): Promise<ProductCardDto[]> {
    const now = new Date();
    const products = await this.prisma.product.findMany({
      where: { isPublished: true, isNew: true },
      include: {
        category: { select: { slug: true, name: true } },
        images: { orderBy: { position: "asc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return products.map((product) => toCard(product, now));
  }

  async related(slug: string, limit = 4): Promise<ProductCardDto[]> {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      select: { id: true, categoryId: true },
    });
    if (!product) return [];

    const now = new Date();
    const products = await this.prisma.product.findMany({
      where: {
        isPublished: true,
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      include: {
        category: { select: { slug: true, name: true } },
        images: { orderBy: { position: "asc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return products.map((item) => toCard(item, now));
  }

  async categories(): Promise<
    Array<{ id: string; slug: string; name: string; description: string; productCount: number }>
  > {
    const categories = await this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ position: "asc" }, { name: "asc" }],
      include: {
        _count: { select: { products: { where: { isPublished: true } } } },
      },
    });

    return categories.map((category) => ({
      id: category.id,
      slug: category.slug,
      name: category.name,
      description: category.description,
      productCount: category._count.products,
    }));
  }

  async priceRange(): Promise<{ min: number; max: number }> {
    const products = await this.prisma.product.findMany({
      where: { isPublished: true },
      select: {
        priceCents: true,
        promoPriceCents: true,
        promoStartsAt: true,
        promoEndsAt: true,
      },
    });
    if (products.length === 0) return { min: 0, max: 0 };
    const prices = products.map((product) => effectivePrice(product).priceCents);
    return { min: Math.min(...prices), max: Math.max(...prices) };
  }
}

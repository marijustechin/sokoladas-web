import { Injectable } from "@nestjs/common";
import { Prisma, type ProductImage } from "@prisma/client";
import { categorySchema, productSchema } from "@sokoladas/contracts";
import { AppError, parseInput } from "../common/app-error";
import { effectivePrice } from "../catalog/pricing";
import { PrismaService } from "../prisma/prisma.service";
import { MediaService } from "./media.service";
import { normalizeSearch } from "../common/search";

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

@Injectable()
export class AdminCatalogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaService,
  ) {}

  async listProducts(query: {
    q?: string;
    status?: string;
    category?: string;
    availability?: string;
    page?: string;
  }) {
    const page = Math.max(1, Number(query.page) || 1);
    const perPage = 20;
    const where: Prisma.ProductWhereInput = {
      ...(query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: "insensitive" } },
              { sku: { contains: query.q, mode: "insensitive" } },
              { slug: { contains: query.q, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(query.status === "published"
        ? { isPublished: true }
        : query.status === "draft"
          ? { isPublished: false }
          : {}),
      ...(query.category ? { category: { slug: query.category } } : {}),
      ...(["ONLINE", "IN_STORE_ONLY", "SOLD_OUT"].includes(query.availability ?? "")
        ? { availability: query.availability as never }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { position: "asc" }, take: 1 },
        },
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      items: items.map((product) => ({
        id: product.id,
        name: product.name,
        slug: product.slug,
        category: product.category,
        priceCents: product.priceCents,
        effectivePriceCents: effectivePrice(product).priceCents,
        isPromo: effectivePrice(product).isPromo,
        availability: product.availability,
        isPublished: product.isPublished,
        isNew: product.isNew,
        isFeatured: product.isFeatured,
        isDemo: product.isDemo,
        updatedAt: product.updatedAt,
        image: product.images[0] ? { path: product.images[0].path, alt: product.images[0].alt } : null,
      })),
      total,
      page,
      perPage,
      pageCount: Math.max(1, Math.ceil(total / perPage)),
    };
  }

  async getProduct(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        images: { orderBy: { position: "asc" } },
      },
    });
    if (!product) throw AppError.notFound("Gaminys nerastas");
    return product;
  }

  async createProduct(body: unknown) {
    const input = parseInput(productSchema, body);
    const category = await this.prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) throw AppError.validation("Pasirinkta kategorija neegzistuoja");

    try {
      return await this.prisma.product.create({
        data: {
          ...this.productData(input),
          isDemo: false,
        },
        include: { images: true, category: true },
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw AppError.conflict("Toks adresas (slug) jau naudojamas");
      throw error;
    }
  }

  async updateProduct(id: string, body: unknown) {
    const input = parseInput(productSchema, body);
    const exists = await this.prisma.product.findUnique({ where: { id } });
    if (!exists) throw AppError.notFound("Gaminys nerastas");
    const category = await this.prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) throw AppError.validation("Pasirinkta kategorija neegzistuoja");

    try {
      return await this.prisma.product.update({
        where: { id },
        data: this.productData(input),
        include: { images: true, category: true },
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw AppError.conflict("Toks adresas (slug) jau naudojamas");
      throw error;
    }
  }

  async deleteProduct(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw AppError.notFound("Gaminys nerastas");
    await this.media.deleteProductFiles(id);
    await this.prisma.product.delete({ where: { id } });
    return { ok: true };
  }

  private productData(input: ReturnType<typeof productSchema.parse>) {
    return {
      name: input.name,
      slug: input.slug,
      categoryId: input.categoryId,
      shortDescription: input.shortDescription,
      description: input.description,
      searchText: normalizeSearch(
        [input.name, input.shortDescription, input.description, input.sku ?? ""].join(" "),
      ),
      composition: input.composition ?? "",
      allergens: input.allergens ?? "",
      weightGrams: input.weightGrams ?? null,
      storage: input.storage ?? "",
      nutrition: input.nutrition ?? "",
      priceCents: input.priceCents,
      promoPriceCents: input.promoPriceCents ?? null,
      promoStartsAt: input.promoStartsAt ? new Date(input.promoStartsAt) : null,
      promoEndsAt: input.promoEndsAt ? new Date(input.promoEndsAt) : null,
      availability: input.availability,
      isPublished: input.isPublished,
      isNew: input.isNew,
      isFeatured: input.isFeatured,
      sku: input.sku ?? "",
      seoTitle: input.seoTitle ?? "",
      seoDescription: input.seoDescription ?? "",
    };
  }

  async listCategories() {
    return this.prisma.category.findMany({
      orderBy: [{ position: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: true } } },
    });
  }

  async createCategory(body: unknown) {
    const input = parseInput(categorySchema, body);
    try {
      return await this.prisma.category.create({ data: input });
    } catch (error) {
      if (isUniqueViolation(error)) throw AppError.conflict("Toks adresas (slug) jau naudojamas");
      throw error;
    }
  }

  async updateCategory(id: string, body: unknown) {
    const input = parseInput(categorySchema, body);
    const exists = await this.prisma.category.findUnique({ where: { id } });
    if (!exists) throw AppError.notFound("Kategorija nerasta");
    try {
      return await this.prisma.category.update({ where: { id }, data: input });
    } catch (error) {
      if (isUniqueViolation(error)) throw AppError.conflict("Toks adresas (slug) jau naudojamas");
      throw error;
    }
  }

  async deleteCategory(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!category) throw AppError.notFound("Kategorija nerasta");
    if (category._count.products > 0) {
      throw AppError.conflict("Kategorijoje dar yra gaminių. Pirma juos priskirkite kitur.");
    }
    await this.prisma.category.delete({ where: { id } });
    return { ok: true };
  }

  async productImages(productId: string): Promise<ProductImage[]> {
    return this.prisma.productImage.findMany({
      where: { productId },
      orderBy: { position: "asc" },
    });
  }
}

import { Injectable } from "@nestjs/common";
import { Prisma, type Product, type ProductImage } from "@prisma/client";
import { categorySchema, productSchema } from "@sokoladas/contracts";
import { AppError, parseInput } from "../common/app-error";
import { effectivePrice } from "../catalog/pricing";
import { orderCategories, wouldCreateCategoryCycle } from "../catalog/category-tree";
import { PrismaService } from "../prisma/prisma.service";
import { MediaService } from "./media.service";
import { normalizeSearch } from "../common/search";

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

type PrismaLike = Prisma.TransactionClient | PrismaService;
type ProductWithVariantsInput = ReturnType<typeof productSchema.parse>;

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
    online?: string;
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
      ...(query.online === "online"
        ? { isOnline: true }
        : query.online === "showcase"
          ? { isOnline: false }
          : {}),
      ...(query.category ? { category: { slug: query.category } } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { position: "asc" }, take: 1 },
          _count: { select: { variants: true } },
        },
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      items: items.map((product) => {
        const price =
          product.isOnline && product.priceCents != null ? effectivePrice(product) : null;
        return {
          id: product.id,
          name: product.name,
          slug: product.slug,
          category: product.category,
          priceCents: product.priceCents,
          effectivePriceCents: price ? price.priceCents : null,
          isPromo: price ? price.isPromo : false,
          isOnline: product.isOnline,
          variantsCount: product._count.variants,
          isPublished: product.isPublished,
          isNew: product.isNew,
          isFeatured: product.isFeatured,
          isDemo: product.isDemo,
          updatedAt: product.updatedAt,
          image: product.images[0]
            ? { path: product.images[0].path, alt: product.images[0].alt }
            : null,
        };
      }),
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
        variants: { orderBy: [{ position: "asc" }, { name: "asc" }] },
      },
    });
    if (!product) throw AppError.notFound("Prekė nerasta");
    return product;
  }

  async createProduct(body: unknown) {
    const input = parseInput(productSchema, body);
    const category = await this.prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) throw AppError.validation("Pasirinkta kategorija neegzistuoja");

    try {
      return await this.prisma.$transaction(async (tx) => {
        const product = await tx.product.create({
          data: {
            ...this.productData(input, null),
            isDemo: false,
          },
        });
        if (input.isOnline || input.variants !== undefined) {
          await this.syncVariants(tx, product.id, input);
        }
        return tx.product.findUniqueOrThrow({
          where: { id: product.id },
          include: { images: true, category: true, variants: true },
        });
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw AppError.conflict("Toks adresas (slug) jau naudojamas");
      throw error;
    }
  }

  async updateProduct(id: string, body: unknown) {
    const input = parseInput(productSchema, body);
    const exists = await this.prisma.product.findUnique({ where: { id } });
    if (!exists) throw AppError.notFound("Prekė nerasta");
    const category = await this.prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) throw AppError.validation("Pasirinkta kategorija neegzistuoja");

    try {
      return await this.prisma.$transaction(async (tx) => {
        await tx.product.update({
          where: { id },
          data: this.productData(input, exists),
        });
        if (input.isOnline || input.variants !== undefined) {
          await this.syncVariants(tx, id, input);
        }
        return tx.product.findUniqueOrThrow({
          where: { id },
          include: { images: true, category: true, variants: true },
        });
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw AppError.conflict("Toks adresas (slug) jau naudojamas");
      throw error;
    }
  }

  async deleteProduct(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw AppError.notFound("Prekė nerasta");
    await this.media.deleteProductFiles(id);
    await this.prisma.product.delete({ where: { id } });
    return { ok: true };
  }

  private productData(input: ProductWithVariantsInput, existing: Product | null) {
    const priceCents = input.isOnline
      ? (input.priceCents ?? null)
      : input.priceCents !== undefined
        ? input.priceCents
        : (existing?.priceCents ?? null);
    const promoPriceCents =
      input.promoPriceCents !== undefined
        ? input.promoPriceCents
        : (existing?.promoPriceCents ?? null);
    const promoStartsAt =
      input.promoStartsAt !== undefined
        ? input.promoStartsAt
          ? new Date(input.promoStartsAt)
          : null
        : (existing?.promoStartsAt ?? null);
    const promoEndsAt =
      input.promoEndsAt !== undefined
        ? input.promoEndsAt
          ? new Date(input.promoEndsAt)
          : null
        : (existing?.promoEndsAt ?? null);
    const variantName =
      input.variantName?.trim() ||
      (!input.isOnline ? (existing?.variantName ?? "") : "");

    return {
      name: input.name,
      slug: input.slug,
      categoryId: input.categoryId,
      description: input.description,
      searchText: normalizeSearch(
        [
          input.name,
          input.description,
          input.sku ?? "",
          variantName,
          ...(input.variants ?? []).map((variant) => variant.name),
        ].join(" "),
      ),
      composition: input.composition ?? "",
      allergens: input.allergens ?? "",
      weightGrams: input.weightGrams ?? null,
      storage: input.storage ?? "",
      nutrition: input.nutrition ?? "",
      priceCents,
      promoPriceCents,
      promoStartsAt,
      promoEndsAt,
      isPublished: input.isPublished,
      isOnline: input.isOnline,
      variantName,
      isNew: input.isNew,
      isFeatured: input.isFeatured,
      sku: input.sku ?? "",
      seoTitle:
        input.seoTitle !== undefined ? input.seoTitle : (existing?.seoTitle ?? ""),
      seoDescription:
        input.seoDescription !== undefined
          ? input.seoDescription
          : (existing?.seoDescription ?? ""),
    };
  }

  private async syncVariants(
    tx: PrismaLike,
    productId: string,
    input: ProductWithVariantsInput,
  ): Promise<void> {
    const [images, existing] = await Promise.all([
      tx.productImage.findMany({ where: { productId }, select: { id: true } }),
      tx.productVariant.findMany({ where: { productId }, select: { id: true } }),
    ]);
    const imageIds = new Set(images.map((image) => image.id));
    const existingIds = new Set(existing.map((variant) => variant.id));
    const seenIds = new Set<string>();
    const variants = input.variants ?? [];

    for (const variant of variants) {
      if (variant.id) {
        if (!existingIds.has(variant.id) || seenIds.has(variant.id)) {
          throw AppError.validation("Pasirinktas variantas nepriklauso šiai prekei");
        }
        seenIds.add(variant.id);
      }
      if (variant.imageId && !imageIds.has(variant.imageId)) {
        throw AppError.validation("Variantui pasirinkta nuotrauka nepriklauso prekei");
      }
    }

    const keepIds = [...seenIds];
    await tx.productVariant.deleteMany({
      where: {
        productId,
        ...(keepIds.length > 0 ? { id: { notIn: keepIds } } : {}),
      },
    });

    for (const [index, variant] of variants.entries()) {
      const data = {
        name: variant.name,
        position: index,
        isActive: variant.isActive,
        composition: variant.composition ?? "",
        allergens: variant.allergens ?? "",
        nutrition: variant.nutrition ?? "",
        imageId: variant.imageId || null,
      };
      if (variant.id) {
        await tx.productVariant.update({ where: { id: variant.id }, data });
      } else {
        await tx.productVariant.create({ data: { productId, ...data } });
      }
    }
  }

  async listCategories() {
    const categories = await this.prisma.category.findMany({
      orderBy: [{ position: "asc" }, { name: "asc" }],
      include: {
        parent: { select: { id: true, name: true } },
        _count: { select: { products: true, children: true } },
      },
    });
    return orderCategories(categories);
  }

  private async validateParent(parentId: string | null | undefined, currentId?: string) {
    if (!parentId) return;
    const parent = await this.prisma.category.findUnique({ where: { id: parentId } });
    if (!parent) throw AppError.validation("Pasirinkta tėvinė kategorija neegzistuoja");
    if (currentId) {
      const categories = await this.prisma.category.findMany({
        select: { id: true, parentId: true },
      });
      if (wouldCreateCategoryCycle(categories, currentId, parentId)) {
        throw AppError.validation(
          "Kategorija negali būti savo ar savo palikuonių tėvine kategorija",
        );
      }
    }
  }

  async createCategory(body: unknown) {
    const input = parseInput(categorySchema, body);
    await this.validateParent(input.parentId);
    try {
      return await this.prisma.category.create({
        data: {
          ...input,
          parentId: input.parentId ?? null,
        },
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw AppError.conflict("Toks adresas (slug) jau naudojamas");
      throw error;
    }
  }

  async updateCategory(id: string, body: unknown) {
    const input = parseInput(categorySchema, body);
    const exists = await this.prisma.category.findUnique({ where: { id } });
    if (!exists) throw AppError.notFound("Kategorija nerasta");
    await this.validateParent(input.parentId, id);
    try {
      return await this.prisma.category.update({
        where: { id },
        data: {
          ...input,
          parentId: input.parentId ?? null,
        },
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw AppError.conflict("Toks adresas (slug) jau naudojamas");
      throw error;
    }
  }

  async deleteCategory(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true, children: true } } },
    });
    if (!category) throw AppError.notFound("Kategorija nerasta");
    if (category._count.products > 0) {
      throw AppError.conflict("Kategorijoje dar yra prekių. Pirma jas priskirkite kitur.");
    }
    if (category._count.children > 0) {
      throw AppError.conflict("Kategorija turi vaikinių kategorijų. Pirma jas priskirkite kitur.");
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

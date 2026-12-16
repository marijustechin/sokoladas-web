import { Injectable } from "@nestjs/common";
import type { FastifyRequest } from "fastify";
import type { Order, OrderItem, Prisma, Store, User } from "@prisma/client";
import { cartValidateSchema, checkoutSchema, orderUpdateSchema } from "@sokoladas/contracts";
import { AppError, parseInput } from "../common/app-error";
import { env } from "../config/env";
import { ContentService } from "../content/content.service";
import { buildCategoryTree } from "../catalog/category-tree";
import { effectivePrice, isOnlineSellable } from "../catalog/pricing";
import { PrismaService } from "../prisma/prisma.service";
import { randomToken, sessionTokenHash } from "../auth/tokens";
import { canTransition, calculateShipping } from "./shipping";

export interface CartIssue {
  productId?: string;
  variantId?: string | null;
  message: string;
}

interface VariantSnapshot {
  optionName: string;
  name: string;
  composition: string;
  allergens: string;
  nutrition: string;
  imagePath: string | null;
}

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly content: ContentService,
  ) {}

  async validateCart(body: unknown) {
    const input = parseInput(cartValidateSchema, body);
    return this.priceCart(input.items);
  }

  private async priceCart(
    items: Array<{ productId: string; variantId?: string | null; quantity: number }>,
  ) {
    const ids = [...new Set(items.map((item) => item.productId))];
    const [products, categories] = await Promise.all([
      this.prisma.product.findMany({
        where: { id: { in: ids } },
        include: {
          images: { orderBy: { position: "asc" }, take: 1 },
          variants: {
            orderBy: [{ position: "asc" }, { name: "asc" }],
            include: { image: true },
          },
        },
      }),
      this.prisma.category.findMany(),
    ]);
    const tree = buildCategoryTree(categories);
    const map = new Map(products.map((product) => [product.id, product]));
    const now = new Date();
    const issues: CartIssue[] = [];
    const lines: Array<{
      productId: string;
      variantId: string | null;
      variantName: string;
      variantSnapshot: VariantSnapshot | null;
      slug: string;
      name: string;
      quantity: number;
      unitPriceCents: number;
      regularPriceCents: number;
      lineTotalCents: number;
      imagePath: string | null;
      imageAlt: string;
      isPromo: boolean;
    }> = [];

    for (const item of items) {
      const product = map.get(item.productId);
      if (!product) {
        issues.push({
          productId: item.productId,
          variantId: item.variantId ?? null,
          message: "Prekė nebeparduodama",
        });
        continue;
      }
      const categoryVisible = tree.visibleIds.has(product.categoryId);
      if (!categoryVisible || !isOnlineSellable(product)) {
        issues.push({
          productId: product.id,
          variantId: item.variantId ?? null,
          message: `Prekė „${product.name}“ šiuo metu neparduodama internetu`,
        });
        continue;
      }

      let variant: (typeof product.variants)[number] | null = null;
      if (product.variants.length > 0) {
        if (!item.variantId) {
          issues.push({
            productId: product.id,
            variantId: null,
            message: `Pasirinkite prekės „${product.name}“ variantą`,
          });
          continue;
        }
        const found = product.variants.find((entry) => entry.id === item.variantId);
        if (!found) {
          issues.push({
            productId: product.id,
            variantId: item.variantId,
            message: `Pasirinktos prekės „${product.name}“ variantas nebegalioja`,
          });
          continue;
        }
        if (!found.isActive) {
          issues.push({
            productId: product.id,
            variantId: item.variantId,
            message: `Prekės „${product.name}“ variantas „${found.name}“ nebeparduodamas`,
          });
          continue;
        }
        variant = found;
      } else if (item.variantId) {
        issues.push({
          productId: product.id,
          variantId: item.variantId,
          message: `Pasirinktos prekės „${product.name}“ variantas negalioja`,
        });
        continue;
      }

      const price = effectivePrice(product, now);
      const image = variant?.image ?? product.images[0] ?? null;
      const imagePath = image?.path ?? null;
      lines.push({
        productId: product.id,
        variantId: variant?.id ?? null,
        variantName: variant?.name ?? "",
        variantSnapshot: variant
          ? {
              optionName: product.variantName,
              name: variant.name,
              composition: variant.composition || product.composition,
              allergens: variant.allergens || product.allergens,
              nutrition: variant.nutrition || product.nutrition,
              imagePath,
            }
          : null,
        slug: product.slug,
        name: product.name,
        quantity: item.quantity,
        unitPriceCents: price.priceCents,
        regularPriceCents: price.regularPriceCents,
        lineTotalCents: price.priceCents * item.quantity,
        imagePath,
        imageAlt: image?.alt || product.name,
        isPromo: price.isPromo,
      });
    }

    const settings = await this.content.settings();
    const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);

    return {
      items: lines,
      issues,
      subtotalCents,
      shippingFeeCents: settings.shippingFeeCents,
      freeShippingThresholdCents: settings.freeShippingThresholdCents,
      pickupNote: settings.pickupNote,
      deliveryNote: settings.deliveryNote,
    };
  }

  async checkout(request: FastifyRequest, body: unknown) {
    const input = parseInput(checkoutSchema, body);
    const user = await this.optionalUser(request);
    const settings = await this.content.settings();

    if (input.fulfillment === "PICKUP") {
      const store = await this.prisma.store.findFirst({
        where: { id: input.pickupStoreId!, isActive: true },
      });
      if (!store) throw AppError.validation("Pasirinkta parduotuvė nepriima atsiėmimo");
    }

    const priced = await this.priceCart(input.items);
    if (priced.issues.length > 0) {
      throw AppError.validation(priced.issues.map((issue) => issue.message).join(". "));
    }
    if (priced.items.length === 0) {
      throw AppError.validation("Krepšelyje nėra įsigyti galimų prekių");
    }

    const shippingCents = calculateShipping(input.fulfillment, priced.subtotalCents, {
      shippingFeeCents: settings.shippingFeeCents,
      freeShippingThresholdCents: settings.freeShippingThresholdCents,
    });
    const totalCents = priced.subtotalCents + shippingCents;

    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const created = await this.prisma.$transaction(async (tx) => {
          const counter = await tx.counter.upsert({
            where: { key: "order" },
            create: { key: "order", value: 1 },
            update: { value: { increment: 1 } },
          });
          const number = `SM-${new Date().getFullYear()}-${String(counter.value).padStart(6, "0")}`;
          const accessToken = randomToken(24);

          const order = await tx.order.create({
            data: {
              number,
              accessToken: sessionTokenHash(accessToken),
              userId: user?.id ?? null,
              customerName: input.customerName,
              email: input.email,
              phone: input.phone,
              fulfillment: input.fulfillment,
              pickupStoreId: input.fulfillment === "PICKUP" ? input.pickupStoreId : null,
              deliveryCity: input.fulfillment === "DELIVERY" ? input.deliveryCity : null,
              deliveryAddress: input.fulfillment === "DELIVERY" ? input.deliveryAddress : null,
              deliveryPostalCode:
                input.fulfillment === "DELIVERY" ? input.deliveryPostalCode : null,
              notes: input.notes ?? "",
              subtotalCents: priced.subtotalCents,
              shippingCents,
              totalCents,
              isDemo: env().DEMO_MODE,
              items: {
                create: priced.items.map((line) => ({
                  productId: line.productId,
                  variantId: line.variantId,
                  variantName: line.variantName,
                  ...(line.variantSnapshot
                    ? { variantSnapshot: line.variantSnapshot as unknown as Prisma.InputJsonValue }
                    : {}),
                  name: line.name,
                  slug: line.slug,
                  unitPriceCents: line.unitPriceCents,
                  quantity: line.quantity,
                  lineTotalCents: line.lineTotalCents,
                  imagePath: line.imagePath,
                })),
              },
            },
            include: { items: true, pickupStore: true },
          });

          return { order, accessToken };
        });

        return {
          order: this.publicOrder(created.order),
          accessToken: created.accessToken,
        };
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError;
  }

  async getPublicOrder(number: string, token: string | undefined) {
    if (!token) throw AppError.unauthorized("Nuoroda į užsakymą neteisinga");
    const order = await this.prisma.order.findFirst({
      where: { number, accessToken: sessionTokenHash(token) },
      include: { items: true, pickupStore: true },
    });
    if (!order) throw AppError.notFound("Užsakymas nerastas");
    return this.publicOrder(order);
  }

  async demoPay(number: string, token: string | undefined) {
    if (env().PAYMENTS_MODE !== "demo" || !env().DEMO_MODE) {
      throw AppError.forbidden("Testinis mokėjimas išjungtas");
    }
    if (!token) throw AppError.unauthorized("Nuoroda į užsakymą neteisinga");
    const order = await this.prisma.order.findFirst({
      where: { number, accessToken: sessionTokenHash(token) },
      include: { items: true, pickupStore: true },
    });
    if (!order) throw AppError.notFound("Užsakymas nerastas");
    if (order.paymentStatus === "PAID") return this.publicOrder(order);
    if (order.status === "CANCELLED") throw AppError.conflict("Užsakymas atšauktas");

    const updated = await this.prisma.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: "PAID",
        status: "PAID",
        paymentRef: `DEMO-${Date.now()}`,
      },
      include: { items: true, pickupStore: true },
    });
    return this.publicOrder(updated);
  }

  async myOrders(user: User) {
    const orders = await this.prisma.order.findMany({
      where: { userId: user.id },
      include: { items: true, pickupStore: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return orders.map((order) => this.publicOrder(order));
  }

  async adminList(query: { status?: string; q?: string; page?: string }) {
    const page = Math.max(1, Number(query.page) || 1);
    const perPage = 25;
    const statuses = [
      "NEW",
      "PAID",
      "PREPARING",
      "READY_FOR_PICKUP",
      "SHIPPED",
      "COMPLETED",
      "CANCELLED",
    ];
    const status = query.status && statuses.includes(query.status) ? query.status : undefined;
    const where = {
      ...(status ? { status: status as never } : {}),
      ...(query.q
        ? {
            OR: [
              { number: { contains: query.q, mode: "insensitive" as const } },
              { customerName: { contains: query.q, mode: "insensitive" as const } },
              { email: { contains: query.q, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * perPage,
        take: perPage,
        omit: { accessToken: true },
        include: { _count: { select: { items: true } } },
      }),
      this.prisma.order.count({ where }),
    ]);

    return { items, total, page, perPage, pageCount: Math.max(1, Math.ceil(total / perPage)) };
  }

  async adminGet(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      omit: { accessToken: true },
      include: {
        items: true,
        pickupStore: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
    if (!order) throw AppError.notFound("Užsakymas nerastas");
    return order;
  }

  async adminUpdate(id: string, body: unknown) {
    const input = parseInput(orderUpdateSchema, body);
    const current = await this.prisma.order.findUnique({ where: { id } });
    if (!current) throw AppError.notFound("Užsakymas nerastas");

    if (input.status && !canTransition(current.status, input.status)) {
      throw AppError.validation(
        `Būsenos keitimas iš ${current.status} į ${input.status} negalimas`,
      );
    }
    if (
      input.status === "CANCELLED" &&
      current.paymentStatus === "PAID" &&
      input.paymentStatus !== "REFUNDED"
    ) {
      throw AppError.validation(
        "Atšaukiant apmokėtą užsakymą, būtina pažymėti pinigų grąžinimą",
      );
    }

    return this.prisma.order.update({
      where: { id },
      omit: { accessToken: true },
      data: {
        ...(input.status ? { status: input.status } : {}),
        ...(input.paymentStatus ? { paymentStatus: input.paymentStatus } : {}),
        ...(input.adminNote !== undefined ? { adminNote: input.adminNote } : {}),
      },
      include: { items: true, pickupStore: true },
    });
  }

  async stats() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const [orderCount, monthOrders, paidAgg, recent, topItems] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.order.count({ where: { createdAt: { gte: startOfMonth } } }),
      this.prisma.order.aggregate({
        where: { paymentStatus: "PAID", createdAt: { gte: startOfMonth } },
        _sum: { totalCents: true },
      }),
      this.prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        select: {
          id: true,
          number: true,
          customerName: true,
          totalCents: true,
          status: true,
          createdAt: true,
        },
      }),
      this.prisma.orderItem.groupBy({
        by: ["name"],
        _sum: { quantity: true, lineTotalCents: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
      }),
    ]);

    return {
      orderCount,
      monthOrders,
      monthRevenueCents: paidAgg._sum.totalCents ?? 0,
      recent,
      topItems: topItems.map((item) => ({
        name: item.name,
        quantity: item._sum.quantity ?? 0,
        revenueCents: item._sum.lineTotalCents ?? 0,
      })),
    };
  }

  private async optionalUser(request: FastifyRequest): Promise<User | null> {
    const token = request.cookies?.[env().SESSION_COOKIE_NAME];
    if (!token) return null;
    const session = await this.prisma.session.findUnique({
      where: { tokenHash: sessionTokenHash(token) },
      include: { user: true },
    });
    if (!session || session.expiresAt.getTime() < Date.now() || !session.user.isActive) {
      return null;
    }
    return session.user;
  }

  private publicOrder(order: Order & { items: OrderItem[]; pickupStore: Store | null }) {
    return {
      id: order.id,
      number: order.number,
      customerName: order.customerName,
      email: order.email,
      phone: order.phone,
      fulfillment: order.fulfillment,
      pickupStore: order.pickupStore
        ? {
            name: order.pickupStore.name,
            city: order.pickupStore.city,
            address: order.pickupStore.address,
          }
        : null,
      deliveryCity: order.deliveryCity,
      deliveryAddress: order.deliveryAddress,
      deliveryPostalCode: order.deliveryPostalCode,
      notes: order.notes,
      subtotalCents: order.subtotalCents,
      shippingCents: order.shippingCents,
      totalCents: order.totalCents,
      status: order.status,
      paymentStatus: order.paymentStatus,
      isDemo: order.isDemo,
      createdAt: order.createdAt,
      items: order.items.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        variantName: item.variantName,
        name: item.name,
        slug: item.slug,
        unitPriceCents: item.unitPriceCents,
        quantity: item.quantity,
        lineTotalCents: item.lineTotalCents,
        imagePath: item.imagePath,
      })),
    };
  }
}

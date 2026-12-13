import { Injectable } from "@nestjs/common";
import { inquirySchema, inquiryUpdateSchema } from "@sokoladas/contracts";
import { AppError, parseInput } from "../common/app-error";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class InquiriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(body: unknown) {
    const input = parseInput(inquirySchema, body);
    const inquiry = await this.prisma.inquiry.create({
      data: {
        type: input.type,
        name: input.name,
        email: input.email,
        phone: input.phone,
        company: input.company ?? "",
        preferredDate: input.preferredDate ?? "",
        quantity: input.quantity ?? null,
        budget: input.budget ?? "",
        city: input.city ?? "",
        message: input.message,
      },
    });
    return { id: inquiry.id, ok: true };
  }

  async adminList(query: { status?: string; type?: string; page?: string }) {
    const page = Math.max(1, Number(query.page) || 1);
    const perPage = 25;
    const statuses = ["NEW", "IN_PROGRESS", "ANSWERED", "CLOSED"];
    const types = ["CUSTOM_ORDER", "BUSINESS_GIFT", "CONTACT"];
    const status = query.status && statuses.includes(query.status) ? query.status : undefined;
    const type = query.type && types.includes(query.type) ? query.type : undefined;

    const where = {
      ...(status ? { status: status as never } : {}),
      ...(type ? { type: type as never } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.inquiry.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      this.prisma.inquiry.count({ where }),
    ]);

    return { items, total, page, perPage, pageCount: Math.max(1, Math.ceil(total / perPage)) };
  }

  async adminUpdate(id: string, body: unknown) {
    const input = parseInput(inquiryUpdateSchema, body);
    const exists = await this.prisma.inquiry.findUnique({ where: { id } });
    if (!exists) throw AppError.notFound("Užklausa nerasta");

    return this.prisma.inquiry.update({
      where: { id },
      data: {
        ...(input.status ? { status: input.status } : {}),
        ...(input.adminNote !== undefined ? { adminNote: input.adminNote } : {}),
      },
    });
  }

  async adminGet(id: string) {
    const inquiry = await this.prisma.inquiry.findUnique({ where: { id } });
    if (!inquiry) throw AppError.notFound("Užklausa nerasta");
    return inquiry;
  }
}

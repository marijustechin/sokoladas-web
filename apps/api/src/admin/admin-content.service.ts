import { Injectable } from "@nestjs/common";
import type { Page, User } from "@prisma/client";
import { pageSchema, settingsSchema, staffCreateSchema, staffUpdateSchema, storeSchema } from "@sokoladas/contracts";
import { AppError, parseInput } from "../common/app-error";
import { PrismaService } from "../prisma/prisma.service";
import { hashPassword } from "../auth/password";

const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "media",
  "parduotuve",
  "kategorijos",
  "gaminiai",
  "krepselis",
  "uzsakymas",
  "paskyra",
  "paieska",
  "individualus-uzsakymai",
  "verslo-dovanos",
  "kontaktai",
  "prisijungti",
  "registracija",
  "slaptazodis",
  "demo",
]);

@Injectable()
export class AdminContentService {
  constructor(private readonly prisma: PrismaService) {}

  private assertSlugAllowed(slug: string, isSystem: boolean, currentSlug?: string): void {
    if (RESERVED_SLUGS.has(slug) && !(isSystem && currentSlug === slug)) {
      throw AppError.validation("Šis adresas rezervuotas sisteminiam puslapiui");
    }
  }

  async listPages(): Promise<Page[]> {
    return this.prisma.page.findMany({ orderBy: [{ isSystem: "desc" }, { title: "asc" }] });
  }

  async getPage(id: string): Promise<Page> {
    const page = await this.prisma.page.findUnique({ where: { id } });
    if (!page) throw AppError.notFound("Puslapis nerastas");
    return page;
  }

  async createPage(body: unknown): Promise<Page> {
    const input = parseInput(pageSchema, body);
    this.assertSlugAllowed(input.slug, false);
    try {
      return await this.prisma.page.create({ data: input });
    } catch {
      throw AppError.conflict("Toks puslapio adresas jau naudojamas");
    }
  }

  async updatePage(id: string, body: unknown): Promise<Page> {
    const input = parseInput(pageSchema, body);
    const existing = await this.prisma.page.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound("Puslapis nerastas");
    this.assertSlugAllowed(input.slug, existing.isSystem, existing.slug);

    try {
      return await this.prisma.page.update({
        where: { id },
        data: { ...input, slug: existing.isSystem ? existing.slug : input.slug },
      });
    } catch {
      throw AppError.conflict("Toks puslapio adresas jau naudojamas");
    }
  }

  async deletePage(id: string): Promise<{ ok: true }> {
    const page = await this.prisma.page.findUnique({ where: { id } });
    if (!page) throw AppError.notFound("Puslapis nerastas");
    if (page.isSystem) throw AppError.forbidden("Sisteminio puslapio ištrinti negalima");
    await this.prisma.page.delete({ where: { id } });
    return { ok: true };
  }

  async listStores() {
    return this.prisma.store.findMany({ orderBy: [{ position: "asc" }, { city: "asc" }] });
  }

  async createStore(body: unknown) {
    const input = parseInput(storeSchema, body);
    return this.prisma.store.create({ data: input });
  }

  async updateStore(id: string, body: unknown) {
    const input = parseInput(storeSchema, body);
    const exists = await this.prisma.store.findUnique({ where: { id } });
    if (!exists) throw AppError.notFound("Parduotuvė nerasta");
    return this.prisma.store.update({ where: { id }, data: input });
  }

  async deleteStore(id: string): Promise<{ ok: true }> {
    const store = await this.prisma.store.findUnique({
      where: { id },
      include: { _count: { select: { orders: true } } },
    });
    if (!store) throw AppError.notFound("Parduotuvė nerasta");
    if (store._count.orders > 0) {
      throw AppError.conflict("Parduotuvė naudojama užsakymuose. Geriau ją išjunkite.");
    }
    await this.prisma.store.delete({ where: { id } });
    return { ok: true };
  }

  async getSettings() {
    const settings = await this.prisma.siteSettings.findUnique({ where: { id: "main" } });
    if (settings) return settings;
    return this.prisma.siteSettings.create({
      data: {
        id: "main",
        heroTitle: "Rankų darbo šokoladas, kuriam laikas neturi skubėti",
        heroSubtitle:
          "Mažos partijos, atrinkti kakavos pupelių skoniai ir šokoladinės dovanos, kurios pasakoja istoriją.",
        contactEmail: "info@sokoladomeistrai.lt",
      },
    });
  }

  async updateSettings(body: unknown) {
    const input = parseInput(settingsSchema, body);
    return this.prisma.siteSettings.upsert({
      where: { id: "main" },
      create: { id: "main", ...input },
      update: input,
    });
  }

  async listStaff() {
    const users = await this.prisma.user.findMany({
      where: { role: { in: ["ADMIN", "EDITOR"] } },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
    return users;
  }

  async createStaff(body: unknown): Promise<{ id: string }> {
    const input = parseInput(staffCreateSchema, body);
    const exists = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (exists) throw AppError.conflict("Šis el. paštas jau naudojamas");

    const user = await this.prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: await hashPassword(input.password),
        role: input.role,
      },
    });
    return { id: user.id };
  }

  async updateStaff(id: string, body: unknown, actor: User) {
    const input = parseInput(staffUpdateSchema, body);
    const target = await this.prisma.user.findUnique({ where: { id } });
    if (!target) throw AppError.notFound("Darbuotojas nerastas");
    if (target.id === actor.id && input.isActive === false) {
      throw AppError.validation("Negalite išjungti savo paskyros");
    }
    if (target.id === actor.id && input.role && input.role !== "ADMIN") {
      throw AppError.validation("Negalite atimti sau administratoriaus teisių");
    }

    const losingAdmin =
      target.role === "ADMIN" &&
      (input.role === "EDITOR" || input.isActive === false);
    if (losingAdmin) {
      const otherAdmins = await this.prisma.user.count({
        where: { role: "ADMIN", isActive: true, id: { not: target.id } },
      });
      if (otherAdmins === 0) {
        throw AppError.validation("Sistemoje turi likti bent vienas aktyvus administratorius");
      }
    }

    await this.prisma.user.update({
      where: { id },
      data: {
        ...(input.name ? { name: input.name } : {}),
        ...(input.role ? { role: input.role } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.password ? { passwordHash: await hashPassword(input.password) } : {}),
      },
    });

    if (input.isActive === false) {
      await this.prisma.session.deleteMany({ where: { userId: id } });
    }
    return { ok: true };
  }
}

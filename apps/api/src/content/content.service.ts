import { Injectable } from "@nestjs/common";
import type { Page, SiteSettings, Store } from "@prisma/client";
import { AppError } from "../common/app-error";
import { PrismaService } from "../prisma/prisma.service";

export const DEFAULT_SETTINGS = {
  heroTitle: "Rankų darbo šokoladas, kuriam laikas neturi skubėti",
  heroSubtitle:
    "Mažos partijos, atrinkti kakavos pupelių skoniai ir šokoladinės dovanos, kurios pasakoja istoriją.",
  announcement: "",
  shippingFeeCents: 350,
  freeShippingThresholdCents: 4000,
  contactEmail: "info@sokoladomeistrai.lt",
  contactPhone: "",
  instagramUrl: "",
  facebookUrl: "",
  pickupNote: "Užsakymą atsiimti galite pasirinktoje parduotuvėje per 1–2 darbo dienas.",
  deliveryNote: "Pristatome Lietuvoje per 2–4 darbo dienas. Pristatymo kaina matoma prieš apmokant.",
};

@Injectable()
export class ContentService {
  constructor(private readonly prisma: PrismaService) {}

  async settings(): Promise<SiteSettings> {
    const settings = await this.prisma.siteSettings.findUnique({ where: { id: "main" } });
    if (settings) return settings;

    return {
      id: "main",
      ...DEFAULT_SETTINGS,
      updatedAt: new Date(),
    } as SiteSettings;
  }

  async stores(): Promise<Store[]> {
    return this.prisma.store.findMany({
      where: { isActive: true },
      orderBy: [{ position: "asc" }, { city: "asc" }],
    });
  }

  async pages(): Promise<Array<Pick<Page, "slug" | "title" | "updatedAt">>> {
    return this.prisma.page.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, title: true, updatedAt: true },
      orderBy: { title: "asc" },
    });
  }

  async page(slug: string): Promise<Page> {
    const page = await this.prisma.page.findFirst({
      where: { slug, status: "PUBLISHED" },
    });
    if (!page) throw AppError.notFound("Puslapis nerastas");
    return page;
  }
}

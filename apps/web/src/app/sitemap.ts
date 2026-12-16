import type { MetadataRoute } from "next";
import { apiServer } from "@/lib/api";
import { DEMO_MODE } from "@/lib/constants";
import type { CatalogResponse, CategorySummary, PageData } from "@/lib/types";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  if (DEMO_MODE) return [];

  const staticPaths = [
    "",
    "/parduotuve",
    "/individualus-uzsakymai",
    "/verslo-dovanos",
    "/parduotuves",
    "/apie-mus",
    "/pristatymas-ir-atsiemimas",
    "/grazinimas",
    "/privatumas",
    "/slapukai",
    "/dazni-klausimai",
    "/kontaktai",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));

  try {
    const categories = await apiServer<CategorySummary[]>(
      "/catalog/categories?context=showcase",
    );
    for (const category of categories) {
      entries.push({
        url: `${siteUrl}/kategorijos/${category.slug}`,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  } catch {
    // API nepasiekiamas — sitemap lieka su statiniais puslapiais
  }

  try {
    const showcase = await apiServer<CatalogResponse>(
      "/catalog/products?context=showcase&perPage=48",
    );
    for (const product of showcase.items) {
      entries.push({
        url: `${siteUrl}/gaminiai/${product.slug}`,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch {
    // ignore
  }

  try {
    const products = await apiServer<CatalogResponse>(
      "/catalog/products?context=shop&perPage=48",
    );
    for (const product of products.items) {
      entries.push({
        url: `${siteUrl}/parduotuve/${product.slug}`,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch {
    // ignore
  }

  try {
    const pages = await apiServer<Array<Pick<PageData, "slug">>>("/content/pages");
    const known = new Set(staticPaths);
    for (const page of pages) {
      if (!known.has(`/${page.slug}`)) {
        entries.push({ url: `${siteUrl}/${page.slug}`, changeFrequency: "yearly", priority: 0.4 });
      }
    }
  } catch {
    // ignore
  }

  return entries;
}

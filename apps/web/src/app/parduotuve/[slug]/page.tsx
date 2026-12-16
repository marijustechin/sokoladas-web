import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ProductExperience } from "@/components/ProductExperience";
import { ProductCard } from "@/components/ProductCard";
import { Breadcrumbs } from "@/components/navigation";
import { apiServer, ApiError } from "@/lib/api";
import { getSettings } from "@/lib/content";
import type { ProductCardData, ProductDetailData } from "@/lib/types";
import { DEMO_MODE } from "@/lib/constants";

async function getProduct(slug: string): Promise<ProductDetailData | null> {
  try {
    return await apiServer<ProductDetailData>(`/catalog/products/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

async function getRelated(slug: string): Promise<ProductCardData[]> {
  try {
    return await apiServer<ProductCardData[]>(
      `/catalog/products/${encodeURIComponent(slug)}/related`,
    );
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Prekė nerasta" };
  const metaDescription =
    product.seoDescription ||
    product.description.replace(/\s+/g, " ").slice(0, 160) ||
    `${product.name} — Šokolado meistrai.`;
  return {
    title: product.seoTitle || product.name,
    description: metaDescription,
    openGraph: {
      title: product.name,
      description: metaDescription,
      images: product.primaryImage ? [{ url: product.primaryImage.path }] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProduct(slug), getSettings()]);
  if (!product) notFound();
  if (!product.isOnline) redirect(`/gaminiai/${product.slug}`);

  const related = await getRelated(slug);
  const primary = product.images[0] ?? null;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description.replace(/\s+/g, " ").slice(0, 300),
    image: primary ? `${siteUrl}${primary.path}` : undefined,
    brand: { "@type": "Brand", name: "Šokolado meistrai" },
    category: product.category.name,
    ...(product.weightGrams
      ? { weight: { "@type": "QuantitativeValue", value: product.weightGrams, unitCode: "GRM" } }
      : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "EUR",
      price: ((product.priceCents ?? 0) / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      url: `${siteUrl}/parduotuve/${product.slug}`,
    },
  };

  return (
    <div className="container-page pb-20 pt-6 md:pt-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs
        items={[
          { href: "/parduotuve", label: "El. parduotuvė" },
          { href: `/parduotuve?category=${product.category.slug}`, label: product.category.name },
          { label: product.name },
        ]}
      />

      <ProductExperience
        product={product}
        mode="shop"
        deliveryNote={settings.deliveryNote}
        pickupNote={settings.pickupNote}
        demoMode={DEMO_MODE}
      />

      {related.length > 0 ? (
        <section className="mt-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-caramel">Toliau</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-chocolate-900">
                Galbūt patiks ir šie
              </h2>
            </div>
            <Link
              href={`/parduotuve?category=${product.category.slug}`}
              className="text-xs font-semibold text-chocolate-700 underline underline-offset-4"
            >
              Visi kategorijoje
            </Link>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

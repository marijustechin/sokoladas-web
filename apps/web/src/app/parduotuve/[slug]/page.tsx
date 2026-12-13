import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductCard } from "@/components/ProductCard";
import { Breadcrumbs } from "@/components/navigation";
import { CheckIcon, MapPinIcon, SparkIcon } from "@/components/icons";
import { apiServer, ApiError } from "@/lib/api";
import { getSettings } from "@/lib/content";
import { formatPrice, AVAILABILITY_LABELS } from "@/lib/format";
import type { ProductDetailData } from "@/lib/types";
import { DEMO_MODE } from "@/lib/constants";

async function getProduct(slug: string): Promise<ProductDetailData | null> {
  try {
    return await apiServer<ProductDetailData>(`/catalog/products/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

async function getRelated(slug: string): Promise<ProductDetailData[]> {
  try {
    return await apiServer<ProductDetailData[]>(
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
  if (!product) return { title: "Gaminys nerastas" };
  return {
    title: product.seoTitle || product.name,
    description:
      product.seoDescription ||
      product.shortDescription ||
      `${product.name} — Šokolado meistrai.`,
    openGraph: {
      title: product.name,
      description: product.shortDescription,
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

  const related = await getRelated(slug);
  const primary = product.images[0] ?? null;
  const online = product.availability === "ONLINE";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: primary ? `${siteUrl}${primary.path}` : undefined,
    brand: { "@type": "Brand", name: "Šokolado meistrai" },
    category: product.category.name,
    ...(product.weightGrams
      ? { weight: { "@type": "QuantitativeValue", value: product.weightGrams, unitCode: "GRM" } }
      : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "EUR",
      price: (product.priceCents / 100).toFixed(2),
      availability: online
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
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
          { href: "/parduotuve", label: "Parduotuvė" },
          { href: `/parduotuve?category=${product.category.slug}`, label: product.category.name },
          { label: product.name },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
        <ProductGallery images={product.images} name={product.name} />

        <div className="lg:pt-4">
          <p className="eyebrow text-caramel">{product.category.name}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-chocolate-900 sm:text-5xl">
            {product.name}
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
            {product.shortDescription}
          </p>

          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-semibold text-chocolate-800">
              {formatPrice(product.priceCents)}
            </span>
            {product.isPromo ? (
              <>
                <span className="text-base text-muted line-through">
                  {formatPrice(product.regularPriceCents)}
                </span>
                <span className="rounded-full bg-caramel px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-chocolate-950">
                  Akcija −{product.discountPercent} %
                </span>
              </>
            ) : null}
            {product.weightGrams ? (
              <span className="text-xs text-muted">/ {product.weightGrams} g</span>
            ) : null}
          </div>

          <div className="mt-6">
            <AddToCart
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                priceCents: product.priceCents,
                imagePath: primary?.path ?? null,
                imageAlt: primary?.alt ?? product.name,
              }}
              disabled={!online}
              disabledReason={
                product.availability === "IN_STORE_ONLY"
                  ? "Šį gaminį galite įsigyti fizinėse parduotuvėse. Internetu jo neparduodame."
                  : "Gaminys laikinai neprieinamas. Užsukite vėliau arba susisiekite."
              }
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CheckIcon className="h-4 w-4 text-caramel" />
              {AVAILABILITY_LABELS[product.availability]}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPinIcon className="h-4 w-4 text-caramel" />
              Atsiėmimas Vilniuje ir Kaune
            </span>
            <span className="inline-flex items-center gap-1.5">
              <SparkIcon className="h-4 w-4 text-caramel" />
              Rankų darbas
            </span>
          </div>

          {product.isDemo && DEMO_MODE ? (
            <p className="mt-5 rounded-xl border border-caramel/30 bg-cream/50 px-4 py-3 text-[11px] leading-relaxed text-chocolate-700">
              Demonstracinis gaminys. Nuotrauka, sudėtis, alergenai ir maistinė
              informacija yra iliustraciniai ir turi būti patvirtinti savininkės
              prieš realią prekybą.
            </p>
          ) : null}

          <div className="mt-8 divide-y divide-chocolate-800/10 border-y border-chocolate-800/10">
            {[
              ["Aprašymas", product.description],
              ["Sudėtis", product.composition || "Sudėtis bus pateikta netrukus."],
              ["Alergenai", product.allergens || "Alergenų informacija bus pateikta netrukus."],
              ["Laikymo sąlygos", product.storage || "Laikyti vėsioje, sausoje vietoje."],
              ...(product.nutrition ? [["Maistinė vertė", product.nutrition]] : []),
            ].map(([title, body]) => (
              <details key={title} className="group py-4" open={title === "Aprašymas"}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-chocolate-900">
                  {title}
                  <span
                    aria-hidden
                    className="text-caramel transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-muted">
                  {body}
                </p>
              </details>
            ))}
          </div>

          <div className="mt-6 rounded-2xl bg-cream/45 p-5 text-xs leading-relaxed text-chocolate-700">
            <p className="font-semibold uppercase tracking-[0.12em] text-chocolate-800">
              Pristatymas ir atsiėmimas
            </p>
            <p className="mt-2">{settings.deliveryNote}</p>
            <p className="mt-1.5">{settings.pickupNote}</p>
            <Link
              href="/pristatymas-ir-atsiemimas"
              className="mt-3 inline-block font-semibold underline underline-offset-4"
            >
              Visos sąlygos
            </Link>
          </div>
        </div>
      </div>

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

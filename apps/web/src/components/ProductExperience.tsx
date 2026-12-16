"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AddToCart } from "./AddToCart";
import { ProductGallery } from "./ProductGallery";
import { CheckIcon, MapPinIcon, SparkIcon } from "./icons";
import { formatPrice } from "@/lib/format";
import type { ProductDetailData } from "@/lib/types";
import { btnPrimary, btnSecondary } from "@/lib/ui";

export function ProductExperience({
  product,
  mode,
  shopCategoryHref,
  deliveryNote,
  pickupNote,
  demoMode,
}: {
  product: ProductDetailData;
  mode: "shop" | "showcase";
  shopCategoryHref?: string;
  deliveryNote?: string;
  pickupNote?: string;
  demoMode?: boolean;
}) {
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product.variants[0]?.id ?? null,
  );
  const activeVariant = useMemo(
    () => product.variants.find((variant) => variant.id === selectedVariantId) ?? null,
    [product.variants, selectedVariantId],
  );

  const images = useMemo(() => {
    if (!activeVariant?.image) return product.images;
    return [
      activeVariant.image,
      ...product.images.filter((image) => image.id !== activeVariant.image?.id),
    ];
  }, [activeVariant, product.images]);

  const primary = images[0] ?? null;
  const composition = activeVariant?.composition.trim()
    ? activeVariant.composition
    : product.composition;
  const allergens = activeVariant?.allergens.trim()
    ? activeVariant.allergens
    : product.allergens;
  const nutrition = activeVariant?.nutrition.trim()
    ? activeVariant.nutrition
    : product.nutrition;
  const noActiveVariants = product.hasVariants && product.variants.length === 0;
  const shopReady = mode === "shop" && product.isOnline;

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
      <ProductGallery
        key={activeVariant?.id ?? "base"}
        images={images}
        name={product.name}
        mode={mode}
      />

      <div className="lg:pt-4">
        <p className="eyebrow text-caramel">{product.category.name}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-chocolate-900 sm:text-5xl">
          {product.name}
        </h1>

        {product.variants.length > 0 ? (
          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-chocolate-800">
              {product.variantName || "Pasirinkimas"}
            </p>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={product.variantName || "Pasirinkimas"}>
              {product.variants.map((variant) => {
                const selected = variant.id === selectedVariantId;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    aria-pressed={selected}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      selected
                        ? "border-chocolate-800 bg-chocolate-800 text-cream"
                        : "border-chocolate-800/15 bg-white text-chocolate-700 hover:border-caramel"
                    }`}
                  >
                    {variant.name}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {noActiveVariants ? (
          <p className="mt-5 rounded-xl bg-cream/70 px-4 py-3 text-sm text-chocolate-800">
            Šiuo metu nėra galimų šios prekės variantų.
          </p>
        ) : null}

        {shopReady ? (
          <>
            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              {product.priceCents != null ? (
                <span className="text-3xl font-semibold text-chocolate-800">
                  {formatPrice(product.priceCents)}
                </span>
              ) : null}
              {product.isPromo && product.regularPriceCents != null ? (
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
                  priceCents: product.priceCents ?? 0,
                  imagePath: primary?.path ?? null,
                  imageAlt: primary?.alt ?? product.name,
                  variantId: activeVariant?.id ?? null,
                  variantName: activeVariant?.name ?? "",
                }}
                disabled={noActiveVariants || product.priceCents == null}
                disabledReason={
                  noActiveVariants
                    ? "Šiuo metu nėra galimų šios prekės variantų."
                    : "Prekė laikinai neprieinama. Užsukite vėliau arba susisiekite."
                }
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckIcon className="h-4 w-4 text-caramel" />
                Galima užsisakyti internetu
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
          </>
        ) : (
          <>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-chocolate-800">
                <MapPinIcon className="h-4 w-4 text-caramel" />
                Galima įsigyti fizinėse parduotuvėse
              </span>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href={shopCategoryHref ?? "/parduotuve"}
                className={btnPrimary}
              >
                Pirk internetu
              </Link>
              <Link href="/parduotuves" className={btnSecondary}>
                Parduotuvės
              </Link>
            </div>
          </>
        )}

        {product.isDemo && demoMode ? (
          <p className="mt-5 rounded-xl border border-caramel/30 bg-cream/50 px-4 py-3 text-[11px] leading-relaxed text-chocolate-700">
            Demonstracinė prekė. Nuotrauka, sudėtis, alergenai ir maistinė
            informacija yra iliustraciniai ir turi būti patvirtinti savininkės
            prieš realią prekybą.
          </p>
        ) : null}

        <div className="mt-8 divide-y divide-chocolate-800/10 border-y border-chocolate-800/10">
          {[
            ["Aprašymas", product.description],
            ["Sudėtis", composition || "Sudėtis bus pateikta netrukus."],
            ["Alergenai", allergens || "Alergenų informacija bus pateikta netrukus."],
            ["Laikymo sąlygos", product.storage || "Laikyti vėsioje, sausoje vietoje."],
            ...(nutrition ? [["Maistinė vertė", nutrition]] : []),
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

        {shopReady ? (
          <div className="mt-6 rounded-2xl bg-cream/45 p-5 text-xs leading-relaxed text-chocolate-700">
            <p className="font-semibold uppercase tracking-[0.12em] text-chocolate-800">
              Pristatymas ir atsiėmimas
            </p>
            {deliveryNote ? <p className="mt-2">{deliveryNote}</p> : null}
            {pickupNote ? <p className="mt-1.5">{pickupNote}</p> : null}
            <Link
              href="/pristatymas-ir-atsiemimas"
              className="mt-3 inline-block font-semibold underline underline-offset-4"
            >
              Visos sąlygos
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}

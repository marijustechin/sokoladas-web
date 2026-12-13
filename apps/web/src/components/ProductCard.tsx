import Link from "next/link";
import type { ProductCardData } from "@/lib/types";
import { imageSrcSet } from "@/lib/format";
import { Price } from "./Price";

export function ProductCard({ product }: { product: ProductCardData }) {
  const image = product.primaryImage;
  const inStoreOnly = product.availability === "IN_STORE_ONLY";
  const soldOut = product.availability === "SOLD_OUT";

  return (
    <article className="group relative flex h-full flex-col">
      <Link
        href={`/parduotuve/${product.slug}`}
        className="relative block overflow-hidden rounded-2xl bg-cream"
        aria-label={`${product.name} — detaliau`}
      >
        <div className="aspect-[4/5] w-full">
          {image ? (
            <img
              src={image.path}
              srcSet={imageSrcSet(image)}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              alt={image.alt || product.name}
              width={image.width}
              height={image.height}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.035] ${
                soldOut ? "opacity-80 saturate-[0.8]" : ""
              }`}
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-cream to-chocolate-100">
              <span className="px-6 text-center text-sm text-muted">
                Nuotrauka ruošiama
              </span>
            </div>
          )}
        </div>
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {product.isPromo ? (
            <span className="rounded-full bg-chocolate-800 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-cream">
              −{product.discountPercent} %
            </span>
          ) : null}
          {product.isNew ? (
            <span className="rounded-full bg-caramel px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-chocolate-950">
              Naujiena
            </span>
          ) : null}
        </div>
        {inStoreOnly || soldOut ? (
          <span className="absolute bottom-3 left-3 rounded-full bg-paper/92 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-chocolate-800 backdrop-blur">
            {inStoreOnly ? "Tik parduotuvėje" : "Neprieinama"}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col px-0.5 pt-4">
        <p className="eyebrow text-[10px] text-caramel">{product.category.name}</p>
        <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-chocolate-900">
          <Link
            href={`/parduotuve/${product.slug}`}
            className="transition hover:text-chocolate-700"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted">
          {product.shortDescription}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <Price
            priceCents={product.priceCents}
            regularPriceCents={product.regularPriceCents}
            isPromo={product.isPromo}
          />
          <span
            className="text-[11px] font-medium text-chocolate-700/70 transition group-hover:text-chocolate-800"
            aria-hidden
          >
            Žiūrėti →
          </span>
        </div>
      </div>
    </article>
  );
}

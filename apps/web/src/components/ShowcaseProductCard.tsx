import Link from "next/link";
import type { ProductCardData } from "@/lib/types";
import { imageSrcSet } from "@/lib/format";

export function ShowcaseProductCard({ product }: { product: ProductCardData }) {
  const image = product.primaryImage;

  return (
    <Link
      href={`/gaminiai/${product.slug}`}
      className="group flex h-full flex-col"
      aria-label={product.name}
    >
      <div className="relative overflow-hidden rounded-2xl bg-cream">
        <div className="aspect-[2/1] w-full">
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
              className="h-full w-full object-contain transition duration-700 ease-out group-hover:scale-[1.025]"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-cream to-chocolate-100">
              <span className="px-6 text-center text-sm text-muted">
                Nuotrauka ruošiama
              </span>
            </div>
          )}
        </div>
      </div>
      <h3 className="mt-3 text-[15px] font-semibold leading-snug text-chocolate-900 transition group-hover:text-chocolate-700">
        {product.name}
      </h3>
    </Link>
  );
}

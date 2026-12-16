"use client";

import { useState } from "react";
import { imageSrcSet } from "@/lib/format";
import type { ProductImage } from "@/lib/types";

export function ProductGallery({
  images,
  name,
  mode = "shop",
}: {
  images: ProductImage[];
  name: string;
  mode?: "shop" | "showcase";
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = images[activeIndex] ?? images[0];
  const showcase = mode === "showcase";

  if (!active) {
    return (
      <div
        className={`flex items-center justify-center rounded-3xl bg-cream text-sm text-muted ${
          showcase ? "aspect-[2/1]" : "aspect-square"
        }`}
      >
        Nuotrauka ruošiama
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-3xl bg-cream">
        <div className={`${showcase ? "aspect-[2/1]" : "aspect-square"} w-full`}>
          <img
            src={active.path}
            srcSet={imageSrcSet(active)}
            sizes="(max-width: 1024px) 100vw, 50vw"
            alt={active.alt || name}
            width={active.width}
            height={active.height}
            className={`h-full w-full ${showcase ? "object-contain" : "object-cover"}`}
            fetchPriority="high"
          />
        </div>
      </div>
      {images.length > 1 ? (
        <ul className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar" aria-label="Prekės nuotraukos">
          {images.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`block overflow-hidden rounded-xl border-2 bg-cream transition ${
                  showcase ? "h-16 w-32" : "h-20 w-20"
                } ${
                  index === activeIndex
                    ? "border-chocolate-800"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
                aria-label={`Nuotrauka ${index + 1}`}
                aria-pressed={index === activeIndex}
              >
                <img
                  src={image.path}
                  alt=""
                  width={image.width}
                  height={image.height}
                  loading="lazy"
                  className={`h-full w-full ${showcase ? "object-contain" : "object-cover"}`}
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

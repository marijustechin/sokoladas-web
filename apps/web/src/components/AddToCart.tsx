"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@/lib/format";
import { btnPrimary } from "@/lib/ui";
import { useCart } from "./CartProvider";
import { CheckIcon, PlusIcon } from "./icons";

export function AddToCart({
  product,
  disabled,
  disabledReason,
}: {
  product: {
    id: string;
    slug: string;
    name: string;
    priceCents: number;
    imagePath: string | null;
    imageAlt: string;
    variantId?: string | null;
    variantName?: string;
  };
  disabled?: boolean;
  disabledReason?: string;
}) {
  const { add, hydrated } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (disabled) {
    return (
      <div className="rounded-xl bg-cream/70 px-4 py-3.5 text-sm text-chocolate-800">
        {disabledReason ?? "Šios prekės internetu užsisakyti negalima"}
      </div>
    );
  }

  function handleAdd() {
    add(
      {
        productId: product.id,
        variantId: product.variantId ?? null,
        variantName: product.variantName ?? "",
        slug: product.slug,
        name: product.name,
        priceCents: product.priceCents,
        imagePath: product.imagePath,
        imageAlt: product.imageAlt,
      },
      quantity,
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2600);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-12 items-center rounded-full border border-chocolate-800/15 bg-white">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            className="flex h-12 w-11 items-center justify-center rounded-l-full text-lg text-chocolate-800 transition hover:bg-chocolate-800/5"
            aria-label="Sumažinti kiekį"
          >
            −
          </button>
          <span
            className="w-8 text-center text-sm font-semibold"
            aria-live="polite"
            aria-label={`Kiekis: ${quantity}`}
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(50, value + 1))}
            className="flex h-12 w-11 items-center justify-center rounded-r-full text-lg text-chocolate-800 transition hover:bg-chocolate-800/5"
            aria-label="Padidinti kiekį"
          >
            +
          </button>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!hydrated}
          className={btnPrimary}
        >
          {added ? (
            <>
              <CheckIcon className="h-4 w-4" /> Pridėta
            </>
          ) : (
            <>
              <PlusIcon className="h-4 w-4" /> Į krepšelį ·{" "}
              {formatPrice(product.priceCents * quantity)}
            </>
          )}
        </button>
      </div>
      {added ? (
        <p className="text-sm text-chocolate-700" role="status">
          Prekė krepšelyje.{" "}
          <Link href="/krepselis" className="font-semibold underline underline-offset-4">
            Pereiti į krepšelį
          </Link>
        </p>
      ) : null}
    </div>
  );
}

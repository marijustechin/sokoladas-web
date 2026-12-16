"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { CartValidation } from "@/lib/types";
import { btnPrimary, btnSecondary } from "@/lib/ui";
import { cartLineKey, useCart } from "./CartProvider";
import { MinusIcon, PlusIcon, TrashIcon } from "./icons";

export function CartView() {
  const { items, hydrated, setQuantity, remove, clear } = useCart();
  const [validation, setValidation] = useState<CartValidation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = useCallback(async () => {
    if (items.length === 0) {
      setValidation(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient<CartValidation>("/cart/validate", {
        method: "POST",
        body: {
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        },
      });
      setValidation(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nepavyko patikrinti krepšelio");
    } finally {
      setLoading(false);
    }
  }, [items]);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(validate, 150);
    return () => window.clearTimeout(timer);
  }, [hydrated, validate]);

  if (!hydrated) {
    return <div className="py-20 text-center text-sm text-muted">Kraunamas krepšelis…</div>;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <p className="eyebrow text-caramel">Krepšelis</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-chocolate-900">
          Kol kas tuščias
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Geros dovanos prasideda nuo vieno pasirinkimo. Peržiūrėkite asortimentą —
          galbūt jau rasite tai, ko ieškojote.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/parduotuve" className={btnPrimary}>
            Į parduotuvę
          </Link>
          <Link href="/parduotuve?category=dovanu-rinkiniai" className={btnSecondary}>
            Dovanų idėjos
          </Link>
        </div>
      </div>
    );
  }

  const lines = validation?.items ?? [];
  const subtotal = validation?.subtotalCents ?? 0;
  const issues = validation?.issues ?? [];
  const shippingNote = validation
    ? subtotal >= validation.freeShippingThresholdCents
      ? "Pristatymas nemokamas"
      : `Pristatymas ${formatPrice(validation.shippingFeeCents)}`
    : "Pristatymas apskaičiuojamas toliau";

  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_0.6fr] lg:items-start">
      <div>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-chocolate-900">
            Jūsų pasirinkimas
          </h2>
          <button
            type="button"
            onClick={clear}
            className="text-xs text-muted underline underline-offset-4 hover:text-chocolate-800"
          >
            Išvalyti krepšelį
          </button>
        </div>

        {issues.length > 0 ? (
          <div className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-semibold">Kai kurias prekes reikia pašalinti</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed">
              {issues.map((issue) => (
                <li key={`${issue.productId}-${issue.variantId ?? ""}-${issue.message}`}>
                  {issue.message}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                const validKeys = new Set(
                  lines.map((line) => `${line.productId}:${line.variantId ?? ""}`),
                );
                items
                  .filter((item) => !validKeys.has(cartLineKey(item)))
                  .forEach((item) => remove(cartLineKey(item)));
              }}
              className="mt-3 rounded-full bg-amber-900 px-4 py-2 text-xs font-semibold text-amber-50"
            >
              Pašalinti neprieinamus
            </button>
          </div>
        ) : null}

        {error ? (
          <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        ) : null}

        <ul className="mt-4 divide-y divide-chocolate-800/10">
          {items.map((item) => {
            const key = cartLineKey(item);
            const line = lines.find(
              (entry) =>
                entry.productId === item.productId &&
                (entry.variantId ?? null) === (item.variantId ?? null),
            );
            return (
              <li key={key} className="flex gap-4 py-5">
                <Link
                  href={`/parduotuve/${item.slug}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-cream sm:h-28 sm:w-28"
                >
                  {item.imagePath ? (
                    <img
                      src={item.imagePath}
                      alt={item.imageAlt}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : null}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/parduotuve/${item.slug}`}
                        className="text-sm font-semibold text-chocolate-900 hover:underline"
                      >
                        {item.name}
                      </Link>
                      {item.variantName ? (
                        <p className="mt-0.5 text-xs font-medium text-chocolate-700">
                          {item.variantName}
                        </p>
                      ) : null}
                      <p className="mt-1 text-xs text-muted">
                        {formatPrice(line?.unitPriceCents ?? item.priceCents)} / vnt.
                        {line?.isPromo ? " · akcija" : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(key)}
                      className="rounded-full p-2 text-muted transition hover:bg-chocolate-800/5 hover:text-chocolate-800"
                      aria-label={`Pašalinti ${item.name}`}
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                    <div className="flex h-9 items-center rounded-full border border-chocolate-800/15">
                      <button
                        type="button"
                        onClick={() => setQuantity(key, item.quantity - 1)}
                        className="flex h-9 w-9 items-center justify-center rounded-l-full text-chocolate-800 hover:bg-chocolate-800/5"
                        aria-label="Sumažinti kiekį"
                      >
                        <MinusIcon className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity(key, item.quantity + 1)}
                        className="flex h-9 w-9 items-center justify-center rounded-r-full text-chocolate-800 hover:bg-chocolate-800/5"
                        aria-label="Padidinti kiekį"
                      >
                        <PlusIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-chocolate-800">
                      {formatPrice((line?.unitPriceCents ?? item.priceCents) * item.quantity)}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <aside className="rounded-2xl border border-chocolate-800/10 bg-white p-6 shadow-sm lg:sticky lg:top-28">
        <h2 className="text-base font-semibold text-chocolate-900">Užsakymo suvestinė</h2>
        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Prekės</dt>
            <dd className="font-medium text-chocolate-800">
              {loading && !validation ? "…" : formatPrice(subtotal)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Pristatymas</dt>
            <dd className="text-right text-xs text-chocolate-700">{shippingNote}</dd>
          </div>
        </dl>
        <div className="mt-4 border-t border-chocolate-800/10 pt-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-semibold text-chocolate-900">Iš viso</span>
            <span className="text-2xl font-semibold text-chocolate-800">
              {formatPrice(subtotal)}
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            Galutinė suma su pristatymu parodoma prieš patvirtinant užsakymą.
          </p>
        </div>
        <Link
          href="/uzsakymas"
          className={`${btnPrimary} mt-5 w-full ${
            issues.length > 0 || loading ? "pointer-events-none opacity-50" : ""
          }`}
          aria-disabled={issues.length > 0}
        >
          Tęsti užsakymą
        </Link>
        <Link href="/parduotuve" className={`${btnSecondary} mt-2 w-full`}>
          Tęsti apsipirkimą
        </Link>
        <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">
          Užsakymui nereikia registracijos. Prisijungus matysite savo užsakymų istoriją.
        </p>
      </aside>
    </div>
  );
}

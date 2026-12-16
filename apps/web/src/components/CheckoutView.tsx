"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { CartValidation, OrderData, StoreData } from "@/lib/types";
import { btnPrimary, input, label, select, textarea } from "@/lib/ui";
import { useCart } from "./CartProvider";

interface CheckoutResponse {
  order: OrderData;
  accessToken: string;
}

export function CheckoutView() {
  const router = useRouter();
  const { items, hydrated, clear } = useCart();
  const [validation, setValidation] = useState<CartValidation | null>(null);
  const [stores, setStores] = useState<StoreData[]>([]);
  const [fulfillment, setFulfillment] = useState<"PICKUP" | "DELIVERY">("PICKUP");
  const [pickupStoreId, setPickupStoreId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    async function load() {
      try {
        const [cart, storeList] = await Promise.all([
          items.length > 0
            ? apiClient<CartValidation>("/cart/validate", {
                method: "POST",
                body: {
                  items: items.map((item) => ({
                    productId: item.productId,
                    variantId: item.variantId,
                    quantity: item.quantity,
                  })),
                },
              })
            : Promise.resolve(null),
          apiClient<StoreData[]>("/content/stores"),
        ]);
        if (cancelled) return;
        setValidation(cart);
        setStores(storeList);
        setPickupStoreId((current) => current || storeList[0]?.id || "");
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Nepavyko įkelti duomenų");
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [hydrated, items]);

  const subtotal = validation?.subtotalCents ?? 0;
  const shipping =
    fulfillment === "PICKUP" || subtotal === 0
      ? 0
      : validation && subtotal >= validation.freeShippingThresholdCents
        ? 0
        : (validation?.shippingFeeCents ?? 0);
  const total = subtotal + shipping;

  const issueCount = validation?.issues.length ?? 0;
  const canOrder = subtotal > 0 && issueCount === 0;

  const fieldError = (name: string) => fieldErrors[name]?.[0];

  const summaryLines = useMemo(() => validation?.items ?? [], [validation]);

  if (!hydrated) {
    return <div className="py-20 text-center text-sm text-muted">Kraunama…</div>;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-chocolate-900">
          Krepšelis tuščias
        </h2>
        <p className="mt-3 text-sm text-muted">
          Pridėkite prekę, tada galėsite užbaigti užsakymą.
        </p>
        <Link href="/parduotuve" className={`${btnPrimary} mt-6`}>
          Į parduotuvę
        </Link>
      </div>
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canOrder || submitting) return;
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    const form = new FormData(event.currentTarget);
    const payload = {
      items: items.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
      })),
      customerName: String(form.get("customerName") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      fulfillment,
      pickupStoreId: fulfillment === "PICKUP" ? pickupStoreId : null,
      deliveryCity: fulfillment === "DELIVERY" ? String(form.get("deliveryCity") ?? "") : null,
      deliveryAddress:
        fulfillment === "DELIVERY" ? String(form.get("deliveryAddress") ?? "") : null,
      deliveryPostalCode:
        fulfillment === "DELIVERY" ? String(form.get("deliveryPostalCode") ?? "") : null,
      notes: String(form.get("notes") ?? ""),
      consent: form.get("consent") === "on",
    };

    try {
      const result = await apiClient<CheckoutResponse>("/orders/checkout", {
        method: "POST",
        body: payload,
      });
      clear();
      router.push(
        `/uzsakymas/${result.order.number}?token=${encodeURIComponent(result.accessToken)}`,
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(err.fieldErrors ?? {});
      } else {
        setError("Nepavyko pateikti užsakymo. Bandykite dar kartą.");
      }
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
      <div className="space-y-8">
        {error ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}
        {issueCount > 0 ? (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <p className="font-semibold">Krepšelyje yra neprieinamų prekių</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
              {validation?.issues.map((issue) => (
                <li key={`${issue.productId}-${issue.variantId ?? ""}-${issue.message}`}>
                  {issue.message}
                </li>
              ))}
            </ul>
            <Link href="/krepselis" className="mt-2 inline-block text-xs font-semibold underline">
              Grįžti į krepšelį
            </Link>
          </div>
        ) : null}

        <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-chocolate-900">1. Kontaktai</h2>
          <p className="mt-1 text-xs text-muted">
            Susisieksime tik dėl šio užsakymo. Registracija nebūtina.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="customerName" className={label}>
                Vardas ir pavardė *
              </label>
              <input
                id="customerName"
                name="customerName"
                autoComplete="name"
                required
                className={input}
                aria-invalid={Boolean(fieldError("customerName"))}
              />
              {fieldError("customerName") ? (
                <p className="mt-1 text-xs text-red-600">{fieldError("customerName")}</p>
              ) : null}
            </div>
            <div>
              <label htmlFor="phone" className={label}>
                Telefonas *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                className={input}
                aria-invalid={Boolean(fieldError("phone"))}
              />
              {fieldError("phone") ? (
                <p className="mt-1 text-xs text-red-600">{fieldError("phone")}</p>
              ) : null}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="email" className={label}>
                El. paštas *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className={input}
                aria-invalid={Boolean(fieldError("email"))}
              />
              {fieldError("email") ? (
                <p className="mt-1 text-xs text-red-600">{fieldError("email")}</p>
              ) : null}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-chocolate-900">2. Pristatymas arba atsiėmimas</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              ["PICKUP", "Atsiėmimas parduotuvėje", "Nemokamai · per 1–2 d. d."],
              [
                "DELIVERY",
                "Pristatymas Lietuvoje",
                shipping === 0 ? "Nemokamai" : formatPrice(validation?.shippingFeeCents ?? 0),
              ],
            ].map(([value, title, note]) => (
              <div
                key={value}
                className={`flex gap-3 rounded-xl border p-4 transition ${
                  fulfillment === value
                    ? "border-chocolate-800 bg-chocolate-50"
                    : "border-chocolate-800/15 hover:border-caramel"
                }`}
              >
                <input
                  id={`fulfillment-${value}`}
                  type="radio"
                  name="fulfillment"
                  value={value}
                  checked={fulfillment === value}
                  onChange={() => setFulfillment(value as "PICKUP" | "DELIVERY")}
                  className="mt-1 h-4 w-4 accent-[#522C1B]"
                />
                <label htmlFor={`fulfillment-${value}`} className="cursor-pointer">
                  <span className="block text-sm font-semibold text-chocolate-900">{title}</span>
                  <span className="mt-0.5 block text-xs text-muted">{note}</span>
                </label>
              </div>
            ))}
          </div>

          {fulfillment === "PICKUP" ? (
            <div className="mt-5">
              <label htmlFor="pickupStoreId" className={label}>
                Atsiėmimo parduotuvė *
              </label>
              <select
                id="pickupStoreId"
                value={pickupStoreId}
                onChange={(event) => setPickupStoreId(event.target.value)}
                className={select}
              >
                {stores.map((store) => (
                  <option key={store.id} value={store.id}>
                    {store.city} · {store.name} · {store.address}
                  </option>
                ))}
              </select>
              {fieldError("pickupStoreId") ? (
                <p className="mt-1 text-xs text-red-600">{fieldError("pickupStoreId")}</p>
              ) : null}
              {validation?.pickupNote ? (
                <p className="mt-2 text-xs leading-relaxed text-muted">{validation.pickupNote}</p>
              ) : null}
            </div>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="deliveryCity" className={label}>
                  Miestas *
                </label>
                <input
                  id="deliveryCity"
                  name="deliveryCity"
                  autoComplete="address-level2"
                  className={input}
                />
                {fieldError("deliveryCity") ? (
                  <p className="mt-1 text-xs text-red-600">{fieldError("deliveryCity")}</p>
                ) : null}
              </div>
              <div>
                <label htmlFor="deliveryPostalCode" className={label}>
                  Pašto kodas *
                </label>
                <input
                  id="deliveryPostalCode"
                  name="deliveryPostalCode"
                  autoComplete="postal-code"
                  className={input}
                  placeholder="LT-00000"
                />
                {fieldError("deliveryPostalCode") ? (
                  <p className="mt-1 text-xs text-red-600">{fieldError("deliveryPostalCode")}</p>
                ) : null}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="deliveryAddress" className={label}>
                  Adresas *
                </label>
                <input
                  id="deliveryAddress"
                  name="deliveryAddress"
                  autoComplete="street-address"
                  className={input}
                  placeholder="Gatvė, namo numeris, butas"
                />
                {fieldError("deliveryAddress") ? (
                  <p className="mt-1 text-xs text-red-600">{fieldError("deliveryAddress")}</p>
                ) : null}
              </div>
              {validation?.deliveryNote ? (
                <p className="sm:col-span-2 text-xs leading-relaxed text-muted">
                  {validation.deliveryNote}
                </p>
              ) : null}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-chocolate-900">3. Pastabos</h2>
          <label htmlFor="notes" className={`${label} mt-4`}>
            Pastabos užsakymui (neprivaloma)
          </label>
          <textarea
            id="notes"
            name="notes"
            className={textarea}
            placeholder="Pavyzdžiui, sveikinimo tekstas ar pageidavimas dėl atsiėmimo laiko"
            maxLength={1000}
          />
        </section>

        <div className="rounded-2xl bg-cream/45 p-5 text-xs leading-relaxed text-chocolate-700">
          <label htmlFor="consent" className="flex items-start gap-3 text-sm">
            <input
              id="consent"
              type="checkbox"
              name="consent"
              required
              className="mt-1 h-4 w-4 accent-[#522C1B]"
            />
            <span>
              Susipažinau su{" "}
              <Link href="/pristatymas-ir-atsiemimas" className="underline underline-offset-2">
                pristatymo
              </Link>{" "}
              ir{" "}
              <Link href="/privatumas" className="underline underline-offset-2">
                privatumo
              </Link>{" "}
              sąlygomis bei sutinku, kad mano duomenys būtų naudojami užsakymui
              įvykdyti. *
            </span>
          </label>
          {fieldError("consent") ? (
            <p className="mt-2 text-xs text-red-600">{fieldError("consent")}</p>
          ) : null}
        </div>
      </div>

      <aside className="rounded-2xl border border-chocolate-800/10 bg-white p-6 shadow-sm lg:sticky lg:top-28">
        <h2 className="text-base font-semibold text-chocolate-900">Jūsų užsakymas</h2>
        <ul className="mt-4 space-y-3">
          {summaryLines.map((line) => (
            <li key={`${line.productId}:${line.variantId ?? ""}`} className="flex gap-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-cream">
                {line.imagePath ? (
                  <img src={line.imagePath} alt="" className="h-full w-full object-cover" />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-chocolate-900">{line.name}</p>
                {line.variantName ? (
                  <p className="mt-0.5 text-[11px] font-medium text-chocolate-700">
                    {line.variantName}
                  </p>
                ) : null}
                <p className="mt-0.5 text-[11px] text-muted">
                  {line.quantity} × {formatPrice(line.unitPriceCents)}
                </p>
              </div>
              <p className="text-xs font-semibold text-chocolate-800">
                {formatPrice(line.lineTotalCents)}
              </p>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-2 border-t border-chocolate-800/10 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Prekės</dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">
              {fulfillment === "PICKUP" ? "Atsiėmimas" : "Pristatymas"}
            </dt>
            <dd>{shipping === 0 ? "Nemokamai" : formatPrice(shipping)}</dd>
          </div>
          <div className="flex justify-between border-t border-chocolate-800/10 pt-3 text-base font-semibold text-chocolate-900">
            <dt>Iš viso</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
        </dl>
        <button type="submit" disabled={!canOrder || submitting} className={`${btnPrimary} mt-5 w-full`}>
          {submitting ? "Pateikiama…" : "Patvirtinti užsakymą"}
        </button>
        <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
          Tai demonstracinė aplinka: mokėjimas neatliekamas, o užsakymas nebus
          vykdomas.
        </p>
      </aside>
    </form>
  );
}

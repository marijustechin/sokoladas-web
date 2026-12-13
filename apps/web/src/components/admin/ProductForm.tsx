"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import { centsToEuros, eurosToCents, slugifyLt, toDateTimeLocal } from "@/lib/admin-format";
import { btnPrimary, btnSecondary, input, label, select, textarea } from "@/lib/ui";
import type { AdminProduct } from "./types";

export function ProductForm({
  product,
  categories,
  aside,
}: {
  product?: AdminProduct;
  categories: Array<{ id: string; name: string }>;
  aside?: React.ReactNode;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [price, setPrice] = useState(centsToEuros(product?.priceCents ?? 0));
  const [promoPrice, setPromoPrice] = useState(centsToEuros(product?.promoPriceCents));

  const fieldError = (name: string) => fieldErrors[name]?.[0];

  async function removeProduct() {
    if (!product) return;
    if (!window.confirm(`Ištrinti gaminį „${product.name}“? Šio veiksmo atšaukti negalima.`)) {
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await apiClient(`/admin/products/${product.id}`, { method: "DELETE" });
      router.push("/admin/produktai");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nepavyko ištrinti gaminio");
      setSubmitting(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "");

    const weight = value("weightGrams").trim();
    const promoStart = value("promoStartsAt");
    const promoEnd = value("promoEndsAt");
    const priceCents = eurosToCents(value("priceCents"));
    const promoPriceCents = value("promoPriceCents").trim()
      ? eurosToCents(value("promoPriceCents"))
      : null;

    if (!Number.isFinite(priceCents)) {
      setError("Įprasta kaina neteisinga");
      setSubmitting(false);
      return;
    }
    if (promoPriceCents !== null && !Number.isFinite(promoPriceCents)) {
      setError("Akcijos kaina neteisinga");
      setSubmitting(false);
      return;
    }

    const payload = {
      name: value("name"),
      slug: slug || slugifyLt(value("name")),
      categoryId: value("categoryId"),
      shortDescription: value("shortDescription"),
      description: value("description"),
      composition: value("composition"),
      allergens: value("allergens"),
      weightGrams: weight ? Number(weight) : null,
      storage: value("storage"),
      nutrition: value("nutrition"),
      priceCents,
      promoPriceCents,
      promoStartsAt: promoPriceCents !== null && promoStart
        ? new Date(promoStart).toISOString()
        : null,
      promoEndsAt: promoPriceCents !== null && promoEnd
        ? new Date(promoEnd).toISOString()
        : null,
      availability: value("availability"),
      isPublished: form.get("isPublished") === "on",
      isNew: form.get("isNew") === "on",
      isFeatured: form.get("isFeatured") === "on",
      sku: value("sku"),
      seoTitle: value("seoTitle"),
      seoDescription: value("seoDescription"),
    };

    try {
      const result = await apiClient<AdminProduct>(
        product ? `/admin/products/${product.id}` : "/admin/products",
        { method: "POST", body: payload },
      );
      router.push(`/admin/produktai/${result.id}`);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(err.fieldErrors ?? {});
      } else {
        setError("Nepavyko išsaugoti gaminio");
      }
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr] xl:items-start">
      <div className="space-y-5">
        {error ? (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
          <h2 className="text-sm font-semibold text-chocolate-900">Pagrindinė informacija</h2>
          <div className="mt-4 grid gap-4">
            <div>
              <label htmlFor="name" className={label}>
                Pavadinimas *
              </label>
              <input
                id="name"
                name="name"
                required
                defaultValue={product?.name}
                onChange={(event) => {
                  if (!slugTouched) setSlug(slugifyLt(event.target.value));
                }}
                className={input}
              />
              {fieldError("name") ? <p className="mt-1 text-xs text-red-600">{fieldError("name")}</p> : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="slug" className={label}>
                  Adresas (slug) *
                </label>
                <input
                  id="slug"
                  name="slug"
                  required
                  value={slug}
                  onChange={(event) => {
                    setSlug(event.target.value);
                    setSlugTouched(true);
                  }}
                  className={input}
                />
                <p className="mt-1 text-[11px] text-muted">/parduotuve/{slug || "…"}</p>
                {fieldError("slug") ? <p className="mt-1 text-xs text-red-600">{fieldError("slug")}</p> : null}
              </div>
              <div>
                <label htmlFor="categoryId" className={label}>
                  Kategorija *
                </label>
                <select
                  id="categoryId"
                  name="categoryId"
                  defaultValue={product?.categoryId ?? categories[0]?.id}
                  className={select}
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="shortDescription" className={label}>
                Trumpas aprašymas (kortelei) *
              </label>
              <textarea
                id="shortDescription"
                name="shortDescription"
                required
                maxLength={300}
                defaultValue={product?.shortDescription}
                className={`${textarea} min-h-20`}
              />
              {fieldError("shortDescription") ? (
                <p className="mt-1 text-xs text-red-600">{fieldError("shortDescription")}</p>
              ) : null}
            </div>
            <div>
              <label htmlFor="description" className={label}>
                Pilnas aprašymas *
              </label>
              <textarea
                id="description"
                name="description"
                required
                defaultValue={product?.description}
                className={`${textarea} min-h-40`}
              />
              {fieldError("description") ? (
                <p className="mt-1 text-xs text-red-600">{fieldError("description")}</p>
              ) : null}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
          <h2 className="text-sm font-semibold text-chocolate-900">Maisto informacija</h2>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            Sudėtis ir alergenai turi būti tikri ir patvirtinti. Demo gaminiuose
            tai aiškiai pažymėta.
          </p>
          <div className="mt-4 grid gap-4">
            <div>
              <label htmlFor="composition" className={label}>
                Sudėtis
              </label>
              <textarea
                id="composition"
                name="composition"
                defaultValue={product?.composition}
                className={`${textarea} min-h-20`}
              />
            </div>
            <div>
              <label htmlFor="allergens" className={label}>
                Alergenai
              </label>
              <textarea
                id="allergens"
                name="allergens"
                defaultValue={product?.allergens}
                className={`${textarea} min-h-20`}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="weightGrams" className={label}>
                  Svoris (g)
                </label>
                <input
                  id="weightGrams"
                  name="weightGrams"
                  type="number"
                  min={1}
                  defaultValue={product?.weightGrams ?? ""}
                  className={input}
                />
              </div>
              <div>
                <label htmlFor="storage" className={label}>
                  Laikymo sąlygos
                </label>
                <input
                  id="storage"
                  name="storage"
                  defaultValue={product?.storage}
                  className={input}
                />
              </div>
            </div>
            <div>
              <label htmlFor="nutrition" className={label}>
                Maistinė vertė (neprivaloma)
              </label>
              <textarea
                id="nutrition"
                name="nutrition"
                defaultValue={product?.nutrition}
                className={`${textarea} min-h-20`}
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
          <h2 className="text-sm font-semibold text-chocolate-900">SEO</h2>
          <div className="mt-4 grid gap-4">
            <div>
              <label htmlFor="seoTitle" className={label}>
                SEO pavadinimas
              </label>
              <input id="seoTitle" name="seoTitle" defaultValue={product?.seoTitle} className={input} />
            </div>
            <div>
              <label htmlFor="seoDescription" className={label}>
                SEO aprašymas
              </label>
              <textarea
                id="seoDescription"
                name="seoDescription"
                defaultValue={product?.seoDescription}
                className={`${textarea} min-h-20`}
              />
            </div>
          </div>
        </section>
      </div>

      <div className="space-y-5">
        {aside}
        <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
          <h2 className="text-sm font-semibold text-chocolate-900">Kaina ir akcija</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="priceCents" className={label}>
                Įprasta kaina (€) *
              </label>
              <input
                id="priceCents"
                name="priceCents"
                inputMode="decimal"
                required
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                className={input}
                placeholder="5.90"
              />
              {fieldError("priceCents") ? (
                <p className="mt-1 text-xs text-red-600">{fieldError("priceCents")}</p>
              ) : null}
            </div>
            <div>
              <label htmlFor="promoPriceCents" className={label}>
                Akcijos kaina (€)
              </label>
              <input
                id="promoPriceCents"
                name="promoPriceCents"
                inputMode="decimal"
                value={promoPrice}
                onChange={(event) => setPromoPrice(event.target.value)}
                className={input}
                placeholder="Palikite tuščią, jei akcijos nėra"
              />
              {fieldError("promoPriceCents") ? (
                <p className="mt-1 text-xs text-red-600">{fieldError("promoPriceCents")}</p>
              ) : null}
            </div>
            <div>
              <label htmlFor="promoStartsAt" className={label}>
                Akcijos pradžia
              </label>
              <input
                id="promoStartsAt"
                name="promoStartsAt"
                type="datetime-local"
                defaultValue={toDateTimeLocal(product?.promoStartsAt)}
                className={input}
              />
            </div>
            <div>
              <label htmlFor="promoEndsAt" className={label}>
                Akcijos pabaiga
              </label>
              <input
                id="promoEndsAt"
                name="promoEndsAt"
                type="datetime-local"
                defaultValue={toDateTimeLocal(product?.promoEndsAt)}
                className={input}
              />
              {fieldError("promoEndsAt") ? (
                <p className="mt-1 text-xs text-red-600">{fieldError("promoEndsAt")}</p>
              ) : null}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
          <h2 className="text-sm font-semibold text-chocolate-900">Prieinamumas</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="availability" className={label}>
                Įsigijimo būdas
              </label>
              <select
                id="availability"
                name="availability"
                defaultValue={product?.availability ?? "ONLINE"}
                className={select}
              >
                <option value="ONLINE">Galima užsisakyti internetu</option>
                <option value="IN_STORE_ONLY">Tik fizinėje parduotuvėje</option>
                <option value="SOLD_OUT">Laikinai neprieinama</option>
              </select>
            </div>
            <div>
              <label htmlFor="sku" className={label}>
                SKU (vidinis kodas)
              </label>
              <input id="sku" name="sku" defaultValue={product?.sku} className={input} />
            </div>
            <fieldset className="space-y-2 text-sm text-chocolate-800">
              <legend className="sr-only">Žymos</legend>
              {[
                ["isPublished", "Paskelbtas pirkėjams", product?.isPublished ?? false],
                ["isNew", "Žyma „Naujiena“", product?.isNew ?? false],
                ["isFeatured", "Rodyti pradžioje (išskirtas)", product?.isFeatured ?? false],
              ].map(([name, text, checked]) => (
                <label key={String(name)} className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    name={String(name)}
                    defaultChecked={Boolean(checked)}
                    className="h-4 w-4 accent-[#522C1B]"
                  />
                  {text}
                </label>
              ))}
            </fieldset>
          </div>
        </section>

        <div className="sticky bottom-4 rounded-2xl border border-chocolate-800/10 bg-white p-4 shadow-lg">
          <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
            {submitting ? "Saugoma…" : product ? "Išsaugoti pakeitimus" : "Sukurti gaminį"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/admin/produktai")}
            className={`${btnSecondary} mt-2 w-full`}
          >
            Atgal į sąrašą
          </button>
          {product ? (
            <button
              type="button"
              onClick={removeProduct}
              className="mt-3 w-full text-center text-[11px] font-semibold text-red-600 underline underline-offset-4 hover:text-red-700"
            >
              Ištrinti gaminį
            </button>
          ) : null}
        </div>
      </div>
    </form>
  );
}

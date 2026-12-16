"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import { centsToEuros, eurosToCents, slugifyLt, toDateTimeLocal } from "@/lib/admin-format";
import { btnPrimary, btnSecondary, input, label, select, textarea } from "@/lib/ui";
import { ImageManager, type PendingImageFile } from "./ImageManager";
import type { AdminProduct, AdminProductVariant } from "./types";

function categoryLabel(
  category: { name: string; depth?: number },
  fallbackDepth = 0,
): string {
  const depth = category.depth ?? fallbackDepth;
  return `${"— ".repeat(depth)}${category.name}`;
}

export function ProductForm({
  product,
  categories,
  aside,
  initialSaved = false,
}: {
  product?: AdminProduct;
  categories: Array<{ id: string; name: string; parentId?: string | null; depth?: number }>;
  aside?: React.ReactNode;
  initialSaved?: boolean;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(initialSaved);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [isOnline, setIsOnline] = useState(product?.isOnline ?? false);
  const [price, setPrice] = useState(centsToEuros(product?.priceCents));
  const [promoPrice, setPromoPrice] = useState(centsToEuros(product?.promoPriceCents));
  const [variantName, setVariantName] = useState(product?.variantName ?? "");
  const [variants, setVariants] = useState<AdminProductVariant[]>(
    product?.variants?.map((variant) => ({
      ...variant,
      composition: variant.composition ?? "",
      allergens: variant.allergens ?? "",
      nutrition: variant.nutrition ?? "",
    })) ?? [],
  );
  const [pendingImages, setPendingImages] = useState<PendingImageFile[]>([]);

  const fieldError = (name: string) => fieldErrors[name]?.[0];

  function updateVariant(index: number, patch: Partial<AdminProductVariant>) {
    setVariants((current) =>
      current.map((variant, variantIndex) =>
        variantIndex === index ? { ...variant, ...patch } : variant,
      ),
    );
  }

  function addVariant() {
    setVariants((current) => [
      ...current,
      {
        id: "",
        name: "",
        position: current.length,
        isActive: true,
        composition: "",
        allergens: "",
        nutrition: "",
        imageId: null,
      },
    ]);
  }

  async function removeProduct() {
    if (!product) return;
    if (!window.confirm(`Ištrinti prekę „${product.name}“? Šio veiksmo atšaukti negalima.`)) {
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await apiClient(`/admin/products/${product.id}`, { method: "DELETE" });
      router.push("/admin/produktai");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nepavyko ištrinti prekės");
      setSubmitting(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    setSaved(false);
    setFieldErrors({});
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "");

    try {
      const weight = value("weightGrams").trim();
      const promoStart = value("promoStartsAt");
      const promoEnd = value("promoEndsAt");
      const priceText = price.trim();
      const promoText = promoPrice.trim();
      const priceCents = priceText ? eurosToCents(priceText) : null;
      const promoPriceCents = promoText ? eurosToCents(promoText) : null;

      if (isOnline && (priceCents === null || !Number.isFinite(priceCents))) {
        setError("Įprasta kaina neteisinga");
        return;
      }
      if (priceCents !== null && !Number.isFinite(priceCents)) {
        setError("Įprasta kaina neteisinga");
        return;
      }
      if (promoPriceCents !== null && !Number.isFinite(promoPriceCents)) {
        setError("Akcijos kaina neteisinga");
        return;
      }

      const payload: Record<string, unknown> = {
        name: value("name"),
        slug: slug || slugifyLt(value("name")),
        categoryId: value("categoryId"),
        description: value("description"),
        composition: value("composition"),
        allergens: value("allergens"),
        weightGrams: weight ? Number(weight) : null,
        storage: value("storage"),
        nutrition: value("nutrition"),
        priceCents,
        promoPriceCents,
        isPublished: form.get("isPublished") === "on",
        isOnline,
        variantName,
        variants: variants.map((variant) => ({
          ...(variant.id ? { id: variant.id } : {}),
          name: variant.name,
          isActive: variant.isActive,
          imageId:
            variant.imageId &&
            (product?.images ?? []).some((image) => image.id === variant.imageId)
              ? variant.imageId
              : null,
          composition: variant.composition,
          allergens: variant.allergens,
          nutrition: variant.nutrition,
        })),
        isNew: form.get("isNew") === "on",
        isFeatured: form.get("isFeatured") === "on",
        sku: value("sku"),
      };

      if (isOnline) {
        payload.promoStartsAt =
          promoPriceCents !== null && promoStart ? new Date(promoStart).toISOString() : null;
        payload.promoEndsAt =
          promoPriceCents !== null && promoEnd ? new Date(promoEnd).toISOString() : null;
      }

      const result = await apiClient<AdminProduct>(
        product ? `/admin/products/${product.id}` : "/admin/products",
        { method: "POST", body: payload },
      );
      const productName = value("name");
      if (pendingImages.length > 0) {
        let uploadedCount = 0;
        try {
          for (const pending of pendingImages) {
            const data = new FormData();
            data.append("file", pending.file);
            await apiClient(
              `/admin/products/${result.id}/images?alt=${encodeURIComponent(productName)}`,
              { method: "POST", formData: data },
            );
            uploadedCount += 1;
          }
          for (const pending of pendingImages) URL.revokeObjectURL(pending.previewUrl);
          setPendingImages([]);
        } catch (uploadError) {
          const message =
            uploadError instanceof ApiError
              ? uploadError.message
              : "Nepavyko įkelti nuotraukų";
          if (!product) {
            await apiClient(`/admin/products/${result.id}`, { method: "DELETE" }).catch(
              () => undefined,
            );
            setError(
              `Nepavyko įkelti nuotraukų: ${message}. Prekė neišsaugota — pabandykite dar kartą.`,
            );
            return;
          }
          const succeeded = pendingImages.slice(0, uploadedCount);
          for (const pending of succeeded) URL.revokeObjectURL(pending.previewUrl);
          setPendingImages(pendingImages.slice(uploadedCount));
          setError(
            `Prekės pakeitimai išsaugoti, bet nuotraukų įkelti nepavyko: ${message}. Pataisykite ir spauskite „Išsaugoti pakeitimus“ dar kartą.`,
          );
          router.refresh();
          return;
        }
      }

      if (product) {
        setSaved(true);
        router.refresh();
      } else {
        router.push(`/admin/produktai/${result.id}?issaugota=1`);
        router.refresh();
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(err.fieldErrors ?? {});
      } else {
        setError("Nepavyko išsaugoti prekės");
      }
    } finally {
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
        {saved && !error ? (
          <p
            role="status"
            className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            Pakeitimai išsaugoti
          </p>
        ) : null}

        <ImageManager
          productId={product?.id}
          images={product?.images ?? []}
          productName={product?.name ?? ""}
          pendingFiles={pendingImages}
          onPendingChange={setPendingImages}
        />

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
                <p className="mt-1 text-[11px] text-muted">
                  {isOnline ? `/parduotuve/${slug || "…"}` : `/gaminiai/${slug || "…"}`}
                </p>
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
                      {categoryLabel(category)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="description" className={label}>
                Aprašymas *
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
            Sudėtis ir alergenai turi būti tikri ir patvirtinti. Demo prekėse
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

      </div>

      <div className="space-y-5">
        {aside}
        <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
          <h2 className="text-sm font-semibold text-chocolate-900">Publikavimas ir paskirtis</h2>
          <fieldset className="mt-4 space-y-2.5 text-sm text-chocolate-800">
            <legend className="sr-only">Publikavimas ir paskirtis</legend>
            <label htmlFor="isOnline" className="flex items-start gap-2.5">
              <input
                id="isOnline"
                type="checkbox"
                name="isOnline"
                checked={isOnline}
                onChange={(event) => setIsOnline(event.target.checked)}
                aria-describedby="isOnline-help"
                className="mt-0.5 h-4 w-4 accent-[#522C1B]"
              />
              <span className="font-medium">Internetinė prekė</span>
            </label>
            <p id="isOnline-help" className="pl-6 text-[11px] leading-relaxed text-muted">
              Pažymėjus prekė rodoma el. parduotuvėje; nepažymėjus —
              reprezentacinėje svetainės dalyje.
            </p>
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                name="isPublished"
                defaultChecked={product?.isPublished ?? false}
                className="h-4 w-4 accent-[#522C1B]"
              />
              Paskelbtas svetainėje
            </label>
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                name="isNew"
                defaultChecked={product?.isNew ?? false}
                className="h-4 w-4 accent-[#522C1B]"
              />
              Žyma „Naujiena“
            </label>
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                name="isFeatured"
                defaultChecked={product?.isFeatured ?? false}
                className="h-4 w-4 accent-[#522C1B]"
              />
              Rodyti pradžioje (išskirtas)
            </label>
          </fieldset>
          {isOnline ? (
            <div className="mt-4 border-t border-chocolate-800/10 pt-4">
              <label htmlFor="sku" className={label}>
                SKU (vidinis kodas)
              </label>
              <input id="sku" name="sku" defaultValue={product?.sku} className={input} />
            </div>
          ) : null}
        </section>

        {isOnline ? (
          <>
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
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-chocolate-900">Variantai</h2>
                <button
                  type="button"
                  onClick={addVariant}
                  className="text-xs font-semibold text-chocolate-700 underline underline-offset-4"
                >
                  + Pridėti variantą
                </button>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                Prekė gali neturėti variantų arba turėti vieną laisvai
                įvardijamą požymį (pvz., „Šokolado rūšis“). Visiems variantams
                taikoma bendra kaina ir akcija.
              </p>
              <div className="mt-4 space-y-4">
                <div>
                  <label htmlFor="variantName" className={label}>
                    Varianto požymis
                  </label>
                  <input
                    id="variantName"
                    name="variantName"
                    value={variantName}
                    onChange={(event) => setVariantName(event.target.value)}
                    className={input}
                    placeholder="Pavyzdžiui, Šokolado rūšis"
                  />
                  {fieldError("variantName") ? (
                    <p className="mt-1 text-xs text-red-600">{fieldError("variantName")}</p>
                  ) : null}
                </div>

                {variants.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-chocolate-800/20 px-4 py-4 text-center text-xs text-muted">
                    Variantų nėra — prekė parduodama kaip vienas pasirinkimas.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {variants.map((variant, index) => (
                      <li
                        key={variant.id || `new-${index}`}
                        className="rounded-xl border border-chocolate-800/10 bg-chocolate-50/30 p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <label htmlFor={`variant-name-${index}`} className="sr-only">
                              Varianto reikšmė
                            </label>
                            <input
                              id={`variant-name-${index}`}
                              value={variant.name}
                              onChange={(event) =>
                                updateVariant(index, { name: event.target.value })
                              }
                              className={input}
                              placeholder="Pavyzdžiui, Pieninis"
                            />
                            {fieldErrors[`variants.${index}.name`]?.[0] ? (
                              <p className="mt-1 text-xs text-red-600">
                                {fieldErrors[`variants.${index}.name`][0]}
                              </p>
                            ) : null}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setVariants((current) =>
                                current.filter((_, itemIndex) => itemIndex !== index),
                              )
                            }
                            className="rounded-full px-2 py-2 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                          >
                            Šalinti
                          </button>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-chocolate-800">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={variant.isActive}
                              aria-label={`${variant.name || `Variantas ${index + 1}`} aktyvus`}
                              onChange={(event) =>
                                updateVariant(index, { isActive: event.target.checked })
                              }
                              className="h-4 w-4 accent-[#522C1B]"
                            />
                            Aktyvus
                          </label>
                          <div className="min-w-40 flex-1">
                            <label
                              htmlFor={`variant-image-${index}`}
                              className="sr-only"
                            >
                              Varianto nuotrauka
                            </label>
                            <select
                              id={`variant-image-${index}`}
                              value={
                                variant.imageId &&
                                (product?.images ?? []).some(
                                  (image) => image.id === variant.imageId,
                                )
                                  ? variant.imageId
                                  : ""
                              }
                              onChange={(event) =>
                                updateVariant(index, {
                                  imageId: event.target.value || null,
                                })
                              }
                              className="w-full rounded-lg border border-chocolate-800/15 bg-white px-2 py-1.5 text-xs"
                            >
                              <option value="">Be atskiros nuotraukos</option>
                              {(product?.images ?? []).map((image, imageIndex) => (
                                <option key={image.id} value={image.id}>
                                  {image.alt || `Nuotrauka ${imageIndex + 1}`}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <details className="mt-3 text-xs">
                          <summary className="cursor-pointer font-semibold text-chocolate-700">
                            Sudėtis, alergenai ir maistinė vertė (neprivaloma)
                          </summary>
                          <div className="mt-3 space-y-2">
                            <textarea
                              value={variant.composition}
                              onChange={(event) =>
                                updateVariant(index, { composition: event.target.value })
                              }
                              className={`${textarea} min-h-16 text-xs`}
                              placeholder="Varianto sudėtis"
                              aria-label={`${variant.name || "Varianto"} sudėtis`}
                            />
                            <textarea
                              value={variant.allergens}
                              onChange={(event) =>
                                updateVariant(index, { allergens: event.target.value })
                              }
                              className={`${textarea} min-h-16 text-xs`}
                              placeholder="Varianto alergenai"
                              aria-label={`${variant.name || "Varianto"} alergenai`}
                            />
                            <textarea
                              value={variant.nutrition}
                              onChange={(event) =>
                                updateVariant(index, { nutrition: event.target.value })
                              }
                              className={`${textarea} min-h-16 text-xs`}
                              placeholder="Varianto maistinė vertė"
                              aria-label={`${variant.name || "Varianto"} maistinė vertė`}
                            />
                          </div>
                        </details>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </>
        ) : (
          <p className="rounded-xl border border-chocolate-800/10 bg-cream/30 px-4 py-3 text-[11px] leading-relaxed text-chocolate-700">
            Kaina, akcija ir variantai rodomi tik pažymėjus „Internetinė prekė“.
            Anksčiau įvesti duomenys išsaugomi.
          </p>
        )}

        <div className="sticky bottom-4 rounded-2xl border border-chocolate-800/10 bg-white p-4 shadow-lg">
          <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
            {submitting
              ? "Saugoma…"
              : product
                ? "Išsaugoti pakeitimus"
                : "Sukurti prekę"}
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
              Ištrinti prekę
            </button>
          ) : null}
        </div>
      </div>
    </form>
  );
}

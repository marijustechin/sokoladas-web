"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { formatPrice } from "@/lib/format";
import { input, select } from "@/lib/ui";
import { SearchIcon } from "./icons";

const SORTS = [
  ["newest", "Naujausi"],
  ["price-asc", "Kaina: nuo mažiausios"],
  ["price-desc", "Kaina: nuo didžiausios"],
  ["name", "Pagal pavadinimą"],
] as const;

function centsToInput(value: string | null): string {
  if (!value) return "";
  const cents = Number(value);
  if (!Number.isFinite(cents)) return "";
  return (cents / 100).toFixed(2);
}

function inputToCents(value: string): string {
  const normalized = value.replace(/\s/g, "").replace(",", ".");
  if (!normalized) return "";
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return "";
  return String(Math.round(parsed * 100));
}

export function CatalogToolbar({
  total,
  priceRange,
}: {
  total: number;
  priceRange?: { min: number; max: number };
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [minPrice, setMinPrice] = useState(centsToInput(params.get("priceMin")));
  const [maxPrice, setMaxPrice] = useState(centsToInput(params.get("priceMax")));

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    router.push(`/parduotuve?${next.toString()}`);
  }

  function applyPrice(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URLSearchParams(params.toString());
    const min = inputToCents(minPrice);
    const max = inputToCents(maxPrice);
    if (min) next.set("priceMin", min);
    else next.delete("priceMin");
    if (max) next.set("priceMax", max);
    else next.delete("priceMax");
    next.delete("page");
    router.push(`/parduotuve?${next.toString()}`);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form
          action="/parduotuve"
          method="get"
          role="search"
          className="relative w-full lg:max-w-sm"
        >
          {params.get("category") ? (
            <input type="hidden" name="category" value={params.get("category") ?? ""} />
          ) : null}
          {params.get("sort") ? (
            <input type="hidden" name="sort" value={params.get("sort") ?? ""} />
          ) : null}
          {params.get("priceMin") ? (
            <input type="hidden" name="priceMin" value={params.get("priceMin") ?? ""} />
          ) : null}
          {params.get("priceMax") ? (
            <input type="hidden" name="priceMax" value={params.get("priceMax") ?? ""} />
          ) : null}
          <label htmlFor="catalog-search" className="sr-only">
            Ieškoti prekių
          </label>
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id="catalog-search"
            name="q"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ieškoti pagal pavadinimą ar skonį"
            className={`${input} pl-11`}
          />
        </form>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <span className="hidden text-xs text-muted sm:inline">
            Rasta: <strong className="font-semibold text-chocolate-700">{total}</strong>
          </span>
          <label className="sr-only" htmlFor="catalog-sort">
            Rūšiuoti
          </label>
          <select
            id="catalog-sort"
            value={params.get("sort") ?? "newest"}
            onChange={(event) => update("sort", event.target.value)}
            className={`${select} w-full sm:w-52`}
          >
            {SORTS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <form
        onSubmit={applyPrice}
        className="flex flex-wrap items-end gap-2 text-xs"
        aria-label="Kainų diapazonas"
      >
        <div>
          <label htmlFor="price-min" className="mb-1 block text-[11px] text-muted">
            Kaina nuo (€)
          </label>
          <input
            id="price-min"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            inputMode="decimal"
            placeholder={priceRange ? (priceRange.min / 100).toFixed(2) : "0.00"}
            className={`${input} h-9 w-28 py-1 text-xs`}
          />
        </div>
        <div>
          <label htmlFor="price-max" className="mb-1 block text-[11px] text-muted">
            Kaina iki (€)
          </label>
          <input
            id="price-max"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            inputMode="decimal"
            placeholder={priceRange ? (priceRange.max / 100).toFixed(2) : "0.00"}
            className={`${input} h-9 w-28 py-1 text-xs`}
          />
        </div>
        <button
          type="submit"
          className="h-9 rounded-full border border-chocolate-800/15 px-3 font-semibold text-chocolate-700 transition hover:border-caramel"
        >
          Taikyti kainą
        </button>
        {priceRange && priceRange.max > 0 ? (
          <span className="pb-2 text-[11px] text-muted">
            Visas diapazonas: {formatPrice(priceRange.min)}–{formatPrice(priceRange.max)}
          </span>
        ) : null}
      </form>
    </div>
  );
}

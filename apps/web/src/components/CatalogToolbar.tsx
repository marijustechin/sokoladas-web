"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { input, select } from "@/lib/ui";
import { SearchIcon } from "./icons";

const SORTS = [
  ["newest", "Naujausi"],
  ["price-asc", "Kaina: nuo mažiausios"],
  ["price-desc", "Kaina: nuo didžiausios"],
  ["name", "Pagal pavadinimą"],
] as const;

export function CatalogToolbar({ total }: { total: number }) {
  const router = useRouter();
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    router.push(`/parduotuve?${next.toString()}`);
  }

  return (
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
        <label htmlFor="catalog-search" className="sr-only">
          Ieškoti gaminių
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
  );
}

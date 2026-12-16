"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { input, select } from "@/lib/ui";

export function ProductFilters({
  categories,
}: {
  categories: Array<{ id: string; name: string; slug: string; depth?: number }>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramsString = searchParams.toString();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [pending, startTransition] = useTransition();

  function replacements(next: URLSearchParams) {
    next.delete("page");
    const queryString = next.toString();
    startTransition(() => {
      router.replace(`${pathname}${queryString ? `?${queryString}` : ""}`, {
        scroll: false,
      });
    });
  }

  function update(key: string, value: string) {
    const next = new URLSearchParams(paramsString);
    if (value) next.set(key, value);
    else next.delete(key);
    replacements(next);
  }

  useEffect(() => {
    const current = (new URLSearchParams(paramsString).get("q") ?? "").trim();
    const trimmed = query.trim();
    if (trimmed === current) return;
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(paramsString);
      if (trimmed) next.set("q", trimmed);
      else next.delete("q");
      next.delete("page");
      const queryString = next.toString();
      router.replace(`${pathname}${queryString ? `?${queryString}` : ""}`, {
        scroll: false,
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query, paramsString, pathname, router]);

  return (
    <div
      className={`mb-5 grid gap-3 rounded-2xl border border-chocolate-800/10 bg-white p-4 transition sm:grid-cols-2 lg:grid-cols-4 ${
        pending ? "opacity-70" : ""
      }`}
    >
      <div className="lg:col-span-1">
        <label htmlFor="q" className="sr-only">
          Paieška
        </label>
        <input
          id="q"
          name="q"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Pavadinimas, SKU arba adresas"
          className={input}
        />
      </div>
      <div>
        <label htmlFor="status" className="sr-only">
          Būsena
        </label>
        <select
          id="status"
          name="status"
          value={searchParams.get("status") ?? ""}
          onChange={(event) => update("status", event.target.value)}
          className={select}
        >
          <option value="">Visos būsenos</option>
          <option value="published">Paskelbtos</option>
          <option value="draft">Juodraščiai</option>
        </select>
      </div>
      <div>
        <label htmlFor="online" className="sr-only">
          Paskirtis
        </label>
        <select
          id="online"
          name="online"
          value={searchParams.get("online") ?? ""}
          onChange={(event) => update("online", event.target.value)}
          className={select}
        >
          <option value="">Visa paskirtis</option>
          <option value="online">El. parduotuvė</option>
          <option value="showcase">Reprezentacinė</option>
        </select>
      </div>
      <div>
        <label htmlFor="category" className="sr-only">
          Kategorija
        </label>
        <select
          id="category"
          name="category"
          value={searchParams.get("category") ?? ""}
          onChange={(event) => update("category", event.target.value)}
          className={select}
        >
          <option value="">Visos kategorijos</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

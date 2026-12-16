"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { input } from "@/lib/ui";

const STATUS_FILTERS: Array<[string, string]> = [
  ["", "Visi"],
  ["NEW", "Gauti"],
  ["PAID", "Apmokėti"],
  ["PREPARING", "Ruošiami"],
  ["READY_FOR_PICKUP", "Atsiėmimui"],
  ["SHIPPED", "Išsiųsti"],
  ["COMPLETED", "Užbaigti"],
  ["CANCELLED", "Atšaukti"],
];

export function OrderFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramsString = searchParams.toString();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [pending, startTransition] = useTransition();

  function update(key: string, value: string) {
    const next = new URLSearchParams(paramsString);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    const queryString = next.toString();
    startTransition(() => {
      router.replace(`${pathname}${queryString ? `?${queryString}` : ""}`, {
        scroll: false,
      });
    });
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
    <div className={pending ? "opacity-70 transition" : "transition"}>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {STATUS_FILTERS.map(([value, label]) => {
          const active = (searchParams.get("status") ?? "") === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => update("status", value)}
              aria-pressed={active}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 ring-inset transition ${
                active
                  ? "bg-chocolate-800 text-cream ring-chocolate-800"
                  : "bg-white text-chocolate-700 ring-chocolate-800/15 hover:ring-caramel"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="mb-5 flex">
        <label htmlFor="q" className="sr-only">
          Paieška
        </label>
        <input
          id="q"
          name="q"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Užsakymo numeris, vardas arba el. paštas"
          className={`${input} max-w-md`}
        />
      </div>
    </div>
  );
}

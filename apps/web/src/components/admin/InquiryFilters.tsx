"use client";

import { useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { INQUIRY_LABELS, INQUIRY_STATUS_LABELS } from "@/lib/constants";
import { select } from "@/lib/ui";

export function InquiryFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramsString = searchParams.toString();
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

  return (
    <div
      className={`mb-4 flex flex-wrap items-end gap-3 transition ${
        pending ? "opacity-70" : ""
      }`}
    >
      <div className="flex flex-wrap gap-1.5">
        {[["", "Visos"], ...Object.entries(INQUIRY_STATUS_LABELS)].map(
          ([value, label]) => {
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
          },
        )}
      </div>
      <div>
        <label htmlFor="type" className="sr-only">
          Užklausos tipas
        </label>
        <select
          id="type"
          name="type"
          value={searchParams.get("type") ?? ""}
          onChange={(event) => update("type", event.target.value)}
          className={`${select} w-52`}
        >
          <option value="">Visi tipai</option>
          {Object.entries(INQUIRY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

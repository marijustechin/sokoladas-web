"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import { slugifyLt } from "@/lib/admin-format";
import { btnPrimary, btnSecondary, input, label, select, textarea } from "@/lib/ui";
import type { AdminCategory } from "./types";

export function CategoryManager({ categories }: { categories: AdminCategory[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<AdminCategory | null>(null);
  const [creating, setCreating] = useState(categories.length === 0);
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [working, setWorking] = useState(false);

  function startCreate() {
    setSelected(null);
    setCreating(true);
    setSlug("");
    setSlugTouched(false);
    setError(null);
  }

  function startEdit(category: AdminCategory) {
    setSelected(category);
    setCreating(false);
    setSlug(category.slug);
    setSlugTouched(true);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setWorking(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "");
    const payload = {
      name: value("name"),
      slug: slug || slugifyLt(value("name")),
      description: value("description"),
      position: Number(value("position") || 0),
      isActive: form.get("isActive") === "on",
      parentId: value("parentId") || null,
      seoTitle: value("seoTitle"),
      seoDescription: value("seoDescription"),
    };

    try {
      const result = await apiClient<AdminCategory>(
        selected ? `/admin/categories/${selected.id}` : "/admin/categories",
        { method: "POST", body: payload },
      );
      setSelected(result);
      setCreating(false);
      setSlug(result.slug);
      setSlugTouched(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nepavyko išsaugoti kategorijos");
    } finally {
      setWorking(false);
    }
  }

  async function remove(category: AdminCategory) {
    if (!window.confirm(`Ištrinti kategoriją „${category.name}“?`)) return;
    setWorking(true);
    setError(null);
    try {
      await apiClient(`/admin/categories/${category.id}`, { method: "DELETE" });
      if (selected?.id === category.id) {
        setSelected(null);
        setCreating(true);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nepavyko ištrinti kategorijos");
    } finally {
      setWorking(false);
    }
  }

  const current = creating ? null : selected;

  const blockedParentIds = new Set<string>();
  if (current) {
    const queue = [current.id];
    while (queue.length > 0) {
      const id = queue.shift()!;
      if (blockedParentIds.has(id)) continue;
      blockedParentIds.add(id);
      for (const category of categories) {
        if (category.parentId === id) queue.push(category.id);
      }
    }
  }
  const parentOptions = categories.filter((category) => !blockedParentIds.has(category.id));

  return (
    <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
      <section className="rounded-2xl border border-chocolate-800/10 bg-white">
        <div className="flex items-center justify-between border-b border-chocolate-800/10 px-4 py-3">
          <h2 className="text-sm font-semibold text-chocolate-900">Kategorijos</h2>
          <button type="button" onClick={startCreate} className="text-xs font-semibold text-chocolate-700 underline underline-offset-4">
            + Nauja
          </button>
        </div>
        <ul className="divide-y divide-chocolate-800/8">
          {categories.map((category) => (
            <li key={category.id}>
              <button
                type="button"
                onClick={() => startEdit(category)}
                className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-chocolate-50/50 ${
                  selected?.id === category.id ? "bg-chocolate-50" : ""
                }`}
              >
                <div>
                  <p className="text-sm font-medium text-chocolate-900">
                    {"— ".repeat(category.depth ?? 0)}
                    {category.name}
                  </p>
                  <p className="text-[11px] text-muted">
                    /{category.slug} · {category._count?.products ?? 0} prekių
                    {category._count?.children ? ` · ${category._count.children} vaikinių` : ""}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    category.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {category.isActive ? "Aktyvi" : "Išjungta"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
        <h2 className="text-sm font-semibold text-chocolate-900">
          {creating ? "Nauja kategorija" : current ? `Redaguoti: ${current.name}` : "Pasirinkite kategoriją"}
        </h2>
        {!creating && !current ? (
          <p className="mt-3 text-xs text-muted">Pasirinkite kategoriją kairėje arba kurkite naują.</p>
        ) : (
          <form
            key={current?.id ?? "new"}
            onSubmit={handleSubmit}
            className="mt-4 space-y-4"
          >
            {error ? (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
            ) : null}
            <div>
              <label htmlFor="name" className={label}>
                Pavadinimas *
              </label>
              <input
                id="name"
                name="name"
                required
                defaultValue={current?.name}
                onChange={(event) => {
                  if (!slugTouched) setSlug(slugifyLt(event.target.value));
                }}
                className={input}
              />
            </div>
            <div>
              <label htmlFor="slug" className={label}>
                Adresas *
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
            </div>
            <div>
              <label htmlFor="parentId" className={label}>
                Tėvinė kategorija
              </label>
              <select
                id="parentId"
                name="parentId"
                defaultValue={current?.parentId ?? ""}
                className={select}
              >
                <option value="">— Nėra (šakninė kategorija) —</option>
                {parentOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {"— ".repeat(category.depth ?? 0)}
                    {category.name}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-muted">
                Hierarchijos gylis neribojamas. Ciklinės priklausomybės draudžiamos.
              </p>
            </div>
            <div>
              <label htmlFor="description" className={label}>
                Aprašymas
              </label>
              <textarea
                id="description"
                name="description"
                defaultValue={current?.description}
                className={`${textarea} min-h-24`}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="position" className={label}>
                  Tvarka
                </label>
                <input
                  id="position"
                  name="position"
                  type="number"
                  min={0}
                  defaultValue={current?.position ?? categories.length + 1}
                  className={input}
                />
              </div>
              <label className="flex items-end gap-2 pb-2.5 text-sm text-chocolate-800">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={current?.isActive ?? true}
                  className="h-4 w-4 accent-[#522C1B]"
                />
                Aktyvi
              </label>
            </div>
            <div className="grid gap-4">
              <div>
                <label htmlFor="seoTitle" className={label}>
                  SEO pavadinimas
                </label>
                <input id="seoTitle" name="seoTitle" defaultValue={current?.seoTitle} className={input} />
              </div>
              <div>
                <label htmlFor="seoDescription" className={label}>
                  SEO aprašymas
                </label>
                <textarea
                  id="seoDescription"
                  name="seoDescription"
                  defaultValue={current?.seoDescription}
                  className={`${textarea} min-h-20`}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-chocolate-800/10 pt-4">
              <button type="submit" disabled={working} className={btnPrimary}>
                {working ? "Saugoma…" : "Išsaugoti"}
              </button>
              {current ? (
                <button
                  type="button"
                  onClick={() => remove(current)}
                  disabled={working}
                  className="rounded-full border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  Ištrinti
                </button>
              ) : (
                <button type="button" onClick={() => setCreating(false)} className={btnSecondary}>
                  Atšaukti
                </button>
              )}
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

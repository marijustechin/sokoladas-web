"use client";

import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import { slugifyLt } from "@/lib/admin-format";
import { btnPrimary, btnSecondary, input, label, select, textarea } from "@/lib/ui";
import type { AdminPage } from "./types";

export function PageManager({ pages }: { pages: AdminPage[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<AdminPage | null>(pages[0] ?? null);
  const [creating, setCreating] = useState(pages.length === 0);
  const [slug, setSlug] = useState(pages[0]?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(pages[0]));
  const [preview, setPreview] = useState(false);
  const [body, setBody] = useState(pages[0]?.body ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function selectPage(page: AdminPage) {
    setSelected(page);
    setCreating(false);
    setSlug(page.slug);
    setSlugTouched(true);
    setBody(page.body);
    setPreview(false);
    setError(null);
  }

  function startCreate() {
    setSelected(null);
    setCreating(true);
    setSlug("");
    setSlugTouched(false);
    setBody("");
    setPreview(false);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "");
    const payload = {
      title: value("title"),
      slug: selected?.isSystem ? selected.slug : slug || slugifyLt(value("title")),
      body,
      status: value("status"),
      seoTitle: value("seoTitle"),
      seoDescription: value("seoDescription"),
    };

    try {
      const result = await apiClient<AdminPage>(
        selected ? `/admin/pages/${selected.id}` : "/admin/pages",
        { method: "POST", body: payload },
      );
      setSelected(result);
      setCreating(false);
      setSlug(result.slug);
      setSlugTouched(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nepavyko išsaugoti puslapio");
    } finally {
      setSaving(false);
    }
  }

  async function remove(page: AdminPage) {
    if (!window.confirm(`Ištrinti puslapį „${page.title}“?`)) return;
    setSaving(true);
    setError(null);
    try {
      await apiClient(`/admin/pages/${page.id}`, { method: "DELETE" });
      setSelected(null);
      setCreating(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nepavyko ištrinti");
    } finally {
      setSaving(false);
    }
  }

  const current = creating ? null : selected;

  return (
    <div className="grid gap-5 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
      <section className="rounded-2xl border border-chocolate-800/10 bg-white">
        <div className="flex items-center justify-between border-b border-chocolate-800/10 px-4 py-3">
          <h2 className="text-sm font-semibold text-chocolate-900">Puslapiai</h2>
          <button
            type="button"
            onClick={startCreate}
            className="text-xs font-semibold text-chocolate-700 underline underline-offset-4"
          >
            + Naujas
          </button>
        </div>
        <ul className="divide-y divide-chocolate-800/8">
          {pages.map((page) => (
            <li key={page.id}>
              <button
                type="button"
                onClick={() => selectPage(page)}
                className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition hover:bg-chocolate-50/50 ${
                  selected?.id === page.id ? "bg-chocolate-50" : ""
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-chocolate-900">{page.title}</p>
                  <p className="truncate text-[11px] text-muted">/{page.slug}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    page.status === "PUBLISHED"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {page.status === "PUBLISHED" ? "Publikuotas" : "Juodraštis"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
        <h2 className="text-sm font-semibold text-chocolate-900">
          {creating ? "Naujas puslapis" : current ? `Redaguoti: ${current.title}` : "Pasirinkite puslapį"}
        </h2>
        {!current && !creating ? (
          <p className="mt-3 text-xs text-muted">Pasirinkite puslapį kairėje.</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {error ? (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="title" className={label}>
                  Pavadinimas *
                </label>
                <input
                  id="title"
                  name="title"
                  required
                  defaultValue={current?.title}
                  onChange={(event) => {
                    if (!slugTouched) setSlug(slugifyLt(event.target.value));
                  }}
                  className={input}
                />
              </div>
              <div>
                <label htmlFor="slug" className={label}>
                  Adresas
                </label>
                <input
                  id="slug"
                  name="slug"
                  required
                  value={slug}
                  disabled={Boolean(current?.isSystem)}
                  onChange={(event) => {
                    setSlug(event.target.value);
                    setSlugTouched(true);
                  }}
                  className={`${input} disabled:bg-chocolate-50 disabled:text-muted`}
                />
                {current?.isSystem ? (
                  <p className="mt-1 text-[11px] text-muted">
                    Sisteminio puslapio adresas nekeičiamas.
                  </p>
                ) : null}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="body" className={label}>
                  Turinys (Markdown) *
                </label>
                <button
                  type="button"
                  onClick={() => setPreview((value) => !value)}
                  className="mb-1.5 text-[11px] font-semibold text-chocolate-700 underline underline-offset-4"
                >
                  {preview ? "Redaguoti" : "Peržiūrėti"}
                </button>
              </div>
              {preview ? (
                <div className="cms-content min-h-64 rounded-xl border border-chocolate-800/10 bg-paper p-4 text-sm">
                  <ReactMarkdown>{body}</ReactMarkdown>
                </div>
              ) : (
                <textarea
                  id="body"
                  name="body"
                  required
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  className={`${textarea} min-h-72 font-mono text-xs`}
                />
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="status" className={label}>
                  Būsena
                </label>
                <select
                  id="status"
                  name="status"
                  defaultValue={current?.status ?? "DRAFT"}
                  className={select}
                >
                  <option value="DRAFT">Juodraštis</option>
                  <option value="PUBLISHED">Publikuotas</option>
                </select>
              </div>
              <div>
                <label htmlFor="seoTitle" className={label}>
                  SEO pavadinimas
                </label>
                <input
                  id="seoTitle"
                  name="seoTitle"
                  defaultValue={current?.seoTitle}
                  className={input}
                />
              </div>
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
            <div className="flex flex-wrap gap-2 border-t border-chocolate-800/10 pt-4">
              <button type="submit" disabled={saving} className={btnPrimary}>
                {saving ? "Saugoma…" : "Išsaugoti"}
              </button>
              {current && !current.isSystem ? (
                <button
                  type="button"
                  onClick={() => remove(current)}
                  disabled={saving}
                  className="rounded-full border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  Ištrinti
                </button>
              ) : null}
              {creating ? (
                <button type="button" onClick={() => setCreating(false)} className={btnSecondary}>
                  Atšaukti
                </button>
              ) : null}
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

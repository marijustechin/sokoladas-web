"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import { btnPrimary, btnSecondary, input, label } from "@/lib/ui";
import type { AdminStore } from "./types";

export function StoreManager({ stores }: { stores: AdminStore[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<AdminStore | null>(stores[0] ?? null);
  const [creating, setCreating] = useState(stores.length === 0);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function startCreate() {
    setSelected(null);
    setCreating(true);
    setError(null);
  }

  function startEdit(store: AdminStore) {
    setSelected(store);
    setCreating(false);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "");
    const payload = {
      name: value("name"),
      city: value("city"),
      address: value("address"),
      phone: value("phone"),
      email: value("email"),
      openingHours: value("openingHours"),
      mapUrl: value("mapUrl"),
      position: Number(value("position") || 0),
      isActive: form.get("isActive") === "on",
    };
    try {
      const result = await apiClient<AdminStore>(
        selected ? `/admin/stores/${selected.id}` : "/admin/stores",
        { method: "POST", body: payload },
      );
      setSelected(result);
      setCreating(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nepavyko išsaugoti parduotuvės");
    } finally {
      setSaving(false);
    }
  }

  async function remove(store: AdminStore) {
    if (!window.confirm(`Ištrinti parduotuvę „${store.name}“?`)) return;
    setSaving(true);
    try {
      await apiClient(`/admin/stores/${store.id}`, { method: "DELETE" });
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
          <h2 className="text-sm font-semibold text-chocolate-900">Parduotuvės</h2>
          <button type="button" onClick={startCreate} className="text-xs font-semibold text-chocolate-700 underline underline-offset-4">
            + Nauja
          </button>
        </div>
        <ul className="divide-y divide-chocolate-800/8">
          {stores.map((store) => (
            <li key={store.id}>
              <button
                type="button"
                onClick={() => startEdit(store)}
                className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition hover:bg-chocolate-50/50 ${
                  selected?.id === store.id ? "bg-chocolate-50" : ""
                }`}
              >
                <div>
                  <p className="text-sm font-medium text-chocolate-900">{store.name}</p>
                  <p className="text-[11px] text-muted">
                    {store.city}, {store.address}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    store.isActive ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {store.isActive ? "Aktyvi" : "Išjungta"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
        <h2 className="text-sm font-semibold text-chocolate-900">
          {creating ? "Nauja parduotuvė" : current ? `Redaguoti: ${current.name}` : "Pasirinkite parduotuvę"}
        </h2>
        {!current && !creating ? (
          <p className="mt-3 text-xs text-muted">Pasirinkite parduotuvę kairėje.</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p> : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className={label}>
                  Pavadinimas *
                </label>
                <input id="name" name="name" required defaultValue={current?.name} className={input} />
              </div>
              <div>
                <label htmlFor="city" className={label}>
                  Miestas *
                </label>
                <input id="city" name="city" required defaultValue={current?.city} className={input} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="address" className={label}>
                  Adresas *
                </label>
                <input id="address" name="address" required defaultValue={current?.address} className={input} />
              </div>
              <div>
                <label htmlFor="phone" className={label}>
                  Telefonas
                </label>
                <input id="phone" name="phone" defaultValue={current?.phone} className={input} />
              </div>
              <div>
                <label htmlFor="email" className={label}>
                  El. paštas
                </label>
                <input id="email" name="email" type="email" defaultValue={current?.email} className={input} />
              </div>
              <div>
                <label htmlFor="openingHours" className={label}>
                  Darbo laikas
                </label>
                <input
                  id="openingHours"
                  name="openingHours"
                  defaultValue={current?.openingHours}
                  className={input}
                  placeholder="I–VII 10:00–20:00"
                />
              </div>
              <div>
                <label htmlFor="position" className={label}>
                  Tvarka
                </label>
                <input
                  id="position"
                  name="position"
                  type="number"
                  min={0}
                  defaultValue={current?.position ?? stores.length + 1}
                  className={input}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="mapUrl" className={label}>
                  Žemėlapio nuoroda
                </label>
                <input id="mapUrl" name="mapUrl" defaultValue={current?.mapUrl} className={input} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-chocolate-800">
              <input type="checkbox" name="isActive" defaultChecked={current?.isActive ?? true} className="h-4 w-4 accent-[#522C1B]" />
              Aktyvi (rodoma svetainėje ir atsiėmimo pasirinkime)
            </label>
            <div className="flex flex-wrap gap-2 border-t border-chocolate-800/10 pt-4">
              <button type="submit" disabled={saving} className={btnPrimary}>
                {saving ? "Saugoma…" : "Išsaugoti"}
              </button>
              {current ? (
                <button
                  type="button"
                  onClick={() => remove(current)}
                  disabled={saving}
                  className="rounded-full border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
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

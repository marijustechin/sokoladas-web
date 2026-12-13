"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import { centsToEuros, eurosToCents } from "@/lib/admin-format";
import { btnPrimary, input, label, textarea } from "@/lib/ui";
import type { AdminSettings } from "./types";

export function SettingsForm({ settings }: { settings: AdminSettings }) {
  const router = useRouter();
  const [shipping, setShipping] = useState(centsToEuros(settings.shippingFeeCents));
  const [threshold, setThreshold] = useState(centsToEuros(settings.freeShippingThresholdCents));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "");
    const payload = {
      heroTitle: value("heroTitle"),
      heroSubtitle: value("heroSubtitle"),
      announcement: value("announcement"),
      shippingFeeCents: eurosToCents(shipping),
      freeShippingThresholdCents: eurosToCents(threshold),
      contactEmail: value("contactEmail"),
      contactPhone: value("contactPhone"),
      instagramUrl: value("instagramUrl"),
      facebookUrl: value("facebookUrl"),
      pickupNote: value("pickupNote"),
      deliveryNote: value("deliveryNote"),
    };

    if (!Number.isFinite(payload.shippingFeeCents) || !Number.isFinite(payload.freeShippingThresholdCents)) {
      setError("Pristatymo kaina neteisinga");
      setSaving(false);
      return;
    }

    try {
      await apiClient("/admin/settings", { method: "POST", body: payload });
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nepavyko išsaugoti nustatymų");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 xl:grid-cols-2 xl:items-start">
      <div className="space-y-5">
        {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p> : null}
        {saved ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">Išsaugota.</p> : null}

        <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
          <h2 className="text-sm font-semibold text-chocolate-900">Pradžios turinys</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="heroTitle" className={label}>
                Pagrindinė antraštė *
              </label>
              <textarea
                id="heroTitle"
                name="heroTitle"
                required
                defaultValue={settings.heroTitle}
                className={`${textarea} min-h-20`}
              />
            </div>
            <div>
              <label htmlFor="heroSubtitle" className={label}>
                Paantraštė *
              </label>
              <textarea
                id="heroSubtitle"
                name="heroSubtitle"
                required
                defaultValue={settings.heroSubtitle}
                className={`${textarea} min-h-24`}
              />
            </div>
            <div>
              <label htmlFor="announcement" className={label}>
                Juosta viršuje
              </label>
              <input
                id="announcement"
                name="announcement"
                defaultValue={settings.announcement}
                className={input}
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
          <h2 className="text-sm font-semibold text-chocolate-900">Kontaktai ir socialiniai tinklai</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contactEmail" className={label}>
                El. paštas *
              </label>
              <input
                id="contactEmail"
                name="contactEmail"
                type="email"
                required
                defaultValue={settings.contactEmail}
                className={input}
              />
            </div>
            <div>
              <label htmlFor="contactPhone" className={label}>
                Telefonas
              </label>
              <input
                id="contactPhone"
                name="contactPhone"
                defaultValue={settings.contactPhone}
                className={input}
              />
            </div>
            <div>
              <label htmlFor="instagramUrl" className={label}>
                Instagram
              </label>
              <input
                id="instagramUrl"
                name="instagramUrl"
                defaultValue={settings.instagramUrl}
                className={input}
              />
            </div>
            <div>
              <label htmlFor="facebookUrl" className={label}>
                Facebook
              </label>
              <input
                id="facebookUrl"
                name="facebookUrl"
                defaultValue={settings.facebookUrl}
                className={input}
              />
            </div>
          </div>
        </section>
      </div>

      <div className="space-y-5">
        <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
          <h2 className="text-sm font-semibold text-chocolate-900">Pristatymas</h2>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            MVP prielaida: fiksuotas pristatymo mokestis Lietuvoje ir nemokamas
            pristatymas nuo slenksčio. Keičiama be kodo pakeitimų.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="shippingFee" className={label}>
                Pristatymo kaina (€)
              </label>
              <input
                id="shippingFee"
                inputMode="decimal"
                value={shipping}
                onChange={(event) => setShipping(event.target.value)}
                className={input}
              />
            </div>
            <div>
              <label htmlFor="threshold" className={label}>
                Nemokamas nuo (€)
              </label>
              <input
                id="threshold"
                inputMode="decimal"
                value={threshold}
                onChange={(event) => setThreshold(event.target.value)}
                className={input}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="pickupNote" className={label}>
                Atsiėmimo pastaba
              </label>
              <textarea
                id="pickupNote"
                name="pickupNote"
                defaultValue={settings.pickupNote}
                className={`${textarea} min-h-20`}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="deliveryNote" className={label}>
                Pristatymo pastaba
              </label>
              <textarea
                id="deliveryNote"
                name="deliveryNote"
                defaultValue={settings.deliveryNote}
                className={`${textarea} min-h-20`}
              />
            </div>
          </div>
        </section>

        <div className="sticky bottom-4 rounded-2xl border border-chocolate-800/10 bg-white p-4 shadow-lg">
          <button type="submit" disabled={saving} className={`${btnPrimary} w-full`}>
            {saving ? "Saugoma…" : "Išsaugoti nustatymus"}
          </button>
        </div>
      </div>
    </form>
  );
}

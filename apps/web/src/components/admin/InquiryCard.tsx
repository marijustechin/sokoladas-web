"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, apiClient } from "@/lib/api";
import { INQUIRY_LABELS, INQUIRY_STATUS_LABELS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import type { InquiryData } from "@/lib/types";
import { btnPrimary, select, textarea } from "@/lib/ui";

export function InquiryCard({ inquiry }: { inquiry: InquiryData }) {
  const router = useRouter();
  const [status, setStatus] = useState(inquiry.status);
  const [note, setNote] = useState(inquiry.adminNote);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await apiClient(`/admin/inquiries/${inquiry.id}`, {
        method: "POST",
        body: { status, adminNote: note },
      });
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nepavyko išsaugoti");
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-caramel">
            {INQUIRY_LABELS[inquiry.type]}
          </p>
          <h2 className="mt-1 text-base font-semibold text-chocolate-900">{inquiry.name}</h2>
          <p className="mt-0.5 text-xs text-muted">
            {formatDateTime(inquiry.createdAt)} · {inquiry.email} · {inquiry.phone}
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
            inquiry.status === "NEW"
              ? "bg-amber-50 text-amber-700"
              : inquiry.status === "CLOSED"
                ? "bg-chocolate-50 text-chocolate-600"
                : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {INQUIRY_STATUS_LABELS[inquiry.status]}
        </span>
      </div>

      <dl className="mt-4 grid gap-2 text-xs text-chocolate-700 sm:grid-cols-2 lg:grid-cols-4">
        {inquiry.company ? (
          <div>
            <dt className="text-[10px] uppercase tracking-wide text-muted">Įmonė</dt>
            <dd className="mt-0.5">{inquiry.company}</dd>
          </div>
        ) : null}
        {inquiry.preferredDate ? (
          <div>
            <dt className="text-[10px] uppercase tracking-wide text-muted">Data</dt>
            <dd className="mt-0.5">{inquiry.preferredDate}</dd>
          </div>
        ) : null}
        {inquiry.quantity ? (
          <div>
            <dt className="text-[10px] uppercase tracking-wide text-muted">Kiekis</dt>
            <dd className="mt-0.5">{inquiry.quantity} vnt.</dd>
          </div>
        ) : null}
        {inquiry.budget ? (
          <div>
            <dt className="text-[10px] uppercase tracking-wide text-muted">Biudžetas</dt>
            <dd className="mt-0.5">{inquiry.budget}</dd>
          </div>
        ) : null}
        {inquiry.city ? (
          <div>
            <dt className="text-[10px] uppercase tracking-wide text-muted">Miestas</dt>
            <dd className="mt-0.5">{inquiry.city}</dd>
          </div>
        ) : null}
      </dl>

      <p className="mt-4 whitespace-pre-line rounded-xl bg-cream/40 px-4 py-3 text-sm leading-relaxed text-chocolate-800">
        {inquiry.message}
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-[180px_1fr_auto] sm:items-start">
        <div>
          <label htmlFor={`status-${inquiry.id}`} className="sr-only">
            Būsena
          </label>
          <select
            id={`status-${inquiry.id}`}
            value={status}
            onChange={(event) => setStatus(event.target.value as InquiryData["status"])}
            className={select}
          >
            {Object.entries(INQUIRY_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`note-${inquiry.id}`} className="sr-only">
            Vidinė pastaba
          </label>
          <textarea
            id={`note-${inquiry.id}`}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Vidinė pastaba"
            className={`${textarea} min-h-11 py-2.5`}
            rows={1}
          />
        </div>
        <button type="button" onClick={save} disabled={saving} className={btnPrimary}>
          {saving ? "…" : "Išsaugoti"}
        </button>
      </div>
      {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
      {saved ? <p className="mt-2 text-xs text-emerald-700">Išsaugota.</p> : null}
    </article>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import { ORDER_STATUS_LABELS } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";
import { btnPrimary, label, select, textarea } from "@/lib/ui";

const FLOW: Record<OrderStatus, OrderStatus[]> = {
  NEW: ["PAID", "CANCELLED"],
  PAID: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY_FOR_PICKUP", "SHIPPED", "CANCELLED"],
  READY_FOR_PICKUP: ["COMPLETED"],
  SHIPPED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function OrderManager({
  orderId,
  status,
  paymentStatus,
  adminNote,
}: {
  orderId: string;
  status: OrderStatus;
  paymentStatus: "UNPAID" | "PAID" | "REFUNDED";
  adminNote: string;
}) {
  const router = useRouter();
  const [nextStatus, setNextStatus] = useState<OrderStatus>(status);
  const [nextPayment, setNextPayment] = useState(paymentStatus);
  const [note, setNote] = useState(adminNote);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const statusOptions = [status, ...FLOW[status]];

  async function save() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await apiClient(`/admin/orders/${orderId}`, {
        method: "POST",
        body: {
          status: nextStatus,
          paymentStatus: nextPayment,
          adminNote: note,
        },
      });
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Nepavyko išsaugoti užsakymo būsenos",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
      <h2 className="text-sm font-semibold text-chocolate-900">Valdyti užsakymą</h2>
      <div className="mt-4 space-y-4">
        <div>
          <label htmlFor="status" className={label}>
            Būsena
          </label>
          <select
            id="status"
            value={nextStatus}
            onChange={(event) => setNextStatus(event.target.value as OrderStatus)}
            className={select}
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {ORDER_STATUS_LABELS[option]}
              </option>
            ))}
          </select>
          {nextStatus === "CANCELLED" && paymentStatus === "PAID" ? (
            <p className="mt-1 text-[11px] text-red-600">
              Atšaukiant apmokėtą užsakymą, žemiau pažymėkite pinigų grąžinimą.
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="payment" className={label}>
            Mokėjimas
          </label>
          <select
            id="payment"
            value={nextPayment}
            onChange={(event) =>
              setNextPayment(event.target.value as "UNPAID" | "PAID" | "REFUNDED")
            }
            className={select}
          >
            <option value="UNPAID">Neapmokėtas</option>
            <option value="PAID">Apmokėtas</option>
            <option value="REFUNDED">Grąžintas</option>
          </select>
        </div>
        <div>
          <label htmlFor="adminNote" className={label}>
            Vidinė pastaba
          </label>
          <textarea
            id="adminNote"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={2000}
            className={`${textarea} min-h-24`}
            placeholder="Pirkėjui nesiunčiama pastaba"
          />
        </div>
        {error ? (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
        ) : null}
        {saved ? (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            Išsaugota.
          </p>
        ) : null}
        <button type="button" onClick={save} disabled={saving} className={`${btnPrimary} w-full`}>
          {saving ? "Saugoma…" : "Išsaugoti būseną"}
        </button>
        <p className="text-[11px] leading-relaxed text-muted">
          El. laiškai pirkėjui MVP versijoje nesiunčiami — tai dokumentuota
          integracijos spraga.
        </p>
      </div>
    </section>
  );
}

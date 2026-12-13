"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { btnPrimary, btnSecondary, input, label, select } from "@/lib/ui";
import type { AdminStaff } from "./types";

export function StaffManager({ staff }: { staff: AdminStaff[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<AdminStaff | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function startCreate() {
    setSelected(null);
    setCreating(true);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "");
    const password = value("password");

    try {
      if (selected) {
        await apiClient(`/admin/staff/${selected.id}`, {
          method: "POST",
          body: {
            name: value("name"),
            role: value("role"),
            isActive: form.get("isActive") === "on",
            ...(password ? { password } : {}),
          },
        });
      } else {
        await apiClient("/admin/staff", {
          method: "POST",
          body: {
            name: value("name"),
            email: value("email"),
            password,
            role: value("role"),
          },
        });
      }
      setCreating(false);
      setSelected(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nepavyko išsaugoti darbuotojo");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr] lg:items-start">
      <section className="rounded-2xl border border-chocolate-800/10 bg-white">
        <div className="flex items-center justify-between border-b border-chocolate-800/10 px-4 py-3">
          <h2 className="text-sm font-semibold text-chocolate-900">Komanda</h2>
          <button type="button" onClick={startCreate} className="text-xs font-semibold text-chocolate-700 underline underline-offset-4">
            + Pridėti
          </button>
        </div>
        <ul className="divide-y divide-chocolate-800/8">
          {staff.map((member) => (
            <li key={member.id}>
              <button
                type="button"
                onClick={() => {
                  setSelected(member);
                  setCreating(false);
                  setError(null);
                }}
                className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-chocolate-50/50 ${
                  selected?.id === member.id ? "bg-chocolate-50" : ""
                }`}
              >
                <div>
                  <p className="text-sm font-medium text-chocolate-900">{member.name}</p>
                  <p className="text-[11px] text-muted">{member.email}</p>
                  <p className="mt-0.5 text-[10px] text-muted">
                    Nuo {formatDate(member.createdAt)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="rounded-full bg-chocolate-50 px-2 py-0.5 text-[10px] font-semibold text-chocolate-700">
                    {member.role === "ADMIN" ? "Administratorius" : "Redaktorius"}
                  </span>
                  {!member.isActive ? (
                    <span className="text-[10px] text-red-600">Išjungtas</span>
                  ) : null}
                </div>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
        <h2 className="text-sm font-semibold text-chocolate-900">
          {creating ? "Naujas darbuotojas" : selected ? `Redaguoti: ${selected.name}` : "Pasirinkite darbuotoją"}
        </h2>
        {!creating && !selected ? (
          <div className="mt-3 space-y-3 text-xs leading-relaxed text-muted">
            <p>
              Administratorius gali valdyti viską, įskaitant darbuotojus.
              Redaktorius gali valdyti katalogą, užsakymus, turinį ir užklausas,
              bet ne darbuotojus.
            </p>
            <button type="button" onClick={startCreate} className={btnSecondary}>
              Pridėti darbuotoją
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p> : null}
            <div>
              <label htmlFor="name" className={label}>
                Vardas *
              </label>
              <input id="name" name="name" required defaultValue={selected?.name} className={input} />
            </div>
            {!selected ? (
              <div>
                <label htmlFor="email" className={label}>
                  El. paštas *
                </label>
                <input id="email" name="email" type="email" required className={input} />
              </div>
            ) : (
              <p className="text-[11px] text-muted">Prisijungimo el. paštas: {selected.email}</p>
            )}
            <div>
              <label htmlFor="role" className={label}>
                Rolė
              </label>
              <select id="role" name="role" defaultValue={selected?.role ?? "EDITOR"} className={select}>
                <option value="EDITOR">Redaktorius</option>
                <option value="ADMIN">Administratorius</option>
              </select>
            </div>
            <div>
              <label htmlFor="password" className={label}>
                {selected ? "Naujas slaptažodis (neprivaloma)" : "Slaptažodis *"}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required={!selected}
                minLength={10}
                autoComplete="new-password"
                className={input}
              />
              <p className="mt-1 text-[11px] text-muted">Bent 10 simbolių.</p>
            </div>
            {selected ? (
              <label className="flex items-center gap-2 text-sm text-chocolate-800">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={selected.isActive}
                  className="h-4 w-4 accent-[#522C1B]"
                />
                Paskyra aktyvi
              </label>
            ) : null}
            <div className="flex gap-2 border-t border-chocolate-800/10 pt-4">
              <button type="submit" disabled={saving} className={btnPrimary}>
                {saving ? "Saugoma…" : "Išsaugoti"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  setCreating(false);
                }}
                className={btnSecondary}
              >
                Atšaukti
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

"use client";

import { useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import { btnPrimary, input, label, select, textarea } from "@/lib/ui";

export function InquiryForm({
  type,
}: {
  type: "CUSTOM_ORDER" | "BUSINESS_GIFT";
}) {
  const business = type === "BUSINESS_GIFT";
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "");
    const quantity = value("quantity").trim();

    const payload = {
      type,
      name: value("name"),
      email: value("email"),
      phone: value("phone"),
      company: business ? value("company") : "",
      preferredDate: value("preferredDate"),
      quantity: quantity ? Number(quantity) : null,
      budget: business ? value("budget") : "",
      city: value("city"),
      message: value("message"),
      consent: form.get("consent") === "on",
    };

    try {
      await apiClient("/inquiries", { method: "POST", body: payload });
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(err.fieldErrors ?? {});
      } else {
        setError("Nepavyko pateikti užklausos. Bandykite dar kartą.");
      }
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-3xl border border-chocolate-800/10 bg-white p-8 text-center shadow-sm">
        <p className="eyebrow text-caramel">Užklausa gauta</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-chocolate-900">
          Ačiū — susisieksime artimiausiu metu
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          Tai dar nėra patvirtintas užsakymas. Per 1–2 darbo dienas susisieksime,
          patikslinsime detales ir pateiksime kainą bei terminą.
        </p>
        <button
          type="button"
          onClick={() => setDone(false)}
          className={`${btnPrimary} mt-6`}
        >
          Pateikti dar vieną užklausą
        </button>
      </div>
    );
  }

  const fieldError = (name: string) => fieldErrors[name]?.[0];

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-chocolate-800/10 bg-white p-6 shadow-sm sm:p-8"
    >
      <h2 className="text-xl font-semibold tracking-tight text-chocolate-900">
        {business ? "Verslo dovanų užklausa" : "Individualaus užsakymo užklausa"}
      </h2>
      <p className="mt-1.5 text-xs leading-relaxed text-muted">
        Kuo daugiau detalių, tuo tikslesnį pasiūlymą galėsime parengti.
      </p>

      {error ? (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {business ? (
          <div className="sm:col-span-2">
            <label htmlFor="company" className={label}>
              Įmonė
            </label>
            <input id="company" name="company" className={input} autoComplete="organization" />
          </div>
        ) : null}
        <div>
          <label htmlFor="name" className={label}>
            Vardas *
          </label>
          <input id="name" name="name" required autoComplete="name" className={input} />
          {fieldError("name") ? <p className="mt-1 text-xs text-red-600">{fieldError("name")}</p> : null}
        </div>
        <div>
          <label htmlFor="phone" className={label}>
            Telefonas *
          </label>
          <input id="phone" name="phone" type="tel" required autoComplete="tel" className={input} />
          {fieldError("phone") ? <p className="mt-1 text-xs text-red-600">{fieldError("phone")}</p> : null}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="email" className={label}>
            El. paštas *
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" className={input} />
          {fieldError("email") ? <p className="mt-1 text-xs text-red-600">{fieldError("email")}</p> : null}
        </div>
        <div>
          <label htmlFor="preferredDate" className={label}>
            {business ? "Kada reikia dovanų?" : "Pageidaujama data"}
          </label>
          <input id="preferredDate" name="preferredDate" type="date" className={input} />
        </div>
        <div>
          <label htmlFor="quantity" className={label}>
            {business ? "Kiekis (vnt.)" : "Kiekis"}
          </label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            min={1}
            max={100000}
            className={input}
            placeholder={business ? "Pavyzdžiui, 50" : "Pavyzdžiui, 1"}
          />
        </div>
        {business ? (
          <>
            <div>
              <label htmlFor="budget" className={label}>
                Biudžetas vienai dovanai
              </label>
              <select id="budget" name="budget" className={select} defaultValue="">
                <option value="">Pasirinkite</option>
                <option value="Iki 10 €">Iki 10 €</option>
                <option value="10–20 €">10–20 €</option>
                <option value="20–30 €">20–30 €</option>
                <option value="30–50 €">30–50 €</option>
                <option value="Daugiau nei 50 €">Daugiau nei 50 €</option>
                <option value="Dar nežinome">Dar nežinome</option>
              </select>
            </div>
            <div>
              <label htmlFor="city" className={label}>
                Pristatymo miestas
              </label>
              <input id="city" name="city" className={input} placeholder="Vilnius, Kaunas…" />
            </div>
          </>
        ) : (
          <div className="sm:col-span-2">
            <label htmlFor="city" className={label}>
              Atsiėmimo miestas
            </label>
            <input id="city" name="city" className={input} placeholder="Vilnius arba Kaunas" />
          </div>
        )}
        <div className="sm:col-span-2">
          <label htmlFor="message" className={label}>
            Papasakokite apie idėją *
          </label>
          <textarea
            id="message"
            name="message"
            required
            maxLength={4000}
            className={`${textarea} min-h-32`}
            placeholder={
              business
                ? "Kokia proga, ką norite padovanoti, ar reikia logotipo, sveikinimo, individualios pakuotės?"
                : "Proga, skoniai, žmonių skaičius, dizaino idėjos, alergijos — viskas, kas padėtų suprasti jūsų norą."
            }
          />
          {fieldError("message") ? (
            <p className="mt-1 text-xs text-red-600">{fieldError("message")}</p>
          ) : null}
        </div>
      </div>

      <label className="mt-4 flex items-start gap-3 text-xs leading-relaxed text-muted">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 accent-[#522C1B]" />
        <span>
          Sutinku, kad mano duomenys būtų naudojami atsakymui į šią užklausą. *
        </span>
      </label>
      {fieldError("consent") ? (
        <p className="mt-1 text-xs text-red-600">{fieldError("consent")}</p>
      ) : null}

      <button type="submit" disabled={submitting} className={`${btnPrimary} mt-5 w-full`}>
        {submitting ? "Siunčiama…" : "Pateikti užklausą"}
      </button>
      <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
        Užklausa nėra automatiškai patvirtintas užsakymas. Kaina ir terminas
        suderinami individualiai.
      </p>
    </form>
  );
}

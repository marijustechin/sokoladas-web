"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import { btnPrimary, input, label } from "@/lib/ui";

type Mode = "login" | "register";

export function AuthForms({ initialMode = "login" }: { initialMode?: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [forgot, setForgot] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [resetLink, setResetLink] = useState<string | null>(null);

  const next = params.get("next");
  const safeNext = next && next.startsWith("/") ? next : "/paskyra";

  function switchMode(value: Mode) {
    setMode(value);
    setForgot(false);
    setError(null);
    setFieldErrors({});
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    const form = new FormData(event.currentTarget);

    try {
      if (forgot) {
        const result = await apiClient<{ ok: true; demoToken?: string }>(
          "/auth/password/forgot",
          { method: "POST", body: { email: String(form.get("email") ?? "") } },
        );
        if (result.demoToken) {
          setResetLink(`/slaptazodis?token=${encodeURIComponent(result.demoToken)}`);
        } else {
          setResetLink("sent");
        }
        return;
      }

      if (mode === "login") {
        await apiClient("/auth/login", {
          method: "POST",
          body: {
            email: String(form.get("email") ?? ""),
            password: String(form.get("password") ?? ""),
          },
        });
      } else {
        await apiClient("/auth/register", {
          method: "POST",
          body: {
            name: String(form.get("name") ?? ""),
            email: String(form.get("email") ?? ""),
            phone: String(form.get("phone") ?? ""),
            password: String(form.get("password") ?? ""),
            consent: form.get("consent") === "on",
          },
        });
      }

      router.push(safeNext);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFieldErrors(err.fieldErrors ?? {});
      } else {
        setError("Nepavyko prisijungti. Bandykite dar kartą.");
      }
      setSubmitting(false);
    }
  }

  const fieldError = (name: string) => fieldErrors[name]?.[0];

  if (resetLink) {
    return (
      <div className="rounded-2xl border border-chocolate-800/10 bg-white p-6">
        <h2 className="text-lg font-semibold text-chocolate-900">Patikrinkite el. paštą</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Jei paskyra su šiuo el. paštu egzistuoja, paruošėme slaptažodžio
          atkūrimo nuorodą. Produkcinėje versijoje ji būtų išsiųsta el. paštu.
        </p>
        {resetLink !== "sent" ? (
          <div className="mt-4 rounded-xl bg-cream/60 p-3 text-xs text-chocolate-700">
            <p className="font-semibold">Demo nuoroda:</p>
            <Link href={resetLink} className="mt-1 block break-all underline underline-offset-2">
              {resetLink}
            </Link>
          </div>
        ) : null}
        <button
          type="button"
          onClick={() => {
            setResetLink(null);
            setForgot(false);
          }}
          className="mt-5 text-sm font-semibold text-chocolate-800 underline underline-offset-4"
        >
          Grįžti į prisijungimą
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-chocolate-800/10 bg-white p-6 sm:p-7">
      <div className="flex rounded-full bg-cream/60 p-1" role="tablist" aria-label="Prisijungimas arba registracija">
        {[
          ["login", "Prisijungti"],
          ["register", "Registruotis"],
        ].map(([value, text]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value && !forgot}
            onClick={() => switchMode(value as Mode)}
            className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
              mode === value && !forgot
                ? "bg-chocolate-800 text-cream"
                : "text-chocolate-700 hover:bg-white/60"
            }`}
          >
            {text}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {error ? (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        {forgot ? (
          <>
            <p className="text-sm leading-relaxed text-muted">
              Įveskite registracijos el. paštą — paruošime slaptažodžio atkūrimo
              nuorodą.
            </p>
            <div>
              <label htmlFor="email" className={label}>
                El. paštas
              </label>
              <input id="email" name="email" type="email" required autoComplete="email" className={input} />
            </div>
          </>
        ) : mode === "login" ? (
          <>
            <div>
              <label htmlFor="email" className={label}>
                El. paštas
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className={input}
                aria-invalid={Boolean(fieldError("email"))}
              />
            </div>
            <div>
              <label htmlFor="password" className={label}>
                Slaptažodis
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className={input}
                aria-invalid={Boolean(fieldError("password"))}
              />
              {fieldError("password") ? (
                <p className="mt-1 text-xs text-red-600">{fieldError("password")}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setForgot(true)}
              className="text-xs text-muted underline underline-offset-4 hover:text-chocolate-800"
            >
              Pamiršau slaptažodį
            </button>
          </>
        ) : (
          <>
            <div>
              <label htmlFor="name" className={label}>
                Vardas
              </label>
              <input
                id="name"
                name="name"
                required
                autoComplete="name"
                className={input}
                aria-invalid={Boolean(fieldError("name"))}
              />
            </div>
            <div>
              <label htmlFor="email" className={label}>
                El. paštas
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className={input}
                aria-invalid={Boolean(fieldError("email"))}
              />
            </div>
            <div>
              <label htmlFor="phone" className={label}>
                Telefonas (neprivaloma)
              </label>
              <input id="phone" name="phone" type="tel" autoComplete="tel" className={input} />
            </div>
            <div>
              <label htmlFor="password" className={label}>
                Slaptažodis
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={10}
                autoComplete="new-password"
                className={input}
                aria-invalid={Boolean(fieldError("password"))}
              />
              <p className="mt-1 text-[11px] text-muted">Bent 10 simbolių.</p>
              {fieldError("password") ? (
                <p className="mt-1 text-xs text-red-600">{fieldError("password")}</p>
              ) : null}
            </div>
            <label className="flex items-start gap-3 text-xs leading-relaxed text-muted">
              <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 accent-[#522C1B]" />
              <span>
                Sutinku su{" "}
                <Link href="/privatumas" className="underline underline-offset-2">
                  privatumo politika
                </Link>{" "}
                ir duomenų tvarkymu paskyros veikimui.
              </span>
            </label>
          </>
        )}

        <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
          {submitting
            ? "Prašome palaukti…"
            : forgot
              ? "Siųsti atkūrimo nuorodą"
              : mode === "login"
                ? "Prisijungti"
                : "Sukurti paskyrą"}
        </button>

        {forgot ? (
          <button
            type="button"
            onClick={() => setForgot(false)}
            className="w-full text-center text-xs text-muted underline underline-offset-4"
          >
            Grįžti
          </button>
        ) : null}
      </form>

      <p className="mt-5 border-t border-chocolate-800/10 pt-4 text-[11px] leading-relaxed text-muted">
        Registracija suteikia užsakymų istoriją ir skaitmeninę lojalumo kortelę.
        Pirkti galima ir be registracijos.
      </p>
    </div>
  );
}

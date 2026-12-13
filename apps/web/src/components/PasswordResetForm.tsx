"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import { btnPrimary, input, label } from "@/lib/ui";

export function PasswordResetForm() {
  const params = useSearchParams();
  const token = params.get("token");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoLink, setDemoLink] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = new FormData(event.currentTarget);

    try {
      if (token) {
        const password = String(form.get("password") ?? "");
        const confirm = String(form.get("confirm") ?? "");
        if (password !== confirm) {
          setError("Slaptažodžiai nesutampa");
          setSubmitting(false);
          return;
        }
        await apiClient("/auth/password/reset", {
          method: "POST",
          body: { token, password },
        });
      } else {
        const result = await apiClient<{ ok: true; demoToken?: string }>(
          "/auth/password/forgot",
          {
            method: "POST",
            body: { email: String(form.get("email") ?? "") },
          },
        );
        if (result.demoToken) {
          setDemoLink(`/slaptazodis?token=${encodeURIComponent(result.demoToken)}`);
        }
      }
      setDone(true);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Nepavyko atlikti veiksmo. Bandykite dar kartą.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-chocolate-800/10 bg-white p-6">
        <h2 className="text-lg font-semibold text-chocolate-900">
          {token ? "Slaptažodis atnaujintas" : "Prašymas priimtas"}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {token
            ? "Dabar galite prisijungti su nauju slaptažodžiu."
            : "Jei paskyra egzistuoja, paruošėme atkūrimo nuorodą."}
        </p>
        {demoLink ? (
          <div className="mt-4 rounded-xl bg-cream/60 p-3 text-xs text-chocolate-700">
            <p className="font-semibold">Demo nuoroda (el. paštas nesiunčiamas):</p>
            <Link href={demoLink} className="mt-1 block break-all underline underline-offset-2">
              {demoLink}
            </Link>
          </div>
        ) : null}
        <Link href="/prisijungti" className={`${btnPrimary} mt-5`}>
          Į prisijungimą
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-chocolate-800/10 bg-white p-6"
    >
      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {token ? (
        <>
          <div>
            <label htmlFor="password" className={label}>
              Naujas slaptažodis
            </label>
            <input
              id="password"
              name="password"
              type="password"
              minLength={10}
              required
              autoComplete="new-password"
              className={input}
            />
            <p className="mt-1 text-[11px] text-muted">Bent 10 simbolių.</p>
          </div>
          <div>
            <label htmlFor="confirm" className={label}>
              Pakartokite slaptažodį
            </label>
            <input
              id="confirm"
              name="confirm"
              type="password"
              minLength={10}
              required
              autoComplete="new-password"
              className={input}
            />
          </div>
        </>
      ) : (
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
          />
        </div>
      )}

      <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
        {submitting
          ? "Prašome palaukti…"
          : token
            ? "Atnaujinti slaptažodį"
            : "Siųsti atkūrimo nuorodą"}
      </button>
    </form>
  );
}

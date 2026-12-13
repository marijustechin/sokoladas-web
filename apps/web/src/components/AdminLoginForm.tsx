"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import type { SessionUser } from "@/lib/types";
import { btnPrimary, input, label } from "@/lib/ui";

export function AdminLoginForm({ demoEmail }: { demoEmail: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      const result = await apiClient<{ user: SessionUser }>("/auth/login", {
        method: "POST",
        body: {
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
        },
      });
      if (result.user.role !== "ADMIN" && result.user.role !== "EDITOR") {
        await apiClient("/auth/logout", { method: "POST" });
        setError("Ši paskyra neturi administravimo teisių.");
        setSubmitting(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Nepavyko prisijungti. Bandykite dar kartą.",
      );
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <div>
        <label htmlFor="email" className={label}>
          El. paštas
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          className={input}
          defaultValue={demoEmail}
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
        />
      </div>
      <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
        {submitting ? "Prisijungiama…" : "Prisijungti"}
      </button>
    </form>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiClient } from "@/lib/api";
import { btnPrimary } from "@/lib/ui";

export function DemoPayButton({
  number,
  token,
}: {
  number: string;
  token: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setLoading(true);
    setError(null);
    try {
      await apiClient(`/orders/${number}/pay?token=${encodeURIComponent(token)}`, {
        method: "POST",
      });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nepavyko atlikti testinio mokėjimo");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-caramel/30 bg-cream/50 p-5">
      <p className="eyebrow text-caramel">Demo mokėjimas</p>
      <p className="mt-2 text-sm leading-relaxed text-chocolate-700">
        Realus mokėjimas nevykdomas. Šis mygtukas imituoja sėkmingą apmokėjimą,
        kad galėtumėte išbandyti užsakymo eigą.
      </p>
      <button type="button" onClick={pay} disabled={loading} className={`${btnPrimary} mt-4`}>
        {loading ? "Apdorojama…" : "Apmokėti testiniu būdu"}
      </button>
      {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}

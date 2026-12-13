"use client";

import Link from "next/link";
import { useEffect } from "react";
import { btnPrimary } from "@/lib/ui";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-5 text-center">
      <p className="eyebrow text-caramel">Klaida</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-chocolate-900">
        Kažkas nepavyko
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        Bandykite dar kartą. Jei klaida kartojasi, susisiekite su mumis.
      </p>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={reset} className={btnPrimary}>
          Bandyti dar kartą
        </button>
        <Link
          href="/"
          className="rounded-full border border-chocolate-800/20 px-6 py-3 text-sm font-semibold text-chocolate-800"
        >
          Į pradžią
        </Link>
      </div>
    </div>
  );
}

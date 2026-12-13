"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const STORAGE_KEY = "sm-cookie-choice";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (!window.localStorage.getItem(STORAGE_KEY)) setVisible(true);
      } catch {
        setVisible(true);
      }
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  function choose(value: "all" | "essential") {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // privatus režimas — pasirinkimas nesaugomas
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Slapukų pasirinkimas"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-2xl border border-chocolate-800/15 bg-white p-5 shadow-lift sm:inset-x-6 sm:bottom-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <p className="text-sm leading-relaxed text-chocolate-800/80">
          Naudojame būtinuosius slapukus, kad veiktų prisijungimas ir krepšelis.
          Analitikos įrankiai MVP versijoje neįdiegti.{" "}
          <Link href="/slapukai" className="underline underline-offset-4">
            Daugiau apie slapukus
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => choose("essential")}
            className="rounded-full border border-chocolate-800/20 px-4 py-2 text-xs font-semibold text-chocolate-800 transition hover:bg-chocolate-800/5"
          >
            Tik būtinieji
          </button>
          <button
            type="button"
            onClick={() => choose("all")}
            className="rounded-full bg-chocolate-800 px-4 py-2 text-xs font-semibold text-cream transition hover:bg-chocolate-900"
          >
            Sutinku
          </button>
        </div>
      </div>
    </div>
  );
}

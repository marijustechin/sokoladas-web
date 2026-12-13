import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForms } from "@/components/AuthForms";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = {
  title: "Registracija",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <div className="container-page grid min-h-[70vh] items-center gap-10 py-12 lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-7">
          <Logo />
        </div>
        <p className="eyebrow text-caramel">Nauja paskyra</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-chocolate-900 sm:text-4xl">
          Sukurkite savo paskyrą
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Keli laukai ir būsite prisijungę. Pirkti be paskyros taip pat galima.
        </p>
        <div className="mt-7">
          <Suspense fallback={<div className="h-96 rounded-2xl bg-cream/40" />}>
            <AuthForms initialMode="register" />
          </Suspense>
        </div>
      </div>
      <div className="hidden overflow-hidden rounded-3xl bg-cream lg:block">
        <img
          src="/images/atelier-700.webp"
          alt=""
          className="h-full min-h-[600px] w-full object-cover"
        />
      </div>
    </div>
  );
}

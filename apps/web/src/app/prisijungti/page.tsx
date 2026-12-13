import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForms } from "@/components/AuthForms";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = {
  title: "Prisijungti",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="container-page grid min-h-[70vh] items-center gap-10 py-12 lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-7">
          <Logo />
        </div>
        <p className="eyebrow text-caramel">Pirkėjo paskyra</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-chocolate-900 sm:text-4xl">
          Prisijunkite prie savo istorijos
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Užsakymų istorija, greitesnis kitas užsakymas ir lojalumo kortelė
          telefone.
        </p>
        <div className="mt-7">
          <Suspense fallback={<div className="h-80 rounded-2xl bg-cream/40" />}>
            <AuthForms initialMode="login" />
          </Suspense>
        </div>
      </div>
      <div className="hidden overflow-hidden rounded-3xl bg-cream lg:block">
        <img
          src="/images/hero-800.webp"
          alt=""
          className="h-full min-h-[560px] w-full object-cover"
        />
      </div>
    </div>
  );
}

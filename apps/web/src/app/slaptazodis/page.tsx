import type { Metadata } from "next";
import { Suspense } from "react";
import { PasswordResetForm } from "@/components/PasswordResetForm";

export const metadata: Metadata = {
  title: "Slaptažodžio atkūrimas",
  robots: { index: false, follow: false },
};

export default function PasswordResetPage() {
  return (
    <div className="container-page flex min-h-[65vh] items-center py-12">
      <div className="mx-auto w-full max-w-md">
        <p className="eyebrow text-caramel">Paskyra</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-chocolate-900">
          Slaptažodžio atkūrimas
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Įveskite el. paštą arba nustatykite naują slaptažodį pagal gautą nuorodą.
        </p>
        <div className="mt-6">
          <Suspense fallback={<div className="h-56 rounded-2xl bg-cream/40" />}>
            <PasswordResetForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

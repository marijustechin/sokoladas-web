import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { Logo } from "@/components/Logo";
import { getServerUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Administravimo prisijungimas",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const user = await getServerUser();
  if (user && (user.role === "ADMIN" || user.role === "EDITOR")) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-chocolate-900 px-5 py-12">
      <div className="w-full max-w-md">
        <div className="text-center">
          <div className="flex justify-center">
            <Logo tone="cream" />
          </div>
          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-caramel">
            Administravimas
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-cream">
            Prisijunkite prie valdymo aplinkos
          </h1>
        </div>
        <div className="mt-7 rounded-2xl bg-paper p-6 shadow-lift">
          <AdminLoginForm
            demoEmail={process.env.SEED_ADMIN_EMAIL ?? "admin@sokoladomeistrai.lt"}
          />
          <div className="mt-5 rounded-xl bg-cream/60 p-3 text-[11px] leading-relaxed text-chocolate-700">
            <p className="font-semibold">Demonstracinės prieigos</p>
            <p className="mt-1">
              Savininkė: admin@sokoladomeistrai.lt · Darbuotoja:
              ausra@sokoladomeistrai.lt
            </p>
            <p>Slaptažodis nurodytas `.env` faile (numatytasis Demo123!).</p>
          </div>
        </div>
        <p className="mt-5 text-center text-xs text-cream/50">
          <Link href="/" className="underline underline-offset-4 hover:text-cream">
            Grįžti į svetainę
          </Link>
        </p>
      </div>
    </div>
  );
}

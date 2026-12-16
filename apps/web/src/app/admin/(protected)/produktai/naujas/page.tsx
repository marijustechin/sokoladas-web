import Link from "next/link";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProductForm } from "@/components/admin/ProductForm";
import type { AdminCategory } from "@/components/admin/types";
import { adminFetchSafe } from "@/lib/admin";

export default async function NewProductPage() {
  const categories = await adminFetchSafe<AdminCategory[]>("/admin/categories", []);

  return (
    <>
      <AdminHeader
        title="Nauja prekė"
        description="Užpildykite prekės informaciją ir pridėkite nuotraukas. Išsaugojus nuotraukos įkeliamos automatiškai."
        action={
          <Link
            href="/admin/produktai"
            className="text-xs font-semibold text-chocolate-700 underline underline-offset-4"
          >
            Atgal į sąrašą
          </Link>
        }
      />
      {categories.length === 0 ? (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Pirma sukurkite bent vieną kategoriją.
        </p>
      ) : (
        <ProductForm categories={categories} />
      )}
    </>
  );
}

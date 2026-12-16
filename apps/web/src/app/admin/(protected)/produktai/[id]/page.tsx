import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProductForm } from "@/components/admin/ProductForm";
import type { AdminCategory, AdminProduct } from "@/components/admin/types";
import { ApiError } from "@/lib/api";
import { adminFetch, adminFetchSafe } from "@/lib/admin";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, rawQuery] = await Promise.all([params, searchParams]);
  const initialSaved = rawQuery.issaugota === "1";

  let product: AdminProduct;
  try {
    product = await adminFetch<AdminProduct>(`/admin/products/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const categories = await adminFetchSafe<AdminCategory[]>("/admin/categories", []);

  return (
    <>
      <AdminHeader
        title={product.name}
        description={`Adresas: ${
          product.isOnline ? `/parduotuve/${product.slug}` : `/gaminiai/${product.slug}`
        } · ${product.isPublished ? "paskelbtas" : "juodraštis"} · ${
          product.isOnline ? "el. parduotuvė" : "reprezentacinė dalis"
        }`}
        action={
          <div className="flex items-center gap-3">
            {product.isPublished ? (
              <Link
                href={
                  product.isOnline
                    ? `/parduotuve/${product.slug}`
                    : `/gaminiai/${product.slug}`
                }
                target="_blank"
                className="text-xs font-semibold text-chocolate-700 underline underline-offset-4"
              >
                Peržiūrėti svetainėje ↗
              </Link>
            ) : null}
            <Link
              href="/admin/produktai"
              className="text-xs font-semibold text-chocolate-700 underline underline-offset-4"
            >
              Atgal
            </Link>
          </div>
        }
      />

      <ProductForm
        product={product}
        categories={categories}
        initialSaved={initialSaved}
        aside={
          <div className="space-y-3">
            {product.isDemo ? (
              <p className="rounded-xl bg-caramel/15 px-4 py-3 text-[11px] leading-relaxed text-chocolate-700">
                Tai demonstracinė prekė. Pakeiskite nuotrauką, sudėtį ir
                alergenus patvirtintais duomenimis prieš realią prekybą.
              </p>
            ) : null}
          </div>
        }
      />
    </>
  );
}

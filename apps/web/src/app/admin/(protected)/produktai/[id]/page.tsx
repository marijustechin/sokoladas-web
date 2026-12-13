import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ImageManager } from "@/components/admin/ImageManager";
import { ProductForm } from "@/components/admin/ProductForm";
import type { AdminCategory, AdminProduct } from "@/components/admin/types";
import { ApiError } from "@/lib/api";
import { adminFetch, adminFetchSafe } from "@/lib/admin";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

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
        description={`Adresas: /parduotuve/${product.slug} · ${
          product.isPublished ? "paskelbtas" : "juodraštis"
        }`}
        action={
          <div className="flex items-center gap-3">
            {product.isPublished ? (
              <Link
                href={`/parduotuve/${product.slug}`}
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
        aside={
          <div className="space-y-3">
            <ImageManager
              productId={product.id}
              images={product.images}
              productName={product.name}
            />
            {product.isDemo ? (
              <p className="rounded-xl bg-caramel/15 px-4 py-3 text-[11px] leading-relaxed text-chocolate-700">
                Tai demonstracinis gaminys. Pakeiskite nuotrauką, sudėtį ir
                alergenus patvirtintais duomenimis prieš realią prekybą.
              </p>
            ) : null}
          </div>
        }
      />
    </>
  );
}

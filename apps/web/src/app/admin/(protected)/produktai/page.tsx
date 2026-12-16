import Link from "next/link";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProductFilters } from "@/components/admin/ProductFilters";
import { adminFetchSafe } from "@/lib/admin";
import { formatDateTime, formatPrice, pluralize } from "@/lib/format";
import { btnPrimary } from "@/lib/ui";

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  category: { id: string; name: string; slug: string };
  priceCents: number | null;
  effectivePriceCents: number | null;
  isPromo: boolean;
  isOnline: boolean;
  variantsCount: number;
  isPublished: boolean;
  isNew: boolean;
  isFeatured: boolean;
  isDemo: boolean;
  updatedAt: string;
  image: { path: string; alt: string } | null;
}

interface ProductList {
  items: ProductRow[];
  total: number;
  page: number;
  pageCount: number;
}

function q(
  base: Record<string, string | undefined>,
  overrides: Record<string, string | undefined>,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...base, ...overrides })) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const value = (key: string) =>
    typeof raw[key] === "string" ? (raw[key] as string) : undefined;
  const current = {
    q: value("q"),
    status: value("status"),
    online: value("online"),
    category: value("category"),
    page: value("page"),
  };

  const params = new URLSearchParams();
  for (const [key, entry] of Object.entries(current)) {
    if (entry) params.set(key, entry);
  }

  const [list, categories] = await Promise.all([
    adminFetchSafe<ProductList>(`/admin/products?${params.toString()}`, {
      items: [],
      total: 0,
      page: 1,
      pageCount: 1,
    }),
    adminFetchSafe<Array<{ id: string; name: string; slug: string }>>("/admin/categories", []),
  ]);

  return (
    <>
      <AdminHeader
        title="Prekės"
        description="Vienas katalogas: publikavimas, paskirtis (reprezentacinė arba el. parduotuvė), kainos, akcijos ir variantai."
        action={
          <Link href="/admin/produktai/naujas" className={btnPrimary}>
            + Nauja prekė
          </Link>
        }
      />

      <ProductFilters categories={categories} />

      <div className="overflow-hidden rounded-2xl border border-chocolate-800/10 bg-white">
        <div className="hidden grid-cols-[minmax(0,2.2fr)_1fr_1fr_0.8fr_0.9fr] gap-4 border-b border-chocolate-800/10 bg-chocolate-50/50 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted lg:grid">
          <span>Prekė</span>
          <span>Kategorija</span>
          <span>Kaina</span>
          <span>Būsena</span>
          <span>Atnaujinta</span>
        </div>
        {list.items.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-muted">
            Pagal filtrus prekių nerasta.
          </p>
        ) : (
          <ul className="divide-y divide-chocolate-800/8">
            {list.items.map((product) => (
              <li key={product.id}>
                <Link
                  href={`/admin/produktai/${product.id}`}
                  className="grid gap-3 px-4 py-4 transition hover:bg-chocolate-50/40 sm:px-5 lg:grid-cols-[minmax(0,2.2fr)_1fr_1fr_0.8fr_0.9fr] lg:items-center lg:gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-cream">
                      {product.image ? (
                        <img
                          src={product.image.path}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-chocolate-900">
                        {product.name}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                        {product.isDemo ? (
                          <span className="rounded bg-caramel/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-chocolate-700">
                            Demo
                          </span>
                        ) : null}
                        {product.isNew ? <span>Naujiena</span> : null}
                        {product.isFeatured ? <span>· Išskirtas</span> : null}
                        {product.isOnline ? <span>· El. parduotuvė</span> : <span>· Reprezentacinė</span>}
                        {product.variantsCount > 0 ? <span>· {product.variantsCount} var.</span> : null}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-chocolate-700">{product.category.name}</span>
                  <span className="text-sm font-medium text-chocolate-800">
                    {product.isOnline && product.effectivePriceCents != null
                      ? formatPrice(product.effectivePriceCents)
                      : "—"}
                    {product.isOnline && product.isPromo ? (
                      <span className="ml-1.5 text-[10px] font-semibold text-caramel">AKCIJA</span>
                    ) : null}
                  </span>
                  <span>
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${
                        product.isPublished
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {product.isPublished ? "Paskelbtas" : "Juodraštis"}
                    </span>
                  </span>
                  <span className="text-[11px] text-muted">{formatDateTime(product.updatedAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-muted">
        <span>
          {list.total} {pluralize(list.total, ["prekė", "prekės", "prekių"])} ·{" "}
          {list.page}/{list.pageCount}
        </span>
        <div className="flex gap-2">
          {list.page > 1 ? (
            <Link
              href={`/admin/produktai${q(current, { page: String(list.page - 1) })}`}
              className="rounded-full border border-chocolate-800/15 px-3 py-1.5 font-semibold hover:border-caramel"
            >
              Ankstesnis
            </Link>
          ) : null}
          {list.page < list.pageCount ? (
            <Link
              href={`/admin/produktai${q(current, { page: String(list.page + 1) })}`}
              className="rounded-full border border-chocolate-800/15 px-3 py-1.5 font-semibold hover:border-caramel"
            >
              Kitas
            </Link>
          ) : null}
        </div>
      </div>
    </>
  );
}

import Link from "next/link";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { adminFetchSafe } from "@/lib/admin";
import { formatDateTime, formatPrice, AVAILABILITY_LABELS } from "@/lib/format";
import { btnPrimary, btnSecondary, input, select } from "@/lib/ui";

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  category: { id: string; name: string; slug: string };
  priceCents: number;
  effectivePriceCents: number;
  isPromo: boolean;
  availability: "ONLINE" | "IN_STORE_ONLY" | "SOLD_OUT";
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
    category: value("category"),
    availability: value("availability"),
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
        title="Produktai"
        description="Katalogas, kainos, akcijos ir prieinamumas. Juodraščiai pirkėjams nerodomi."
        action={
          <Link href="/admin/produktai/naujas" className={btnPrimary}>
            + Naujas gaminys
          </Link>
        }
      />

      <form
        method="get"
        className="mb-5 grid gap-3 rounded-2xl border border-chocolate-800/10 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="lg:col-span-2">
          <label htmlFor="q" className="sr-only">
            Paieška
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={current.q}
            placeholder="Pavadinimas, SKU arba adresas"
            className={input}
          />
        </div>
        <div>
          <label htmlFor="status" className="sr-only">
            Būsena
          </label>
          <select id="status" name="status" defaultValue={current.status ?? ""} className={select}>
            <option value="">Visos būsenos</option>
            <option value="published">Paskelbti</option>
            <option value="draft">Juodraščiai</option>
          </select>
        </div>
        <div>
          <label htmlFor="category" className="sr-only">
            Kategorija
          </label>
          <select id="category" name="category" defaultValue={current.category ?? ""} className={select}>
            <option value="">Visos kategorijos</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={btnSecondary}>
          Filtruoti
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-chocolate-800/10 bg-white">
        <div className="hidden grid-cols-[minmax(0,2.2fr)_1fr_1fr_0.8fr_0.9fr] gap-4 border-b border-chocolate-800/10 bg-chocolate-50/50 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted lg:grid">
          <span>Gaminys</span>
          <span>Kategorija</span>
          <span>Kaina</span>
          <span>Būsena</span>
          <span>Atnaujinta</span>
        </div>
        {list.items.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-muted">
            Pagal filtrus gaminių nerasta.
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
                        <span>· {AVAILABILITY_LABELS[product.availability]}</span>
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-chocolate-700">{product.category.name}</span>
                  <span className="text-sm font-medium text-chocolate-800">
                    {formatPrice(product.effectivePriceCents)}
                    {product.isPromo ? (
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
          {list.total} gaminiai · {list.page}/{list.pageCount}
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

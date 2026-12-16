import type { Metadata } from "next";
import Link from "next/link";
import { CatalogToolbar } from "@/components/CatalogToolbar";
import { ProductCard } from "@/components/ProductCard";
import { Breadcrumbs } from "@/components/navigation";
import { getCatalog, getCategories, getPriceRange } from "@/lib/content";
import { pluralize } from "@/lib/format";
import { btnSecondary } from "@/lib/ui";

export const metadata: Metadata = {
  title: "El. parduotuvė — šokoladas, triufeliai ir dovanos",
  description:
    "Atraskite „Šokolado meistrų“ prekes, kurias galima užsisakyti internetu: šokolado plytelės, triufeliai, dovanų rinkiniai ir figūrėlės.",
};

function buildQuery(
  base: Record<string, string | undefined>,
  overrides: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...base, ...overrides })) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const value = (key: string) => {
    const entry = raw[key];
    return typeof entry === "string" ? entry : undefined;
  };

  const current = {
    q: value("q"),
    category: value("category"),
    priceMin: value("priceMin"),
    priceMax: value("priceMax"),
    sort: value("sort"),
    page: value("page"),
  };

  const [result, categories, priceRange] = await Promise.all([
    getCatalog({
      ...current,
      context: "shop",
    }),
    getCategories("shop"),
    getPriceRange(),
  ]);

  const activeCategory = categories.find((item) => item.slug === current.category);
  const hasFilters = Boolean(
    current.q || current.category || current.priceMin || current.priceMax,
  );

  return (
    <div className="container-page pb-20 pt-6 md:pt-10">
      <Breadcrumbs
        items={[
          { href: "/parduotuve", label: "El. parduotuvė" },
          ...(activeCategory ? [{ label: activeCategory.name }] : []),
        ]}
      />

      <header className="mt-6 max-w-2xl">
        <p className="eyebrow text-caramel">El. parduotuvė</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-chocolate-900 sm:text-5xl">
          {activeCategory ? activeCategory.name : "Parduotuvė"}
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          {activeCategory?.description ||
            "Čia rodomos tik internetu įsigyjamos prekės. Jas galite užsisakyti su pristatymu arba atsiimti fizinėje parduotuvėje."}
        </p>
      </header>

      <div className="mt-8 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        <Link
          href={`/parduotuve${buildQuery(
            {
              q: current.q,
              sort: current.sort,
              priceMin: current.priceMin,
              priceMax: current.priceMax,
            },
            {},
          )}`}
          className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
            !current.category
              ? "border-chocolate-800 bg-chocolate-800 text-cream"
              : "border-chocolate-800/15 bg-white text-chocolate-700 hover:border-caramel"
          }`}
        >
          Visi
        </Link>
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/parduotuve${buildQuery(
              {
                q: current.q,
                sort: current.sort,
                priceMin: current.priceMin,
                priceMax: current.priceMax,
              },
              { category: category.slug },
            )}`}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              current.category === category.slug
                ? "border-chocolate-800 bg-chocolate-800 text-cream"
                : "border-chocolate-800/15 bg-white text-chocolate-700 hover:border-caramel"
            }`}
          >
            {category.name}
            <span className="ml-1.5 text-[10px] opacity-60">{category.productCount}</span>
          </Link>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-chocolate-800/10 bg-white/60 p-4 sm:p-5">
        <CatalogToolbar total={result.total} priceRange={priceRange} />
        {hasFilters ? (
          <div className="mt-3">
            <Link
              href="/parduotuve"
              className="rounded-full px-3 py-1.5 text-[11px] font-semibold text-chocolate-600 underline underline-offset-4"
            >
              Išvalyti filtrus
            </Link>
          </div>
        ) : null}
      </div>

      {result.items.length > 0 ? (
        <>
          <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
            {result.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {result.pageCount > 1 ? (
            <nav
              aria-label="Puslapių navigacija"
              className="mt-12 flex items-center justify-center gap-2"
            >
              {result.page > 1 ? (
                <Link
                  href={`/parduotuve${buildQuery(current, { page: String(result.page - 1) })}`}
                  className={btnSecondary}
                >
                  Ankstesnis
                </Link>
              ) : null}
              <span className="px-3 text-xs text-muted">
                {result.page} / {result.pageCount}
              </span>
              {result.page < result.pageCount ? (
                <Link
                  href={`/parduotuve${buildQuery(current, { page: String(result.page + 1) })}`}
                  className={btnSecondary}
                >
                  Kitas
                </Link>
              ) : null}
            </nav>
          ) : null}
        </>
      ) : (
        <div className="mt-12 rounded-3xl border border-dashed border-chocolate-800/20 bg-cream/30 px-6 py-16 text-center">
          <p className="text-2xl font-semibold tracking-tight text-chocolate-900">
            Pagal šiuos filtrus prekių neradome
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            Pabandykite trumpesnę paiešką arba peržiūrėkite visą asortimentą.
          </p>
          <Link href="/parduotuve" className={`${btnSecondary} mt-6`}>
            Rodyti visas prekes
          </Link>
        </div>
      )}

      {result.total > 0 ? (
        <p className="mt-10 text-center text-xs text-muted">
          {result.total} {pluralize(result.total, ["prekė", "prekės", "prekių"])}
        </p>
      ) : null}
    </div>
  );
}

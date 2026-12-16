import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShowcaseProductCard } from "@/components/ShowcaseProductCard";
import { Breadcrumbs } from "@/components/navigation";
import { getCatalog, getCategories } from "@/lib/content";
import { pluralize } from "@/lib/format";
import { btnPrimary, btnSecondary } from "@/lib/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategories("showcase");
  const category = categories.find((item) => item.slug === slug);
  if (!category) return { title: "Kategorija nerasta" };
  return {
    title: `${category.name} — Šokolado meistrai`,
    description:
      category.description ||
      `${category.name} — „Šokolado meistrų“ prekės fizinėse parduotuvėse.`,
  };
}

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

export default async function ShowcaseCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ slug }, raw] = await Promise.all([params, searchParams]);
  const page = typeof raw.page === "string" ? raw.page : undefined;

  const [categories, shopCategories] = await Promise.all([
    getCategories("showcase"),
    getCategories("shop"),
  ]);
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();

  const result = await getCatalog({
    context: "showcase",
    category: category.slug,
    sort: "name",
    perPage: "48",
    ...(page ? { page } : {}),
  });

  const ancestors: typeof categories = [];
  let parent = categories.find((item) => item.id === category.parentId);
  const seen = new Set<string>();
  while (parent && !seen.has(parent.id)) {
    seen.add(parent.id);
    ancestors.unshift(parent);
    parent = categories.find((item) => item.id === parent?.parentId);
  }
  const children = categories.filter(
    (item) => item.parentId === category.id && item.productCount > 0,
  );
  const shopCategoryHref = shopCategories.some((item) => item.slug === category.slug)
    ? `/parduotuve?category=${category.slug}`
    : "/parduotuve";

  return (
    <div className="container-page pb-20 pt-6 md:pt-10">
      <Breadcrumbs
        items={[
          ...ancestors.map((item) => ({
            href: `/kategorijos/${item.slug}`,
            label: item.name,
          })),
          { label: category.name },
        ]}
      />

      <header className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow text-caramel">Asortimentas</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-chocolate-900 sm:text-5xl">
            {category.name}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            {category.description ||
              "Šios kategorijos prekės pristatomos reprezentacinėje svetainės dalyje. Kainos ir užsakymas internetu — elektroninėje parduotuvėje."}
          </p>
        </div>
        <Link href={shopCategoryHref} className={btnPrimary}>
          Pirk internetu
        </Link>
      </header>

      {children.length > 0 ? (
        <div className="mt-8 flex flex-wrap gap-2">
          {children.map((child) => (
            <Link
              key={child.id}
              href={`/kategorijos/${child.slug}`}
              className="rounded-full border border-chocolate-800/15 bg-white px-4 py-2 text-xs font-semibold text-chocolate-700 transition hover:border-caramel"
            >
              {child.name}
              <span className="ml-1.5 text-[10px] opacity-60">{child.productCount}</span>
            </Link>
          ))}
        </div>
      ) : null}

      {result.items.length > 0 ? (
        <>
          <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
            {result.items.map((product) => (
              <ShowcaseProductCard key={product.id} product={product} />
            ))}
          </div>

          {result.pageCount > 1 ? (
            <nav
              aria-label="Puslapių navigacija"
              className="mt-12 flex items-center justify-center gap-2"
            >
              {result.page > 1 ? (
                <Link
                  href={`/kategorijos/${category.slug}${buildQuery({}, { page: String(result.page - 1) })}`}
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
                  href={`/kategorijos/${category.slug}${buildQuery({}, { page: String(result.page + 1) })}`}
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
            Šioje kategorijoje prekių kol kas nėra
          </p>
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

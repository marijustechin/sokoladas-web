import type { Metadata } from "next";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/navigation";
import { MailIcon, MapPinIcon, PhoneIcon } from "@/components/icons";
import { getPage, getStores } from "@/lib/content";
import { btnSecondary } from "@/lib/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return { title: "Puslapis nerastas" };
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || undefined,
  };
}

export default async function CmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [page, stores] = await Promise.all([getPage(slug), getStores()]);
  if (!page) notFound();

  return (
    <div className="container-page pb-20 pt-6 md:pt-10">
      <Breadcrumbs items={[{ label: page.title }]} />

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
        <article>
          <p className="eyebrow text-caramel">Šokolado meistrai</p>
          <h1 className="mt-2 max-w-2xl text-4xl font-semibold tracking-tight text-chocolate-900 sm:text-5xl">
            {page.title}
          </h1>
          <div className="cms-content mt-8 max-w-3xl">
            <ReactMarkdown>{page.body}</ReactMarkdown>
          </div>
        </article>

        <aside className="space-y-5 lg:sticky lg:top-28">
          <div className="rounded-2xl border border-chocolate-800/10 bg-white p-6">
            <h2 className="text-sm font-semibold text-chocolate-900">Reikia pagalbos?</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Mielai atsakysime į klausimus apie gaminius, užsakymus ar dovanas.
            </p>
            <div className="mt-4 space-y-2 text-sm text-chocolate-700">
              <a href="mailto:info@sokoladomeistrai.lt" className="flex items-center gap-2">
                <MailIcon className="h-4 w-4 text-caramel" />
                info@sokoladomeistrai.lt
              </a>
              <a href="tel:+37061281837" className="flex items-center gap-2">
                <PhoneIcon className="h-4 w-4 text-caramel" />
                +370 612 81837
              </a>
            </div>
            <Link href="/kontaktai" className={`${btnSecondary} mt-4 w-full`}>
              Kontaktai
            </Link>
          </div>

          {stores.length > 0 ? (
            <div className="rounded-2xl bg-cream/50 p-6">
              <h2 className="text-sm font-semibold text-chocolate-900">Parduotuvės</h2>
              <ul className="mt-3 space-y-3 text-sm text-chocolate-700">
                {stores.map((store) => (
                  <li key={store.id} className="flex gap-2.5">
                    <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-caramel" />
                    <span>
                      {store.city}, {store.address}
                      <span className="block text-[11px] text-muted">{store.openingHours}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/navigation";
import { MapPinIcon, PhoneIcon, ClockIcon } from "@/components/icons";
import { getStores } from "@/lib/content";

export const metadata: Metadata = {
  title: "Parduotuvės",
  description:
    "„Šokolado meistrų“ parduotuvės Vilniuje ir Kaune: adresai, darbo laikas ir atsiėmimo galimybė.",
};

export default async function StoresPage() {
  const stores = await getStores();

  return (
    <div className="container-page pb-20 pt-6 md:pt-10">
      <Breadcrumbs items={[{ label: "Parduotuvės" }]} />
      <header className="mt-6 max-w-2xl">
        <p className="eyebrow text-caramel">Kur mus rasti</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-chocolate-900 sm:text-5xl">
          Parduotuvės
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          Užeikite paragauti, pasikonsultuoti dėl individualaus užsakymo arba
          atsiimti internetu įsigytos dovanos.
        </p>
      </header>

      {stores.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-chocolate-800/20 bg-cream/30 px-6 py-12 text-center text-sm text-muted">
          Parduotuvių informacija ruošiama.
        </p>
      ) : (
        <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <article
              key={store.id}
              className="flex flex-col rounded-2xl border border-chocolate-800/10 bg-white p-6"
            >
              <p className="eyebrow text-caramel">{store.city}</p>
              <h2 className="mt-2 text-xl font-semibold text-chocolate-900">{store.name}</h2>
              <p className="mt-3 flex items-start gap-2 text-sm text-chocolate-700">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-caramel" />
                {store.address}
              </p>
              {store.openingHours ? (
                <p className="mt-2 flex items-start gap-2 text-xs text-muted">
                  <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-caramel" />
                  {store.openingHours}
                </p>
              ) : null}
              {store.phone ? (
                <a
                  href={`tel:${store.phone.replace(/\s/g, "")}`}
                  className="mt-2 flex items-center gap-2 text-xs text-muted transition hover:text-chocolate-800"
                >
                  <PhoneIcon className="h-4 w-4 text-caramel" />
                  {store.phone}
                </a>
              ) : null}
              {store.mapUrl ? (
                <a
                  href={store.mapUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="mt-5 inline-flex w-fit rounded-full border border-chocolate-800/20 px-4 py-2 text-xs font-semibold text-chocolate-800 transition hover:border-caramel"
                >
                  Rodyti žemėlapyje ↗
                </a>
              ) : null}
            </article>
          ))}
        </div>
      )}

      <p className="mt-8 text-[11px] leading-relaxed text-muted">
        Demonstracinėje versijoje adresai ir darbo laikas paimti iš viešos
        informacijos. Prieš publikavimą juos patvirtins savininkė.
      </p>
    </div>
  );
}

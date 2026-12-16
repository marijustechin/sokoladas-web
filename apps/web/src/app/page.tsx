import Link from "next/link";
import type { Metadata } from "next";
import { ShowcaseProductCard } from "@/components/ShowcaseProductCard";
import { SectionHeading } from "@/components/navigation";
import { ArrowRightIcon, MapPinIcon } from "@/components/icons";
import { apiServer } from "@/lib/api";
import { getCategories, getSettings, getStores } from "@/lib/content";
import type { ProductCardData } from "@/lib/types";
import { btnPrimary, btnSecondary } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Rankų darbo šokoladas ir dovanos iš Vilniaus",
  description:
    "Šokolado meistrai — rankų darbo šokoladas, triufeliai, dovanų rinkiniai, tortai ir individualūs užsakymai. Atraskite dovaną, kuri pasakoja istoriją.",
};

async function getHomeProducts(): Promise<{
  featured: ProductCardData[];
  news: ProductCardData[];
}> {
  const [featured, news] = await Promise.allSettled([
    apiServer<ProductCardData[]>("/catalog/featured?context=showcase"),
    apiServer<ProductCardData[]>("/catalog/news?context=showcase"),
  ]);
  return {
    featured: featured.status === "fulfilled" ? featured.value.slice(0, 4) : [],
    news: news.status === "fulfilled" ? news.value.slice(0, 3) : [],
  };
}

export default async function HomePage() {
  const [settings, categories, stores, products] = await Promise.all([
    getSettings(),
    getCategories("showcase"),
    getStores(),
    getHomeProducts(),
  ]);

  const featured = products.featured;
  const news = products.news;
  const showcaseCategories = categories.filter((category) => category.directProductCount > 0);
  const firstCategoryHref = showcaseCategories[0]
    ? `/kategorijos/${showcaseCategories[0].slug}`
    : "/parduotuve";

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-cream/70 via-paper to-paper">
        <div className="container-page grid items-center gap-10 py-10 md:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
          <div className="animate-fade-up">
            <p className="eyebrow flex items-center gap-2.5 text-caramel">
              <span className="h-px w-8 bg-caramel" aria-hidden />
              Vilnius · rankų darbas
            </p>
            <h1 className="display-title mt-5 max-w-[13ch] text-[clamp(2.7rem,6.6vw,5.3rem)] text-chocolate-900">
              {settings.heroTitle}
            </h1>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-muted sm:text-base">
              {settings.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={firstCategoryHref} className={btnPrimary}>
                Atrasti prekes
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/individualus-uzsakymai" className={btnSecondary}>
                Individualus užsakymas
              </Link>
            </div>
            <ul className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-chocolate-800/10 pt-5 text-[11px] font-medium uppercase tracking-[0.12em] text-chocolate-700/70">
              <li>Mažos partijos</li>
              <li>Atrinkta kakava</li>
              <li>Rankų darbas</li>
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative overflow-hidden rounded-[2rem] bg-cream shadow-lift">
              <div className="aspect-[4/5] w-full">
                <img
                  src="/images/hero-1600.webp"
                  srcSet="/images/hero-800.webp 800w, /images/hero-1600.webp 1600w"
                  sizes="(max-width: 1024px) 92vw, 46vw"
                  alt="Rankomis laužytas tamsaus šokolado lūženis ant kremo spalvos paviršiaus"
                  width={1600}
                  height={2400}
                  className="h-full w-full object-cover"
                  fetchPriority="high"
                />
              </div>
              <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-paper/90 px-4 py-3 backdrop-blur-md sm:inset-x-6 sm:bottom-6 sm:px-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-caramel">
                  Meistro užrašai
                </p>
                <p className="mt-1 text-sm font-medium text-chocolate-900">
                  Šokoladas, kuris lūžta. Dovana, kuri lieka.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="border-y border-chocolate-800/10 bg-chocolate-800 text-cream">
        <div className="container-page flex flex-wrap items-center justify-center gap-x-8 gap-y-2 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/75 sm:justify-between">
          <span>Tamsus ir pieno šokoladas</span>
          <span aria-hidden className="hidden text-caramel sm:inline">✦</span>
          <span>Temperuojama rankomis</span>
          <span aria-hidden className="hidden text-caramel sm:inline">✦</span>
          <span>Dovanos verslui ir šeimai</span>
          <span aria-hidden className="hidden text-caramel sm:inline">✦</span>
          <span>Atsiėmimas parduotuvėse</span>
        </div>
      </div>

      {featured.length > 0 ? (
        <section className="container-page py-16 md:py-20">
          <SectionHeading
            eyebrow="Meistro pasirinkimas"
            title="Prekės, kurioms verta skirti laiko"
            description="Kiekviena partija — nedidelė. Kiekvienas skonis — sąmoningai parinktas."
            href={firstCategoryHref}
            linkLabel="Daugiau"
          />
          <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
            {featured.map((product) => (
              <ShowcaseProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="bg-cream/55 py-16 md:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Asortimentas"
            title="Nuo plytelės iki šventinio torto"
            description="Pasirinkite pagal progą arba tiesiog pagal tai, ko šiandien norisi."
            href="/parduotuve"
            linkLabel="El. parduotuvė"
          />
          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {showcaseCategories.map((category, index) => (
              <Link
                key={category.id}
                href={`/kategorijos/${category.slug}`}
                className="group relative flex min-h-52 flex-col justify-between overflow-hidden rounded-2xl border border-chocolate-800/10 bg-paper p-6 transition hover:-translate-y-1 hover:border-caramel/40 hover:shadow-lift"
              >
                <span className="text-[11px] font-semibold tracking-[0.2em] text-caramel">
                  0{index + 1}
                </span>
                <div>
                  <p className="text-xl font-semibold tracking-tight text-chocolate-900">
                    {category.name}
                  </p>
                  <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted">
                    {category.description}
                  </p>
                  <p className="mt-5 flex items-center justify-between text-xs font-semibold text-chocolate-700">
                    <span>
                      {category.productCount}{" "}
                      {category.productCount === 1 ? "prekė" : "prekės"}
                    </span>
                    <span
                      aria-hidden
                      className="transition-transform group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-20">
        <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
          {news[0] ? (
            <Link
              href={`/gaminiai/${news[0].slug}`}
              className="group relative min-h-[420px] overflow-hidden rounded-3xl bg-chocolate-900"
            >
              {news[0].primaryImage ? (
                <img
                  src={news[0].primaryImage.path}
                  alt={news[0].primaryImage.alt || news[0].name}
                  className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-105"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-chocolate-950/85 via-chocolate-950/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7 text-cream sm:p-9">
                <span className="rounded-full bg-caramel px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-chocolate-950">
                  Naujiena
                </span>
                <h2 className="mt-4 max-w-md text-3xl font-semibold tracking-tight sm:text-4xl">
                  {news[0].name}
                </h2>
              </div>
            </Link>
          ) : null}

          <div className="grid gap-4">
            <div className="relative overflow-hidden rounded-3xl bg-chocolate-800 p-7 text-cream sm:p-8">
              <p className="eyebrow text-caramel">Verslui</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight">
                Dovanos, kurias partneriai atsimins
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-cream/70">
                Su logotipu, individualiu sveikinimu ir jūsų biudžetui pritaikytu
                turiniu. Pateiksime pasiūlymą per 2 darbo dienas.
              </p>
              <Link
                href="/verslo-dovanos"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-cream px-5 py-2.5 text-xs font-semibold text-chocolate-800 transition hover:bg-white"
              >
                Užklausti dovanų <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
            <Link
              href="/individualus-uzsakymai"
              className="group relative overflow-hidden rounded-3xl border border-chocolate-800/10 bg-cream/70 p-7 sm:p-8"
            >
              <p className="eyebrow text-caramel">Pagal jūsų idėją</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-chocolate-900">
                Tortas, kurio dar niekas nekepė
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Papasakokite apie progą, skonius ir žmonių skaičių — suderinsime
                dizainą, kainą ir datą.
              </p>
              <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-chocolate-800">
                Pildyti užklausą <span aria-hidden className="transition group-hover:translate-x-1">→</span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {news.length > 1 ? (
        <section className="container-page pb-16 md:pb-20">
          <SectionHeading
            eyebrow="Naujienos"
            title="Ką ką tik išėmėme iš temperavimo"
            href={firstCategoryHref}
            linkLabel="Daugiau"
          />
          <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
            {news.slice(1, 4).map((product) => (
              <ShowcaseProductCard key={product.id} product={product} />
            ))}
            <Link
              href={firstCategoryHref}
              className="flex min-h-full flex-col justify-between rounded-2xl border border-dashed border-chocolate-800/20 bg-transparent p-6 transition hover:border-caramel hover:bg-cream/40"
            >
              <p className="eyebrow text-caramel">Visas sąrašas</p>
              <div>
                <p className="text-xl font-semibold tracking-tight text-chocolate-900">
                  Daugiau naujienų ir sezoninių prekių
                </p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-chocolate-700">
                  Daugiau prekių <ArrowRightIcon className="h-4 w-4" />
                </span>
              </div>
            </Link>
          </div>
        </section>
      ) : null}

      <section className="overflow-hidden bg-chocolate-900 text-cream">
        <div className="container-page grid items-center gap-0 lg:grid-cols-2">
          <div className="order-2 py-12 lg:order-1 lg:py-20 lg:pr-16">
            <p className="eyebrow text-caramel">Mūsų dirbtuvė</p>
            <h2 className="mt-4 max-w-lg text-3xl font-semibold tracking-tight sm:text-5xl">
              Šokoladas gimsta iš kantrybės, o ne iš skubos
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-cream/70 sm:text-base">
              Violetos Počobut įkurti „Šokolado meistrai“ augo iš meilės
              konditerijai ir noro, kad paprasta plytelė būtų daugiau nei
              saldumynas. Šiandien kiekvieną gaminį vis dar lydi rankų darbas:
              nuo temperavimo iki paskutinio kaspino.
            </p>
            <ul className="mt-8 grid gap-4 text-sm text-cream/80 sm:grid-cols-3">
              {[
                ["01", "Atrinkti skoniai"],
                ["02", "Mažos partijos"],
                ["03", "Sąžininga kaina"],
              ].map(([number, label]) => (
                <li key={number} className="border-t border-cream/15 pt-3">
                  <span className="block text-[11px] font-semibold tracking-[0.18em] text-caramel">
                    {number}
                  </span>
                  <span className="mt-1 block">{label}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/apie-mus"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-cream underline decoration-caramel decoration-2 underline-offset-8"
            >
              Daugiau apie mus <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
          <div className="relative order-1 -mx-5 h-72 sm:h-96 lg:order-2 lg:mx-0 lg:h-[640px]">
            <img
              src="/images/story-1600.webp"
              srcSet="/images/story-800.webp 800w, /images/story-1600.webp 1600w"
              sizes="(max-width: 1024px) 100vw, 50vw"
              alt="Šokoladinis tortas ir triufeliai ant šokolado fono"
              width={1600}
              height={611}
              loading="lazy"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-chocolate-900/40 to-transparent" />
          </div>
        </div>
      </section>

      {stores.length > 0 ? (
        <section className="container-page py-16 md:py-20">
          <SectionHeading
            eyebrow="Parduotuvės"
            title="Užeikite prieiti arčiau"
            description="Paragauti, pasikonsultuoti arba atsiimti internetu užsakytą dovaną."
            href="/parduotuves"
            linkLabel="Visos parduotuvės"
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stores.slice(0, 3).map((store) => (
              <div
                key={store.id}
                className="rounded-2xl border border-chocolate-800/10 bg-white/70 p-6"
              >
                <p className="eyebrow text-caramel">{store.city}</p>
                <h3 className="mt-2 text-lg font-semibold text-chocolate-900">
                  {store.name}
                </h3>
                <p className="mt-2 flex items-start gap-2 text-sm text-muted">
                  <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-caramel" />
                  {store.address}
                </p>
                <p className="mt-1.5 text-xs text-muted">{store.openingHours}</p>
                {store.mapUrl ? (
                  <a
                    href={store.mapUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-4 inline-flex text-xs font-semibold text-chocolate-700 underline underline-offset-4"
                  >
                    Rodyti žemėlapyje
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}

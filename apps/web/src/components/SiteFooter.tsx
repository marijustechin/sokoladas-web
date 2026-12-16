import Link from "next/link";
import type { CategorySummary, SiteSettingsData, StoreData } from "@/lib/types";
import { Logo } from "./Logo";
import {
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "./icons";

export function SiteFooter({
  settings,
  stores,
  demoMode,
  showcaseCategories,
  shopCategories,
}: {
  settings: SiteSettingsData;
  stores: StoreData[];
  demoMode: boolean;
  showcaseCategories: CategorySummary[];
  shopCategories: CategorySummary[];
}) {
  const showcaseLinks = showcaseCategories.filter(
    (category) => category.directProductCount > 0,
  );
  const shopLinks = shopCategories.filter(
    (category) => category.directProductCount > 0 && category.depth === 0,
  );

  return (
    <footer className="mt-24 bg-chocolate-900 text-cream/80">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo tone="cream" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream/65">
            Rankų darbo šokoladas, konditerija ir dovanos, kuriose kiekviena
            detalė turi prasmę.
          </p>
          <div className="mt-5 flex gap-2">
            {settings.instagramUrl ? (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 transition hover:border-caramel hover:text-cream"
                aria-label="Instagram"
              >
                <InstagramIcon className="h-4.5 w-4.5" />
              </a>
            ) : null}
            {settings.facebookUrl ? (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-cream/20 transition hover:border-caramel hover:text-cream"
                aria-label="Facebook"
              >
                <FacebookIcon className="h-4.5 w-4.5" />
              </a>
            ) : null}
          </div>
        </div>

        <nav aria-label="Asortimentas">
          <h2 className="eyebrow text-caramel">Asortimentas</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {showcaseLinks.map((category) => (
              <li key={category.id}>
                <Link href={`/kategorijos/${category.slug}`} className="transition hover:text-cream">
                  {category.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/parduotuve" className="font-semibold text-cream transition hover:text-caramel">
                El. parduotuvė
              </Link>
            </li>
            {shopLinks.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/parduotuve?category=${category.slug}`}
                  className="transition hover:text-cream"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Informacija">
          <h2 className="eyebrow text-caramel">Informacija</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              ["/apie-mus", "Apie mus"],
              ["/individualus-uzsakymai", "Individualūs užsakymai"],
              ["/verslo-dovanos", "Verslo dovanos"],
              ["/pristatymas-ir-atsiemimas", "Pristatymas ir atsiėmimas"],
              ["/grazinimas", "Grąžinimas"],
              ["/privatumas", "Privatumas"],
              ["/slapukai", "Slapukai"],
              ["/dazni-klausimai", "Dažni klausimai"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="transition hover:text-cream">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="eyebrow text-caramel">Kontaktai</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {settings.contactPhone ? (
              <li>
                <a
                  href={`tel:${settings.contactPhone.replace(/\s/g, "")}`}
                  className="flex items-center gap-2.5 transition hover:text-cream"
                >
                  <PhoneIcon className="h-4 w-4 text-caramel" />
                  {settings.contactPhone}
                </a>
              </li>
            ) : null}
            <li>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="flex items-center gap-2.5 transition hover:text-cream"
              >
                <MailIcon className="h-4 w-4 text-caramel" />
                {settings.contactEmail}
              </a>
            </li>
            {stores.slice(0, 2).map((store) => (
              <li key={store.id} className="flex gap-2.5">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-caramel" />
                <span>
                  {store.city}, {store.address}
                </span>
              </li>
            ))}
            <li>
              <Link href="/parduotuves" className="underline underline-offset-4 hover:text-cream">
                Visos parduotuvės
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-page flex flex-col gap-3 py-5 text-[11px] text-cream/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Šokolado meistrai. Visos teisės saugomos.
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Mokėjimai ir užsakymų vykdymas demonstraciniai</span>
            <span aria-hidden>·</span>
            <Link href="/privatumas" className="hover:text-cream">
              Privatumo politika
            </Link>
          </p>
        </div>
        {demoMode ? (
          <div className="border-t border-cream/10 bg-chocolate-950/40">
            <p className="container-page py-2.5 text-[11px] leading-relaxed text-cream/45">
              Demonstracinė aplinka. Prekės, kainos, sudėtis ir nuotraukos yra
              iliustraciniai bei nepatvirtinti — tai nėra realus prekybos
              pasiūlymas. Užsakymai ir mokėjimai nevykdomi.
            </p>
          </div>
        ) : null}
      </div>
    </footer>
  );
}

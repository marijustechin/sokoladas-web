"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_LINKS } from "@/lib/constants";
import type { SessionUser, SiteSettingsData } from "@/lib/types";
import { useCart } from "./CartProvider";
import { Logo } from "./Logo";
import {
  BagIcon,
  CloseIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from "./icons";

export function SiteHeader({
  user,
  settings,
  demoMode,
}: {
  user: SessionUser | null;
  settings: SiteSettingsData;
  demoMode: boolean;
}) {
  const pathname = usePathname();
  const { count, hydrated } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <div className="bg-chocolate-900 text-cream">
        <div className="container-page flex min-h-9 flex-wrap items-center justify-center gap-x-3 gap-y-1 py-1.5 text-center text-[11px] tracking-wide text-cream/80 sm:justify-between">
          <p className="max-w-xl">
            {settings.announcement ||
              "Rankų darbo šokoladas ir dovanos iš Vilniaus."}
          </p>
          <p className="flex items-center gap-2">
            {demoMode ? (
              <span className="rounded-full bg-caramel px-2 py-0.5 text-[10px] font-bold tracking-[0.16em] text-chocolate-950">
                DEMO
              </span>
            ) : null}
            <Link href="/pristatymas-ir-atsiemimas" className="hover:text-cream">
              Pristatymas ir atsiėmimas
            </Link>
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-chocolate-800/10 bg-paper/92 backdrop-blur-md">
        <div className="container-page flex h-16 items-center justify-between gap-4 md:h-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-chocolate-800 transition hover:bg-chocolate-800/5 lg:hidden"
              aria-label="Atidaryti meniu"
              aria-expanded={menuOpen}
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            <Logo />
          </div>

          <nav aria-label="Pagrindinė navigacija" className="hidden lg:block">
            <ul className="flex items-center gap-7">
              {NAV_LINKS.map((link) => {
                const path = link.href.split("?")[0];
                const active =
                  !link.href.includes("?") &&
                  (pathname === path || (path !== "/" && pathname.startsWith(`${path}/`)));
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={`text-[13px] font-medium transition hover:text-chocolate-800 ${
                        active
                          ? "text-chocolate-800 underline decoration-caramel decoration-2 underline-offset-8"
                          : "text-chocolate-700/85"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-chocolate-800 transition hover:bg-chocolate-800/5"
              aria-label="Ieškoti gaminių"
              aria-expanded={searchOpen}
            >
              <SearchIcon className="h-5 w-5" />
            </button>
            <Link
              href="/paskyra"
              className="inline-flex h-10 items-center gap-2 rounded-full px-2 text-chocolate-800 transition hover:bg-chocolate-800/5 sm:px-3"
              aria-label="Pirkėjo paskyra"
            >
              <UserIcon className="h-5 w-5" />
              <span className="hidden max-w-24 truncate text-xs font-medium xl:inline">
                {user ? user.name.split(" ")[0] : "Paskyra"}
              </span>
            </Link>
            <Link
              href="/krepselis"
              className="relative inline-flex h-10 items-center gap-2 rounded-full px-2 text-chocolate-800 transition hover:bg-chocolate-800/5 sm:px-3"
              aria-label={
                hydrated && count > 0 ? `Krepšelis, ${count} prekės` : "Krepšelis"
              }
            >
              <BagIcon className="h-5 w-5" />
              <span className="hidden text-xs font-medium sm:inline">Krepšelis</span>
              {hydrated && count > 0 ? (
                <span className="absolute -top-0.5 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-caramel px-1 text-[10px] font-bold text-chocolate-950">
                  {count}
                </span>
              ) : null}
            </Link>
          </div>
        </div>

        {searchOpen ? (
          <div className="border-t border-chocolate-800/10 bg-paper">
            <form
              action="/parduotuve"
              method="get"
              role="search"
              onSubmit={() => setSearchOpen(false)}
              className="container-page flex items-center gap-3 py-4"
            >
              <label htmlFor="header-search" className="sr-only">
                Gaminio paieška
              </label>
              <SearchIcon className="h-5 w-5 shrink-0 text-muted" />
              <input
                id="header-search"
                name="q"
                type="search"
                placeholder="Ko ieškote? Pavyzdžiui, triufeliai ar dovana"
                className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-muted/60"
              />
              <button
                type="submit"
                className="rounded-full bg-chocolate-800 px-5 py-2 text-xs font-semibold text-cream transition hover:bg-chocolate-900"
              >
                Ieškoti
              </button>
            </form>
          </div>
        ) : null}
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Meniu">
          <button
            type="button"
            className="absolute inset-0 bg-chocolate-950/45 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
            aria-label="Uždaryti meniu"
          />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-paper shadow-2xl animate-fade-up">
            <div className="flex items-center justify-between border-b border-chocolate-800/10 px-5 py-4">
              <Logo />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-chocolate-800 transition hover:bg-chocolate-800/5"
                aria-label="Uždaryti meniu"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-6" aria-label="Mobili navigacija">
              <ul className="space-y-1">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex items-center justify-between rounded-xl px-3 py-3.5 text-lg font-medium text-chocolate-800 transition hover:bg-chocolate-800/5"
                    >
                      {link.label}
                      <span aria-hidden className="text-caramel">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="my-6 hairline" />
              <ul className="space-y-1 text-sm">
                {[
                  ["/paskyra", user ? "Mano paskyra" : "Prisijungti"],
                  ["/krepselis", "Krepšelis"],
                  ["/kontaktai", "Kontaktai"],
                  ["/dazni-klausimai", "Dažni klausimai"],
                ].map(([href, label]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="block rounded-lg px-3 py-2.5 text-chocolate-700 transition hover:bg-chocolate-800/5"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="border-t border-chocolate-800/10 px-5 py-4 text-xs text-muted">
              {settings.contactEmail}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

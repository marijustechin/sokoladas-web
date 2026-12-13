"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { SessionUser } from "@/lib/types";
import { LogoutButton } from "@/components/LogoutButton";
import { Logo } from "@/components/Logo";
import { CloseIcon, MenuIcon } from "@/components/icons";

const LINKS = [
  { href: "/admin", label: "Apžvalga", exact: true },
  { href: "/admin/uzsakymai", label: "Užsakymai" },
  { href: "/admin/produktai", label: "Produktai" },
  { href: "/admin/kategorijos", label: "Kategorijos" },
  { href: "/admin/uzklausos", label: "Užklausos" },
  { href: "/admin/puslapiai", label: "Puslapiai" },
  { href: "/admin/parduotuves", label: "Parduotuvės" },
  { href: "/admin/nustatymai", label: "Nustatymai" },
];

export function AdminShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    ...LINKS,
    ...(user.role === "ADMIN"
      ? [{ href: "/admin/darbuotojai", label: "Darbuotojai" }]
      : []),
  ];

  const nav = (
    <nav aria-label="Administravimo navigacija" className="flex flex-col gap-1">
      {links.map((link) => {
        const active =
          "exact" in link && link.exact
            ? pathname === link.href
            : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-chocolate-800 text-cream"
                : "text-chocolate-700 hover:bg-chocolate-800/5"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#f4ece3]">
      <div className="lg:grid lg:grid-cols-[240px_1fr]">
        <aside className="hidden border-r border-chocolate-800/10 bg-paper px-4 py-6 lg:flex lg:min-h-screen lg:flex-col">
          <div className="px-2">
            <Logo />
            <p className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-caramel">
              Valdymo aplinka
              <span className="rounded bg-caramel/20 px-1 py-0.5 text-[8px] text-chocolate-700">
                DEMO
              </span>
            </p>
          </div>
          <div className="mt-7 flex-1">{nav}</div>
          <div className="mt-6 border-t border-chocolate-800/10 pt-4">
            <p className="truncate px-3 text-xs font-semibold text-chocolate-800">{user.name}</p>
            <p className="mt-0.5 truncate px-3 text-[11px] text-muted">{user.email}</p>
            <div className="mt-3 flex items-center justify-between px-3">
              <Link href="/" className="text-[11px] text-muted underline underline-offset-4">
                Į svetainę
              </Link>
              <LogoutButton className="text-[11px] text-muted underline underline-offset-4" />
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-chocolate-800/10 bg-paper/95 px-4 backdrop-blur lg:hidden">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-chocolate-800 hover:bg-chocolate-800/5"
              aria-label="Atidaryti administravimo meniu"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-chocolate-900">
              Administravimas <span className="text-[9px] text-caramel">DEMO</span>
            </span>
            <span className="w-9" />
          </header>
          <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Administravimo meniu">
          <button
            type="button"
            className="absolute inset-0 bg-chocolate-950/50"
            onClick={() => setOpen(false)}
            aria-label="Uždaryti meniu"
          />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col bg-paper p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-chocolate-800 hover:bg-chocolate-800/5"
                aria-label="Uždaryti meniu"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-6 flex-1">{nav}</div>
            <div className="border-t border-chocolate-800/10 pt-4">
              <p className="truncate text-xs font-semibold text-chocolate-800">{user.name}</p>
              <div className="mt-2 flex items-center justify-between">
                <Link href="/" className="text-[11px] text-muted underline underline-offset-4">
                  Į svetainę
                </Link>
                <LogoutButton className="text-[11px] text-muted underline underline-offset-4" />
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

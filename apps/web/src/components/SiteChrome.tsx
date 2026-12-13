"use client";

import { usePathname } from "next/navigation";

/**
 * Viešos svetainės apvalkalas. Administravimo maršrutai turi savo atskirą
 * išdėstymą, todėl viešas header/footer jiems nerodomi.
 */
export function SiteChrome({
  header,
  footer,
  cookieNotice,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  cookieNotice: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      <a
        href="#turinys"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-chocolate-800 focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-cream"
      >
        Pereiti prie turinio
      </a>
      {header}
      <main id="turinys" className="flex-1">
        {children}
      </main>
      {footer}
      {cookieNotice}
    </>
  );
}

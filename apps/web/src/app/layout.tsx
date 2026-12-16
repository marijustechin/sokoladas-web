import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { CookieConsent } from "@/components/CookieConsent";
import { SiteChrome } from "@/components/SiteChrome";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getServerUser } from "@/lib/auth";
import { DEMO_MODE, SITE_NAME } from "@/lib/constants";
import { getCategories, getSettings, getStores } from "@/lib/content";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_NAME} — rankų darbo šokoladas ir dovanos`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Rankų darbo šokoladas, triufeliai, dovanų rinkiniai ir konditerija iš Vilniaus. Individualūs užsakymai ir verslo dovanos.",
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    locale: "lt_LT",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — rankų darbo šokoladas ir dovanos`,
    description:
      "Rankų darbo šokoladas, triufeliai, dovanų rinkiniai ir konditerija iš Vilniaus.",
    images: [{ url: "/images/story-1600.webp", width: 1600, height: 611 }],
  },
  ...(DEMO_MODE
    ? { robots: { index: false, follow: false, nocache: true } }
    : { robots: { index: true, follow: true } }),
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [settings, stores, user, showcaseCategories, shopCategories] = await Promise.all([
    getSettings(),
    getStores(),
    getServerUser(),
    getCategories("showcase"),
    getCategories("shop"),
  ]);

  return (
    <html lang="lt">
      <body className="flex min-h-screen flex-col">
        <CartProvider>
          <SiteChrome
            header={
              <SiteHeader
                user={user}
                settings={settings}
                demoMode={DEMO_MODE}
                categories={showcaseCategories}
              />
            }
            footer={
              <SiteFooter
                settings={settings}
                stores={stores}
                demoMode={DEMO_MODE}
                showcaseCategories={showcaseCategories}
                shopCategories={shopCategories}
              />
            }
            cookieNotice={<CookieConsent />}
          >
            {children}
          </SiteChrome>
        </CartProvider>
      </body>
    </html>
  );
}

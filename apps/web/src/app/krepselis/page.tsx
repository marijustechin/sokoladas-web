import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { Breadcrumbs } from "@/components/navigation";

export const metadata: Metadata = {
  title: "Krepšelis",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <div className="container-page pb-20 pt-6 md:pt-10">
      <Breadcrumbs items={[{ label: "Krepšelis" }]} />
      <header className="mt-6 mb-8 max-w-2xl">
        <p className="eyebrow text-caramel">Jūsų pasirinkimas</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-chocolate-900 sm:text-5xl">
          Krepšelis
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Patikrinkime kiekius ir tęskime. Kainos galioja šiandien ir bus dar
          kartą perskaičiuotos patvirtinant užsakymą.
        </p>
      </header>
      <CartView />
    </div>
  );
}

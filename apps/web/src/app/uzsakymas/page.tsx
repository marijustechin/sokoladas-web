import type { Metadata } from "next";
import { CheckoutView } from "@/components/CheckoutView";
import { Breadcrumbs } from "@/components/navigation";

export const metadata: Metadata = {
  title: "Užsakymo patvirtinimas",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="container-page pb-20 pt-6 md:pt-10">
      <Breadcrumbs
        items={[{ href: "/krepselis", label: "Krepšelis" }, { label: "Užsakymas" }]}
      />
      <header className="mb-8 mt-6 max-w-2xl">
        <p className="eyebrow text-caramel">Beveik baigta</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-chocolate-900 sm:text-5xl">
          Užsakymo patvirtinimas
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Užpildykite kontaktus ir pasirinkite, kaip norite gauti užsakymą.
          Galutinę sumą matysite prieš patvirtindami.
        </p>
      </header>
      <CheckoutView />
    </div>
  );
}

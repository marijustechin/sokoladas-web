import type { Metadata } from "next";
import { InquiryForm } from "@/components/InquiryForm";
import { Breadcrumbs } from "@/components/navigation";

export const metadata: Metadata = {
  title: "Verslo dovanos ir korporatyviniai užsakymai",
  description:
    "Šokoladinės dovanos verslo partneriams ir darbuotojams: individualus turinys, logotipas, sveikinimai ir pristatymas.",
};

export default function BusinessGiftsPage() {
  return (
    <div className="pb-20">
      <div className="container-page pt-6 md:pt-10">
        <Breadcrumbs items={[{ label: "Verslo dovanos" }]} />
      </div>

      <section className="relative mt-6 overflow-hidden bg-chocolate-900 text-cream">
        <div className="absolute inset-0">
          <img
            src="/images/atelier-1400.webp"
            alt=""
            className="h-full w-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-chocolate-950 via-chocolate-950/85 to-chocolate-900/30" />
        </div>
        <div className="container-page relative py-14 sm:py-20">
          <p className="eyebrow text-caramel">Verslui</p>
          <h1 className="display-title mt-4 max-w-[16ch] text-[clamp(2.5rem,5.8vw,4.8rem)]">
            Dovana, kuri pasakoja apie jūsų įmonę
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-cream/70">
            Nuo kelių dėžučių partneriams iki šimtų dovanų komandai. Padėsime
            suderinti biudžetą, turinį, pakuotę ir pristatymo grafiką.
          </p>
          <div className="mt-8 grid max-w-2xl gap-4 text-sm sm:grid-cols-3">
            {[
              ["Logotipas", "Ant šokolado ar pakuotės"],
              ["Sveikinimas", "Individualus tekstas"],
              ["Logistika", "Pristatymas į biurus"],
            ].map(([title, text]) => (
              <div key={title} className="border-t border-cream/20 pt-3">
                <p className="font-semibold text-cream">{title}</p>
                <p className="mt-0.5 text-xs text-cream/55">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page mt-12 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <InquiryForm type="BUSINESS_GIFT" />
        <aside className="space-y-4 lg:sticky lg:top-28">
          <div className="rounded-2xl border border-chocolate-800/10 bg-cream/40 p-6">
            <h2 className="text-sm font-semibold text-chocolate-900">Kaip dirbame</h2>
            <ol className="mt-3 space-y-4">
              {[
                ["Užklausa", "Nurodykite kiekį, biudžetą, datą ir miestą."],
                ["Pasiūlymas", "Per 1–2 darbo dienas pateiksime variantus ir kainą."],
                ["Patvirtinimas", "Suderiname dizainą, tekstus ir pristatymo grafiką."],
                ["Įgyvendinimas", "Pagaminame, supakuojame ir pristatome."],
              ].map(([title, text], index) => (
                <li key={title} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-chocolate-800 text-[10px] font-bold text-cream">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-chocolate-900">{title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-2xl border border-chocolate-800/10 bg-white p-6">
            <h2 className="text-sm font-semibold text-chocolate-900">Ko reikės pasiūlymui</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              <li>• Dovanų kiekis ir biudžetas vienetui.</li>
              <li>• Pageidaujama pristatymo data ir miestas.</li>
              <li>• Ar reikia logotipo / individualaus sveikinimo.</li>
              <li>• Ar dovana skirta partneriams, ar darbuotojams.</li>
            </ul>
          </div>
          <p className="text-[11px] leading-relaxed text-muted">
            Demonstracinėje versijoje pasiūlymai nėra siunčiami automatiškai.
            Užklausos patenka į administravimo aplinką.
          </p>
        </aside>
      </section>
    </div>
  );
}

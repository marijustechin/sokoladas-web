import type { Metadata } from "next";
import Link from "next/link";
import { InquiryForm } from "@/components/InquiryForm";
import { Breadcrumbs } from "@/components/navigation";
import { MailIcon, PhoneIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Individualūs užsakymai — tortai ir šokolado gaminiai",
  description:
    "Užsisakykite individualų tortą ar šokolado gaminį: proga, skoniai, dizainas ir terminas suderinami asmeniškai.",
};

export default function CustomOrdersPage() {
  return (
    <div className="container-page pb-20 pt-6 md:pt-10">
      <Breadcrumbs items={[{ label: "Individualūs užsakymai" }]} />

      <section className="mt-6 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div>
          <p className="eyebrow text-caramel">Pagal jūsų idėją</p>
          <h1 className="display-title mt-3 max-w-[15ch] text-[clamp(2.5rem,5.6vw,4.6rem)] text-chocolate-900">
            Tortas, kurio dar niekas nekepė
          </h1>
          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted">
            Gimtadienis, vestuvės, krikštynos ar tiesiog noras nustebinti — mes
            mėgstame užduotis, kurių dar neturėjome. Papasakokite apie progą, o
            mes pasiūlysime skonį, dizainą ir realų terminą.
          </p>
          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs text-chocolate-700">
            <span>Individualus dizainas</span>
            <span className="text-caramel">·</span>
            <span>Suderintas kiekis</span>
            <span className="text-caramel">·</span>
            <span>Atsiėmimas arba pristatymas</span>
          </div>
        </div>
        <div className="overflow-hidden rounded-3xl bg-cream">
          <img
            src="/images/hero-800.webp"
            alt="Rankų darbo šokolado gaminiai"
            className="h-72 w-full object-cover sm:h-96 lg:h-[460px]"
          />
        </div>
      </section>

      <section className="mt-14 rounded-3xl bg-cream/55 p-6 sm:p-9">
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            ["01", "Papasakokite", "Užpildykite formą: proga, data, žmonių skaičius, skoniai ir idėjos."],
            ["02", "Suderiname", "Per 1–2 darbo dienas susisieksime ir patikslinsime kainą, dizainą bei terminą."],
            ["03", "Išsikepame", "Patvirtinus detales, gaminį paruošiame iki sutartos datos."],
          ].map(([number, title, text]) => (
            <div key={number}>
              <span className="text-[11px] font-bold tracking-[0.18em] text-caramel">{number}</span>
              <h2 className="mt-2 text-lg font-semibold text-chocolate-900">{title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <InquiryForm type="CUSTOM_ORDER" />
        <aside className="space-y-4 lg:sticky lg:top-28">
          <div className="rounded-2xl border border-chocolate-800/10 bg-cream/40 p-6">
            <h2 className="text-sm font-semibold text-chocolate-900">Ką verta nurodyti</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              <li>• Progą ir pageidaujamą datą.</li>
              <li>• Žmonių skaičių arba norimą kiekį.</li>
              <li>• Skonius, kuriuos mėgstate arba nenorite.</li>
              <li>• Alergijas ir mitybos apribojimus.</li>
              <li>• Dizaino nuorodą ar pavyzdį, jei turite.</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-chocolate-800/10 bg-white p-6">
            <h2 className="text-sm font-semibold text-chocolate-900">Nepavyksta užpildyti?</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Parašykite arba paskambinkite — padėsime suformuluoti užklausą.
            </p>
            <div className="mt-4 space-y-2 text-sm text-chocolate-700">
              <a href="mailto:uzsakymai@sokoladomeistrai.lt" className="flex items-center gap-2">
                <MailIcon className="h-4 w-4 text-caramel" />
                uzsakymai@sokoladomeistrai.lt
              </a>
              <a href="tel:+37069181928" className="flex items-center gap-2">
                <PhoneIcon className="h-4 w-4 text-caramel" />
                +370 691 81928
              </a>
            </div>
          </div>
          <Link
            href="/pristatymas-ir-atsiemimas"
            className="block text-xs font-semibold text-chocolate-700 underline underline-offset-4"
          >
            Pristatymo ir atsiėmimo sąlygos
          </Link>
        </aside>
      </div>
    </div>
  );
}

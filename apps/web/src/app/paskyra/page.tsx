import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import bwipjs from "bwip-js";
import { LogoutButton } from "@/components/LogoutButton";
import { StatusBadge } from "@/components/navigation";
import { ArrowRightIcon, SparkIcon } from "@/components/icons";
import { apiServer } from "@/lib/api";
import { requireCustomer } from "@/lib/auth";
import { formatDate, formatPrice } from "@/lib/format";
import type { OrderData } from "@/lib/types";
import { btnSecondary } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Mano paskyra",
  robots: { index: false, follow: false },
};

async function getMyOrders(): Promise<OrderData[]> {
  const cookie = (await cookies()).toString();
  try {
    return await apiServer<OrderData[]>("/orders/my", { cookie });
  } catch {
    return [];
  }
}

export default async function AccountPage() {
  const user = await requireCustomer();
  const orders = await getMyOrders();

  let barcodeSvg = "";
  if (user.loyaltyCardNumber) {
    try {
      barcodeSvg = bwipjs.toSVG({
        bcid: "code128",
        text: user.loyaltyCardNumber,
        scale: 3,
        height: 14,
        includetext: true,
        textxalign: "center",
        textsize: 10,
        backgroundcolor: "FFFFFF",
      });
    } catch {
      barcodeSvg = "";
    }
  }

  return (
    <div className="container-page pb-20 pt-8 md:pt-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-caramel">Pirkėjo paskyra</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-chocolate-900">
            Labas, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-2 text-sm text-muted">{user.email}</p>
        </div>
        <div className="flex items-center gap-4">
          {(user.role === "ADMIN" || user.role === "EDITOR") && (
            <Link
              href="/admin"
              className="text-xs font-semibold text-chocolate-800 underline underline-offset-4"
            >
              Administracija
            </Link>
          )}
          <LogoutButton />
        </div>
      </div>

      <div className="mt-9 grid gap-8 lg:grid-cols-[1.45fr_0.55fr] lg:items-start">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-chocolate-900">Užsakymai</h2>
            <Link
              href="/parduotuve"
              className="text-xs font-semibold text-chocolate-700 underline underline-offset-4"
            >
              Pirkti dar
            </Link>
          </div>
          {orders.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-chocolate-800/20 bg-cream/30 p-8 text-center">
              <p className="text-sm text-muted">
                Dar neturite užsakymų. Gražiausia dovana dar laukia.
              </p>
              <Link href="/parduotuve" className={`${btnSecondary} mt-4`}>
                Peržiūrėti asortimentą
              </Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-4">
              {orders.map((order) => (
                <li
                  key={order.id}
                  className="rounded-2xl border border-chocolate-800/10 bg-white p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-chocolate-900">
                        {order.number}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatDate(order.createdAt)} ·{" "}
                        {order.fulfillment === "PICKUP" ? "Atsiėmimas" : "Pristatymas"}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                  <ul className="mt-4 space-y-1.5 border-t border-chocolate-800/10 pt-3 text-xs text-chocolate-700">
                    {order.items.map((item) => (
                      <li
                        key={`${order.id}-${item.slug}-${item.variantId ?? item.variantName ?? ""}`}
                        className="flex justify-between gap-3"
                      >
                        <span>
                          {item.name}
                          {item.variantName ? ` (${item.variantName})` : ""} × {item.quantity}
                        </span>
                        <span>{formatPrice(item.lineTotalCents)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex items-center justify-between border-t border-chocolate-800/10 pt-3">
                    <span className="text-xs text-muted">
                      {order.paymentStatus === "PAID" ? "Apmokėtas" : "Neapmokėtas"}
                    </span>
                    <span className="text-sm font-semibold text-chocolate-800">
                      {formatPrice(order.totalCents)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="space-y-5">
          {user.loyaltyCardNumber ? (
            <div className="overflow-hidden rounded-3xl bg-chocolate-900 p-6 text-cream shadow-lift">
              <div className="flex items-center justify-between">
                <p className="eyebrow text-caramel">Lojalumo kortelė</p>
                <SparkIcon className="h-5 w-5 text-caramel" />
              </div>
              <p className="mt-3 text-lg font-semibold">{user.name}</p>
              <p className="text-xs tracking-[0.18em] text-cream/60">
                {user.loyaltyCardNumber}
              </p>
              {barcodeSvg ? (
                <div
                  className="mt-5 overflow-hidden rounded-xl bg-white p-2"
                  aria-label={`Brūkšninis kodas ${user.loyaltyCardNumber}`}
                  dangerouslySetInnerHTML={{ __html: barcodeSvg }}
                />
              ) : null}
              <p className="mt-4 text-[11px] leading-relaxed text-cream/55">
                Parodykite kortelę kasoje. Nuolaidos dydis ir kaupimo taisyklės
                derinamos su savininke — tai MVP prielaida.
              </p>
            </div>
          ) : null}

          <div className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
            <h2 className="text-sm font-semibold text-chocolate-900">Naudinga</h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              {[
                ["/individualus-uzsakymai", "Užsakyti individualų gaminį"],
                ["/verslo-dovanos", "Verslo dovanų užklausa"],
                ["/pristatymas-ir-atsiemimas", "Pristatymo sąlygos"],
                ["/dazni-klausimai", "Dažni klausimai"],
              ].map(([href, text]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group flex items-center justify-between gap-3 text-chocolate-700 transition hover:text-chocolate-900"
                  >
                    {text}
                    <ArrowRightIcon className="h-3.5 w-3.5 text-caramel transition group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

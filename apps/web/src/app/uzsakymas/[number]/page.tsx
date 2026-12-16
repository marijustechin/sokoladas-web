import type { Metadata } from "next";
import Link from "next/link";
import { DemoPayButton } from "@/components/DemoPayButton";
import { StatusBadge } from "@/components/navigation";
import { CheckIcon } from "@/components/icons";
import { apiServer, ApiError } from "@/lib/api";
import { ORDER_STATUS_LABELS, formatDateTime, formatPrice } from "@/lib/format";
import type { OrderData, OrderStatus } from "@/lib/types";
import { btnPrimary, btnSecondary } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Užsakymas",
  robots: { index: false, follow: false },
};

const TIMELINE: Array<{ statuses: OrderStatus[]; label: string }> = [
  { statuses: ["NEW"], label: "Gautas" },
  { statuses: ["PAID"], label: "Apmokėtas" },
  { statuses: ["PREPARING"], label: "Ruošiamas" },
  { statuses: ["READY_FOR_PICKUP", "SHIPPED"], label: "Paruoštas" },
  { statuses: ["COMPLETED"], label: "Užbaigtas" },
];

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { number } = await params;
  const { token } = await searchParams;

  let order: OrderData | null = null;
  let errorMessage = "";
  try {
    if (!token) throw new ApiError(401, "UNAUTHORIZED", "Trūksta nuorodos žetono");
    order = await apiServer<OrderData>(
      `/orders/${encodeURIComponent(number)}?token=${encodeURIComponent(token)}`,
    );
  } catch (error) {
    errorMessage =
      error instanceof ApiError
        ? error.message
        : "Nepavyko įkelti užsakymo. Patikrinkite nuorodą.";
  }

  if (!order) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p className="eyebrow text-caramel">Užsakymas</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-chocolate-900">
          Nuoroda į užsakymą netinkama
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{errorMessage}</p>
        <div className="mt-6 flex gap-3">
          <Link href="/paskyra" className={btnPrimary}>
            Mano paskyra
          </Link>
          <Link href="/kontaktai" className={btnSecondary}>
            Susisiekti
          </Link>
        </div>
      </div>
    );
  }

  const currentIndex = TIMELINE.findIndex((step) => step.statuses.includes(order.status));
  const cancelled = order.status === "CANCELLED";

  return (
    <div className="container-page pb-20 pt-8 md:pt-12">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-3xl border border-chocolate-800/10 bg-white p-6 shadow-sm sm:p-9">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
            <div>
              <p className="eyebrow text-caramel">Ačiū už užsakymą</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-chocolate-900 sm:text-4xl">
                Užsakymas {order.number}
              </h1>
              <p className="mt-2 text-sm text-muted">
                {formatDateTime(order.createdAt)} · {order.customerName}
              </p>
            </div>
            <StatusBadge status={order.status} />
          </div>

          {order.isDemo ? (
            <p className="mt-5 rounded-xl bg-cream/55 px-4 py-3 text-xs leading-relaxed text-chocolate-700">
              Tai demonstracinis užsakymas. Tikras mokėjimas neatliktas, o
              užsakymas nebus gaminamas ar siunčiamas.
            </p>
          ) : null}

          {!cancelled ? (
            <ol className="mt-8 grid grid-cols-5 gap-1.5" aria-label="Užsakymo eiga">
              {TIMELINE.map((step, index) => {
                const done = index <= currentIndex;
                return (
                  <li key={step.label} className="min-w-0">
                    <div
                      className={`h-1.5 rounded-full ${
                        done ? "bg-chocolate-800" : "bg-chocolate-800/10"
                      }`}
                    />
                    <p
                      className={`mt-2 text-[10px] font-semibold uppercase tracking-[0.06em] ${
                        done ? "text-chocolate-800" : "text-muted/60"
                      }`}
                    >
                      {step.label}
                    </p>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              Užsakymas atšauktas. Jei reikia pagalbos, susisiekite su mumis.
            </p>
          )}

          <div className="mt-8 grid gap-8 sm:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold text-chocolate-900">Pristatymas</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {order.fulfillment === "PICKUP" ? (
                  <>
                    Atsiėmimas parduotuvėje
                    {order.pickupStore ? (
                      <>
                        <br />
                        {order.pickupStore.name}, {order.pickupStore.address},{" "}
                        {order.pickupStore.city}
                      </>
                    ) : null}
                  </>
                ) : (
                  <>
                    Pristatymas
                    <br />
                    {order.deliveryAddress}, {order.deliveryCity}{" "}
                    {order.deliveryPostalCode}
                  </>
                )}
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-chocolate-900">Kontaktai</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {order.email}
                <br />
                {order.phone}
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-chocolate-800/10 pt-6">
            <h2 className="text-sm font-semibold text-chocolate-900">Užsakymo turinys</h2>
            <ul className="mt-4 space-y-3">
              {order.items.map((item) => (
                <li
                  key={`${item.slug}-${item.name}-${item.variantId ?? item.variantName ?? ""}`}
                  className="flex items-center gap-3"
                >
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-cream">
                    {item.imagePath ? (
                      <img src={item.imagePath} alt="" className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/parduotuve/${item.slug}`}
                      className="text-sm font-medium text-chocolate-900 hover:underline"
                    >
                      {item.name}
                    </Link>
                    {item.variantName ? (
                      <p className="text-xs font-medium text-chocolate-700">{item.variantName}</p>
                    ) : null}
                    <p className="text-xs text-muted">
                      {item.quantity} × {formatPrice(item.unitPriceCents)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">{formatPrice(item.lineTotalCents)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Prekės</dt>
                <dd>{formatPrice(order.subtotalCents)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Pristatymas</dt>
                <dd>
                  {order.shippingCents === 0 ? "Nemokamai" : formatPrice(order.shippingCents)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-chocolate-800/10 pt-3 text-base font-semibold text-chocolate-900">
                <dt>Iš viso</dt>
                <dd>{formatPrice(order.totalCents)}</dd>
              </div>
            </dl>
          </div>

          {order.paymentStatus === "UNPAID" && !cancelled ? (
            <div className="mt-7">
              <DemoPayButton number={order.number} token={token ?? ""} />
            </div>
          ) : (
            <p className="mt-7 flex items-center gap-2 text-sm text-emerald-700">
              <CheckIcon className="h-4 w-4" />
              {order.paymentStatus === "PAID"
                ? "Mokėjimas patvirtintas (demo)."
                : order.paymentStatus === "REFUNDED"
                  ? "Suma grąžinta."
                  : "Mokėjimas dar neatliktas."}
            </p>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/parduotuve" className={btnPrimary}>
              Tęsti apsipirkimą
            </Link>
            <Link href="/paskyra" className={btnSecondary}>
              Mano paskyra
            </Link>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-muted">
          Išsaugokite šią nuorodą — ji leidžia peržiūrėti užsakymą be prisijungimo.
          Užsakymo būsena: {ORDER_STATUS_LABELS[order.status]}.
        </p>
      </div>
    </div>
  );
}

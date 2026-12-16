import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { OrderManager } from "@/components/admin/OrderManager";
import { StatusBadge } from "@/components/navigation";
import { ApiError } from "@/lib/api";
import { adminFetch } from "@/lib/admin";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { OrderItemData, OrderStatus } from "@/lib/types";

interface AdminOrder {
  id: string;
  number: string;
  customerName: string;
  email: string;
  phone: string;
  fulfillment: "PICKUP" | "DELIVERY";
  pickupStore: { name: string; city: string; address: string } | null;
  deliveryCity: string | null;
  deliveryAddress: string | null;
  deliveryPostalCode: string | null;
  notes: string;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  status: OrderStatus;
  paymentStatus: "UNPAID" | "PAID" | "REFUNDED";
  paymentRef: string | null;
  adminNote: string;
  isDemo: boolean;
  createdAt: string;
  items: OrderItemData[];
  user: { id: string; name: string; email: string } | null;
}

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let order: AdminOrder;
  try {
    order = await adminFetch<AdminOrder>(`/admin/orders/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  return (
    <>
      <AdminHeader
        title={`Užsakymas ${order.number}`}
        description={`${formatDateTime(order.createdAt)} · ${
          order.isDemo ? "DEMO užsakymas" : "Tikras užsakymas"
        }`}
        action={
          <div className="flex items-center gap-3">
            <StatusBadge status={order.status} />
            <Link
              href="/admin/uzsakymai"
              className="text-xs font-semibold text-chocolate-700 underline underline-offset-4"
            >
              Atgal
            </Link>
          </div>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr] xl:items-start">
        <div className="space-y-5">
          <section className="grid gap-5 rounded-2xl border border-chocolate-800/10 bg-white p-5 sm:grid-cols-2">
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                Pirkėjas
              </h2>
              <p className="mt-2 text-sm font-semibold text-chocolate-900">
                {order.customerName}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {order.email}
                <br />
                {order.phone}
              </p>
              {order.user ? (
                <p className="mt-2 text-[11px] text-muted">
                  Registruotas pirkėjas: {order.user.email}
                </p>
              ) : (
                <p className="mt-2 text-[11px] text-muted">Pirktas be registracijos</p>
              )}
            </div>
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                {order.fulfillment === "PICKUP" ? "Atsiėmimas" : "Pristatymas"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-chocolate-800">
                {order.fulfillment === "PICKUP" ? (
                  order.pickupStore ? (
                    <>
                      {order.pickupStore.name}
                      <br />
                      {order.pickupStore.address}, {order.pickupStore.city}
                    </>
                  ) : (
                    "Parduotuvė nepasirinkta"
                  )
                ) : (
                  <>
                    {order.deliveryAddress}
                    <br />
                    {order.deliveryCity} {order.deliveryPostalCode}
                  </>
                )}
              </p>
            </div>
            {order.notes ? (
              <div className="sm:col-span-2">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  Pirkėjo pastaba
                </h2>
                <p className="mt-2 rounded-lg bg-cream/40 px-3 py-2 text-sm text-chocolate-800">
                  {order.notes}
                </p>
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
            <h2 className="text-sm font-semibold text-chocolate-900">Prekės</h2>
            <ul className="mt-4 divide-y divide-chocolate-800/8">
              {order.items.map((item) => (
                <li
                  key={`${item.slug}-${item.name}-${item.variantId ?? item.variantName ?? ""}`}
                  className="flex items-center gap-3 py-3"
                >
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-cream">
                    {item.imagePath ? (
                      <img src={item.imagePath} alt="" className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-chocolate-900">{item.name}</p>
                    {item.variantName ? (
                      <p className="text-[11px] font-medium text-chocolate-700">
                        {item.variantName}
                      </p>
                    ) : null}
                    <p className="text-[11px] text-muted">
                      {item.quantity} × {formatPrice(item.unitPriceCents)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-chocolate-800">
                    {formatPrice(item.lineTotalCents)}
                  </p>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1.5 border-t border-chocolate-800/10 pt-4 text-sm">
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
              <div className="flex justify-between text-base font-semibold text-chocolate-900">
                <dt>Iš viso</dt>
                <dd>{formatPrice(order.totalCents)}</dd>
              </div>
            </dl>
            {order.paymentRef ? (
              <p className="mt-3 text-[11px] text-muted">Mokėjimo nuoroda: {order.paymentRef}</p>
            ) : null}
          </section>
        </div>

        <OrderManager
          orderId={order.id}
          status={order.status}
          paymentStatus={order.paymentStatus}
          adminNote={order.adminNote}
        />
      </div>
    </>
  );
}

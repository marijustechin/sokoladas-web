import Link from "next/link";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { StatusBadge } from "@/components/navigation";
import { adminFetchSafe } from "@/lib/admin";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";
import { btnSecondary, input } from "@/lib/ui";

interface OrderRow {
  id: string;
  number: string;
  customerName: string;
  email: string;
  totalCents: number;
  status: OrderStatus;
  paymentStatus: "UNPAID" | "PAID" | "REFUNDED";
  fulfillment: "PICKUP" | "DELIVERY";
  createdAt: string;
  _count: { items: number };
}

interface OrderList {
  items: OrderRow[];
  total: number;
  page: number;
  pageCount: number;
}

const STATUS_FILTERS: Array<[string, string]> = [
  ["", "Visi"],
  ["NEW", "Gauti"],
  ["PAID", "Apmokėti"],
  ["PREPARING", "Ruošiami"],
  ["READY_FOR_PICKUP", "Atsiėmimui"],
  ["SHIPPED", "Išsiųsti"],
  ["COMPLETED", "Užbaigti"],
  ["CANCELLED", "Atšaukti"],
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const status = typeof raw.status === "string" ? raw.status : undefined;
  const q = typeof raw.q === "string" ? raw.q : undefined;
  const page = typeof raw.page === "string" ? raw.page : undefined;

  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  if (page) params.set("page", page);

  const list = await adminFetchSafe<OrderList>(`/admin/orders?${params.toString()}`, {
    items: [],
    total: 0,
    page: 1,
    pageCount: 1,
  });

  function pagination(nextPage: number) {
    const next = new URLSearchParams(params.toString());
    next.set("page", String(nextPage));
    return `?${next.toString()}`;
  }

  return (
    <>
      <AdminHeader
        title="Užsakymai"
        description="Nuo gauto iki užbaigto: būsenos, apmokėjimas ir pirkėjo informacija vienoje vietoje."
      />

      <div className="mb-4 flex flex-wrap gap-1.5">
        {STATUS_FILTERS.map(([value, label]) => {
          const active = (status ?? "") === value;
          const search = new URLSearchParams();
          if (value) search.set("status", value);
          if (q) search.set("q", q);
          return (
            <Link
              key={value}
              href={`/admin/uzsakymai${search.toString() ? `?${search.toString()}` : ""}`}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 ring-inset transition ${
                active
                  ? "bg-chocolate-800 text-cream ring-chocolate-800"
                  : "bg-white text-chocolate-700 ring-chocolate-800/15 hover:ring-caramel"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>

      <form method="get" className="mb-5 flex gap-2">
        {status ? <input type="hidden" name="status" value={status} /> : null}
        <label htmlFor="q" className="sr-only">
          Paieška
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Užsakymo numeris, vardas arba el. paštas"
          className={`${input} max-w-md`}
        />
        <button type="submit" className={btnSecondary}>
          Ieškoti
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-chocolate-800/10 bg-white">
        <div className="hidden grid-cols-[1fr_1.3fr_0.9fr_0.9fr_0.8fr_1fr] gap-4 border-b border-chocolate-800/10 bg-chocolate-50/50 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted lg:grid">
          <span>Nr.</span>
          <span>Pirkėjas</span>
          <span>Būsena</span>
          <span>Mokėjimas</span>
          <span>Suma</span>
          <span>Data</span>
        </div>
        {list.items.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-muted">Užsakymų nerasta.</p>
        ) : (
          <ul className="divide-y divide-chocolate-800/8">
            {list.items.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/admin/uzsakymai/${order.id}`}
                  className="grid gap-2 px-4 py-4 transition hover:bg-chocolate-50/40 sm:px-5 lg:grid-cols-[1fr_1.3fr_0.9fr_0.9fr_0.8fr_1fr] lg:items-center lg:gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-chocolate-900">{order.number}</p>
                    <p className="text-[11px] text-muted">{order._count.items} prekės</p>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-chocolate-800">
                      {order.customerName}
                    </p>
                    <p className="truncate text-[11px] text-muted">{order.email}</p>
                  </div>
                  <span>
                    <StatusBadge status={order.status} />
                  </span>
                  <span
                    className={`text-[11px] font-semibold ${
                      order.paymentStatus === "PAID" ? "text-emerald-700" : "text-amber-700"
                    }`}
                  >
                    {order.paymentStatus === "PAID"
                      ? "Apmokėtas"
                      : order.paymentStatus === "REFUNDED"
                        ? "Grąžintas"
                        : "Neapmokėtas"}
                  </span>
                  <span className="text-sm font-semibold text-chocolate-800">
                    {formatPrice(order.totalCents)}
                  </span>
                  <span className="text-[11px] text-muted">
                    {formatDateTime(order.createdAt)}
                    <br />
                    {order.fulfillment === "PICKUP" ? "Atsiėmimas" : "Pristatymas"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-muted">
        <span>
          {list.total} užsakymai · {list.page}/{list.pageCount}
        </span>
        <div className="flex gap-2">
          {list.page > 1 ? (
            <Link
              href={pagination(list.page - 1)}
              className="rounded-full border border-chocolate-800/15 px-3 py-1.5 font-semibold hover:border-caramel"
            >
              Ankstesnis
            </Link>
          ) : null}
          {list.page < list.pageCount ? (
            <Link
              href={pagination(list.page + 1)}
              className="rounded-full border border-chocolate-800/15 px-3 py-1.5 font-semibold hover:border-caramel"
            >
              Kitas
            </Link>
          ) : null}
        </div>
      </div>
    </>
  );
}

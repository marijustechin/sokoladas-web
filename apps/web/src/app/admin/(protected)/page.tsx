import Link from "next/link";
import { AdminHeader, StatCard } from "@/components/admin/AdminHeader";
import { StatusBadge } from "@/components/navigation";
import { adminFetchSafe } from "@/lib/admin";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";
import { btnPrimary } from "@/lib/ui";

interface Stats {
  orderCount: number;
  monthOrders: number;
  monthRevenueCents: number;
  recent: Array<{
    id: string;
    number: string;
    customerName: string;
    totalCents: number;
    status: OrderStatus;
    createdAt: string;
  }>;
  topItems: Array<{ name: string; quantity: number; revenueCents: number }>;
}

export default async function AdminDashboardPage() {
  const [stats, draftProducts, newInquiries] = await Promise.all([
    adminFetchSafe<Stats>("/admin/stats", {
      orderCount: 0,
      monthOrders: 0,
      monthRevenueCents: 0,
      recent: [],
      topItems: [],
    }),
    adminFetchSafe<{ total: number }>("/admin/products?status=draft", { total: 0 }),
    adminFetchSafe<{ total: number }>("/admin/inquiries?status=NEW", { total: 0 }),
  ]);

  return (
    <>
      <AdminHeader
        title="Apžvalga"
        description="Kasdienė parduotuvės būsena: užsakymai, apyvarta ir darbai, kurių nereikia atidėti."
        action={
          <Link href="/admin/produktai/naujas" className={btnPrimary}>
            + Naujas gaminys
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Užsakymai šį mėnesį"
          value={String(stats.monthOrders)}
          hint={`Iš viso sistemoje: ${stats.orderCount}`}
        />
        <StatCard
          label="Apmokėta apyvarta"
          value={formatPrice(stats.monthRevenueCents)}
          hint="Šis mėnuo, demo užsakymai įskaičiuoti"
        />
        <StatCard
          label="Naujos užklausos"
          value={String(newInquiries.total)}
          hint="Individualūs užsakymai ir verslo dovanos"
        />
        <StatCard
          label="Nepaskelbti gaminiai"
          value={String(draftProducts.total)}
          hint="Juodraščiai, kurių pirkėjai nemato"
        />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
        <section className="rounded-2xl border border-chocolate-800/10 bg-white">
          <div className="flex items-center justify-between border-b border-chocolate-800/10 px-5 py-4">
            <h2 className="text-sm font-semibold text-chocolate-900">Naujausi užsakymai</h2>
            <Link
              href="/admin/uzsakymai"
              className="text-xs font-semibold text-chocolate-700 underline underline-offset-4"
            >
              Visi užsakymai
            </Link>
          </div>
          {stats.recent.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">Užsakymų dar nėra.</p>
          ) : (
            <ul className="divide-y divide-chocolate-800/8">
              {stats.recent.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/admin/uzsakymai/${order.id}`}
                    className="flex flex-wrap items-center gap-3 px-5 py-3.5 transition hover:bg-chocolate-50/60"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-chocolate-900">{order.number}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {order.customerName} · {formatDateTime(order.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                    <p className="w-20 text-right text-sm font-semibold text-chocolate-800">
                      {formatPrice(order.totalCents)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
            <h2 className="text-sm font-semibold text-chocolate-900">Populiariausi gaminiai</h2>
            {stats.topItems.length === 0 ? (
              <p className="mt-4 text-xs text-muted">Duomenų dar nėra.</p>
            ) : (
              <ol className="mt-4 space-y-3">
                {stats.topItems.map((item, index) => (
                  <li key={item.name} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cream text-[11px] font-bold text-chocolate-800">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-chocolate-900">{item.name}</p>
                      <p className="text-[11px] text-muted">
                        {item.quantity} vnt. · {formatPrice(item.revenueCents)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="rounded-2xl bg-chocolate-900 p-5 text-cream">
            <h2 className="text-sm font-semibold">Darbai šiandien</h2>
            <ul className="mt-3 space-y-2 text-xs text-cream/70">
              <li className="flex justify-between gap-3">
                <span>Patikrinti naujas užklausas</span>
                <Link href="/admin/uzklausos?status=NEW" className="font-semibold text-caramel">
                  {newInquiries.total} →
                </Link>
              </li>
              <li className="flex justify-between gap-3">
                <span>Užbaigti gaminio juodraščius</span>
                <Link href="/admin/produktai?status=draft" className="font-semibold text-caramel">
                  {draftProducts.total} →
                </Link>
              </li>
              <li className="flex justify-between gap-3">
                <span>Patikrinti turinio puslapius</span>
                <Link href="/admin/puslapiai" className="font-semibold text-caramel">
                  →
                </Link>
              </li>
            </ul>
          </section>
        </div>
      </div>

      <p className="mt-6 text-[11px] leading-relaxed text-muted">
        Rodomi duomenys yra demonstraciniai. Visi užsakymai pažymėti kaip DEMO ir
        nebuvo realiai apmokėti.
      </p>
    </>
  );
}

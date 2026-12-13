import Link from "next/link";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { InquiryCard } from "@/components/admin/InquiryCard";
import { adminFetchSafe } from "@/lib/admin";
import { INQUIRY_STATUS_LABELS } from "@/lib/constants";
import type { InquiryData } from "@/lib/types";

interface InquiryList {
  items: InquiryData[];
  total: number;
  page: number;
  pageCount: number;
}

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const status = typeof raw.status === "string" ? raw.status : undefined;
  const type = typeof raw.type === "string" ? raw.type : undefined;
  const page = typeof raw.page === "string" ? raw.page : undefined;

  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (type) params.set("type", type);
  if (page) params.set("page", page);

  const list = await adminFetchSafe<InquiryList>(`/admin/inquiries?${params.toString()}`, {
    items: [],
    total: 0,
    page: 1,
    pageCount: 1,
  });

  return (
    <>
      <AdminHeader
        title="Užklausos"
        description="Individualūs užsakymai, verslo dovanos ir kontaktų formos užklausos. Užklausa nėra patvirtintas užsakymas."
      />

      <div className="mb-4 flex flex-wrap gap-1.5">
        {[
          ["", "Visos"],
          ...Object.entries(INQUIRY_STATUS_LABELS),
        ].map(([value, label]) => {
          const active = (status ?? "") === value;
          const search = new URLSearchParams();
          if (value) search.set("status", value);
          if (type) search.set("type", type);
          return (
            <Link
              key={value}
              href={`/admin/uzklausos${search.toString() ? `?${search.toString()}` : ""}`}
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

      {list.items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-chocolate-800/20 bg-white px-5 py-14 text-center text-sm text-muted">
          Užklausų nerasta.
        </p>
      ) : (
        <div className="space-y-4">
          {list.items.map((inquiry) => (
            <InquiryCard key={inquiry.id} inquiry={inquiry} />
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between text-xs text-muted">
        <span>
          {list.total} užklausos · {list.page}/{list.pageCount}
        </span>
        <div className="flex gap-2">
          {list.page > 1 ? (
            <Link
              href={`/admin/uzklausos?${new URLSearchParams({ ...(status ? { status } : {}), ...(type ? { type } : {}), page: String(list.page - 1) }).toString()}`}
              className="rounded-full border border-chocolate-800/15 px-3 py-1.5 font-semibold hover:border-caramel"
            >
              Ankstesnis
            </Link>
          ) : null}
          {list.page < list.pageCount ? (
            <Link
              href={`/admin/uzklausos?${new URLSearchParams({ ...(status ? { status } : {}), ...(type ? { type } : {}), page: String(list.page + 1) }).toString()}`}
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

import { AdminHeader } from "@/components/admin/AdminHeader";
import { PageManager } from "@/components/admin/PageManager";
import type { AdminPage } from "@/components/admin/types";
import { adminFetchSafe } from "@/lib/admin";

export default async function AdminPagesPage() {
  const pages = await adminFetchSafe<AdminPage[]>("/admin/pages", []);
  return (
    <>
      <AdminHeader
        title="Puslapiai"
        description="Turinio puslapiai: apie mus, pristatymas, privatumas ir kitos informacinės skiltys."
      />
      <PageManager pages={pages} />
    </>
  );
}

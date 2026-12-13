import { AdminHeader } from "@/components/admin/AdminHeader";
import { StoreManager } from "@/components/admin/StoreManager";
import type { AdminStore } from "@/components/admin/types";
import { adminFetchSafe } from "@/lib/admin";

export default async function AdminStoresPage() {
  const stores = await adminFetchSafe<AdminStore[]>("/admin/stores", []);
  return (
    <>
      <AdminHeader
        title="Parduotuvės"
        description="Adresai, darbo laikas ir atsiėmimo taškai. Aktyvios parduotuvės rodomos svetainėje ir užsakymo formoje."
      />
      <StoreManager stores={stores} />
    </>
  );
}

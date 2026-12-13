import { AdminHeader } from "@/components/admin/AdminHeader";
import { CategoryManager } from "@/components/admin/CategoryManager";
import type { AdminCategory } from "@/components/admin/types";
import { adminFetchSafe } from "@/lib/admin";

export default async function AdminCategoriesPage() {
  const categories = await adminFetchSafe<AdminCategory[]>("/admin/categories", []);
  return (
    <>
      <AdminHeader
        title="Kategorijos"
        description="Kategorijos formuoja katalogo struktūrą ir pirkėjo navigaciją."
      />
      <CategoryManager categories={categories} />
    </>
  );
}

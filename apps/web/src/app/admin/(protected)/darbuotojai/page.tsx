import { redirect } from "next/navigation";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { StaffManager } from "@/components/admin/StaffManager";
import type { AdminStaff } from "@/components/admin/types";
import { adminFetchSafe } from "@/lib/admin";
import { getServerUser } from "@/lib/auth";

export default async function AdminStaffPage() {
  const user = await getServerUser();
  if (!user || user.role !== "ADMIN") redirect("/admin");

  const staff = await adminFetchSafe<AdminStaff[]>("/admin/staff", []);
  return (
    <>
      <AdminHeader
        title="Darbuotojai"
        description="Prieigos prie administravimo aplinkos. Teisių modelis yra MVP prielaida ir gali būti tikslinamas."
      />
      <StaffManager staff={staff} />
    </>
  );
}

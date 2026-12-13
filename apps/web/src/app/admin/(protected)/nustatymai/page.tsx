import { AdminHeader } from "@/components/admin/AdminHeader";
import { SettingsForm } from "@/components/admin/SettingsForm";
import type { AdminSettings } from "@/components/admin/types";
import { adminFetchSafe } from "@/lib/admin";

export default async function AdminSettingsPage() {
  const settings = await adminFetchSafe<AdminSettings>("/admin/settings", {
    heroTitle: "",
    heroSubtitle: "",
    announcement: "",
    shippingFeeCents: 350,
    freeShippingThresholdCents: 4000,
    contactEmail: "",
    contactPhone: "",
    instagramUrl: "",
    facebookUrl: "",
    pickupNote: "",
    deliveryNote: "",
  });
  return (
    <>
      <AdminHeader
        title="Nustatymai"
        description="Pradžios tekstai, kontaktai ir pristatymo taisyklės. Pakeitimai matomi svetainėje iš karto."
      />
      <SettingsForm settings={settings} />
    </>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiClient } from "@/lib/api";

export function LogoutButton({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    try {
      await apiClient("/auth/logout", { method: "POST" });
    } finally {
      router.push("/");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={loading}
      className={
        className ||
        "text-xs font-semibold text-chocolate-700 underline underline-offset-4 transition hover:text-chocolate-900 disabled:opacity-50"
      }
    >
      {loading ? "Atsijungiama…" : "Atsijungti"}
    </button>
  );
}

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiServer } from "./api";
import type { SessionUser } from "./types";

export async function getServerUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const cookie = jar.toString();
  if (!cookie) return null;

  try {
    const result = await apiServer<{ user: SessionUser }>("/auth/me", { cookie });
    return result.user;
  } catch {
    return null;
  }
}

export async function requireStaff(): Promise<SessionUser> {
  const user = await getServerUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    redirect("/admin/prisijungti");
  }
  return user;
}

export async function requireCustomer(): Promise<SessionUser> {
  const user = await getServerUser();
  if (!user) redirect("/prisijungti?next=/paskyra");
  return user;
}

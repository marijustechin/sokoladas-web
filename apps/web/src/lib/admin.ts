import { cookies } from "next/headers";
import { apiServer } from "./api";

/** Serverinė administravimo užklausa su prisijungimo slapuku. */
export async function adminFetch<T>(path: string): Promise<T> {
  const cookie = (await cookies()).toString();
  return apiServer<T>(path, { cookie });
}

export async function adminFetchSafe<T>(path: string, fallback: T): Promise<T> {
  try {
    return await adminFetch<T>(path);
  } catch {
    return fallback;
  }
}

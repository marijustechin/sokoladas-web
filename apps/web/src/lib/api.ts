const API_INTERNAL_URL = process.env.API_INTERNAL_URL ?? "http://127.0.0.1:4000";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface ApiErrorBody {
  error?: { code?: string; message?: string; fieldErrors?: Record<string, string[]> };
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.ok) {
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }

  let body: ApiErrorBody = {};
  try {
    body = (await response.json()) as ApiErrorBody;
  } catch {
    // atsakymas ne JSON
  }
  throw new ApiError(
    response.status,
    body.error?.code ?? "HTTP_ERROR",
    body.error?.message ?? "Įvyko netikėta klaida",
    body.error?.fieldErrors,
  );
}

/** Serverinių komponentų užklausos į API. */
export async function apiServer<T>(
  path: string,
  options: { cookie?: string; revalidate?: number } = {},
): Promise<T> {
  const response = await fetch(`${API_INTERNAL_URL}/api${path}`, {
    headers: {
      Accept: "application/json",
      ...(options.cookie ? { cookie: options.cookie } : {}),
    },
    cache: "no-store",
  });
  return parseResponse<T>(response);
}

/** Serverinis API pasiekiamumas (health). */
export async function apiHealthy(): Promise<boolean> {
  try {
    const response = await fetch(`${API_INTERNAL_URL}/api/health`, {
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/** Naršyklės užklausos — eina per Next `/api` proxy, kad slapukai būtų same-origin. */
export async function apiClient<T>(
  path: string,
  options: { method?: string; body?: unknown; formData?: FormData } = {},
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method: options.method ?? "GET",
    credentials: "same-origin",
    headers:
      options.body !== undefined
        ? { "Content-Type": "application/json", Accept: "application/json" }
        : { Accept: "application/json" },
    body:
      options.formData ??
      (options.body !== undefined ? JSON.stringify(options.body) : undefined),
  });
  return parseResponse<T>(response);
}

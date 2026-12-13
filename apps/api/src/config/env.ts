import { z } from "zod";

/**
 * Aplinkos kintamųjų validacija. Programa nesileidžia su neteisinga
 * konfigūracija — geriau aiški klaida paleidimo metu nei klaidingas elgesys
 * demo aplinkoje.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL privalomas"),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  WEB_ORIGIN: z.string().default("http://localhost:3000"),
  SESSION_COOKIE_NAME: z.string().min(1).default("sm_session"),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(365).default(30),
  DEMO_MODE: z
    .enum(["0", "1", "true", "false"])
    .default("1")
    .transform((value) => value === "1" || value === "true"),
  PAYMENTS_MODE: z.enum(["demo", "disabled"]).default("demo"),
  UPLOADS_DIR: z.string().default(""),
  COOKIE_SECURE: z
    .enum(["0", "1", "true", "false"])
    .optional()
    .transform((value) => value === "1" || value === "true"),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

export function env(): Env {
  if (cached) return cached;

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Neteisinga aplinka: ${details}`);
  }

  cached = {
    ...parsed.data,
    COOKIE_SECURE:
      parsed.data.COOKIE_SECURE ??
      (process.env.NODE_ENV === "production" &&
        !parsed.data.WEB_ORIGIN.startsWith("http://")),
  };
  return cached;
}

export function allowedOrigins(): string[] {
  return env()
    .WEB_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

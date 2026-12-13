import type { ZodType } from "zod";

export type FieldErrors = Record<string, string[]>;

export class AppError extends Error {
  constructor(
    readonly statusCode: number,
    readonly code: string,
    message: string,
    readonly fieldErrors?: FieldErrors,
  ) {
    super(message);
    this.name = "AppError";
  }

  static notFound(message = "Įrašas nerastas"): AppError {
    return new AppError(404, "NOT_FOUND", message);
  }

  static unauthorized(message = "Reikia prisijungti"): AppError {
    return new AppError(401, "UNAUTHORIZED", message);
  }

  static forbidden(message = "Neturite teisių šiam veiksmui"): AppError {
    return new AppError(403, "FORBIDDEN", message);
  }

  static conflict(message: string): AppError {
    return new AppError(409, "CONFLICT", message);
  }

  static validation(message: string, fieldErrors?: FieldErrors): AppError {
    return new AppError(422, "VALIDATION", message, fieldErrors);
  }

  static tooManyRequests(message = "Per daug bandymų. Bandykite vėliau."): AppError {
    return new AppError(429, "RATE_LIMITED", message);
  }
}

/** Validuoja duomenis ir meta 422 su lauko klaidomis, tinkamomis formai. */
export function parseInput<T>(schema: ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    const fieldErrors: FieldErrors = {};
    for (const issue of result.error.issues) {
      const key = issue.path.length ? issue.path.join(".") : "_form";
      fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
    }
    throw AppError.validation("Patikrinkite formos laukus", fieldErrors);
  }
  return result.data;
}

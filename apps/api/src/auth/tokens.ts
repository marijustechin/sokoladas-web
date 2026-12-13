import { createHash, randomBytes } from "node:crypto";

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function sessionTokenHash(token: string): string {
  return sha256(token);
}

export function generateLoyaltyCardNumber(): string {
  // Demonstracinė kortelės numeracija. Tikroji sąsaja su „Agnum“ — MVP
  // prielaida, žr. docs/decisions.md.
  const digits = Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join("");
  return `SM${digits}`;
}

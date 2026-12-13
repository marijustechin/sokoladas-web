import { Injectable, Logger } from "@nestjs/common";
import type { FastifyReply } from "fastify";
import type { User } from "@prisma/client";
import {
  loginSchema,
  passwordResetRequestSchema,
  passwordResetSchema,
  registerSchema,
} from "@sokoladas/contracts";
import { AppError, parseInput } from "../common/app-error";
import { env } from "../config/env";
import { PrismaService } from "../prisma/prisma.service";
import { hashPassword, verifyPassword } from "./password";
import { generateLoyaltyCardNumber, randomToken, sessionTokenHash, sha256 } from "./tokens";

interface LoginAttempt {
  count: number;
  blockedUntil: number;
}

const MAX_ATTEMPTS = 6;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: User["role"];
  loyaltyCardNumber: string | null;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger("Auth");
  private readonly attempts = new Map<string, LoginAttempt>();

  constructor(private readonly prisma: PrismaService) {}

  private toPublic(user: User): PublicUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      loyaltyCardNumber: user.loyaltyCardNumber,
    };
  }

  private attemptKey(email: string): string {
    return email.toLowerCase();
  }

  private assertNotBlocked(email: string): void {
    const key = this.attemptKey(email);
    const attempt = this.attempts.get(key);
    if (!attempt) return;
    if (attempt.blockedUntil > Date.now()) {
      throw AppError.tooManyRequests("Per daug nepavykusių bandymų. Bandykite po 15 minučių.");
    }
    if (attempt.blockedUntil !== 0 && attempt.blockedUntil <= Date.now()) {
      this.attempts.delete(key);
    }
  }

  private registerFailure(email: string): void {
    const key = this.attemptKey(email);
    const current = this.attempts.get(key) ?? { count: 0, blockedUntil: 0 };
    const count = current.count + 1;
    this.attempts.set(key, {
      count,
      blockedUntil: count >= MAX_ATTEMPTS ? Date.now() + ATTEMPT_WINDOW_MS : 0,
    });
  }

  async register(reply: FastifyReply, body: unknown): Promise<{ user: PublicUser }> {
    const input = parseInput(registerSchema, body);
    const exists = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (exists) {
      throw AppError.conflict("Šiuo el. paštu paskyra jau sukurta. Prisijunkite.");
    }

    const user = await this.prisma.user.create({
      data: {
        email: input.email,
        name: input.name,
        phone: input.phone?.trim() || null,
        passwordHash: await hashPassword(input.password),
        role: "CUSTOMER",
        loyaltyCardNumber: await this.uniqueLoyaltyCard(),
      },
    });

    await this.startSession(reply, user);
    return { user: this.toPublic(user) };
  }

  async login(reply: FastifyReply, body: unknown): Promise<{ user: PublicUser }> {
    const input = parseInput(loginSchema, body);
    this.assertNotBlocked(input.email);

    const user = await this.prisma.user.findUnique({ where: { email: input.email } });
    const valid = user ? await verifyPassword(input.password, user.passwordHash) : false;

    if (!user || !valid || !user.isActive) {
      this.registerFailure(input.email);
      throw AppError.unauthorized("Neteisingas el. paštas arba slaptažodis.");
    }

    this.attempts.delete(this.attemptKey(input.email));
    await this.startSession(reply, user);
    return { user: this.toPublic(user) };
  }

  async logout(reply: FastifyReply, sessionId: string): Promise<{ ok: true }> {
    await this.prisma.session.delete({ where: { id: sessionId } }).catch(() => undefined);
    reply.clearCookie(env().SESSION_COOKIE_NAME, { path: "/" });
    return { ok: true };
  }

  async me(user: User): Promise<{ user: PublicUser }> {
    return { user: this.toPublic(user) };
  }

  /**
   * Slaptažodžio atkūrimas. El. pašto siuntimas MVP neteikiamas (nėra
   * sutarties ir prieigų), todėl demo režimu nuoroda grąžinama tiesiogiai ir
   * aiškiai pažymima kaip testinė.
   */
  async requestPasswordReset(body: unknown): Promise<{ ok: true; demoToken?: string }> {
    const input = parseInput(passwordResetRequestSchema, body);
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });

    if (!user || !user.isActive) {
      // Neatskleidžiame, ar paskyra egzistuoja.
      return { ok: true };
    }

    const token = randomToken();
    await this.prisma.passwordReset.create({
      data: {
        tokenHash: sha256(token),
        userId: user.id,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    this.logger.log(`Sukurtas slaptažodžio atkūrimo prašymas: ${user.email}`);

    return env().DEMO_MODE ? { ok: true, demoToken: token } : { ok: true };
  }

  async resetPassword(body: unknown): Promise<{ ok: true }> {
    const input = parseInput(passwordResetSchema, body);
    const reset = await this.prisma.passwordReset.findUnique({
      where: { tokenHash: sha256(input.token) },
    });

    if (!reset || reset.usedAt || reset.expiresAt.getTime() < Date.now()) {
      throw AppError.validation("Nuoroda nebegalioja. Paprašykite naujos.");
    }

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: reset.userId },
        data: { passwordHash: await hashPassword(input.password) },
      }),
      this.prisma.passwordReset.update({
        where: { id: reset.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.session.deleteMany({ where: { userId: reset.userId } }),
    ]);

    return { ok: true };
  }

  private async startSession(reply: FastifyReply, user: User): Promise<void> {
    const config = env();
    const token = randomToken();
    const expiresAt = new Date(Date.now() + config.SESSION_TTL_DAYS * 86_400_000);

    await this.prisma.session.create({
      data: {
        tokenHash: sessionTokenHash(token),
        userId: user.id,
        expiresAt,
      },
    });

    reply.setCookie(config.SESSION_COOKIE_NAME, token, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: config.COOKIE_SECURE,
      maxAge: Math.floor((expiresAt.getTime() - Date.now()) / 1000),
    });
  }

  private async uniqueLoyaltyCard(): Promise<string> {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const value = generateLoyaltyCardNumber();
      const exists = await this.prisma.user.findUnique({ where: { loyaltyCardNumber: value } });
      if (!exists) return value;
    }
    throw new AppError(500, "LOYALTY", "Nepavyko sugeneruoti lojalumo kortelės numerio");
  }
}

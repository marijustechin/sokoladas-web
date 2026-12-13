import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  Injectable,
  SetMetadata,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Role, User } from "@prisma/client";
import type { FastifyRequest } from "fastify";
import { AppError } from "../common/app-error";
import { env } from "../config/env";
import { PrismaService } from "../prisma/prisma.service";
import { sessionTokenHash } from "./tokens";

export const ROLES_KEY = "roles";

/** Apriboja maršrutą nurodytoms rolėms. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): User => {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    if (!request.user) throw AppError.unauthorized();
    return request.user;
  },
);

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const token = request.cookies?.[env().SESSION_COOKIE_NAME];
    if (!token) throw AppError.unauthorized();

    const session = await this.prisma.session.findUnique({
      where: { tokenHash: sessionTokenHash(token) },
      include: { user: true },
    });

    if (!session || session.expiresAt.getTime() < Date.now() || !session.user.isActive) {
      if (session) {
        await this.prisma.session.delete({ where: { id: session.id } }).catch(() => undefined);
      }
      throw AppError.unauthorized("Sesija baigėsi. Prisijunkite iš naujo.");
    }

    request.user = session.user;
    request.sessionId = session.id;
    return true;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles?.length) return true;

    const request = context.switchToHttp().getRequest<FastifyRequest>();
    if (!request.user) throw AppError.unauthorized();
    if (!roles.includes(request.user.role)) throw AppError.forbidden();
    return true;
  }
}

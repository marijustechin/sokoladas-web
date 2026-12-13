import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from "@nestjs/common";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { User } from "@prisma/client";
import { AuthService } from "./auth.service";
import { CurrentUser, SessionGuard } from "./auth.guard";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("register")
  async register(
    @Body() body: unknown,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    return this.auth.register(reply, body);
  }

  @Post("login")
  @HttpCode(200)
  async login(@Body() body: unknown, @Res({ passthrough: true }) reply: FastifyReply) {
    return this.auth.login(reply, body);
  }

  @Post("logout")
  @HttpCode(200)
  @UseGuards(SessionGuard)
  async logout(
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    return this.auth.logout(reply, request.sessionId!);
  }

  @Get("me")
  @UseGuards(SessionGuard)
  async me(@CurrentUser() user: User) {
    return this.auth.me(user);
  }

  @Post("password/forgot")
  @HttpCode(200)
  async forgot(@Body() body: unknown) {
    return this.auth.requestPasswordReset(body);
  }

  @Post("password/reset")
  @HttpCode(200)
  async reset(@Body() body: unknown) {
    return this.auth.resetPassword(body);
  }
}

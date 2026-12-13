import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from "@nestjs/common";
import type { FastifyRequest } from "fastify";
import type { User } from "@prisma/client";
import { CurrentUser, Roles, RolesGuard, SessionGuard } from "../auth/auth.guard";
import { OrdersService } from "./orders.service";

@Controller()
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post("cart/validate")
  validateCart(@Body() body: unknown) {
    return this.orders.validateCart(body);
  }

  @Post("orders/checkout")
  checkout(@Req() request: FastifyRequest, @Body() body: unknown) {
    return this.orders.checkout(request, body);
  }

  @Get("orders/my")
  @UseGuards(SessionGuard)
  myOrders(@CurrentUser() user: User) {
    return this.orders.myOrders(user);
  }

  @Get("orders/:number")
  getOrder(@Param("number") number: string, @Query("token") token?: string) {
    return this.orders.getPublicOrder(number, token);
  }

  @Post("orders/:number/pay")
  pay(@Param("number") number: string, @Query("token") token: string | undefined) {
    return this.orders.demoPay(number, token);
  }

  @Get("admin/orders")
  @UseGuards(SessionGuard, RolesGuard)
  @Roles("ADMIN", "EDITOR")
  adminList(@Query() query: Record<string, string>) {
    return this.orders.adminList(query);
  }

  @Get("admin/orders/:id")
  @UseGuards(SessionGuard, RolesGuard)
  @Roles("ADMIN", "EDITOR")
  adminGet(@Param("id") id: string) {
    return this.orders.adminGet(id);
  }

  @Post("admin/orders/:id")
  @UseGuards(SessionGuard, RolesGuard)
  @Roles("ADMIN", "EDITOR")
  adminUpdate(@Param("id") id: string, @Body() body: unknown) {
    return this.orders.adminUpdate(id, body);
  }

  @Get("admin/stats")
  @UseGuards(SessionGuard, RolesGuard)
  @Roles("ADMIN", "EDITOR")
  stats() {
    return this.orders.stats();
  }
}

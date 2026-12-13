import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { Roles, RolesGuard, SessionGuard } from "../auth/auth.guard";
import { InquiriesService } from "./inquiries.service";

@Controller()
export class InquiriesController {
  constructor(private readonly inquiries: InquiriesService) {}

  @Post("inquiries")
  create(@Body() body: unknown) {
    return this.inquiries.create(body);
  }

  @Get("admin/inquiries")
  @UseGuards(SessionGuard, RolesGuard)
  @Roles("ADMIN", "EDITOR")
  adminList(@Query() query: Record<string, string>) {
    return this.inquiries.adminList(query);
  }

  @Get("admin/inquiries/:id")
  @UseGuards(SessionGuard, RolesGuard)
  @Roles("ADMIN", "EDITOR")
  adminGet(@Param("id") id: string) {
    return this.inquiries.adminGet(id);
  }

  @Post("admin/inquiries/:id")
  @UseGuards(SessionGuard, RolesGuard)
  @Roles("ADMIN", "EDITOR")
  adminUpdate(@Param("id") id: string, @Body() body: unknown) {
    return this.inquiries.adminUpdate(id, body);
  }
}

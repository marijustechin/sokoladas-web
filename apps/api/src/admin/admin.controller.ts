import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { MultipartFile } from "@fastify/multipart";
import { z } from "zod";
import type { User } from "@prisma/client";
import { CurrentUser, Roles, RolesGuard, SessionGuard } from "../auth/auth.guard";
import { AppError, parseInput } from "../common/app-error";
import { AdminCatalogService } from "./admin-catalog.service";
import { AdminContentService } from "./admin-content.service";
import { MediaService } from "./media.service";

const imagemReorderSchema = z.object({ ids: z.array(z.string().min(1)).max(20) });
const imageUpdateSchema = z.object({
  alt: z.string().trim().max(200).optional(),
  position: z.number().int().min(0).max(100).optional(),
});

@Controller("admin")
@UseGuards(SessionGuard, RolesGuard)
@Roles("ADMIN", "EDITOR")
export class AdminController {
  constructor(
    private readonly catalog: AdminCatalogService,
    private readonly content: AdminContentService,
    private readonly media: MediaService,
  ) {}

  /* ── Produktai ─────────────────────────────────────────────── */

  @Get("products")
  listProducts(@Query() query: Record<string, string>) {
    return this.catalog.listProducts(query);
  }

  @Post("products")
  createProduct(@Body() body: unknown) {
    return this.catalog.createProduct(body);
  }

  @Get("products/:id")
  getProduct(@Param("id") id: string) {
    return this.catalog.getProduct(id);
  }

  @Post("products/:id")
  updateProduct(@Param("id") id: string, @Body() body: unknown) {
    return this.catalog.updateProduct(id, body);
  }

  @Delete("products/:id")
  deleteProduct(@Param("id") id: string) {
    return this.catalog.deleteProduct(id);
  }

  private async readImageFile(request: FastifyRequest) {
    let file: MultipartFile | undefined;
    try {
      file = await request.file();
    } catch {
      throw AppError.validation("Nepavyko perskaityti failo (galbūt jis per didelis, iki 15 MB)");
    }
    if (!file) throw AppError.validation("Pasirinkite nuotrauką");

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
      "image/tiff",
      "image/heif",
    ];
    if (!allowed.includes(file.mimetype)) {
      throw AppError.validation("Leidžiami formatai: JPEG, PNG, WebP, AVIF, TIFF");
    }

    try {
      const buffer = await file.toBuffer();
      return { buffer, filename: file.filename };
    } catch {
      throw AppError.validation("Failas per didelis (iki 15 MB)");
    }
  }

  @Post("products/:id/images")
  async uploadImage(
    @Param("id") id: string,
    @Req() request: FastifyRequest,
    @Query("alt") alt?: string,
  ) {
    const { buffer, filename } = await this.readImageFile(request);
    return this.media.addProductImage(id, buffer, alt ?? "", filename);
  }

  @Post("products/:id/images/:imageId/replace")
  async replaceImage(
    @Param("id") id: string,
    @Param("imageId") imageId: string,
    @Req() request: FastifyRequest,
    @Query("alt") alt?: string,
  ) {
    const { buffer, filename } = await this.readImageFile(request);
    return this.media.replaceProductImage(id, imageId, buffer, filename, alt);
  }

  @Delete("products/:id/images/:imageId")
  deleteImage(@Param("id") id: string, @Param("imageId") imageId: string) {
    return this.media.deleteProductImage(id, imageId);
  }

  @Post("products/:id/images/:imageId")
  updateImage(
    @Param("id") id: string,
    @Param("imageId") imageId: string,
    @Body() body: unknown,
  ) {
    return this.media.updateProductImage(id, imageId, parseInput(imageUpdateSchema, body));
  }

  @Post("products/:id/images/order")
  reorderImages(@Param("id") id: string, @Body() body: unknown) {
    const input = parseInput(imagemReorderSchema, body);
    return this.media.reorderProductImages(id, input.ids);
  }

  /* ── Kategorijos ───────────────────────────────────────────── */

  @Get("categories")
  listCategories() {
    return this.catalog.listCategories();
  }

  @Post("categories")
  createCategory(@Body() body: unknown) {
    return this.catalog.createCategory(body);
  }

  @Post("categories/:id")
  updateCategory(@Param("id") id: string, @Body() body: unknown) {
    return this.catalog.updateCategory(id, body);
  }

  @Delete("categories/:id")
  deleteCategory(@Param("id") id: string) {
    return this.catalog.deleteCategory(id);
  }

  /* ── Turinys ───────────────────────────────────────────────── */

  @Get("pages")
  listPages() {
    return this.content.listPages();
  }

  @Get("pages/:id")
  getPage(@Param("id") id: string) {
    return this.content.getPage(id);
  }

  @Post("pages")
  createPage(@Body() body: unknown) {
    return this.content.createPage(body);
  }

  @Post("pages/:id")
  updatePage(@Param("id") id: string, @Body() body: unknown) {
    return this.content.updatePage(id, body);
  }

  @Delete("pages/:id")
  deletePage(@Param("id") id: string) {
    return this.content.deletePage(id);
  }

  @Get("stores")
  listStores() {
    return this.content.listStores();
  }

  @Post("stores")
  createStore(@Body() body: unknown) {
    return this.content.createStore(body);
  }

  @Post("stores/:id")
  updateStore(@Param("id") id: string, @Body() body: unknown) {
    return this.content.updateStore(id, body);
  }

  @Delete("stores/:id")
  deleteStore(@Param("id") id: string) {
    return this.content.deleteStore(id);
  }

  @Get("settings")
  getSettings() {
    return this.content.getSettings();
  }

  @Post("settings")
  updateSettings(@Body() body: unknown) {
    return this.content.updateSettings(body);
  }

  /* ── Darbuotojai (tik ADMIN) ───────────────────────────────── */

  @Get("staff")
  @Roles("ADMIN")
  listStaff() {
    return this.content.listStaff();
  }

  @Post("staff")
  @Roles("ADMIN")
  createStaff(@Body() body: unknown) {
    return this.content.createStaff(body);
  }

  @Post("staff/:id")
  @Roles("ADMIN")
  updateStaff(
    @Param("id") id: string,
    @Body() body: unknown,
    @CurrentUser() actor: User,
  ) {
    return this.content.updateStaff(id, body, actor);
  }

  /* ── Paslaugos ─────────────────────────────────────────────── */

  @Get("health")
  health(@Res({ passthrough: true }) reply: FastifyReply) {
    reply.header("Cache-Control", "no-store");
    return { ok: true };
  }
}

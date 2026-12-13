import { Controller, Get, Param, Query } from "@nestjs/common";
import { CatalogService } from "./catalog.service";

@Controller("catalog")
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get("products")
  list(@Query() query: Record<string, unknown>) {
    return this.catalog.list(query);
  }

  @Get("products/:slug")
  detail(@Param("slug") slug: string) {
    return this.catalog.getBySlug(slug);
  }

  @Get("products/:slug/related")
  related(@Param("slug") slug: string) {
    return this.catalog.related(slug);
  }

  @Get("categories")
  categories() {
    return this.catalog.categories();
  }

  @Get("featured")
  featured() {
    return this.catalog.featured();
  }

  @Get("news")
  news() {
    return this.catalog.news();
  }
}

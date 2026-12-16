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
  categories(@Query("context") context?: string) {
    return this.catalog.categories(context);
  }

  @Get("featured")
  featured(@Query("context") context?: string) {
    return this.catalog.featured(4, context);
  }

  @Get("news")
  news(@Query("context") context?: string) {
    return this.catalog.news(3, context);
  }

  @Get("price-range")
  priceRange() {
    return this.catalog.priceRange();
  }
}

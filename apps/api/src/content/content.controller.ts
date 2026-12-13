import { Controller, Get, Param } from "@nestjs/common";
import { ContentService } from "./content.service";

@Controller("content")
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get("settings")
  settings() {
    return this.content.settings();
  }

  @Get("stores")
  stores() {
    return this.content.stores();
  }

  @Get("pages")
  pages() {
    return this.content.pages();
  }

  @Get("pages/:slug")
  page(@Param("slug") slug: string) {
    return this.content.page(slug);
  }
}

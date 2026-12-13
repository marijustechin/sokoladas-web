import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { AdminCatalogService } from "./admin-catalog.service";
import { AdminContentService } from "./admin-content.service";
import { AdminController } from "./admin.controller";
import { MediaService } from "./media.service";

@Module({
  imports: [AuthModule],
  controllers: [AdminController],
  providers: [AdminCatalogService, AdminContentService, MediaService],
  exports: [MediaService],
})
export class AdminModule {}

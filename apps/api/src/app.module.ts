import { Module } from "@nestjs/common";
import { AdminModule } from "./admin/admin.module";
import { AuthModule } from "./auth/auth.module";
import { CatalogModule } from "./catalog/catalog.module";
import { ContentModule } from "./content/content.module";
import { HealthController } from "./health/health.controller";
import { InquiriesModule } from "./inquiries/inquiries.module";
import { OrdersModule } from "./orders/orders.module";
import { PrismaModule } from "./prisma/prisma.service";

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    CatalogModule,
    ContentModule,
    OrdersModule,
    InquiriesModule,
    AdminModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}

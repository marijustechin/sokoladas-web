import "./config/load-env";

import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { FastifyAdapter, type NestFastifyApplication } from "@nestjs/platform-fastify";
import fastifyCookie from "@fastify/cookie";
import fastifyHelmet from "@fastify/helmet";
import fastifyRateLimit from "@fastify/rate-limit";
import fastifyStatic from "@fastify/static";
import fastifyMultipart from "@fastify/multipart";
import path from "node:path";
import type { FastifyInstance } from "fastify";
import { mkdir } from "node:fs/promises";
import { AppModule } from "./app.module";
import { AllExceptionsFilter } from "./common/all-exceptions.filter";
import { allowedOrigins, env } from "./config/env";
import { MediaService } from "./admin/media.service";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

async function bootstrap(): Promise<void> {
  const config = env();
  const logger = new Logger("Bootstrap");

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      trustProxy: true,
      bodyLimit: 5 * 1024 * 1024,
      disableRequestLogging: true,
    }),
    { bufferLogs: true },
  );

  const fastify = app.getHttpAdapter().getInstance();
  // @fastify/* pluginų tipai generuojami su kitu Fastify TypeProvider variantu;
  // tai tipų, o ne veikimo problema. Registruojame per bendrą plugin tipo aliasą.
  const plugin = (value: unknown) =>
    value as Parameters<FastifyInstance["register"]>[0];

  await fastify.register(plugin(fastifyCookie));
  await fastify.register(plugin(fastifyHelmet), { contentSecurityPolicy: false });
  await fastify.register(plugin(fastifyRateLimit), {
    global: true,
    max: 1200,
    timeWindow: "1 minute",
    allowList: [],
  });
  await fastify.register(plugin(fastifyMultipart), {
    limits: { fileSize: 15 * 1024 * 1024, files: 1, fields: 10 },
  });

  const media = app.get(MediaService);
  await media.ensureDirectories();
  await mkdir(path.join(media.uploadsRoot(), "products"), { recursive: true });
  await fastify.register(plugin(fastifyStatic), {
    root: media.uploadsRoot(),
    prefix: "/media/",
    cacheControl: true,
    maxAge: "365d",
    immutable: true,
  });

  app.setGlobalPrefix("api");
  app.useGlobalFilters(new AllExceptionsFilter());

  const origins = allowedOrigins();
  fastify.addHook("onRequest", (request, reply, done) => {
      if (!SAFE_METHODS.has(request.method)) {
        const origin = request.headers.origin;
        if (origin && !origins.includes(origin)) {
          void reply.status(403).send({
            error: { code: "ORIGIN", message: "Užklausa iš neleidžiamos kilmės" },
          });
          return;
        }
      }
      reply.header("X-Content-Type-Options", "nosniff");
      reply.header("Referrer-Policy", "strict-origin-when-cross-origin");
      done();
  });

  app.enableShutdownHooks();

  await app.listen({ port: config.API_PORT, host: "0.0.0.0" });
  logger.log(`API klausosi :${config.API_PORT} (demo=${config.DEMO_MODE})`);
}

void bootstrap();

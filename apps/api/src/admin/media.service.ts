import { Injectable, Logger } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp, { type Metadata } from "sharp";
import { AppError } from "../common/app-error";
import { PrismaService } from "../prisma/prisma.service";

const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "avif", "heif", "tiff"]);
const FORMAT_INFO: Record<string, { ext: string; mime: string }> = {
  jpeg: { ext: "jpg", mime: "image/jpeg" },
  png: { ext: "png", mime: "image/png" },
  webp: { ext: "webp", mime: "image/webp" },
  avif: { ext: "avif", mime: "image/avif" },
  heif: { ext: "avif", mime: "image/avif" },
  tiff: { ext: "tiff", mime: "image/tiff" },
};
const MAX_BYTES = 15 * 1024 * 1024;
const MAX_IMAGES_PER_PRODUCT = 8;
const WIDTHS = [480, 960, 1600];

export interface UploadedImage {
  variants: Array<{ width: number; path: string }>;
  width: number;
  height: number;
  originalPath: string;
  originalMime: string;
  originalSize: number;
}

@Injectable()
export class MediaService {
  private readonly logger = new Logger("Media");

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Nuotraukų saugykla. DEV — `apps/api/uploads`, Docker — priskyrus
   * `UPLOADS_DIR` į išorinį volume.
   */
  uploadsRoot(): string {
    return process.env.UPLOADS_DIR
      ? path.resolve(process.env.UPLOADS_DIR)
      : path.resolve(process.cwd(), "uploads");
  }

  async ensureDirectories(): Promise<void> {
    await mkdir(path.join(this.uploadsRoot(), "products"), { recursive: true });
    await mkdir(path.join(this.uploadsRoot(), "originals"), { recursive: true });
  }

  async processImage(buffer: Buffer): Promise<UploadedImage> {
    if (buffer.length === 0) throw AppError.validation("Failas tuščias");
    if (buffer.length > MAX_BYTES) {
      throw AppError.validation("Nuotrauka per didelė (iki 15 MB)");
    }

    let meta: Metadata;
    try {
      meta = await sharp(buffer).metadata();
    } catch {
      throw AppError.validation("Failas nėra tinkama nuotrauka");
    }
    if (!meta.format || !ALLOWED_FORMATS.has(meta.format)) {
      throw AppError.validation("Leidžiami formatai: JPEG, PNG, WebP, AVIF, TIFF");
    }
    if (!meta.width || !meta.height) {
      throw AppError.validation("Nepavyko nustatyti nuotraukos dydžio");
    }

    const format = FORMAT_INFO[meta.format] ?? { ext: "bin", mime: "application/octet-stream" };
    const base = randomUUID();
    const widths = WIDTHS.filter((width) => width <= meta.width!);
    if (widths.length === 0) widths.push(Math.min(meta.width, 480));

    const productsDir = path.join(this.uploadsRoot(), "products");
    const originalsDir = path.join(this.uploadsRoot(), "originals");
    await mkdir(productsDir, { recursive: true });
    await mkdir(originalsDir, { recursive: true });

    // Originalas išsaugomas nepakeistu turiniu; vartotojas visada gali grįžti
    // prie fotografo kompozicijos ir kokybės.
    const originalFilename = `${base}.${format.ext}`;
    await writeFile(path.join(originalsDir, originalFilename), buffer);

    const variants: Array<{ width: number; path: string }> = [];
    let primary: { width: number; height: number; path: string } | null = null;

    for (const width of widths) {
      const filename = `${base}-${width}.webp`;
      const output = await sharp(buffer)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 82, effort: 4 })
        .toBuffer({ resolveWithObject: true });

      await writeFile(path.join(productsDir, filename), output.data);
      const variantPath = `/media/products/${filename}`;
      variants.push({ width: output.info.width, path: variantPath });
      if (!primary || width > primary.width) {
        primary = { width: output.info.width, height: output.info.height, path: variantPath };
      }
    }

    if (!primary) throw AppError.validation("Nepavyko paruošti nuotraukos");

    return {
      variants,
      width: primary.width,
      height: primary.height,
      originalPath: `/media/originals/${originalFilename}`,
      originalMime: format.mime,
      originalSize: buffer.length,
    };
  }

  async addProductImage(productId: string, buffer: Buffer, alt: string, originalFilename?: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: { images: true, category: { select: { name: true } } },
    });
    if (!product) throw AppError.notFound("Prekė nerasta");
    if (product.images.length >= MAX_IMAGES_PER_PRODUCT) {
      throw AppError.validation(`Vienai prekei galima įkelti iki ${MAX_IMAGES_PER_PRODUCT} nuotraukų`);
    }

    const processed = await this.processImage(buffer);
    const position = product.images.reduce((max, image) => Math.max(max, image.position), -1) + 1;

    return this.prisma.productImage.create({
      data: {
        productId,
        path: processed.variants[processed.variants.length - 1].path,
        width: processed.width,
        height: processed.height,
        alt: alt.trim() || product.name,
        position,
        variants: processed.variants,
        originalPath: processed.originalPath,
        originalFilename: originalFilename?.trim().slice(0, 255) || null,
        originalMime: processed.originalMime,
        originalSize: processed.originalSize,
      },
    });
  }

  async replaceProductImage(
    productId: string,
    imageId: string,
    buffer: Buffer,
    originalFilename?: string,
    alt?: string,
  ) {
    const image = await this.prisma.productImage.findFirst({
      where: { id: imageId, productId },
    });
    if (!image) throw AppError.notFound("Nuotrauka nerasta");

    const processed = await this.processImage(buffer);
    const updated = await this.prisma.productImage.update({
      where: { id: imageId },
      data: {
        path: processed.variants[processed.variants.length - 1].path,
        width: processed.width,
        height: processed.height,
        variants: processed.variants,
        originalPath: processed.originalPath,
        originalFilename: originalFilename?.trim().slice(0, 255) || null,
        originalMime: processed.originalMime,
        originalSize: processed.originalSize,
        ...(alt !== undefined ? { alt: alt.trim().slice(0, 200) || image.alt } : {}),
      },
    });
    await this.removeFiles(image.path, image.variants, image.originalPath);
    return updated;
  }

  async deleteProductImage(productId: string, imageId: string): Promise<{ ok: true }> {
    const image = await this.prisma.productImage.findFirst({
      where: { id: imageId, productId },
    });
    if (!image) throw AppError.notFound("Nuotrauka nerasta");

    await this.prisma.productImage.delete({ where: { id: image.id } });
    await this.removeFiles(image.path, image.variants, image.originalPath);
    return { ok: true };
  }

  async reorderProductImages(productId: string, ids: string[]): Promise<{ ok: true }> {
    const images = await this.prisma.productImage.findMany({ where: { productId } });
    const known = new Set(images.map((image) => image.id));
    if (ids.length !== images.length || ids.some((id) => !known.has(id))) {
      throw AppError.validation("Netinkamas nuotraukų sąrašas");
    }

    await this.prisma.$transaction(
      ids.map((id, index) =>
        this.prisma.productImage.update({ where: { id }, data: { position: index } }),
      ),
    );
    return { ok: true };
  }

  async updateProductImage(
    productId: string,
    imageId: string,
    data: { alt?: string; position?: number },
  ) {
    const image = await this.prisma.productImage.findFirst({ where: { id: imageId, productId } });
    if (!image) throw AppError.notFound("Nuotrauka nerasta");

    return this.prisma.productImage.update({
      where: { id: imageId },
      data: {
        ...(data.alt !== undefined ? { alt: data.alt.slice(0, 200) } : {}),
        ...(data.position !== undefined ? { position: Math.max(0, Math.trunc(data.position)) } : {}),
      },
    });
  }

  async deleteProductFiles(productId: string): Promise<void> {
    const images = await this.prisma.productImage.findMany({ where: { productId } });
    await Promise.all(
      images.map((image) => this.removeFiles(image.path, image.variants, image.originalPath)),
    );
  }

  private async removeFiles(
    primaryPath: string,
    variants: unknown,
    originalPath?: string | null,
  ): Promise<void> {
    const paths = new Set<string>([primaryPath]);
    if (originalPath) paths.add(originalPath);
    if (Array.isArray(variants)) {
      for (const variant of variants) {
        if (variant && typeof variant === "object" && "path" in variant) {
          paths.add(String((variant as { path: unknown }).path));
        }
      }
    }

    for (const mediaPath of paths) {
      const match = /^\/media\/(products|originals)\/([^/]+)$/.exec(mediaPath);
      if (!match) continue;
      const [, folder, filename] = match;
      const filePath = path.join(this.uploadsRoot(), folder, filename);
      await unlink(filePath).catch((error: NodeJS.ErrnoException) => {
        if (error.code !== "ENOENT") {
          this.logger.warn(`Nepavyko ištrinti ${filePath}: ${error.message}`);
        }
      });
    }
  }
}

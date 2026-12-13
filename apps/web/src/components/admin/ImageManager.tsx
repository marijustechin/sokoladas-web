"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import type { ProductImage } from "@/lib/types";
import { btnSecondary, input, label } from "@/lib/ui";
import { TrashIcon } from "@/components/icons";

export function ImageManager({
  productId,
  images,
  productName,
}: {
  productId: string;
  images: ProductImage[];
  productName: string;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [alt, setAlt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [working, setWorking] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function upload() {
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError("Pasirinkite nuotrauką");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const data = new FormData();
      data.append("file", file);
      await apiClient<ProductImage>(
        `/admin/products/${productId}/images?alt=${encodeURIComponent(alt || productName)}`,
        { method: "POST", formData: data },
      );
      setAlt("");
      if (fileRef.current) fileRef.current.value = "";
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Nepavyko įkelti nuotraukos",
      );
    } finally {
      setUploading(false);
    }
  }

  async function remove(imageId: string) {
    if (!window.confirm("Ištrinti šią nuotrauką?")) return;
    setWorking(imageId);
    setError(null);
    try {
      await apiClient(`/admin/products/${productId}/images/${imageId}`, {
        method: "DELETE",
      });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nepavyko ištrinti");
    } finally {
      setWorking(null);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const ids = images.map((image) => image.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    setWorking("order");
    try {
      await apiClient(`/admin/products/${productId}/images/order`, {
        method: "POST",
        body: { ids },
      });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nepavyko pakeisti tvarkos");
    } finally {
      setWorking(null);
    }
  }

  async function saveAlt(imageId: string, value: string) {
    setWorking(imageId);
    try {
      await apiClient(`/admin/products/${productId}/images/${imageId}`, {
        method: "POST",
        body: { alt: value },
      });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nepavyko išsaugoti aprašo");
    } finally {
      setWorking(null);
    }
  }

  return (
    <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-chocolate-900">Nuotraukos</h2>
        <span className="text-[11px] text-muted">{images.length} / 8</span>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-muted">
        Įkelkite originalią nuotrauką — sistema automatiškai paruoš 480, 960 ir
        1600 px WebP variantus. Pirmoji nuotrauka naudojama kortelėje.
      </p>

      {error ? (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
      ) : null}

      {images.length > 0 ? (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image, index) => (
            <li key={image.id} className="overflow-hidden rounded-xl border border-chocolate-800/10">
              <div className="aspect-square bg-cream">
                <img
                  src={image.path}
                  alt={image.alt}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="space-y-2 p-2">
                <label className="sr-only" htmlFor={`alt-${image.id}`}>
                  Nuotraukos aprašymas
                </label>
                <input
                  id={`alt-${image.id}`}
                  defaultValue={image.alt}
                  onBlur={(event) => {
                    if (event.target.value !== image.alt) {
                      void saveAlt(image.id, event.target.value);
                    }
                  }}
                  className="w-full rounded-md border border-chocolate-800/10 px-2 py-1 text-[11px]"
                  placeholder="Alt tekstas"
                />
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => move(index, -1)}
                      disabled={index === 0 || working !== null}
                      className="rounded px-1.5 py-1 text-[11px] text-chocolate-700 hover:bg-chocolate-50 disabled:opacity-30"
                      aria-label="Perkelti aukščiau"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, 1)}
                      disabled={index === images.length - 1 || working !== null}
                      className="rounded px-1.5 py-1 text-[11px] text-chocolate-700 hover:bg-chocolate-50 disabled:opacity-30"
                      aria-label="Perkelti žemiau"
                    >
                      ↓
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    {index === 0 ? (
                      <span className="rounded bg-cream px-1.5 py-0.5 text-[9px] font-bold uppercase text-chocolate-700">
                        Pirma
                      </span>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => remove(image.id)}
                      disabled={working !== null}
                      className="rounded p-1 text-muted hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                      aria-label="Ištrinti nuotrauką"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-chocolate-800/20 px-4 py-6 text-center text-xs text-muted">
          Nuotraukų dar nėra. Gaminys bus rodomas su tuščiu kremo fonu.
        </p>
      )}

      <div className="mt-5 space-y-3 border-t border-chocolate-800/10 pt-4">
        <div>
          <label htmlFor="image-alt" className={label}>
            Nuotraukos aprašymas (alt)
          </label>
          <input
            id="image-alt"
            value={alt}
            onChange={(event) => setAlt(event.target.value)}
            className={input}
            placeholder={productName}
          />
        </div>
        <div>
          <label htmlFor="image-file" className={label}>
            Failas (JPEG, PNG, WebP, AVIF, TIFF · iki 15 MB)
          </label>
          <input
            id="image-file"
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/tiff"
            className="block w-full text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-chocolate-800 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-cream hover:file:bg-chocolate-900"
          />
        </div>
        <button
          type="button"
          onClick={upload}
          disabled={uploading || images.length >= 8}
          className={btnSecondary}
        >
          {uploading ? "Apdorojama…" : "Įkelti nuotrauką"}
        </button>
      </div>
    </section>
  );
}

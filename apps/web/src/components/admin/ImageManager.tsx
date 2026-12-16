"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ApiError, apiClient } from "@/lib/api";
import type { ProductImage } from "@/lib/types";
import { TrashIcon, PlusIcon } from "@/components/icons";

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/tiff";
const MAX_IMAGES = 8;

export interface PendingImageFile {
  id: string;
  file: File;
  previewUrl: string;
}

export function ImageManager({
  productId,
  images,
  productName,
  pendingFiles,
  onPendingChange,
}: {
  productId?: string;
  images: ProductImage[];
  productName: string;
  pendingFiles: PendingImageFile[];
  onPendingChange: (next: PendingImageFile[]) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [working, setWorking] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const total = images.length + pendingFiles.length;

  function addFiles(files: File[]) {
    if (files.length === 0) return;
    const remaining = MAX_IMAGES - total;
    if (files.length > remaining) {
      setError(`Galima pridėti dar ${Math.max(0, remaining)} nuotraukas (iš viso iki 8).`);
      return;
    }
    setError(null);
    const next = files.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    onPendingChange([...pendingFiles, ...next]);
  }

  function movePending(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= pendingFiles.length) return;
    const next = [...pendingFiles];
    [next[index], next[target]] = [next[target], next[index]];
    onPendingChange(next);
  }

  function removePending(id: string) {
    const target = pendingFiles.find((item) => item.id === id);
    if (target) URL.revokeObjectURL(target.previewUrl);
    onPendingChange(pendingFiles.filter((item) => item.id !== id));
  }

  async function replace(imageId: string, file: File) {
    if (!productId) return;
    setWorking(`replace-${imageId}`);
    setError(null);
    try {
      const data = new FormData();
      data.append("file", file);
      await apiClient<ProductImage>(
        `/admin/products/${productId}/images/${imageId}/replace?alt=${encodeURIComponent(productName)}`,
        { method: "POST", formData: data },
      );
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Nepavyko pakeisti nuotraukos",
      );
    } finally {
      setWorking(null);
    }
  }

  async function remove(imageId: string) {
    if (!productId) return;
    if (!window.confirm("Ištrinti šią nuotrauką?")) return;
    setWorking(`delete-${imageId}`);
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

  async function reorderImages(ids: string[], marker = "order") {
    if (!productId) return;
    setWorking(marker);
    setError(null);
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

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const ids = images.map((image) => image.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    void reorderImages(ids);
  }

  function makePrimary(imageId: string) {
    const ids = [
      imageId,
      ...images.filter((image) => image.id !== imageId).map((image) => image.id),
    ];
    void reorderImages(ids, `primary-${imageId}`);
  }

  return (
    <section className="rounded-2xl border border-chocolate-800/10 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-chocolate-900">Prekės nuotraukos</h2>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            Pirmoji nuotrauka naudojama kaip pagrindinė. Pasirinktos nuotraukos
            įkeliamos paspaudus „Išsaugoti pakeitimus“.
          </p>
        </div>
        <span className="text-[11px] text-muted">{total} / {MAX_IMAGES}</span>
      </div>

      {error ? (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
      ) : null}

      <div className="mt-4">
        <input
          id="product-image-input"
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT}
          className="sr-only"
          onChange={(event) => {
            addFiles(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
        <label
          htmlFor="product-image-input"
          className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-chocolate-800/20 bg-cream/25 px-4 py-6 text-center transition hover:border-caramel hover:bg-cream/40 ${
            total >= MAX_IMAGES ? "pointer-events-none opacity-50" : ""
          }`}
        >
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-chocolate-800">
            <PlusIcon className="h-4 w-4 text-caramel" />
            Pasirinkti nuotraukas
          </span>
          <span className="text-[11px] text-muted">
            Galima pasirinkti vieną ar kelias nuotraukas
          </span>
        </label>
      </div>

      {images.length > 0 ? (
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {images.map((image, index) => (
            <li key={image.id} className="overflow-hidden rounded-xl border border-chocolate-800/10">
              <div className="aspect-[2/1] bg-cream">
                <img
                  src={image.path}
                  alt={image.alt || productName}
                  className="h-full w-full object-contain"
                  loading="lazy"
                />
              </div>
              <div className="space-y-2 p-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {index === 0 ? (
                    <span className="rounded bg-cream px-2 py-1 text-[9px] font-bold uppercase text-chocolate-700">
                      Pagrindinė
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => makePrimary(image.id)}
                      disabled={working !== null}
                      className="rounded px-2 py-1 text-[10px] font-semibold text-chocolate-700 underline underline-offset-2 hover:bg-chocolate-50 disabled:opacity-30"
                    >
                      Padaryti pagrindine
                    </button>
                  )}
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
                  <input
                    id={`replace-image-${image.id}`}
                    type="file"
                    accept={ACCEPT}
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void replace(image.id, file);
                      event.target.value = "";
                    }}
                  />
                  <label
                    htmlFor={`replace-image-${image.id}`}
                    className="cursor-pointer rounded px-2 py-1 text-[10px] font-semibold text-chocolate-700 underline underline-offset-2 hover:bg-chocolate-50"
                  >
                    {working === `replace-${image.id}` ? "Keičiama…" : "Pakeisti"}
                  </label>
                  <button
                    type="button"
                    onClick={() => remove(image.id)}
                    disabled={working !== null}
                    className="ml-auto rounded p-1.5 text-muted hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                    aria-label="Ištrinti nuotrauką"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {pendingFiles.length > 0 ? (
        <div className="mt-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
            Paruoštos įkelti nuotraukos
          </p>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {pendingFiles.map((item, index) => (
              <li
                key={item.id}
                className="overflow-hidden rounded-xl border border-caramel/40 bg-cream/20"
              >
                <div className="aspect-[2/1] bg-cream">
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5 p-2.5">
                  {images.length === 0 && index === 0 ? (
                    <span className="rounded bg-cream px-2 py-1 text-[9px] font-bold uppercase text-chocolate-700">
                      Pagrindinė
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => movePending(index, -1)}
                    disabled={index === 0}
                    className="rounded px-1.5 py-1 text-[11px] text-chocolate-700 hover:bg-chocolate-50 disabled:opacity-30"
                    aria-label="Perkelti aukščiau"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => movePending(index, 1)}
                    disabled={index === pendingFiles.length - 1}
                    className="rounded px-1.5 py-1 text-[11px] text-chocolate-700 hover:bg-chocolate-50 disabled:opacity-30"
                    aria-label="Perkelti žemiau"
                  >
                    ↓
                  </button>
                  <span className="min-w-0 flex-1 truncate text-[10px] text-muted" title={item.file.name}>
                    {item.file.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => removePending(item.id)}
                    className="rounded p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
                    aria-label={`Pašalinti ${item.file.name}`}
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {images.length === 0 && pendingFiles.length === 0 ? (
        <p className="mt-3 text-center text-xs text-muted">
          Nuotraukų dar nėra.
        </p>
      ) : null}
    </section>
  );
}

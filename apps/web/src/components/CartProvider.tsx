"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export interface CartItem {
  productId: string;
  variantId: string | null;
  variantName: string;
  slug: string;
  name: string;
  priceCents: number;
  imagePath: string | null;
  imageAlt: string;
  quantity: number;
}

export function cartLineKey(item: Pick<CartItem, "productId" | "variantId">): string {
  return `${item.productId}:${item.variantId ?? ""}`;
}

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  count: number;
  add: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  remove: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
}

// Tas pats raktas išlaiko esamo krepšelio suderinamumą; seni įrašai neturi
// variantId ir įkeliami kaip paprasti gaminiai.
const STORAGE_KEY = "sm-cart-v1";
const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is CartItem => {
        if (!item || typeof item !== "object") return false;
        const candidate = item as Partial<CartItem>;
        return (
          typeof candidate.productId === "string" &&
          typeof candidate.slug === "string" &&
          typeof candidate.name === "string" &&
          typeof candidate.priceCents === "number" &&
          typeof candidate.quantity === "number" &&
          candidate.quantity > 0
        );
      })
      .map((item) => ({
        ...item,
        variantId: typeof item.variantId === "string" ? item.variantId : null,
        variantName: typeof item.variantName === "string" ? item.variantName : "",
      }))
      .slice(0, 40);
  } catch {
    return [];
  }
}

/**
 * Krepšelis laikomas localStorage, o Reactui pateikiamas per išorinę saugyklą.
 * Taip išvengiama hidratacijos neatitikimo ir nereikia sinchronizuoti state
 * efektais.
 */
let snapshot: CartItem[] | null = null;
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

function getSnapshot(): CartItem[] {
  if (snapshot === null) snapshot = readStorage();
  return snapshot;
}

function getServerSnapshot(): null {
  return null;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    snapshot = readStorage();
    emit();
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function commit(next: CartItem[]): void {
  snapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // privatus režimas arba pilna saugykla — krepšelis lieka atmintyje
  }
  emit();
}

export function CartProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const add = useCallback((item: Omit<CartItem, "quantity">, quantity = 1) => {
    const current = getSnapshot();
    const key = cartLineKey(item);
    const exists = current.find((entry) => cartLineKey(entry) === key);
    commit(
      exists
        ? current.map((entry) =>
            cartLineKey(entry) === key
              ? { ...entry, quantity: Math.min(50, entry.quantity + quantity) }
              : entry,
          )
        : [...current, { ...item, quantity: Math.max(1, Math.min(50, quantity)) }],
    );
  }, []);

  const remove = useCallback((key: string) => {
    commit(getSnapshot().filter((item) => cartLineKey(item) !== key));
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    commit(
      getSnapshot()
        .map((item) =>
          cartLineKey(item) === key
            ? { ...item, quantity: Math.max(0, Math.min(50, quantity)) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const clear = useCallback(() => commit([]), []);

  const items = useMemo(() => state ?? [], [state]);
  const value = useMemo(
    () => ({
      items,
      hydrated: state !== null,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      add,
      remove,
      setQuantity,
      clear,
    }),
    [items, state, add, remove, setQuantity, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart turi būti naudojamas CartProvider viduje");
  return context;
}

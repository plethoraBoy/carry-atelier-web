"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { cartKey } from "@/lib/format";
import { PROMOS, totals } from "@/lib/pricing";
import { PRODUCTS } from "@/lib/products";
import type { CartItem, Order } from "@/lib/types";

type Toast = { id: number; title: string; detail?: string };

type Store = {
  items: CartItem[];
  wishlist: string[];
  orders: Order[];
  promo: string;
  drawerOpen: boolean;
  hydrated: boolean;
  toast: Toast | null;
  count: number;
  summary: ReturnType<typeof totals>;
  add: (slug: string, color: string, qty?: number, openDrawer?: boolean) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  toggleWish: (slug: string) => void;
  applyPromo: (code: string) => boolean;
  clearPromo: () => void;
  setDrawer: (open: boolean) => void;
  notify: (title: string, detail?: string) => void;
  addOrder: (order: Order) => void;
};

const Ctx = createContext<Store | null>(null);

function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as T;
        queueMicrotask(() => setValue(parsed));
      }
    } catch {
      /* ignore malformed storage */
    }
    queueMicrotask(() => setHydrated(true));
  }, [key]);
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  }, [key, value, hydrated]);
  return [value, setValue, hydrated] as const;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems, cartHydrated] = useStored<CartItem[]>("mare.cart", []);
  const [wishlist, setWishlist, wishHydrated] = useStored<string[]>("mare.wishlist", []);
  const [promo, setPromo, promoHydrated] = useStored<string>("mare.promo", "");
  const [orders, setOrders, ordersHydrated] = useStored<Order[]>("mare.orders", []);
  const [drawerOpen, setDrawer] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const hydrated = cartHydrated && wishHydrated && promoHydrated && ordersHydrated;

  const notify = useCallback((title: string, detail?: string) => {
    const id = Date.now() + Math.random();
    setToast({ id, title, detail });
    setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 3200);
  }, []);

  const add = useCallback((slug: string, color: string, qty = 1, openDrawer = true) => {
    const product = PRODUCTS.find((p) => p.slug === slug);
    if (!product) return;
    const chosen = product.colors.find((c) => c.name === color) ?? product.colors[0];
    const key = cartKey(slug, chosen.name);
    setItems((prev) => {
      const found = prev.find((i) => i.key === key);
      if (found) return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(20, i.qty + qty) } : i));
      return [...prev, { key, slug, color: chosen.name, qty }];
    });
    notify("Added to bag", `${product.name} · ${chosen.name}`);
    if (openDrawer) setDrawer(true);
  }, [setItems, notify]);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      qty <= 0 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, qty: Math.min(20, qty) } : i))
    );
  }, [setItems]);

  const remove = useCallback((key: string) => setItems((prev) => prev.filter((i) => i.key !== key)), [setItems]);
  const clear = useCallback(() => { setItems([]); setPromo(""); }, [setItems, setPromo]);

  const toggleWish = useCallback((slug: string) => {
    setWishlist((prev) => {
      const has = prev.includes(slug);
      notify(has ? "Removed from saved" : "Saved to your list");
      return has ? prev.filter((s) => s !== slug) : [...prev, slug];
    });
  }, [setWishlist, notify]);

  const applyPromo = useCallback((code: string) => {
    const up = code.trim().toUpperCase();
    if (PROMOS[up]) { setPromo(up); notify("Code applied", `${Math.round(PROMOS[up] * 100)}% off your bag`); return true; }
    notify("Code not recognised", "Try ATELIER10 or FIRST15");
    return false;
  }, [setPromo, notify]);

  const clearPromo = useCallback(() => setPromo(""), [setPromo]);
  const addOrder = useCallback((order: Order) => setOrders((prev) => [order, ...prev].slice(0, 50)), [setOrders]);

  const count = items.reduce((n, i) => n + i.qty, 0);
  const summary = useMemo(() => totals(items, "standard", promo || undefined), [items, promo]);

  const value: Store = {
    items, wishlist, orders, promo, drawerOpen, hydrated, toast, count, summary,
    add, setQty, remove, clear, toggleWish, applyPromo, clearPromo, setDrawer, notify, addOrder,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

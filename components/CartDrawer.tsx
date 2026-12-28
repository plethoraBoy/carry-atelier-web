"use client";

import { BagThumb } from "@/components/three/BagThumb";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { useStore } from "@/components/StoreProvider";
import { money } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/products";

export function CartDrawer() {
  const { drawerOpen, setDrawer, summary, setQty, remove } = useStore();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDrawer(false); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [drawerOpen, setDrawer]);

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - summary.subtotal);
  const progress = Math.min(100, (summary.subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping bag">
          <motion.button
            type="button"
            aria-label="Close bag"
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setDrawer(false)}
          />
          <motion.aside
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 36 }}
            className="absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-ivory shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <div className="flex items-baseline gap-3">
                <h2 className="font-display text-3xl">Your bag</h2>
                <span className="eyebrow text-ink/50">{summary.lines.reduce((n, l) => n + l.qty, 0)} items</span>
              </div>
              <button type="button" onClick={() => setDrawer(false)} aria-label="Close bag" className="p-2 hover:opacity-60">
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            <div className="border-b border-ink/10 bg-sky-pale/50 px-6 py-3.5">
              <p className="text-[12px] text-ink/75">
                {remaining > 0 ? (
                  <>You are <strong className="font-medium">{money(remaining)}</strong> away from complimentary standard shipping.</>
                ) : (
                  <>Complimentary standard shipping unlocked.</>
                )}
              </p>
              <div className="mt-2 h-[2px] w-full bg-ink/10">
                <motion.div className="h-full bg-sky-deep" initial={false} animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }} />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6">
              {summary.lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag size={38} strokeWidth={1} className="text-ink/30" />
                  <p className="mt-5 font-display text-2xl">Your bag is quiet</p>
                  <p className="mt-2 max-w-[240px] text-sm text-ink/60">Pieces made to last a lifetime are waiting in the collection.</p>
                  <Link href="/shop" onClick={() => setDrawer(false)} className="mt-6 inline-flex items-center gap-2 border-b border-ink pb-1 text-xs uppercase tracking-[0.16em]">
                    Explore the collection <ArrowRight size={14} />
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-ink/10">
                  <AnimatePresence initial={false}>
                    {summary.lines.map((line) => (
                      <motion.li
                        key={line.key}
                        layout
                        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }}
                        transition={{ duration: 0.25 }}
                        className="flex gap-4 py-5"
                      >
                        <Link href={`/product/${line.slug}`} onClick={() => setDrawer(false)} className="h-28 w-24 shrink-0 overflow-hidden bg-sky-pale">
                          <BagThumb slug={line.slug} color={line.color} label={`${line.name} in ${line.color}, three-dimensional view`} />
                        </Link>
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <Link href={`/product/${line.slug}`} onClick={() => setDrawer(false)} className="font-display text-lg leading-tight hover:underline">{line.name}</Link>
                                <p className="mt-1 text-xs text-ink/55">{line.color}</p>
                              </div>
                              <button type="button" onClick={() => remove(line.key)} aria-label={`Remove ${line.name}`} className="p-1 text-ink/40 hover:text-ink">
                                <Trash2 size={15} strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center border border-ink/15">
                              <button type="button" onClick={() => setQty(line.key, line.qty - 1)} aria-label="Decrease quantity" className="p-1.5 hover:bg-paper"><Minus size={13} /></button>
                              <span className="w-7 text-center text-xs tabular-nums">{line.qty}</span>
                              <button type="button" onClick={() => setQty(line.key, line.qty + 1)} aria-label="Increase quantity" className="p-1.5 hover:bg-paper"><Plus size={13} /></button>
                            </div>
                            <span className="text-sm tabular-nums">{money(line.price * line.qty)}</span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {summary.lines.length > 0 && (
              <div className="border-t border-ink/10 px-6 py-5">
                <div className="flex items-baseline justify-between">
                  <span className="eyebrow text-ink/60">Subtotal</span>
                  <span className="font-display text-2xl tabular-nums">{money(summary.subtotal)}</span>
                </div>
                <p className="mt-1 text-[11px] text-ink/50">Shipping and taxes calculated at checkout.</p>
                <div className="mt-4 flex flex-col gap-2">
                  <Link href="/checkout" onClick={() => setDrawer(false)} className="flex w-full items-center justify-center gap-2 bg-ink px-6 py-4 text-xs uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-ink-soft">
                    Checkout <ArrowRight size={15} />
                  </Link>
                  <Link href="/cart" onClick={() => setDrawer(false)} className="py-2 text-center text-[11px] uppercase tracking-[0.16em] text-ink/60 hover:text-ink">
                    View full bag
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

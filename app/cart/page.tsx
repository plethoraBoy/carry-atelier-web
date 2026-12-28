"use client";

import { BagThumb } from "@/components/three/BagThumb";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useStore } from "@/components/StoreProvider";
import { money, moneyExact } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/products";

export default function CartPage() {
  const { summary, setQty, remove, promo, applyPromo, clearPromo, hydrated } = useStore();
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - summary.subtotal);

  return (
    <div className="mx-auto max-w-[1280px] px-5 pb-24 pt-12 sm:px-8 lg:px-12 lg:pt-16">
      <div className="flex flex-col justify-between gap-4 border-b border-ink/12 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-sky-deep">Your selection</p>
          <h1 className="font-display mt-3 text-[clamp(2.8rem,5.6vw,5.2rem)] leading-none">Shopping bag</h1>
        </div>
        <Link href="/shop" className="inline-flex items-center gap-2 self-start border-b border-ink pb-1 text-[11px] uppercase tracking-[0.16em] hover:text-sky-deep sm:self-auto">
          Continue shopping <ArrowUpRight size={14} />
        </Link>
      </div>

      {!hydrated ? (
        <div className="py-24 text-center text-sm text-ink/50">Loading your bag…</div>
      ) : summary.lines.length === 0 ? (
        <div className="flex flex-col items-center py-28 text-center">
          <ShoppingBag size={46} strokeWidth={1} className="text-ink/25" />
          <h2 className="font-display mt-6 text-4xl">Your bag is quiet</h2>
          <p className="mt-3 max-w-sm text-sm text-ink/60">Nothing chosen yet. Explore the collection to find a piece that stays with you.</p>
          <Link href="/shop" className="mt-8 inline-flex items-center gap-2 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory hover:bg-ink-soft">
            View the collection <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-12 lg:grid-cols-[1.5fr_0.85fr] lg:gap-16">
          <div>
            <div className="mb-6 bg-sky-pale/60 px-5 py-3.5 text-xs text-ink/75">
              {remaining > 0 ? (
                <>Add <strong className="font-medium">{money(remaining)}</strong> more for complimentary standard shipping.</>
              ) : (
                <>Complimentary standard shipping unlocked.</>
              )}
            </div>
            <ul className="divide-y divide-ink/12 border-y border-ink/12">
              <AnimatePresence initial={false}>
                {summary.lines.map((line) => (
                  <motion.li key={line.key} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 24 }} className="flex gap-5 py-6 sm:gap-7">
                    <Link href={`/product/${line.slug}`} className="h-36 w-28 shrink-0 overflow-hidden bg-sky-pale sm:h-44 sm:w-36">
                      <BagThumb slug={line.slug} color={line.color} label={`${line.name} in ${line.color}, three-dimensional view`} />
                    </Link>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link href={`/product/${line.slug}`} className="font-display text-2xl leading-tight hover:underline">{line.name}</Link>
                          <p className="mt-1 text-xs text-ink/55">Colour: {line.color}</p>
                          <p className="mt-1 text-xs text-ink/45">{money(line.price)} each</p>
                        </div>
                        <button type="button" onClick={() => remove(line.key)} aria-label={`Remove ${line.name}`} className="p-1 text-ink/40 hover:text-ink"><Trash2 size={16} strokeWidth={1.5} /></button>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center border border-ink/20">
                          <button type="button" onClick={() => setQty(line.key, line.qty - 1)} aria-label="Decrease quantity" className="p-2.5 hover:bg-paper"><Minus size={13} /></button>
                          <span className="w-8 text-center text-xs tabular-nums">{line.qty}</span>
                          <button type="button" onClick={() => setQty(line.key, line.qty + 1)} aria-label="Increase quantity" className="p-2.5 hover:bg-paper"><Plus size={13} /></button>
                        </div>
                        <span className="font-display text-xl tabular-nums">{moneyExact(line.price * line.qty)}</span>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="font-display text-3xl">Order summary</h2>
            <div className="mt-6 space-y-3 border-y border-ink/12 py-6 text-sm">
              <div className="flex justify-between"><span className="text-ink/65">Subtotal</span><span className="tabular-nums">{moneyExact(summary.subtotal)}</span></div>
              {summary.discount > 0 && (
                <div className="flex justify-between text-sky-deep"><span>Promo ({promo})</span><span className="tabular-nums">−{moneyExact(summary.discount)}</span></div>
              )}
              <div className="flex justify-between"><span className="text-ink/65">Standard shipping</span><span className="tabular-nums">{summary.shippingCost === 0 ? "Complimentary" : moneyExact(summary.shippingCost)}</span></div>
              <div className="flex justify-between border-t border-ink/12 pt-3 text-xs text-ink/50"><span>VAT (20%, included)</span><span className="tabular-nums">{moneyExact(summary.tax)}</span></div>
            </div>
            <div className="flex items-baseline justify-between py-6">
              <span className="eyebrow text-ink/60">Estimated total</span>
              <span className="font-display text-3xl tabular-nums">{moneyExact(summary.total)}</span>
            </div>

            {promo ? (
              <div className="mb-4 flex items-center justify-between border border-sky-deep/40 bg-sky-pale/50 px-4 py-3 text-xs">
                <span>Code <strong>{promo}</strong> applied</span>
                <button type="button" onClick={clearPromo} aria-label="Remove promo code" className="p-1 hover:opacity-60"><X size={14} /></button>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); const input = e.currentTarget.elements.namedItem("code") as HTMLInputElement; if (applyPromo(input.value)) input.value = ""; }} className="mb-5 flex">
                <input name="code" placeholder="Promo code (ATELIER10)" aria-label="Promo code" className="w-full border border-ink/20 bg-transparent px-3.5 py-3 text-xs uppercase outline-none placeholder:normal-case placeholder:text-ink/40" />
                <button type="submit" className="border border-l-0 border-ink/20 px-4 text-[11px] uppercase tracking-[0.14em] hover:bg-paper">Apply</button>
              </form>
            )}

            <Link href="/checkout" className="flex w-full items-center justify-center gap-2 bg-ink px-6 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-ink-soft">
              Proceed to checkout <ArrowRight size={15} />
            </Link>
            <p className="mt-4 text-center text-[11px] text-ink/50">Secure demo checkout · No real payment is taken</p>
          </aside>
        </div>
      )}
    </div>
  );
}

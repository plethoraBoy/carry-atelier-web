"use client";

import { BagThumb } from "@/components/three/BagThumb";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, CreditCard, Lock, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { money, moneyExact } from "@/lib/format";
import { SHIPPING_OPTIONS } from "@/lib/products";
import { totals } from "@/lib/pricing";
import type { ShippingInfo } from "@/lib/types";

const COUNTRIES = ["Ireland", "United Kingdom", "France", "Germany", "Netherlands", "Belgium", "Italy", "Spain", "United States", "Canada", "Australia"];

export function CheckoutForm() {
  const router = useRouter();
  const { items, promo, clear, addOrder, hydrated } = useStore();
  const [form, setForm] = useState<ShippingInfo>({
    email: "", firstName: "", lastName: "", address: "", apartment: "",
    city: "", region: "", postal: "", country: "Ireland", shippingMethod: "standard", note: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<1 | 2>(1);

  const calc = totals(items, form.shippingMethod, promo || undefined);
  const set = <K extends keyof ShippingInfo>(key: K, value: ShippingInfo[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, shipping: form, promo: promo || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not place your order.");
      addOrder(data.order);
      clear();
      router.push(`/orders/${data.order.id}?new=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setSubmitting(false);
    }
  }

  if (!hydrated) return <div className="py-24 text-center text-sm text-ink/50">Preparing checkout…</div>;
  if (calc.lines.length === 0) {
    return (
      <div className="flex flex-col items-center py-28 text-center">
        <h1 className="font-display text-4xl">Your bag is empty</h1>
        <p className="mt-3 text-sm text-ink/60">Add a piece before heading to checkout.</p>
        <Link href="/shop" className="mt-7 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory">View the collection</Link>
      </div>
    );
  }

  const inputCls = "w-full border border-ink/20 bg-ivory px-3.5 py-3 text-sm outline-none transition-colors focus:border-sky-deep placeholder:text-ink/35";
  const labelCls = "mb-1.5 block text-[10px] uppercase tracking-[0.16em] text-ink/60";

  return (
    <div className="mx-auto max-w-[1280px] px-5 pb-24 pt-12 sm:px-8 lg:px-12 lg:pt-16">
      <Link href="/cart" className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-ink/55 hover:text-ink">
        <ArrowLeft size={14} /> Back to bag
      </Link>
      <div className="mt-6 border-b border-ink/12 pb-8">
        <p className="eyebrow text-sky-deep">Secure checkout · Demo store</p>
        <h1 className="font-display mt-3 text-[clamp(2.8rem,5.6vw,5.2rem)] leading-none">Checkout</h1>
      </div>

      <div className="mt-8 flex items-center gap-6 text-[11px] uppercase tracking-[0.16em]">
        <button type="button" onClick={() => setStep(1)} className={`border-b pb-2 ${step === 1 ? "border-ink text-ink" : "border-transparent text-ink/45"}`}>01 · Delivery</button>
        <span className="h-px flex-1 bg-ink/12" />
        <button type="button" onClick={() => setStep(2)} className={`border-b pb-2 ${step === 2 ? "border-ink text-ink" : "border-transparent text-ink/45"}`}>02 · Review & place</button>
      </div>

      <form onSubmit={submit} className="mt-10 grid gap-12 lg:grid-cols-[1.35fr_0.85fr] lg:gap-16">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div key="step1" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }} className="space-y-8">
              <section>
                <h2 className="font-display text-2xl">Contact</h2>
                <div className="mt-4">
                  <label className={labelCls} htmlFor="email">Email address</label>
                  <input id="email" type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" className={inputCls} />
                  <p className="mt-2 text-xs text-ink/50">Order confirmation and delivery updates will be sent here.</p>
                </div>
              </section>

              <section>
                <h2 className="font-display text-2xl">Shipping address</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div><label className={labelCls} htmlFor="firstName">First name</label><input id="firstName" required value={form.firstName} onChange={(e) => set("firstName", e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls} htmlFor="lastName">Last name</label><input id="lastName" required value={form.lastName} onChange={(e) => set("lastName", e.target.value)} className={inputCls} /></div>
                  <div className="sm:col-span-2"><label className={labelCls} htmlFor="address">Street address</label><input id="address" required value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="12 Merrion Row" className={inputCls} /></div>
                  <div className="sm:col-span-2"><label className={labelCls} htmlFor="apartment">Apartment, suite, etc. (optional)</label><input id="apartment" value={form.apartment ?? ""} onChange={(e) => set("apartment", e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls} htmlFor="city">City</label><input id="city" required value={form.city} onChange={(e) => set("city", e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls} htmlFor="region">County / State</label><input id="region" required value={form.region} onChange={(e) => set("region", e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls} htmlFor="postal">Postal code</label><input id="postal" required value={form.postal} onChange={(e) => set("postal", e.target.value)} className={inputCls} /></div>
                  <div>
                    <label className={labelCls} htmlFor="country">Country</label>
                    <select id="country" value={form.country} onChange={(e) => set("country", e.target.value)} className={inputCls}>
                      {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-2"><label className={labelCls} htmlFor="phone">Phone (optional)</label><input id="phone" type="tel" value={form.phone ?? ""} onChange={(e) => set("phone", e.target.value)} className={inputCls} /></div>
                </div>
              </section>

              <section>
                <h2 className="font-display text-2xl">Delivery method</h2>
                <div className="mt-4 space-y-3">
                  {SHIPPING_OPTIONS.map((opt) => {
                    const price = calc.subtotal >= opt.freeAbove ? 0 : opt.price;
                    const selected = form.shippingMethod === opt.id;
                    return (
                      <label key={opt.id} className={`flex cursor-pointer items-center gap-4 border p-4 transition-colors ${selected ? "border-ink bg-paper/50" : "border-ink/15 hover:border-ink/40"}`}>
                        <input type="radio" name="shippingMethod" checked={selected} onChange={() => set("shippingMethod", opt.id)} className="accent-[#1f1b18]" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{opt.label}</p>
                          <p className="mt-0.5 text-xs text-ink/55">{opt.detail}</p>
                        </div>
                        <span className="text-sm tabular-nums">{price === 0 ? "Free" : money(price)}</span>
                      </label>
                    );
                  })}
                </div>
              </section>

              <button type="button" onClick={() => setStep(2)} className="flex w-full items-center justify-center gap-2 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory hover:bg-ink-soft sm:w-auto">
                Continue to review <ArrowRight size={15} />
              </button>
            </motion.div>
          ) : (
            <motion.div key="step2" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }} className="space-y-8">
              <section className="border border-ink/15 p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl">Delivery details</h2>
                  <button type="button" onClick={() => setStep(1)} className="text-[11px] uppercase tracking-[0.14em] text-sky-deep underline underline-offset-4">Edit</button>
                </div>
                <p className="mt-3 text-sm text-ink/75">{form.firstName} {form.lastName}</p>
                <p className="text-sm text-ink/65">{form.address}{form.apartment ? `, ${form.apartment}` : ""}, {form.city}, {form.region} {form.postal}, {form.country}</p>
                <p className="mt-1 text-xs text-ink/50">{form.email} · {SHIPPING_OPTIONS.find((o) => o.id === form.shippingMethod)?.label}</p>
              </section>

              <section>
                <h2 className="font-display text-2xl">Payment</h2>
                <div className="mt-4 flex items-start gap-3 border border-sky-deep/30 bg-paper/60 p-4 text-sm text-ink/75">
                  <Lock size={17} className="mt-0.5 shrink-0 text-sky-deep" />
                  <div>
                    <p className="font-medium text-ink">Demo checkout — no card required</p>
                    <p className="mt-1 text-xs text-ink/60">This storefront is a demonstration. Placing the order saves it to the local order archive without charging anything.</p>
                  </div>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelCls} htmlFor="card">Card number (for illustration only)</label>
                    <div className="relative">
                      <input id="card" inputMode="numeric" placeholder="4242 4242 4242 4242" className={inputCls} />
                      <CreditCard size={16} className="absolute right-3.5 top-3.5 text-ink/35" />
                    </div>
                  </div>
                  <div><label className={labelCls} htmlFor="expiry">Expiry</label><input id="expiry" placeholder="MM / YY" className={inputCls} /></div>
                  <div><label className={labelCls} htmlFor="cvc">CVC</label><input id="cvc" placeholder="123" className={inputCls} /></div>
                </div>
              </section>

              <section>
                <label className={labelCls} htmlFor="note">Order note (optional)</label>
                <textarea id="note" rows={3} value={form.note ?? ""} onChange={(e) => set("note", e.target.value)} placeholder="Gift message or delivery instructions" className={inputCls} />
              </section>

              {error && <p role="alert" className="border border-oxblood/40 bg-oxblood/5 px-4 py-3 text-sm text-oxblood">{error}</p>}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <button type="submit" disabled={submitting} className="flex items-center justify-center gap-2 bg-ink px-8 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-ink-soft disabled:opacity-60">
                  {submitting ? "Placing order…" : `Place order · ${moneyExact(calc.total)}`}
                  {!submitting && <Check size={15} />}
                </button>
                <button type="button" onClick={() => setStep(1)} className="text-[11px] uppercase tracking-[0.14em] text-ink/55 hover:text-ink">Back to delivery</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="font-display text-3xl">Your order</h2>
          <ul className="mt-6 divide-y divide-ink/12 border-y border-ink/12">
            {calc.lines.map((line) => (
              <li key={line.key} className="flex gap-4 py-4">
                <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-sky-pale">
                  <BagThumb slug={line.slug} color={line.color} label={`${line.name} in ${line.color}, three-dimensional view`} />
                  <span className="absolute right-0 top-0 bg-ink px-1.5 py-0.5 text-[10px] text-ivory tabular-nums">{line.qty}</span>
                </div>
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <p className="font-display text-lg leading-tight">{line.name}</p>
                    <p className="text-xs text-ink/55">{line.color}</p>
                  </div>
                  <p className="text-sm tabular-nums">{moneyExact(line.price * line.qty)}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="space-y-2.5 py-5 text-sm">
            <div className="flex justify-between"><span className="text-ink/65">Subtotal</span><span className="tabular-nums">{moneyExact(calc.subtotal)}</span></div>
            {calc.discount > 0 && <div className="flex justify-between text-sky-deep"><span>Promo ({promo})</span><span className="tabular-nums">−{moneyExact(calc.discount)}</span></div>}
            <div className="flex justify-between"><span className="text-ink/65">Shipping</span><span className="tabular-nums">{calc.shippingCost === 0 ? "Free" : moneyExact(calc.shippingCost)}</span></div>
            <div className="flex justify-between border-t border-ink/12 pt-3 text-base"><span className="font-medium">Total</span><span className="font-display text-2xl tabular-nums">{moneyExact(calc.total)}</span></div>
          </div>
          <div className="flex items-center gap-2 border-t border-ink/12 pt-5 text-xs text-ink/55">
            <ShieldCheck size={16} strokeWidth={1.5} className="text-sky-deep" />
            <span>30-day returns · Lifetime stitch & hardware care</span>
          </div>
        </aside>
      </form>
    </div>
  );
}

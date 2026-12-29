"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Heart, Minus, Plus, Rotate3d, ShieldCheck, Star, Truck, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useStore } from "@/components/StoreProvider";
import { ProductCard } from "@/components/ProductCard";
import { BagViewer } from "@/components/three/BagViewer";
import {
  MATERIAL_HOTSPOTS,
  MaterialHotspotMarkers,
  MaterialHotspotPanel,
} from "@/components/three/MaterialHotspots";
import { money } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD, relatedProducts } from "@/lib/products";
import type { Product } from "@/lib/products";

gsap.registerPlugin(ScrollTrigger);

export function ProductDetail({ product, initialColor }: { product: Product; initialColor?: string }) {
  const { add, wishlist, toggleWish } = useStore();
  const reduce = useReducedMotion();
  const startIdx = Math.max(0, product.colors.findIndex((c) => c.name === initialColor));
  const [colorIdx, setColorIdx] = useState(startIdx);
  const [hotspot, setHotspot] = useState(MATERIAL_HOTSPOTS[0]);
  const [qty, setQty] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>("details");
  const root = useRef<HTMLDivElement>(null);
  const resetKey = `${product.slug}:${initialColor ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);

  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setColorIdx(startIdx);
    setQty(1);
    setHotspot(MATERIAL_HOTSPOTS[0]);
  }

  const color = product.colors[colorIdx] ?? product.colors[0];
  const saved = wishlist.includes(product.slug);
  const related = relatedProducts(product, 3);

  useEffect(() => {
    if (reduce || !root.current) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-pd-reveal]", { y: 26, opacity: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" });
    }, root);
    return () => ctx.revert();
  }, [product.slug, reduce]);

  return (
    <div ref={root}>
      <div className="mx-auto max-w-[1440px] px-5 pt-6 sm:px-8 lg:px-12">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-ink/50">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-ink">Collection</Link>
          <span>/</span>
          <span className="text-ink">{product.name}</span>
        </nav>
      </div>

      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 pb-20 pt-8 sm:px-8 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16 lg:px-12 lg:pb-28 lg:pt-10">
        <div data-pd-reveal>
          <div className="relative aspect-[4/5] overflow-hidden bg-[#2a211a]">
            <motion.div
              key={`object-${color.name}`}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <BagViewer
                color={color.hex}
                mode="product"
                variant={product.variant}
                materialKind={product.materialKind}
                modelUrl={product.model?.modelUrl}
                yaw={hotspot.yaw}
                pitch={hotspot.pitch}
                autoRotate={product.model?.autoRotate ?? false}
                ariaLabel={`${product.name} in ${color.name}, interactive three-dimensional view`}
                className="h-full w-full"
              />
            </motion.div>
            <MaterialHotspotMarkers active={hotspot} onSelect={setHotspot} />
            {product.badge && (
              <span className="absolute left-4 top-4 z-10 bg-ivory/92 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-ink">{product.badge}</span>
            )}
            <div className="absolute left-4 top-4 z-10 mt-12 flex items-center gap-2">
              <span className="bg-ink/55 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-ivory/85 backdrop-blur-sm">
                3D object
              </span>
            </div>
            <div className="pointer-events-none absolute bottom-4 left-4 z-10 flex items-center gap-2 bg-ivory/90 px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-ink/70">
              <Rotate3d size={14} /> Drag to rotate · Scroll or pinch to zoom
            </div>
            <span className="absolute bottom-4 right-4 z-10 bg-ivory/90 px-3 py-1.5 text-[10px] tabular-nums tracking-[0.16em] text-ink">
              {color.name}
            </span>
          </div>
          <MaterialHotspotPanel product={product} active={hotspot} />
        </div>

        <div className="lg:pt-4">
          <div data-pd-reveal>
            <p className="eyebrow text-sky-deep">{product.collection} · {product.category} · {product.id}</p>
            <h1 className="font-display mt-3 text-[clamp(2.7rem,4.6vw,4.6rem)] leading-[1.02]">{product.name}</h1>
            <p className="mt-2 font-display text-xl italic text-ink/60">{product.subtitle}</p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1 text-sky-deep" aria-label={`Rated ${product.rating} out of 5 from ${product.reviews} reviews`}>
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={13} fill={i < Math.round(product.rating) ? "currentColor" : "none"} strokeWidth={1.5} />)}
                <span className="ml-1 text-xs text-ink/60">{product.rating} · {product.reviews} reviews</span>
              </div>
            </div>
            <div className="mt-6 flex items-baseline gap-3 border-y border-ink/12 py-5">
              <span className="font-display text-3xl tabular-nums">{money(product.price)}</span>
              {product.compareAt && <span className="text-base text-ink/40 line-through tabular-nums">{money(product.compareAt)}</span>}
              <span className="ml-auto text-[11px] uppercase tracking-[0.14em] text-ink/50">VAT included</span>
            </div>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.14em]">
              <span className={product.availability === "in-stock" ? "text-sky-deep" : "text-oxblood"}>{product.availability === "in-stock" ? "In the atelier now" : product.availability === "limited" ? "Limited — " + (product.drop ?? "small run") : "Woven to order"}</span>
              <span className="normal-case tracking-normal text-ink/50">{product.availability === "made-to-order" ? "Made to order in our workshop; please allow extra time before dispatch." : product.availability === "limited" ? "Numbered pieces; when they are gone, the run is closed." : "Ready for dispatch within one business day."}</span>
            </p>
            <p className="mt-6 text-[15px] leading-relaxed text-ink/75">{product.description}</p>
          </div>

          <div data-pd-reveal className="mt-8">
            <div className="flex items-baseline justify-between">
              <p className="eyebrow text-ink/60">Colourway</p>
              <p className="text-xs text-ink/70">{color.name}</p>
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              {product.colors.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => { setColorIdx(i); }}
                  aria-label={`Select ${c.name}`}
                  aria-pressed={i === colorIdx}
                  className={`group flex items-center gap-2 border px-3 py-2 text-xs transition-colors ${i === colorIdx ? "border-ink bg-paper/60" : "border-ink/12 hover:border-ink/40"}`}
                >
                  <span className="h-4 w-4 rounded-full border border-ink/20" style={{ backgroundColor: c.hex }} />
                  <span>{c.name}</span>
                  {i === colorIdx && <Check size={12} />}
                </button>
              ))}
            </div>
          </div>

          <div data-pd-reveal className="mt-8 flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center border border-ink/20">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="p-4 hover:bg-paper"><Minus size={14} /></button>
              <span className="w-9 text-center text-sm tabular-nums">{qty}</span>
              <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Increase quantity" className="p-4 hover:bg-paper"><Plus size={14} /></button>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={() => add(product.slug, color.name, qty, true)}
              className="flex flex-1 items-center justify-center gap-3 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-ink-soft"
            >
              Add to bag · {money(product.price * qty)} <ArrowRight size={15} />
            </motion.button>
            <button
              type="button"
              onClick={() => toggleWish(product.slug)}
              aria-label={saved ? "Remove from saved" : "Save piece"}
              aria-pressed={saved}
              className={`flex items-center justify-center border px-4 py-4 transition-colors ${saved ? "border-oxblood text-oxblood" : "border-ink/20 hover:border-ink"}`}
            >
              <Heart size={18} strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
            </button>
          </div>

          <div data-pd-reveal className="mt-5 grid grid-cols-1 gap-3 border-y border-ink/12 py-5 text-xs text-ink/70 sm:grid-cols-3">
            <div className="flex items-center gap-2.5"><Truck size={16} strokeWidth={1.4} className="text-sky-deep" /><span>Free shipping over {money(FREE_SHIPPING_THRESHOLD)}</span></div>
            <div className="flex items-center gap-2.5"><Undo2 size={16} strokeWidth={1.4} className="text-sky-deep" /><span>30-day returns</span></div>
            <div className="flex items-center gap-2.5"><ShieldCheck size={16} strokeWidth={1.4} className="text-sky-deep" /><span>Lifetime stitch care</span></div>
          </div>

          <div data-pd-reveal className="mt-6 divide-y divide-ink/12 border-b border-ink/12">
            {[
              { id: "details", title: "Details & dimensions", body: (
                <dl className="grid grid-cols-[140px_1fr] gap-y-2.5 text-sm">
                  <dt className="text-ink/50">Dimensions</dt><dd>{product.dimensions}</dd>
                  <dt className="text-ink/50">Material</dt><dd>{product.material}</dd>
                  <dt className="text-ink/50">Handle</dt><dd>{product.handleType}</dd>
                  <dt className="text-ink/50">Collection</dt><dd>{product.collection} · {product.category}</dd>
                  <dt className="text-ink/50">Lining</dt><dd>{product.lining}</dd>
                  <dt className="text-ink/50">Weight</dt><dd>{product.weight}</dd>
                </dl>
              ) },
              { id: "craft", title: "Craft notes", body: (<ul className="space-y-2 text-sm text-ink/70">{product.craftNotes.map((n) => (<li key={n} className="flex items-start gap-2.5"><Check size={14} className="mt-0.5 shrink-0 text-sky-deep" />{n}</li>))}</ul>) },
              { id: "story", title: "The story", body: <p className="text-sm leading-relaxed text-ink/70">{product.story}</p> },
              { id: "care", title: "Care & shipping", body: (
                <div className="space-y-2 text-sm leading-relaxed text-ink/70">
                  <p>{product.care}</p>
                  <p>Dispatched within one business day in a cotton dust bag and recyclable mailer. Complimentary standard shipping on orders over {money(FREE_SHIPPING_THRESHOLD)}.</p>
                </div>
              ) },
            ].map((item) => (
              <div key={item.id}>
                <button type="button" onClick={() => setOpenAccordion(openAccordion === item.id ? null : item.id)} aria-expanded={openAccordion === item.id} className="flex w-full items-center justify-between py-4 text-left">
                  <span className="text-[11px] uppercase tracking-[0.16em]">{item.title}</span>
                  <span className="text-lg leading-none text-ink/50">{openAccordion === item.id ? "−" : "+"}</span>
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === item.id && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                      <div className="pb-5">{item.body}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="border-t border-ink/12 bg-paper/45 py-20">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex items-end justify-between border-b border-ink/12 pb-7">
            <div>
              <p className="eyebrow text-sky-deep">You may also like</p>
              <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.4rem)] leading-none">From the same house</h2>
            </div>
            <Link href="/shop" className="border-b border-ink pb-1 text-[11px] uppercase tracking-[0.16em] hover:text-sky-deep">All bags</Link>
          </div>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}
          </div>
        </div>
      </section>
    </div>
  );
}

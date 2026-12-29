"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Heart, Plus } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { BagViewer } from "@/components/three/BagViewer";
import { money } from "@/lib/format";

import type { Product } from "@/lib/products";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { add, wishlist, toggleWish } = useStore();
  const [colorIdx, setColorIdx] = useState(0);
  const color = product.colors[colorIdx] ?? product.colors[0];
  const saved = wishlist.includes(product.slug);

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, delay: Math.min(index, 4) * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      <div className="mare-product-visual relative aspect-[4/5] overflow-hidden">
        <Link href={"/product/" + product.slug + "?color=" + encodeURIComponent(color.name)} aria-label={product.name} className="block h-full w-full">
          <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
            <BagViewer
              color={color.hex}
              mode="card"
              variant={product.variant}
              materialKind={product.materialKind}
              modelUrl={product.model?.modelUrl}
              ariaLabel={product.name + " in " + color.name + ", three-dimensional view"}
              className="h-full w-full"
            />
          </div>
        </Link>

        <span className="pointer-events-none absolute bottom-4 left-4 text-[9px] uppercase tracking-[0.18em] text-ink/50">
          {product.collection} · Carry Atelier
        </span>

        {product.badge && (
          <span className="absolute left-4 top-4 border border-ink/15 bg-ivory/90 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-ink/75">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWish(product.slug)}
          aria-label={saved ? "Remove " + product.name + " from saved" : "Save " + product.name}
          aria-pressed={saved}
          className={"absolute right-4 top-4 flex h-9 w-9 items-center justify-center border border-ink/10 bg-ivory/90 transition-colors hover:border-ink/40 " + (saved ? "text-oxblood" : "text-ink/75")}
        >
          <Heart size={15} strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
        </button>

        <button
          type="button"
          onClick={() => add(product.slug, color.name, 1, true)}
          className="absolute bottom-4 right-4 flex translate-y-2 items-center gap-2 bg-ink px-4 py-3 text-[9px] uppercase tracking-[0.17em] text-ivory opacity-0 transition-all duration-300 hover:bg-ink-soft group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 max-sm:translate-y-0 max-sm:opacity-100"
        >
          <Plus size={13} /> Quick add
        </button>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <Link href={"/product/" + product.slug} className="font-display text-[23px] leading-snug transition-colors hover:text-sky-deep">
            {product.name}
          </Link>
          <p className="mt-1 text-xs text-ink/50">{product.subtitle}</p>
        </div>
        <div className="shrink-0 pt-1 text-right">
          <p className="text-[12px] tabular-nums tracking-wide">{money(product.price)}</p>
          {product.compareAt && <p className="text-[11px] text-ink/40 line-through tabular-nums">{money(product.compareAt)}</p>}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2.5" role="group" aria-label={"Colour options for " + product.name}>
        {product.colors.map((variant, index) => (
          <button
            key={variant.name}
            type="button"
            onClick={() => setColorIdx(index)}
            title={variant.name}
            aria-label={variant.name + (index === colorIdx ? ", selected" : "")}
            aria-pressed={index === colorIdx}
            className={"h-3.5 w-3.5 rounded-full border transition-transform " + (index === colorIdx ? "scale-110 border-ink ring-1 ring-ink ring-offset-2 ring-offset-ivory" : "border-ink/20 hover:scale-110")}
            style={{ backgroundColor: variant.hex }}
          />
        ))}
        <span className="ml-1 text-[10px] uppercase tracking-[0.13em] text-ink/45">{color.name}</span>
      </div>
    </motion.article>
  );
}
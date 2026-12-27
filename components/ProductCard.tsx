"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Heart, Plus } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { money } from "@/lib/format";
import type { Product } from "@/lib/products";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { add, wishlist, toggleWish } = useStore();
  const [colorIdx, setColorIdx] = useState(0);
  const color = product.colors[colorIdx] ?? product.colors[0];
  const saved = wishlist.includes(product.slug);

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, delay: Math.min(index, 4) * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-sky-pale">
        <Link href={`/product/${product.slug}?color=${encodeURIComponent(color.name)}`} aria-label={product.name} className="block h-full w-full">
          <motion.img
            src={color.card}
            alt={`${product.name} in ${color.name}`}
            className="h-full w-full object-cover"
            whileHover={{ scale: 1.045 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            loading="lazy"
          />
        </Link>
        {product.badge && (
          <span className="pointer-events-none absolute left-3 top-3 bg-ivory/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em]">
            {product.badge}
          </span>
        )}
        <button
          type="button"
          onClick={() => toggleWish(product.slug)}
          aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          aria-pressed={saved}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center bg-ivory/90 transition-all hover:scale-105 ${saved ? "text-oxblood" : "text-ink/70"}`}
        >
          <Heart size={16} strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          onClick={() => add(product.slug, color.name, 1, true)}
          className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-ink px-3.5 py-2.5 text-[10px] uppercase tracking-[0.16em] text-ivory opacity-100 transition-all hover:bg-ink-soft sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:translate-y-0 sm:focus-visible:opacity-100"
        >
          <Plus size={13} /> Quick add
        </button>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <Link href={`/product/${product.slug}`} className="font-display text-xl leading-snug hover:underline">
            {product.name}
          </Link>
          <p className="mt-0.5 text-xs text-ink/55">{product.subtitle}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-sm tabular-nums">{money(product.price)}</p>
          {product.compareAt && <p className="text-xs text-ink/40 line-through tabular-nums">{money(product.compareAt)}</p>}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2" role="group" aria-label={`Colour options for ${product.name}`}>
        {product.colors.map((c, i) => (
          <button
            key={c.name}
            type="button"
            onClick={() => setColorIdx(i)}
            title={c.name}
            aria-label={`${c.name}${i === colorIdx ? ", selected" : ""}`}
            aria-pressed={i === colorIdx}
            className={`h-4 w-4 rounded-full border transition-transform ${i === colorIdx ? "scale-110 border-ink ring-1 ring-ink ring-offset-2 ring-offset-ivory" : "border-ink/20 hover:scale-110"}`}
            style={{ backgroundColor: c.hex }}
          />
        ))}
        <span className="ml-1 text-[11px] text-ink/45">{color.name}</span>
      </div>
    </motion.article>
  );
}

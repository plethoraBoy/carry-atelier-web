"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { ProductCard } from "@/components/ProductCard";
import { PRODUCTS } from "@/lib/products";

export default function WishlistPage() {
  const { wishlist, hydrated } = useStore();
  const saved = PRODUCTS.filter((p) => wishlist.includes(p.slug));

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-12 sm:px-8 lg:px-12 lg:pt-16">
      <div className="border-b border-ink/12 pb-8">
        <p className="eyebrow text-sky-deep">Kept for later</p>
        <h1 className="font-display mt-3 text-[clamp(2.8rem,5.6vw,5.2rem)] leading-none">Saved pieces</h1>
      </div>
      {!hydrated ? (
        <div className="py-24 text-center text-sm text-ink/50">Loading…</div>
      ) : saved.length === 0 ? (
        <div className="flex flex-col items-center py-28 text-center">
          <Heart size={42} strokeWidth={1} className="text-ink/25" />
          <h2 className="font-display mt-6 text-4xl">Nothing saved yet</h2>
          <p className="mt-3 max-w-sm text-sm text-ink/60">Tap the heart on any piece to keep it close while you decide.</p>
          <Link href="/shop" className="mt-8 inline-flex items-center gap-2 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory hover:bg-ink-soft">
            Explore the collection <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {saved.map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Newsletter } from "@/components/Newsletter";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-ivory">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid gap-12 border-b border-ivory/15 pb-14 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-5xl tracking-[0.06em] sm:text-6xl">Carry Atelier</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/60">
              Handcrafted carry goods — woven, crocheted, knitted and cut in leather, made in small batches. Designed to age with you, never against you.
            </p>
            <div className="mt-8 max-w-md">
              <p className="eyebrow mb-3 text-ivory/50">Letters from the atelier</p>
              <Newsletter dark />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm">
            <div>
              <p className="eyebrow mb-4 text-ivory/45">Explore</p>
              <ul className="space-y-3 text-ivory/75">
                <li><Link href="/shop" className="hover:text-ivory">All bags</Link></li>
                <li><Link href="/shop?category=Sculptural" className="hover:text-ivory">Sculptural</Link></li>
                <li><Link href="/shop?category=Woven" className="hover:text-ivory">Woven</Link></li>
                <li><Link href="/shop?category=Handcrafted" className="hover:text-ivory">Handcrafted</Link></li>
                <li><Link href="/shop?category=Limited%20Edition" className="hover:text-ivory">Limited Edition</Link></li>
                <li><Link href="/about" className="hover:text-ivory">Our atelier</Link></li>
              </ul>
            </div>
            <div>
              <p className="eyebrow mb-4 text-ivory/45">Client care</p>
              <ul className="space-y-3 text-ivory/75">
                <li><Link href="/orders" className="hover:text-ivory">Track orders</Link></li>
                <li><Link href="/cart" className="hover:text-ivory">Your bag</Link></li>
                <li><Link href="/wishlist" className="hover:text-ivory">Saved pieces</Link></li>
                <li><a href="mailto:atelier@carryatelier.example" className="hover:text-ivory">Contact us</a></li>
              </ul>
            </div>
          </div>

          <div>
            <p className="eyebrow mb-4 text-ivory/45">Details</p>
            <div className="space-y-3 text-sm text-ivory/70">
              <p>Free standard shipping over ₹25,000</p>
              <p>30-day returns, no questions asked</p>
              <p>Lifetime stitch, weave & hardware care</p>
              <p className="pt-2 text-xs text-ivory/45">Codes to try: ATELIER10 · FIRST15</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-7 text-[11px] uppercase tracking-[0.16em] text-ivory/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Carry Atelier · Designed &amp; developed by Rocky</p>
          <div className="flex items-center gap-6">
            <Link href="/about" className="inline-flex items-center gap-1 hover:text-ivory">Craft <ArrowUpRight size={12} /></Link>
            <span>Handwoven · Small batch</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

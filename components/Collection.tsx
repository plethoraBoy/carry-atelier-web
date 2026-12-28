"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES, PRODUCTS } from "@/lib/products";

export function Collection({ initialCategory = "All" }: { initialCategory?: string }) {
  const [category, setCategory] = useState<string>(
    CATEGORIES.includes(initialCategory as (typeof CATEGORIES)[number]) ? initialCategory : "All"
  );
  const [sort, setSort] = useState("featured");
  const [query, setQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState(50000);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const items = useMemo(() => {
    let list = PRODUCTS.filter((p) => (category === "All" || p.category === category) && p.price <= maxPrice);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((p) =>
        [p.name, p.subtitle, p.category, p.description, ...p.colors.map((c) => c.name)].join(" ").toLowerCase().includes(q)
      );
    }
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [category, query, sort, maxPrice]);

  return (
    <div>
      <div className="flex flex-col gap-4 border-y border-ink/12 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2 no-scrollbar overflow-x-auto">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`shrink-0 px-4 py-2 text-[11px] uppercase tracking-[0.15em] transition-colors ${category === c ? "bg-ink text-ivory" : "text-ink/65 hover:bg-paper"}`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label className="flex flex-1 items-center gap-2 border border-ink/15 px-3 py-2 lg:w-52 lg:flex-none">
            <Search size={14} className="text-ink/45" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search bags, colours…" aria-label="Search collection" className="w-full bg-transparent text-xs outline-none placeholder:text-ink/40" />
            {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={13} /></button>}
          </label>
          <button type="button" onClick={() => setFiltersOpen((v) => !v)} aria-expanded={filtersOpen} className="flex items-center gap-2 border border-ink/15 px-3 py-2 text-[11px] uppercase tracking-[0.14em]">
            <SlidersHorizontal size={14} /> Filter
          </button>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products" className="border border-ink/15 bg-ivory px-3 py-2 text-xs outline-none">
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating">Top rated</option>
          </select>
        </div>
      </div>

      <AnimatePresence>
        {filtersOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-b border-ink/12">
            <div className="flex flex-wrap items-center gap-6 py-5">
              <div className="w-64">
                <div className="flex justify-between text-[11px] uppercase tracking-[0.14em] text-ink/60">
                  <span>Maximum price</span><span>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(maxPrice)}</span>
                </div>
                <input type="range" min={20000} max={50000} step={1000} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} aria-label="Maximum price" className="mt-2 w-full accent-[#795638]" />
              </div>
              <button type="button" onClick={() => { setCategory("All"); setQuery(""); setMaxPrice(50000); setSort("featured"); }} className="text-[11px] uppercase tracking-[0.14em] text-sky-deep underline underline-offset-4">
                Reset all
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-6 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-ink/50">
        <span>{items.length} {items.length === 1 ? "piece" : "pieces"}</span>
        <span>Complimentary shipping over ₹25,000</span>
      </div>

      {items.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-display text-3xl">No pieces match that search</p>
          <p className="mt-2 text-sm text-ink/55">Try clearing a filter or exploring the full collection.</p>
          <button type="button" onClick={() => { setCategory("All"); setQuery(""); setMaxPrice(50000); }} className="mt-6 border-b border-ink pb-1 text-xs uppercase tracking-[0.16em]">Show all bags</button>
        </div>
      ) : (
        <div className="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}
        </div>
      )}
    </div>
  );
}

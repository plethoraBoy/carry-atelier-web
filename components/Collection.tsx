"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ProductCard } from "@/components/ProductCard";
import { COLLECTION_NAMES, MAX_PRICE, MIN_PRICE, PRODUCTS } from "@/lib/products";
import { money } from "@/lib/format";

const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "rating", label: "Top rated" },
] as const;

type SortId = (typeof SORTS)[number]["id"];

const MATERIAL_KINDS = ["leather", "weave", "crochet", "knit", "canvas"] as const;
const MATERIAL_LABELS: Record<string, string> = {
  leather: "Leather",
  weave: "Woven textile",
  crochet: "Crochet",
  knit: "Knitted",
  canvas: "Canvas",
};

export function Collection({ initialCategory = "All" }: { initialCategory?: string }) {
  const [collection, setCollection] = useState<string>(
    COLLECTION_NAMES.includes(initialCategory as (typeof COLLECTION_NAMES)[number]) ? initialCategory : "All"
  );
  const [sort, setSort] = useState<SortId>("featured");
  const [query, setQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [materials, setMaterials] = useState<string[]>([]);
  const [colorName, setColorName] = useState<string>("All");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const allColors = useMemo(
    () => Array.from(new Map(PRODUCTS.flatMap((p) => p.colors).map((cc) => [cc.name, cc])).values()),
    []
  );

  const items = useMemo(() => {
    let list = PRODUCTS.filter(
      (p) =>
        (collection === "All" || p.collection === collection) &&
        p.price <= maxPrice &&
        (materials.length === 0 || materials.includes(p.materialKind)) &&
        (colorName === "All" || p.colors.some((cc) => cc.name === colorName)) &&
        (!availableOnly || p.availability === "in-stock")
    );
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((p) =>
        [p.name, p.subtitle, p.collection, p.category, p.material, p.description, ...p.colors.map((cc) => cc.name)]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    if (sort === "newest") list = [...list].sort((a, b) => (b.badge === "New" ? 1 : 0) - (a.badge === "New" ? 1 : 0) || b.reviews - a.reviews);
    if (sort === "featured") list = [...list].sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false));
    return list;
  }, [collection, query, sort, maxPrice, materials, colorName, availableOnly]);

  const toggleMaterial = (m: string) =>
    setMaterials((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));

  const reset = () => {
    setCollection("All");
    setQuery("");
    setMaxPrice(MAX_PRICE);
    setSort("featured");
    setMaterials([]);
    setColorName("All");
    setAvailableOnly(false);
  };

  const activeCount =
    (collection !== "All" ? 1 : 0) + materials.length + (colorName !== "All" ? 1 : 0) + (availableOnly ? 1 : 0) + (maxPrice < MAX_PRICE ? 1 : 0);

  return (
    <div>
      <div className="flex flex-col gap-4 border-y border-ink/12 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex flex-wrap items-center gap-2 overflow-x-auto" role="group" aria-label="Filter by collection">
          {["All", ...COLLECTION_NAMES].map((cc) => (
            <button
              key={cc}
              type="button"
              onClick={() => setCollection(cc)}
              aria-pressed={collection === cc}
              className={`shrink-0 px-4 py-2 text-[11px] uppercase tracking-[0.15em] transition-colors ${collection === cc ? "bg-ink text-ivory" : "text-ink/65 hover:bg-paper"}`}
            >
              {cc}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label className="flex flex-1 items-center gap-2 border border-ink/15 px-3 py-2 lg:w-52 lg:flex-none">
            <Search size={14} className="text-ink/45" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search bags, colours…" aria-label="Search collection" className="w-full bg-transparent text-xs outline-none placeholder:text-ink/40" />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                <X size={13} />
              </button>
            )}
          </label>
          <button type="button" onClick={() => setFiltersOpen((v) => !v)} aria-expanded={filtersOpen} className="flex items-center gap-2 border border-ink/15 px-3 py-2 text-[11px] uppercase tracking-[0.14em]">
            <SlidersHorizontal size={14} /> Filter{activeCount > 0 ? ` (${activeCount})` : ""}
          </button>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortId)} aria-label="Sort products" className="border border-ink/15 bg-ivory px-3 py-2 text-xs outline-none">
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <AnimatePresence>
        {filtersOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-b border-ink/12">
            <div className="flex flex-wrap items-start gap-x-10 gap-y-6 py-6">
              <div>
                <p className="eyebrow mb-3 text-ink/60">Material</p>
                <div className="flex flex-wrap gap-2">
                  {MATERIAL_KINDS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => toggleMaterial(m)}
                      aria-pressed={materials.includes(m)}
                      className={`border px-3 py-2 text-[11px] uppercase tracking-[0.12em] transition-colors ${materials.includes(m) ? "border-ink bg-ink text-ivory" : "border-ink/15 hover:border-ink/50"}`}
                    >
                      {MATERIAL_LABELS[m]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="eyebrow mb-3 text-ink/60">Colourway</p>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => setColorName("All")} aria-pressed={colorName === "All"} className={`border px-3 py-2 text-[11px] uppercase tracking-[0.12em] ${colorName === "All" ? "border-ink bg-ink text-ivory" : "border-ink/15 hover:border-ink/50"}`}>
                    All
                  </button>
                  {allColors.map((cc) => (
                    <button
                      key={cc.name}
                      type="button"
                      onClick={() => setColorName(cc.name)}
                      aria-pressed={colorName === cc.name}
                      title={cc.name}
                      aria-label={`Filter by ${cc.name}`}
                      className={`h-7 w-7 rounded-full border transition-transform ${colorName === cc.name ? "scale-110 border-ink ring-1 ring-ink ring-offset-2 ring-offset-ivory" : "border-ink/20 hover:scale-110"}`}
                      style={{ backgroundColor: cc.hex }}
                    />
                  ))}
                </div>
                {colorName !== "All" && <p className="mt-2 text-xs text-ink/55">{colorName}</p>}
              </div>
              <div className="w-64">
                <div className="flex justify-between text-[11px] uppercase tracking-[0.14em] text-ink/60">
                  <span>Maximum price</span>
                  <span>{money(maxPrice)}</span>
                </div>
                <input type="range" min={MIN_PRICE} max={MAX_PRICE} step={500} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} aria-label="Maximum price" className="mt-2 w-full accent-[#795638]" />
              </div>
              <label className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.14em] text-ink/70">
                <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} className="h-4 w-4 accent-[#795638]" />
                Available now
              </label>
              <button type="button" onClick={reset} className="text-[11px] uppercase tracking-[0.14em] text-sky-deep underline underline-offset-4">
                Reset all
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-6 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-ink/50">
        <span>
          {items.length} {items.length === 1 ? "piece" : "pieces"}
        </span>
        <span>Complimentary shipping over {money(25000)}</span>
      </div>

      {items.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-display text-3xl">No pieces match that search</p>
          <p className="mt-2 text-sm text-ink/55">Try clearing a filter or exploring the full collection.</p>
          <button type="button" onClick={reset} className="mt-6 border-b border-ink pb-1 text-xs uppercase tracking-[0.16em]">
            Show all bags
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p, i) => (
            <ProductCard key={p.slug} product={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

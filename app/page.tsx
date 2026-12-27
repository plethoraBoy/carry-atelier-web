import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Hero } from "@/components/Hero";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { PRODUCTS } from "@/lib/products";

const CATEGORIES = [
  { name: "Totes", count: "03 pieces", image: "/images/bag-azure-card.webp" },
  { name: "Shoulder", count: "02 pieces", image: "/images/bag-espresso-card.webp" },
  { name: "Crossbody", count: "01 piece", image: "/images/bag-olive-card.webp" },
  { name: "Mini", count: "02 pieces", image: "/images/bag-bone-card.webp" },
];

const VALUES = [
  { no: "01", title: "Full-grain only", text: "Whole-hide leather chosen for its natural grain, never corrected or coated." },
  { no: "02", title: "Small batches", text: "Cut, saddle-stitched and finished in runs of forty or fewer per colourway." },
  { no: "03", title: "Made to be kept", text: "Lifetime stitch and hardware care, plus a repair workshop that knows every pattern." },
];

export default function HomePage() {
  const featured = PRODUCTS.filter((p) => p.featured);

  return (
    <>
      <Hero />

      <div className="overflow-hidden border-y border-ink/10 bg-sky-pale py-4">
        <div className="flex w-max animate-[marquee_32s_linear_infinite] gap-12 whitespace-nowrap text-[11px] uppercase tracking-[0.24em] text-ink/65">
          {Array.from({ length: 3 }).map((_, k) => (
            <span key={k} className="flex items-center gap-12">
              <span>Full-grain calfskin</span><span>·</span><span>Saddle-stitched</span><span>·</span>
              <span>Complimentary shipping over €250</span><span>·</span><span>Lifetime care</span><span>·</span>
            </span>
          ))}
        </div>
      </div>
      <style>{`@keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-33.333%)}}`}</style>

      <section id="featured" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <Reveal className="flex flex-col justify-between gap-6 border-b border-ink/12 pb-8 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-sky-deep">Selected pieces</p>
            <h2 className="font-display mt-3 text-[clamp(2.4rem,4.6vw,4.4rem)] leading-none">
              Quietly <em className="italic">essential</em>
            </h2>
          </div>
          <Link href="/shop" className="inline-flex items-center gap-2 self-start border-b border-ink pb-1 text-[11px] uppercase tracking-[0.18em] hover:text-sky-deep md:self-auto">
            View all eight bags <ArrowRight size={15} />
          </Link>
        </Reveal>

        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink text-ivory">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:px-12 lg:py-28">
          <Reveal className="relative order-2 aspect-[4/5] overflow-hidden bg-sky lg:order-1">
            <img src="/images/bag-detail-handle.webp" alt="Close detail of hand-rolled leather handle and stitching" className="h-full w-full object-cover" loading="lazy" />
            <div className="absolute bottom-5 left-5 bg-ivory/90 px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-ink">Detail · Solen Tote</div>
          </Reveal>
          <Reveal delay={0.1} className="order-1 lg:order-2">
            <p className="eyebrow text-sky">The atelier</p>
            <h2 className="font-display mt-5 text-[clamp(2.4rem,4.4vw,4.2rem)] leading-[1.02]">
              Less, made <em className="italic text-sky">better.</em>
            </h2>
            <p className="mt-7 max-w-lg text-[15px] leading-relaxed text-ivory/70">
              Every MARE bag begins with a single drawing and a hide chosen by hand. We use vegetable tanning, hand-burnished edges and saddle stitching — slower methods that give each piece a life of its own.
            </p>
            <div className="mt-8 space-y-4 border-t border-ivory/15 pt-6">
              {VALUES.map((v) => (
                <div key={v.no} className="flex gap-5 border-b border-ivory/10 pb-4">
                  <span className="eyebrow text-sky/80">{v.no}</span>
                  <div>
                    <p className="font-display text-xl">{v.title}</p>
                    <p className="mt-1 text-sm text-ivory/60">{v.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/about" className="mt-8 inline-flex items-center gap-2 border-b border-ivory/50 pb-1 text-[11px] uppercase tracking-[0.18em] hover:border-sky">
              Step inside the workshop <ArrowUpRight size={14} />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <Reveal className="flex flex-col justify-between gap-6 border-b border-ink/12 pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-sky-deep">Find your shape</p>
            <h2 className="font-display mt-3 text-[clamp(2.4rem,4.6vw,4.4rem)] leading-none">By silhouette</h2>
          </div>
          <p className="max-w-xs text-sm text-ink/60">Four families, each cut with its own rhythm and proportion.</p>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.name} delay={i * 0.07}>
              <Link href={`/shop?category=${c.name}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-sky-pale">
                  <img src={c.image} alt={c.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/45 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                </div>
                <div className="mt-4 flex items-baseline justify-between">
                  <h3 className="font-display text-2xl">{c.name}</h3>
                  <span className="text-[11px] uppercase tracking-[0.14em] text-ink/50">{c.count}</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-ink/12 bg-paper/70 py-20 lg:py-24">
        <div className="mx-auto max-w-[1100px] px-5 text-center sm:px-8">
          <p className="eyebrow text-sky-deep">Word of mouth</p>
          <Reveal>
            <blockquote className="font-display mt-7 text-[clamp(1.8rem,3.4vw,3.2rem)] leading-[1.18]">
              “The leather softened in the first month and now it looks like it has always belonged to me. Nothing about it feels hurried.”
            </blockquote>
            <p className="mt-6 text-[11px] uppercase tracking-[0.18em] text-ink/55">Nora K. · Solen Structured Tote · Azure</p>
          </Reveal>
        </div>
      </section>
    </>
  );
}

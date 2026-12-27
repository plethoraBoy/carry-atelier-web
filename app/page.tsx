import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Hero } from "@/components/Hero";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { PRODUCTS } from "@/lib/products";

const CATEGORIES = [
  { name: "Totes", count: "03 pieces", image: "/images/bag-azure-card.webp", note: "Room to carry more" },
  { name: "Shoulder", count: "02 pieces", image: "/images/bag-espresso-card.webp", note: "An easy everyday line" },
  { name: "Crossbody", count: "01 piece", image: "/images/bag-olive-card.webp", note: "Made to move lightly" },
  { name: "Mini", count: "02 pieces", image: "/images/bag-bone-card.webp", note: "Small scale, full presence" },
];

const VALUES = [
  { no: "01", title: "Chosen by hand", text: "Full-grain hides selected for natural character, feel and lasting structure." },
  { no: "02", title: "Made in small runs", text: "Cut, saddle-stitched and finished in considered batches of forty or fewer." },
  { no: "03", title: "Kept for years", text: "Lifetime stitch and hardware care, with a workshop that knows every pattern." },
];

export default function HomePage() {
  const featured = PRODUCTS.filter((product) => product.featured);

  return (
    <>
      <Hero />

      <div className="mare-ribbon" aria-label="MARE craftsmanship values">
        <span>Full-grain calfskin <i>✳</i></span>
        <span>Saddle-stitched by hand <i>✳</i></span>
        <span>Small-batch objects <i>✳</i></span>
        <span>Lifetime stitch care</span>
      </div>

      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <Reveal className="grid gap-8 border-b border-ink/15 pb-10 lg:grid-cols-[1fr_0.55fr] lg:items-end">
          <div>
            <p className="eyebrow mare-section-kicker">A considered collection · 01—08</p>
            <h2 className="font-display mare-section-title mt-4">
              Form follows <em className="italic text-sky-deep">feeling.</em>
            </h2>
          </div>
          <div className="flex flex-col items-start gap-5 lg:items-end lg:text-right">
            <p className="max-w-sm text-sm leading-relaxed text-ink/60">
              A small edit of carry goods, each shaped around a different rhythm of living. Find the piece that feels like yours.
            </p>
            <Link href="/shop" className="mare-text-link">
              View all eight pieces <ArrowRight size={14} />
            </Link>
          </div>
        </Reveal>

        <div id="featured" className="mt-12 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((product, index) => (
            <ProductCard key={product.slug} product={product} index={index} />
          ))}
        </div>
      </section>

      <section className="overflow-hidden bg-ink text-ivory">
        <div className="mx-auto grid max-w-[1500px] lg:grid-cols-[1.02fr_0.98fr]">
          <Reveal className="mare-story-image">
            <img
              src="/images/bag-detail-body.webp"
              alt="Close study of leather grain, hand-finished edge and saddle stitching"
              loading="lazy"
            />
            <span className="absolute bottom-6 left-6 border border-ivory/25 bg-ink/50 px-4 py-2 text-[9px] uppercase tracking-[0.2em] text-ivory/80 backdrop-blur-sm">
              Material study · Full-grain calfskin
            </span>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-16 lg:py-24">
            <p className="eyebrow text-sky">The MARE approach</p>
            <h2 className="font-display mt-6 text-[clamp(2.8rem,5.2vw,5.2rem)] leading-[0.96]">
              The material<br />is the <em className="italic text-sky">design.</em>
            </h2>
            <p className="mt-7 max-w-lg text-sm leading-[1.95] text-ivory/65 sm:text-base">
              We begin with the hide. Its grain, weight and natural marks guide the silhouette — then every seam, edge and piece of hardware is considered in response.
            </p>
            <div className="mt-10 space-y-5 border-t border-ivory/15 pt-7">
              {VALUES.map((value) => (
                <div key={value.no} className="grid grid-cols-[38px_1fr] gap-4 border-b border-ivory/10 pb-5">
                  <span className="eyebrow text-sky/75">{value.no}</span>
                  <div>
                    <h3 className="font-display text-2xl">{value.title}</h3>
                    <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ivory/55">{value.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/about" className="mt-9 inline-flex items-center gap-2 self-start border-b border-ivory/40 pb-1.5 text-[10px] uppercase tracking-[0.18em] transition-colors hover:border-sky hover:text-sky">
              Inside the atelier <ArrowUpRight size={14} />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <Reveal className="flex flex-col justify-between gap-6 border-b border-ink/15 pb-9 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow mare-section-kicker">Find your shape</p>
            <h2 className="font-display mare-section-title mt-4">By silhouette.</h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-ink/60">
            Four families, each with its own proportion, purpose and point of view.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category, index) => (
            <Reveal key={category.name} delay={index * 0.07}>
              <Link href={"/shop?category=" + category.name} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-paper">
                  <img
                    src={category.image}
                    alt={category.name + " leather bag collection"}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                    loading="lazy"
                  />
                  <span className="absolute left-4 top-4 bg-ivory/90 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-ink/70">
                    0{index + 1} / 04
                  </span>
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <div>
                    <h3 className="font-display text-[27px]">{category.name}</h3>
                    <p className="mt-1 text-xs text-ink/50">{category.note}</p>
                  </div>
                  <span className="text-[9px] uppercase tracking-[0.14em] text-ink/45">{category.count}</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-ink/10 bg-paper/70 py-20 lg:py-28">
        <div className="mx-auto max-w-[1050px] px-5 text-center sm:px-8">
          <p className="eyebrow mare-section-kicker">A note on keeping</p>
          <Reveal>
            <p className="font-display mt-7 text-[clamp(2rem,4.1vw,4rem)] leading-[1.12]">
              “The best things we own are not the newest. They are the ones that quietly become <em className="italic text-sky-deep">part of us.</em>”
            </p>
            <p className="mt-7 text-[9px] uppercase tracking-[0.2em] text-ink/50">The MARE point of view</p>
          </Reveal>
          <Link href="/shop" className="mare-button mt-10">
            Find your everyday piece <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </>
  );
}
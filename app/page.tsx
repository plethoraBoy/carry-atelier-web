import Link from "next/link";
import { ArrowRight, ArrowUpRight, Package, RefreshCw, Scissors } from "lucide-react";
import { Hero } from "@/components/Hero";
import { Newsletter } from "@/components/Newsletter";
import { BagViewer } from "@/components/three/BagViewer";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { PRODUCTS, getProduct } from "@/lib/products";
import type { BagVariant } from "@/components/three/bagGeometry";

const CATEGORIES: Array<{ name: string; count: string; hex: string; variant: BagVariant; note: string }> = [
  { name: "Totes", count: "03 pieces", hex: "#36628a", variant: "tote", note: "Room to carry more" },
  { name: "Shoulder", count: "02 pieces", hex: "#2c2622", variant: "shoulder", note: "An easy everyday line" },
  { name: "Crossbody", count: "01 piece", hex: "#484e38", variant: "crossbody", note: "Made to move lightly" },
  { name: "Mini", count: "02 pieces", hex: "#b09e88", variant: "mini", note: "Small scale, full presence" },
];

const LOOKBOOK: Array<{
  title: string;
  note: string;
  slug: string;
  hex: string;
  variant: BagVariant;
  kind: "leather" | "weave";
  yaw: number;
  wide?: boolean;
}> = [
  { title: "The Everyday Carry", note: "Sculptural volume for the whole day.", slug: "solen-structured-tote", hex: "#36628a", variant: "tote", kind: "leather", yaw: -0.7, wide: true },
  { title: "Form and Function", note: "A curved base, a concealed closure, nothing extra.", slug: "mira-top-handle", hex: "#2c2622", variant: "shoulder", kind: "leather", yaw: 0.5 },
  { title: "Material Studies", note: "Vegetable-tanned grain that deepens with wear.", slug: "vesper-shoulder-bag", hex: "#7e4e2e", variant: "shoulder", kind: "leather", yaw: 1.1 },
  { title: "The Quiet Collection", note: "Flat, light, made to move through the day.", slug: "noa-crossbody", hex: "#484e38", variant: "crossbody", kind: "leather", yaw: 0.3 },
  { title: "Objects That Last", note: "Small scale, full presence — kept for years.", slug: "claire-mini-satchel", hex: "#b09e88", variant: "mini", kind: "leather", yaw: -0.4 },
];

const VALUES = [
  { no: "01", title: "Chosen by hand", text: "Full-grain hides selected for natural character, feel and lasting structure." },
  { no: "02", title: "Made in small runs", text: "Cut, saddle-stitched and finished in considered batches of forty or fewer." },
  { no: "03", title: "Kept for years", text: "Lifetime stitch and hardware care, with a workshop that knows every pattern." },
];

const EXPERIENCE = [
  { icon: Package, title: "Considered delivery", text: "Complimentary standard shipping on orders over ₹25,000, packed in a cotton dust bag and recyclable mailer." },
  { icon: RefreshCw, title: "Calm returns", text: "A 30-day return window, so you can live with a piece before deciding to keep it." },
  { icon: Scissors, title: "Workshop care", text: "Lifetime repair of stitches and hardware. A MARE piece is made to stay in use." },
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

      {/* D — Signature collection */}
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

      {/* E — Material story */}
      <section className="overflow-hidden bg-ink text-ivory">
        <div className="mx-auto grid max-w-[1500px] lg:grid-cols-[1.02fr_0.98fr]">
          <Reveal className="mare-story-image">
            <BagViewer
              color="#2c2622"
              mode="product"
              variant="woven"
              materialKind="weave"
              yaw={-0.45}
              ariaLabel="Woven MARE tote, three-dimensional material study"
              className="h-full w-full"
            />
            <span className="absolute bottom-6 left-6 z-10 border border-ivory/25 bg-ink/50 px-4 py-2 text-[9px] uppercase tracking-[0.2em] text-ivory/80 backdrop-blur-sm">
              Material study · Hand-woven carry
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

      {/* F — Atelier story */}
      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <div className="grid items-end gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal className="max-w-xl">
            <p className="eyebrow mare-section-kicker">The atelier</p>
            <h2 className="font-display mt-5 text-[clamp(2.6rem,5vw,5rem)] leading-[0.96]">
              Made by hand,<br /><em className="italic text-sky-deep">meant to stay.</em>
            </h2>
            <p className="mt-7 max-w-md text-sm leading-[1.95] text-ink/65 sm:text-base">
              Every MARE bag is cut, stitched and burnished in small runs. We leave room for the leather to speak — the grain, the tone, the way it softens where life touches it.
            </p>
            <p className="mt-5 max-w-md text-sm leading-[1.95] text-ink/65 sm:text-base">
              No loud branding. No seasonal noise. Just a well-made object that becomes more yours with time.
            </p>
            <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3">
              <Link href="/about#atelier-tour" className="mare-text-link">
                Walk the atelier <ArrowRight size={14} />
              </Link>
              <Link href="/about" className="mare-text-link text-ink/55">
                The atelier story
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="grid grid-cols-2 gap-4">
            <div className="relative aspect-[3/4] overflow-hidden bg-paper">
              <BagViewer
                color="#2c2622"
                mode="card"
                variant="woven"
                materialKind="weave"
                yaw={0.75}
                ariaLabel="Braided woven handles, three-dimensional view"
                className="h-full w-full"
              />
              <span className="absolute bottom-4 left-4 z-10 bg-ivory/90 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-ink/70">Handle study</span>
            </div>
            <div className="relative mt-10 aspect-[3/4] overflow-hidden bg-paper">
              <BagViewer
                color="#36628a"
                mode="card"
                variant="tote"
                materialKind="leather"
                yaw={-0.85}
                ariaLabel="Solen structured leather tote, three-dimensional view"
                className="h-full w-full"
              />
              <span className="absolute bottom-4 left-4 z-10 bg-ivory/90 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-ink/70">The Solen tote</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* G — Collection by silhouette */}
      <section className="border-t border-ink/10 bg-paper/45 py-20 lg:py-28">
        <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-14">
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
                    <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                      <BagViewer
                        color={category.hex}
                        mode="card"
                        variant={category.variant}
                        materialKind="leather"
                        yaw={-0.35 - index * 0.18}
                        ariaLabel={category.name + " leather bag in three dimensions"}
                        className="h-full w-full"
                      />
                    </div>
                    <span className="absolute left-4 top-4 z-10 bg-ivory/90 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-ink/70">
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
        </div>
      </section>

      {/* Lookbook — editorial entries, each rendered as a live 3D view */}
      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <Reveal className="flex flex-col justify-between gap-6 border-b border-ink/15 pb-9 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow mare-section-kicker">Lookbook</p>
            <h2 className="font-display mare-section-title mt-4">Everyday, elevated.</h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-ink/60">
            Pieces in context — turn each one in three dimensions, then visit its page.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2">
          {LOOKBOOK.map((entry, i) => {
            const lookProduct = getProduct(entry.slug);
            if (!lookProduct) return null;
            return (
              <Reveal key={entry.title} delay={i * 0.05} className={entry.wide ? "md:col-span-2" : ""}>
                <Link href={`/product/${entry.slug}?color=${encodeURIComponent(
                  lookProduct.colors.find((c) => c.hex.toLowerCase() === entry.hex.toLowerCase())?.name ?? lookProduct.colors[0].name
                )}`} className="group block">
                  <div className={`relative overflow-hidden bg-[#2a211a] ${entry.wide ? "aspect-[16/8]" : "aspect-[4/3]"}`}>
                    <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]">
                      <BagViewer
                        color={entry.hex}
                        mode="card"
                        variant={entry.variant}
                        materialKind={entry.kind}
                        yaw={entry.yaw}
                        ariaLabel={`${lookProduct.name}, ${entry.title} lookbook view in three dimensions`}
                        className="h-full w-full"
                      />
                    </div>
                    <span className="absolute bottom-4 left-4 z-10 bg-ivory/90 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-ink/70">
                      {lookProduct.name} · ₹{lookProduct.price.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-display text-[26px] leading-tight">{entry.title}</h3>
                      <p className="mt-1 max-w-sm text-sm text-ink/55">{entry.note}</p>
                    </div>
                    <span className="mt-1.5 inline-flex shrink-0 items-center gap-1.5 border-b border-ink/30 pb-1 text-[10px] uppercase tracking-[0.16em] transition-colors group-hover:border-sky-deep group-hover:text-sky-deep">
                      View piece <ArrowUpRight size={12} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* H — Brand editorial */}
      <section className="border-y border-ink/10 bg-ivory py-20 lg:py-28">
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

      {/* I — Customer experience */}
      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-14 lg:py-24">
        <Reveal className="grid gap-8 border-b border-ink/12 pb-10 lg:grid-cols-[0.6fr_1.4fr] lg:items-end">
          <div>
            <p className="eyebrow mare-section-kicker">The MARE experience</p>
            <h2 className="font-display mt-4 text-[clamp(2.2rem,4vw,3.8rem)] leading-[1]">Care, before and after.</h2>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-ink/60">
            Every detail around the object matters too — from how it arrives to how it is cared for years from now.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-px border border-ink/10 bg-ink/10 md:grid-cols-3">
          {EXPERIENCE.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.06} className="bg-ivory p-8 lg:p-10">
              <item.icon size={22} strokeWidth={1.2} className="text-sky-deep" />
              <p className="eyebrow mt-6 text-ink/40">0{i + 1}</p>
              <h3 className="font-display mt-3 text-3xl">{item.title}</h3>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink/65">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* J — Newsletter / closing */}
      <section className="border-t border-ink/10 bg-paper/55">
        <div className="mx-auto grid max-w-[1500px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:items-end lg:px-14 lg:py-20">
          <Reveal>
            <p className="eyebrow mare-section-kicker">Letters from the atelier</p>
            <h2 className="font-display mt-4 text-[clamp(2rem,4vw,3.8rem)] leading-[1.02]">
              Quiet notes on craft, care,<br className="hidden sm:block" /> and new pieces.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink/60">
              Occasional correspondence from MARE. No noise, no volume — just the work.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="w-full max-w-md lg:justify-self-end">
            <Newsletter />
            <p className="mt-4 text-[11px] leading-relaxed text-ink/45">By subscribing, you agree to receive occasional atelier correspondence. Unsubscribe any time.</p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
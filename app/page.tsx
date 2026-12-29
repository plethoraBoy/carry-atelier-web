import Link from "next/link";
import { ArrowRight, Package, RefreshCw, Scissors } from "lucide-react";
import { Hero } from "@/components/Hero";
import { Newsletter } from "@/components/Newsletter";
import { BagViewer } from "@/components/three/BagViewer";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { COLLECTIONS, PRODUCTS, SIGNATURE_PRODUCT } from "@/lib/products";
import { money } from "@/lib/format";

const CRAFT = [
  { no: "01", title: "Weaving & stitchwork", text: "Textile strips are layered, crossed and tensioned by hand; leather seams are saddle-stitched with two needles and one thread.", hex: "#8a7a63", variant: "woven" as const, kind: "weave" as const, label: "Woven construction, close study" },
  { no: "02", title: "Handles, by hand", text: "Braided, rolled or crocheted as one piece with the body — a handle that carries weight into the bag, not onto a seam.", hex: "#8a7a63", variant: "star" as const, kind: "weave" as const, label: "Braided handle study" },
  { no: "03", title: "Materials with memory", text: "Undyed fibres, vegetable-tanned hides and recycled cotton yarns that soften, deepen and record use rather than hide it.", hex: "#36628a", variant: "tote" as const, kind: "leather" as const, label: "Full-grain leather tote" },
  { no: "04", title: "Finishing, six passes", text: "Edges sanded, waxed and burnished; interiors lined to the exact volume of each silhouette. Nothing decorative, nothing missing.", hex: "#b39a72", variant: "shoulder" as const, kind: "crochet" as const, label: "Crocheted surface, close study" },
];

const EXPERIENCE = [
  { icon: Package, title: "Considered delivery", text: "Complimentary standard shipping on orders over ₹25,000, packed in a cotton dust bag and recyclable mailer." },
  { icon: RefreshCw, title: "Calm returns", text: "A 30-day return window, so you can live with a piece before deciding to keep it." },
  { icon: Scissors, title: "Workshop care", text: "Lifetime repair of stitches, weaving and hardware. A Carry Atelier piece is made to stay in use." },
];

export default function HomePage() {
  const featured = PRODUCTS.filter((p) => p.featured);
  const sig = SIGNATURE_PRODUCT;

  return (
    <>
      <Hero />

      <div className="mare-ribbon" aria-label="Carry Atelier values">
        <span>Hand-woven textiles <i>✳</i></span>
        <span>Full-grain leather <i>✳</i></span>
        <span>Crochet &amp; knit, stitch by stitch <i>✳</i></span>
        <span>Lifetime workshop care</span>
      </div>

      {/* 02 — Signature product */}
      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-14 lg:py-28" aria-labelledby="signature-heading">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden bg-[#2a211a]">
              <BagViewer
                color={sig.colors[0].hex}
                mode="product"
                variant={sig.variant}
                materialKind={sig.materialKind}
                yaw={-0.35}
                ariaLabel={`${sig.name} in ${sig.colors[0].name}, interactive three-dimensional view`}
                className="h-full w-full cursor-grab active:cursor-grabbing"
              />
              <span className="absolute bottom-4 left-4 z-10 bg-ivory/90 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-ink/70">
                Signature · Drag to rotate
              </span>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="eyebrow mare-section-kicker">The signature · {sig.collection}</p>
            <h2 id="signature-heading" className="font-display mt-4 text-[clamp(2.6rem,5vw,5rem)] leading-[0.98]">
              Étoile, <em className="italic text-sky-deep">our star.</em>
            </h2>
            <p className="mt-6 max-w-lg text-[15px] leading-[1.9] text-ink/70">
              {sig.description} Each Étoile is woven to order and signed inside — no two resolve into quite the same star.
            </p>
            <ul className="mt-7 grid gap-2.5 text-sm text-ink/65 sm:grid-cols-2">
              {sig.craftNotes.map((note) => (
                <li key={note} className="flex items-center gap-2.5">
                  <span className="text-sky-deep" aria-hidden="true">✳</span>
                  {note}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex items-baseline gap-3">
              <span className="font-display text-3xl tabular-nums">{money(sig.price)}</span>
              <span className="text-[11px] uppercase tracking-[0.14em] text-ink/50">{sig.drop}</span>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <Link href={`/product/${sig.slug}`} className="mare-button">
                Discover Étoile <ArrowRight size={14} />
              </Link>
              <Link href="/shop?category=Sculptural" className="mare-text-link">
                Sculptural collection
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 03 — Featured collection (editorial, varied ratios) */}
      <section className="border-t border-ink/10 bg-paper/45">
        <div className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
          <Reveal className="grid gap-8 border-b border-ink/15 pb-10 lg:grid-cols-[1fr_0.55fr] lg:items-end">
            <div>
              <p className="eyebrow mare-section-kicker">Featured pieces</p>
              <h2 className="font-display mare-section-title mt-4">
                An <em className="italic text-sky-deep">edited</em> collection.
              </h2>
            </div>
            <div className="flex flex-col items-start gap-5 lg:items-end lg:text-right">
              <p className="max-w-sm text-sm leading-relaxed text-ink/60">
                Twelve bags, six collections — woven, crocheted, knitted and cut in leather. Start with the pieces we reach for most.
              </p>
              <Link href="/shop" className="mare-text-link">
                Shop all twelve pieces <ArrowRight size={14} />
              </Link>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product, index) => (
              <div key={product.slug} className={index === 1 ? "lg:mt-16" : index === 4 ? "lg:-mt-4" : ""}>
                <ProductCard product={product} index={index} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 04 — Explore by collection */}
      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-14 lg:py-28" aria-labelledby="by-collection-heading">
        <Reveal className="flex flex-col justify-between gap-6 border-b border-ink/15 pb-9 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow mare-section-kicker">Find your shape</p>
            <h2 id="by-collection-heading" className="font-display mare-section-title mt-4">
              By <em className="italic text-sky-deep">collection.</em>
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-ink/60">
            Six families, each with its own material language and point of view.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {COLLECTIONS.map((collection, index) => {
            const count = PRODUCTS.filter((p) => p.collection === collection.name).length;
            return (
              <Reveal key={collection.name} delay={index * 0.06}>
                <Link href={`/shop?category=${encodeURIComponent(collection.name)}`} className="group block">
                  <div className={`relative overflow-hidden bg-paper ${index % 3 === 1 ? "aspect-[4/5] lg:mt-10" : "aspect-[4/5]"}`}>
                    <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.05]">
                      <BagViewer
                        color={collection.hex}
                        mode="card"
                        variant={collection.variant}
                        materialKind={collection.materialKind}
                        yaw={-0.35 - index * 0.16}
                        ariaLabel={`${collection.name} collection, three-dimensional view`}
                        className="h-full w-full"
                      />
                    </div>
                    <span className="absolute left-4 top-4 z-10 bg-ivory/90 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-ink/70">
                      0{index + 1} / 06
                    </span>
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-3">
                    <div>
                      <h3 className="font-display text-[27px]">{collection.name}</h3>
                      <p className="mt-1 text-xs text-ink/50">{collection.note}</p>
                    </div>
                    <span className="shrink-0 text-[9px] uppercase tracking-[0.16em] text-ink/45">
                      {count} {count === 1 ? "piece" : "pieces"}
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 05 — Craftsmanship */}
      <section className="overflow-hidden bg-ink text-ivory" aria-labelledby="craft-heading">
        <div className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
          <Reveal className="flex flex-col justify-between gap-6 border-b border-ivory/15 pb-9 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow text-sky">Inside the making</p>
              <h2 id="craft-heading" className="font-display mt-4 text-[clamp(2.6rem,5vw,5rem)] leading-[0.96]">
                Craft, <em className="italic text-sky">closely.</em>
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-ivory/60">
              Macro studies of the work behind every Carry Atelier piece — weave, braid, stitch and finish.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {CRAFT.map((step, i) => (
              <Reveal key={step.no} delay={i * 0.07} className={i % 2 === 1 ? "lg:mt-12" : ""}>
                <div className="relative aspect-[3/4] overflow-hidden bg-[#2a211a]">
                  <BagViewer
                    color={step.hex}
                    mode="card"
                    variant={step.variant}
                    materialKind={step.kind}
                    yaw={-0.5 + i * 0.35}
                    ariaLabel={step.label}
                    className="h-full w-full"
                  />
                  <span className="absolute bottom-4 left-4 z-10 bg-ink/60 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-ivory/85 backdrop-blur-sm">
                    {step.no} · {step.title}
                  </span>
                </div>
                <h3 className="font-display mt-5 text-2xl">{step.title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-ivory/60">{step.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 06 — Brand story */}
      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 lg:px-14 lg:py-28" aria-labelledby="story-heading">
        <div className="grid items-end gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal className="max-w-xl">
            <p className="eyebrow mare-section-kicker">The atelier</p>
            <h2 id="story-heading" className="font-display mt-5 text-[clamp(2.6rem,5vw,5rem)] leading-[0.96]">
              Made by hand, <em className="italic text-sky-deep">meant to stay.</em>
            </h2>
            <p className="mt-7 max-w-md text-sm leading-[1.95] text-ink/65 sm:text-base">
              Carry Atelier began with one woven star and a question: what would a bag look like if every decision served the person carrying it? The answer kept growing — into crochet, knit, canvas and leather collections, each made in small runs by makers who know every piece.
            </p>
            <p className="mt-5 max-w-md text-sm leading-[1.95] text-ink/65 sm:text-base">
              No loud branding. No seasonal noise. Just well-made objects that become more yours with time.
            </p>
            <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3">
              <Link href="/about" className="mare-text-link">
                Inside the atelier <ArrowRight size={14} />
              </Link>
              <Link href="/shop" className="mare-text-link text-ink/55">
                Shop the collection
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="grid grid-cols-2 gap-4">
            <div className="relative aspect-[3/4] overflow-hidden bg-paper">
              <BagViewer color="#b39a72" mode="card" variant="shoulder" materialKind="crochet" yaw={0.4} ariaLabel="Crocheted shoulder bag, three-dimensional view" className="h-full w-full" />
              <span className="absolute bottom-4 left-4 z-10 bg-ivory/90 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-ink/70">Crochet studies</span>
            </div>
            <div className="relative mt-10 aspect-[3/4] overflow-hidden bg-paper">
              <BagViewer color="#8a7a63" mode="card" variant="star" materialKind="weave" yaw={-0.7} ariaLabel="Étoile signature woven bag, three-dimensional view" className="h-full w-full" />
              <span className="absolute bottom-4 left-4 z-10 bg-ivory/90 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-ink/70">Étoile, signature</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Experience */}
      <section className="mx-auto max-w-[1500px] px-5 pb-20 sm:px-8 lg:px-14 lg:pb-24" aria-label="Carry Atelier experience">
        <div className="grid gap-px border border-ink/10 bg-ink/10 md:grid-cols-3">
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

      {/* 07 — Final CTA + newsletter */}
      <section className="border-t border-ink/10 bg-paper/55">
        <div className="mx-auto grid max-w-[1500px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:items-end lg:px-14 lg:py-20">
          <Reveal>
            <p className="eyebrow mare-section-kicker">Begin with one piece</p>
            <h2 className="font-display mt-4 text-[clamp(2rem,4vw,3.8rem)] leading-[1.02]">
              Find the bag that<br className="hidden sm:block" /> becomes <em className="italic text-sky-deep">part of you.</em>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink/60">
              Occasional letters on craft, care and new pieces — including woven-to-order drops of Étoile.
            </p>
            <Link href="/shop" className="mare-button mt-7 inline-flex">
              Shop the collection <ArrowRight size={14} />
            </Link>
          </Reveal>
          <Reveal delay={0.08} className="w-full max-w-md lg:justify-self-end">
            <p className="eyebrow mb-3 text-ink/50">Letters from the atelier</p>
            <Newsletter />
            <p className="mt-4 text-[11px] leading-relaxed text-ink/45">By subscribing, you agree to receive occasional atelier correspondence. Unsubscribe any time.</p>
          </Reveal>
        </div>
      </section>
    </>
  );
}

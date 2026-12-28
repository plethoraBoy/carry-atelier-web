import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { AtelierTour } from "@/components/atelier/AtelierTour";
import { BagViewer } from "@/components/three/BagViewer";

export const metadata: Metadata = {
  title: "The Atelier",
  description: "Inside MARE: full-grain leather, vegetable tanning, saddle stitching, and small-batch carry goods.",
};

const STEPS = [
  { no: "01", title: "Hide selection", text: "Each hide is inspected by hand for grain consistency and natural character. Only the top 20% makes it into a MARE bag." },
  { no: "02", title: "Pattern & cut", text: "Panels are cut so the grain runs continuously across the front. No corrected leather, no embossed grain, no logos." },
  { no: "03", title: "Saddle stitch", text: "Two needles, one thread, locked by hand at every seam. If a stitch ever gives way, we repair it for life." },
  { no: "04", title: "Edge burnish", text: "Edges are sanded, waxed and burnished in six passes until they are smooth to the touch and sealed against moisture." },
];

export default function AboutPage() {
  return (
    <div>
      <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-14 sm:px-8 lg:px-12 lg:pb-24 lg:pt-20">
        <Reveal className="max-w-4xl">
          <p className="eyebrow text-sky-deep">The MARE atelier</p>
          <h1 className="font-display mt-5 text-[clamp(3.2rem,7.6vw,7.4rem)] leading-[0.95]">
            Made slowly, <em className="italic text-sky-deep">carried often.</em>
          </h1>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-ink/70 sm:text-lg">
            We started with a simple question: what would a bag look like if every decision served the person carrying it, rather than a logo? The answer turned out to be quieter, heavier in the hand, and built to outlast trends.
          </p>
          <div className="mt-10 max-w-2xl border-l border-sky/35 pl-5">
            <p className="eyebrow text-sky-deep">What is MARE</p>
            <p className="mt-3 text-sm leading-relaxed text-ink/65 sm:text-[15px]">
              <span className="font-display text-[1.35em] italic text-ink">Mare</span> means sea — a name for calm movement, depth, and the quiet confidence of things made to last. MARE Carry Atelier is a luxury leather-goods house devoted to considered carry: full-grain materials, small-batch craft, and objects that grow more personal with time.
            </p>
          </div>
        </Reveal>
      </section>

      <section className="grid lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#2a211a] lg:aspect-auto lg:min-h-[720px]">
          <BagViewer
            color="#2c2622"
            mode="product"
            variant="woven"
            materialKind="weave"
            yaw={-0.25}
            ariaLabel="MARE woven tote, three-dimensional studio view"
            className="h-full w-full"
          />
        </div>
        <div className="flex items-center bg-ink px-5 py-16 text-ivory sm:px-10 lg:px-16 lg:py-24">
          <Reveal className="max-w-lg">
            <p className="eyebrow text-sky">Our materials</p>
            <h2 className="font-display mt-5 text-[clamp(2.2rem,4vw,3.8rem)] leading-[1.05]">Leather that keeps a record.</h2>
            <p className="mt-7 text-[15px] leading-relaxed text-ivory/70">
              Full-grain calfskin from family tanneries in Tuscany, vegetable-tanned over several weeks in pits of oak and mimosa bark. It arrives firm and pale, then darkens and softens wherever your hands and shoulders meet it.
            </p>
            <p className="mt-5 text-[15px] leading-relaxed text-ivory/70">
              Hardware is solid brushed brass. Linings are organic cotton twill or suede. Nothing is plated, printed, or bonded — everything can be repaired.
            </p>
            <Link href="/shop" className="mt-9 inline-flex items-center gap-2 border-b border-ivory/60 pb-1 text-[11px] uppercase tracking-[0.18em] hover:border-sky hover:text-sky">
              See the collection <ArrowRight size={15} />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <Reveal className="flex flex-col justify-between gap-6 border-b border-ink/12 pb-8 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-sky-deep">How it is made</p>
            <h2 className="font-display mt-3 text-[clamp(2.4rem,4.6vw,4.4rem)] leading-none">Four quiet steps</h2>
          </div>
          <p className="max-w-xs text-sm text-ink/60">Small runs of forty or fewer, made one piece at a time.</p>
        </Reveal>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Reveal key={s.no} delay={i * 0.08} className="border-t border-ink/20 pt-5">
              <span className="eyebrow text-sky-deep">{s.no}</span>
              <h3 className="font-display mt-4 text-2xl">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <AtelierTour />

      <section className="relative overflow-hidden bg-paper/70 py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:px-12">
          <Reveal className="relative aspect-[4/5] overflow-hidden bg-[#ddd3c6]">
            <BagViewer
              color="#7e4e2e"
              mode="card"
              variant="tote"
              materialKind="leather"
              yaw={0.85}
              ariaLabel="Solen leather tote body and stitching, three-dimensional view"
              className="h-full w-full"
            />
          </Reveal>
          <Reveal delay={0.1} className="max-w-lg">
            <p className="eyebrow text-sky-deep">Our promise</p>
            <h2 className="font-display mt-4 text-[clamp(2.4rem,4.4vw,4rem)] leading-[1.04]">
              Buy it once. <em className="italic text-sky-deep">Keep it forever.</em>
            </h2>
            <p className="mt-6 text-[15px] leading-relaxed text-ink/70">
              Every MARE bag includes complimentary standard shipping over ₹25,000, a 30-day return window, and lifetime repair of stitches and hardware. Send it back to the workshop and we will bring it back to life.
            </p>
            <Link href="/shop" className="mt-8 inline-flex items-center gap-2 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory hover:bg-ink-soft">
              Find your piece <ArrowRight size={15} />
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

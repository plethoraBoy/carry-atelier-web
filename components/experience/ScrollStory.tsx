"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowRight, ArrowUpRight, Check, Heart } from "lucide-react";
import { BagViewer } from "@/components/three/BagViewer";
import { StoryLoading } from "@/components/experience/StoryLoading";
import { StoryProgress } from "@/components/experience/StoryProgress";
import { useStore } from "@/components/StoreProvider";
import { money } from "@/lib/format";
import { PRODUCTS, getProduct, type Product } from "@/lib/products";

const EASE = [0.22, 1, 0.36, 1] as const;

const ANNOTATIONS = [
  {
    eyebrow: "Material",
    title: "Chosen by hand.",
    text: "Full-grain hides selected for natural character, feel and structure.",
    className: "right-[7%] top-[20%] lg:right-[12%]",
    range: [0.34, 0.42, 0.57, 0.64] as const,
  },
  {
    eyebrow: "Construction",
    title: "Stitched to stay.",
    text: "Two needles, one thread, locked by hand at every seam.",
    className: "left-[5%] bottom-[32%] lg:left-[8%]",
    range: [0.42, 0.5, 0.59, 0.66] as const,
  },
  {
    eyebrow: "Finish",
    title: "Finished with intention.",
    text: "Edges sanded, waxed and burnished until smooth to the touch.",
    className: "right-[10%] bottom-[15%] lg:right-[18%]",
    range: [0.48, 0.56, 0.61, 0.68] as const,
  },
];

/**
 * Chapter-synchronised annotation whose transforms are created in the
 * parent (hooks rule), so this stays a plain presentational component.
 */
function Annotation({
  eyebrow,
  title,
  text,
  className,
  opacity,
  y,
}: {
  eyebrow: string;
  title: string;
  text: string;
  className: string;
  opacity: MotionValue<number>;
  y: MotionValue<number>;
}) {
  return (
    <motion.div
      style={{ opacity, y }}
      className={`absolute max-w-[250px] border border-ivory/25 bg-ink/55 px-4 py-3 text-ivory backdrop-blur-sm ${className}`}
    >
      <p className="text-[9px] uppercase tracking-[0.22em] text-sky">{eyebrow}</p>
      <p className="font-display mt-1.5 text-xl leading-tight">{title}</p>
      <p className="mt-1.5 hidden text-xs leading-relaxed text-ivory/70 sm:block">{text}</p>
    </motion.div>
  );
}

export function ScrollStory() {
  const found = getProduct("etoile-star-woven-bag");
  const product: Product = found ?? PRODUCTS[0];
  const { add, wishlist, toggleWish } = useStore();
  const reduce = Boolean(useReducedMotion());

  const espressoIdx = 0;
  const [colorIdx, setColorIdx] = useState(espressoIdx);
  const color = product.colors[colorIdx] ?? product.colors[0];
  const saved = wishlist.includes(product.slug);

  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const specsActiveRef = useRef(false);
  const [specsActive, setSpecsActive] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 30,
    mass: 0.45,
    restDelta: 0.001,
  });

  // One unified progress source: the same smoothed MotionValue drives the
  // DOM chapters (transforms below) and, through this ref, the 3D camera.
  useMotionValueEvent(smooth, "change", (v) => {
    progressRef.current = v;
    const active = v > 0.7;
    if (active !== specsActiveRef.current) {
      specsActiveRef.current = active;
      setSpecsActive(active);
    }
  });

  const ch1Opacity = useTransform(smooth, [0, 0.22, 0.32], [1, 1, 0]);
  const ch1Y = useTransform(smooth, [0, 0.32], [0, -48]);
  const ann0Opacity = useTransform(smooth, [...ANNOTATIONS[0].range], [0, 1, 1, 0]);
  const ann0Y = useTransform(smooth, [ANNOTATIONS[0].range[0], ANNOTATIONS[0].range[3]], [18, -10]);
  const ann1Opacity = useTransform(smooth, [...ANNOTATIONS[1].range], [0, 1, 1, 0]);
  const ann1Y = useTransform(smooth, [ANNOTATIONS[1].range[0], ANNOTATIONS[1].range[3]], [18, -10]);
  const ann2Opacity = useTransform(smooth, [...ANNOTATIONS[2].range], [0, 1, 1, 0]);
  const ann2Y = useTransform(smooth, [ANNOTATIONS[2].range[0], ANNOTATIONS[2].range[3]], [18, -10]);
  const ch3Opacity = useTransform(smooth, [0.66, 0.76, 1], [0, 1, 1]);
  const ch3Y = useTransform(smooth, [0.66, 0.8], [36, 0]);

  const navigate = (fraction: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const start = el.getBoundingClientRect().top + window.scrollY;
    const travel = Math.max(0, el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: start + fraction * travel, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section ref={sectionRef} className="relative h-[340svh]" aria-label="Étoile star woven bag — scroll story">
      <div className="sticky top-0 h-svh overflow-hidden bg-[#211914]">
        {/* 3D stage (spline camera driven by the shared progress ref) */}
        <div className="absolute inset-0">
          <BagViewer
            color={color.hex}
            mode="story"
            variant={product.variant}
            materialKind={product.materialKind}
            storyProgressRef={progressRef}
            modelUrl={product.model?.modelUrl}
            ariaLabel={`${product.name} in ${color.name}, three-dimensional scroll story`}
          />
        </div>

        {/* Ivory veil so chapter-one type stays readable over the scene */}
        <motion.div
          style={{ opacity: ch1Opacity }}
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgba(245,240,232,0.97)_0%,rgba(245,240,232,0.88)_36%,rgba(245,240,232,0.35)_60%,transparent_80%)]"
          aria-hidden="true"
        />

        {/* Chapter 01 — Hero hook */}
        <motion.div
          style={{ opacity: ch1Opacity, y: ch1Y }}
          className="absolute inset-y-0 left-0 z-10 flex w-full max-w-[660px] flex-col justify-center px-5 pb-10 pt-24 sm:px-10 lg:px-16"
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <p className="eyebrow" style={{ color: "#876545" }}>
              Carry Atelier · Handwoven objects · No. 01
            </p>
            <h1 className="font-display mt-5 text-[clamp(3.4rem,8.5vw,7.2rem)] leading-[0.95] text-ink">
              Carry
              <span className="block italic text-[#795638]">the lasting.</span>
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink/70 sm:text-base">
              A sculptural star, woven by hand. Our signature bag — and the starting point for a collection of handbags made to be kept.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2.5 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-ink-soft"
              >
                Explore the collection <ArrowRight size={14} />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 border-b border-ink/40 pb-1 text-[11px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-[#795638] hover:text-[#795638]"
              >
                Our atelier <ArrowUpRight size={13} />
              </Link>
            </div>
            <p className="mt-10 text-[10px] uppercase tracking-[0.18em] text-ink/50">
              No. 01 — Étoile Star Woven Bag · {color.name} · {money(product.price)}
            </p>
          </motion.div>
        </motion.div>

        {/* Scroll hint (chapter one only) */}
        <motion.div
          style={{ opacity: ch1Opacity }}
          className="pointer-events-none absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex"
          aria-hidden="true"
        >
          <span className="text-[9px] uppercase tracking-[0.24em] text-ivory/60">Scroll</span>
          <motion.span
            className="block h-8 w-px bg-ivory/50"
            animate={reduce ? undefined : { scaleY: [0.4, 1, 0.4], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>

        {/* Chapter 02 — Material annotations */}
        <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
          <Annotation {...ANNOTATIONS[0]} opacity={ann0Opacity} y={ann0Y} />
          <Annotation {...ANNOTATIONS[1]} opacity={ann1Opacity} y={ann1Y} />
          <Annotation {...ANNOTATIONS[2]} opacity={ann2Opacity} y={ann2Y} />
        </div>
        <p className="sr-only">
          Material close-up chapter: full-grain leather texture, saddle stitching and hand-finished
          edges.
        </p>

        {/* Chapter 03 — Specifications / CTA */}
        <motion.aside
          style={{ opacity: ch3Opacity, y: ch3Y }}
          className={`absolute right-4 top-1/2 z-20 w-[min(384px,calc(100vw-2rem))] -translate-y-1/2 sm:right-8 lg:right-14 ${
            specsActive ? "" : "pointer-events-none"
          }`}
          aria-label={`${product.name} specifications`}
          aria-hidden={!specsActive}
        >
          <div className="bg-[#f5f0e8]/95 p-6 text-ink shadow-[0_24px_60px_rgba(12,8,5,0.35)] backdrop-blur-md sm:p-8">
            <p className="eyebrow" style={{ color: "#876545" }}>
              No. 01 · {product.collection} · {product.category}
            </p>
            <h2 className="font-display mt-3 text-[2rem] leading-[1.05]">{product.name}</h2>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-display text-2xl tabular-nums">{money(product.price)}</span>
              {product.compareAt && (
                <span className="text-sm text-ink/40 line-through tabular-nums">
                  {money(product.compareAt)}
                </span>
              )}
              <span className="ml-auto text-[10px] uppercase tracking-[0.14em] text-ink/50">
                VAT included
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink/70">{product.description}</p>

            <dl className="mt-5 divide-y divide-ink/10 border-y border-ink/10 text-[13px]">
              {[
                ["Material", product.material],
                ["Dimensions", product.dimensions],
                ["Weight", product.weight],
                ["Care", product.care],
              ].map(([term, value]) => (
                <div key={term} className="grid grid-cols-[96px_1fr] gap-3 py-2.5">
                  <dt className="text-ink/50">{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5">
              <div className="flex items-baseline justify-between">
                <p className="text-[10px] uppercase tracking-[0.18em] text-ink/55">Colourway</p>
                <p className="text-xs text-ink/75">{color.name}</p>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2.5" role="group" aria-label="Choose colourway">
                {product.colors.map((c, i) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColorIdx(i)}
                    aria-label={`View in ${c.name}`}
                    aria-pressed={i === colorIdx}
                    title={c.name}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border transition-transform hover:scale-110 ${
                      i === colorIdx ? "border-ink ring-1 ring-ink ring-offset-2 ring-offset-[#f5f0e8]" : "border-ink/20"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {i === colorIdx && <Check size={13} className="text-ivory mix-blend-difference" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => add(product.slug, color.name, 1, true)}
                className="flex flex-1 items-center justify-center gap-2.5 bg-ink px-6 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-ink-soft"
              >
                Add to bag · {money(product.price)} <ArrowRight size={14} />
              </button>
              <button
                type="button"
                onClick={() => toggleWish(product.slug)}
                aria-label={saved ? "Remove from saved" : "Save piece"}
                aria-pressed={saved}
                className={`flex items-center justify-center border px-4 transition-colors ${
                  saved ? "border-[#602a26] text-[#602a26]" : "border-ink/25 hover:border-ink"
                }`}
              >
                <Heart size={17} strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
              </button>
            </div>
            <Link
              href={`/product/${product.slug}?color=${encodeURIComponent(color.name)}`}
              className="mt-4 inline-flex items-center gap-1.5 border-b border-ink/35 pb-1 text-[10px] uppercase tracking-[0.16em] transition-colors hover:border-[#795638] hover:text-[#795638]"
            >
              View product details <ArrowUpRight size={12} />
            </Link>
          </div>
        </motion.aside>

        <StoryProgress progress={smooth} onNavigate={navigate} />
        <StoryLoading />
      </div>
    </section>
  );
}

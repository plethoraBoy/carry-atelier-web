"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || !root.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-hero-kicker]", { y: 18, opacity: 0, duration: 0.7 })
        .from("[data-hero-title] span", { yPercent: 110, opacity: 0, duration: 1.05, stagger: 0.11 }, "-=0.4")
        .from("[data-hero-copy]", { y: 18, opacity: 0, duration: 0.7 }, "-=0.55")
        .from("[data-hero-actions]", { y: 16, opacity: 0, duration: 0.6 }, "-=0.45")
        .from("[data-hero-image]", { clipPath: "inset(12% 0% 0% 0%)", scale: 1.09, opacity: 0.4, duration: 1.3 }, "-=1.1")
        .from("[data-hero-note]", { y: 14, opacity: 0, duration: 0.6 }, "-=0.7");

      gsap.to("[data-hero-image]", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to("[data-hero-backdrop]", {
        yPercent: -8,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });

      const magnet = root.current?.querySelector("[data-magnet]") as HTMLElement | null;
      if (magnet) {
        const onMove = (e: MouseEvent) => {
          const r = magnet.getBoundingClientRect();
          gsap.to(magnet, { x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.18, duration: 0.35, ease: "power2.out" });
        };
        const onLeave = () => gsap.to(magnet, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1,0.4)" });
        magnet.addEventListener("mousemove", onMove);
        magnet.addEventListener("mouseleave", onLeave);
        return () => { magnet.removeEventListener("mousemove", onMove); magnet.removeEventListener("mouseleave", onLeave); };
      }
    }, root);
    return () => ctx.revert();
  }, [reduce]);

  return (
    <section ref={root} className="relative isolate overflow-hidden bg-ivory">
      <div className="mx-auto grid min-h-[calc(100svh-5rem)] max-w-[1440px] lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative z-10 flex flex-col justify-between px-5 pb-10 pt-12 sm:px-8 lg:px-12 lg:pb-12 lg:pt-16">
          <div className="max-w-xl">
            <p data-hero-kicker className="eyebrow text-sky-deep">Autumn / Winter · Small batch 01</p>
            <h1 data-hero-title className="font-display mt-7 text-[clamp(3.4rem,7.4vw,7.2rem)] leading-[0.94]">
              <span className="block overflow-hidden"><span className="block">Carry</span></span>
              <span className="block overflow-hidden"><span className="block italic text-sky-deep">what lasts.</span></span>
            </h1>
            <p data-hero-copy className="mt-7 max-w-[420px] text-[15px] leading-relaxed text-ink/70 sm:text-base">
              Architectural bags cut from full-grain leather. No logos, no noise — just considered form that softens into your own story.
            </p>
            <div data-hero-actions className="mt-9 flex flex-wrap items-center gap-4">
              <Link data-magnet href="/shop" className="inline-flex items-center gap-3 bg-ink px-7 py-4 text-[11px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-ink-soft">
                Shop the collection <ArrowRight size={15} />
              </Link>
              <Link href="/about" className="border-b border-ink/40 pb-1 text-[11px] uppercase tracking-[0.18em] transition-colors hover:border-ink">
                Our atelier
              </Link>
            </div>
          </div>

          <div data-hero-note className="mt-14 flex items-end justify-between border-t border-ink/12 pt-5 text-[11px] uppercase tracking-[0.14em] text-ink/50 lg:mt-0">
            <div>
              <p className="text-ink/80">No. 01 — Solen Structured Tote</p>
              <p className="mt-1">Azure calfskin · €340</p>
            </div>
            <a href="#featured" className="inline-flex items-center gap-2 hover:text-ink" aria-label="Scroll to featured pieces">
              Explore <ArrowDown size={14} />
            </a>
          </div>
        </div>

        <div className="relative min-h-[62svh] overflow-hidden bg-sky lg:min-h-full">
          <div data-hero-backdrop className="absolute -inset-y-10 -left-6 right-0 bg-gradient-to-b from-sky-pale via-sky to-sky-deep/80" />
          <div data-hero-image className="absolute inset-0">
            <img
              src="/images/bag-reference.webp"
              alt="MARE structured leather tote in dark espresso against a powder blue backdrop"
              className="h-full w-full object-cover object-center"
              fetchPriority="high"
            />
          </div>
          <div className="pointer-events-none absolute bottom-6 left-6 border border-ivory/60 bg-ivory/80 px-4 py-3 backdrop-blur-sm">
            <p className="eyebrow text-ink/60">Hand-stitched in small batches</p>
            <p className="mt-1 font-display text-lg italic">Made to age beautifully</p>
          </div>
        </div>
      </div>
    </section>
  );
}

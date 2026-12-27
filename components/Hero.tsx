"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";
import { BagViewer } from "@/components/three/BagViewer";
import { HERO_SWATCHES } from "@/lib/products";

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [swatch, setSwatch] = useState(0);
  const active = HERO_SWATCHES[swatch];

  useEffect(() => {
    if (reduce || !root.current) return;
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from("[data-hero-kicker]", { y: 16, opacity: 0, duration: 0.65 })
        .from("[data-hero-title] span", { yPercent: 108, opacity: 0, duration: 1, stagger: 0.12 }, "-=0.35")
        .from("[data-hero-copy]", { y: 18, opacity: 0, duration: 0.7 }, "-=0.5")
        .from("[data-hero-actions]", { y: 14, opacity: 0, duration: 0.6 }, "-=0.4")
        .from("[data-stage-canvas]", { opacity: 0, scale: 1.035, duration: 1.25 }, "-=1.05")
        .from("[data-hero-note]", { y: 12, opacity: 0, duration: 0.55 }, "-=0.6");

      gsap.to("[data-stage-canvas]", {
        yPercent: 3,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, [reduce]);

  return (
    <section ref={root} className="mare-hero">
      <div className="mare-hero__copy">
        <div>
          <p data-hero-kicker className="eyebrow mare-section-kicker">MARE · Objects in leather · No. 01</p>
          <h1 data-hero-title className="font-display mare-hero__title">
            <span className="block overflow-hidden"><span className="block">Carry</span></span>
            <span className="block overflow-hidden"><span className="block italic"><em>the lasting.</em></span></span>
          </h1>
          <p data-hero-copy className="mare-hero__description">
            Sculptural silhouettes in full-grain leather. Thoughtful details, made in small batches and designed to become part of your everyday.
          </p>
          <div data-hero-actions className="mare-hero__actions">
            <Link href="/shop" className="mare-button">
              Explore the collection <ArrowRight size={14} />
            </Link>
            <Link href="/about" className="mare-text-link">
              Our atelier <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>

        <div data-hero-note className="mare-hero__foot">
          <div>
            <strong>01 — Solen Structured Tote</strong>
            <div>{active.name} calfskin · €340</div>
          </div>
          <a href="#featured" className="inline-flex items-center gap-2 transition-colors hover:text-ink" aria-label="Scroll to selected pieces">
            Discover <ArrowDown size={13} />
          </a>
        </div>
      </div>

      <div className="mare-stage" aria-label="Interactive three-dimensional presentation of the MARE Solen leather tote">
        <div data-stage-canvas className="mare-stage__canvas">
          <BagViewer
            color={active.hex}
            mode="hero"
            fallbackImage={active.image}
            ariaLabel={`MARE Solen structured leather tote in ${active.name}, three-dimensional view`}
          />
        </div>
        <p className="mare-stage__side-note">An object of<br />quiet intention</p>
        <span className="mare-stage__index">Form study / 001</span>
        <div className="mare-stage__caption">
          <div>
            <strong>Solen — Structured tote</strong>
            <span>Full-grain calfskin <em>·</em> Hand-finished</span>
          </div>
          <div className="mare-stage__controls">
            <div className="mare-swatch-row" role="group" aria-label="Choose leather colour">
              {HERO_SWATCHES.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSwatch(i)}
                  title={c.name}
                  aria-label={`View in ${c.name}`}
                  aria-pressed={i === swatch}
                  className={`mare-swatch ${i === swatch ? "is-active" : ""}`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            <span className="hidden sm:inline">Move to explore <ArrowUpRight className="ml-1 inline" size={12} /></span>
          </div>
        </div>
      </div>
    </section>
  );
}

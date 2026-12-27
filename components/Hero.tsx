"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const moveStage = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -y * 8, y: x * 11 });
  };

  const resetStage = () => setTilt({ x: 0, y: 0 });

  useEffect(() => {
    if (reduce || !root.current) return;
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from("[data-hero-kicker]", { y: 16, opacity: 0, duration: 0.65 })
        .from("[data-hero-title] span", { yPercent: 108, opacity: 0, duration: 1, stagger: 0.12 }, "-=0.35")
        .from("[data-hero-copy]", { y: 18, opacity: 0, duration: 0.7 }, "-=0.5")
        .from("[data-hero-actions]", { y: 14, opacity: 0, duration: 0.6 }, "-=0.4")
        .from("[data-hero-image]", { clipPath: "inset(10% 0% 0% 0%)", scale: 1.06, opacity: 0.35, duration: 1.2 }, "-=1.05")
        .from("[data-hero-note]", { y: 12, opacity: 0, duration: 0.55 }, "-=0.6");

      gsap.to("[data-stage-world]", {
        yPercent: 3,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, [reduce]);

  const stageStyle = {
    "--tilt-x": tilt.x + "deg",
    "--tilt-y": tilt.y + "deg",
  } as CSSProperties;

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
            <div>Espresso calfskin · €340</div>
          </div>
          <a href="#featured" className="inline-flex items-center gap-2 transition-colors hover:text-ink" aria-label="Scroll to selected pieces">
            Discover <ArrowDown size={13} />
          </a>
        </div>
      </div>

      <div
        data-hero-image
        className="mare-stage"
        style={stageStyle}
        onPointerMove={moveStage}
        onPointerLeave={resetStage}
        aria-label="Interactive dimensional presentation of the MARE Solen leather tote"
      >
        <div className="mare-stage__world" data-stage-world>
          <div className="mare-stage__aura" />
          <div className="mare-stage__shadow" />
          <div className="mare-stage__plinth" />
          <div className="mare-stage__product" data-stage-product>
            <img
              src="/images/hero-bag.png"
              alt="Solen structured leather tote in espresso"
              fetchPriority="high"
              draggable={false}
            />
          </div>
        </div>
        <p className="mare-stage__side-note">An object of<br />quiet intention</p>
        <span className="mare-stage__index">Form study / 001</span>
        <div className="mare-stage__caption">
          <div>
            <strong>Solen — Structured tote</strong>
            <span>Full-grain calfskin <em>·</em> Hand-finished</span>
          </div>
          <span className="hidden sm:block">Move to explore <ArrowUpRight className="ml-1 inline" size={12} /></span>
        </div>
      </div>
    </section>
  );
}
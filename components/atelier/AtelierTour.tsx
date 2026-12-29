"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { Reveal } from "@/components/Reveal";

const AtelierScene = dynamic(
  () => import("@/components/atelier/AtelierScene").then((m) => m.AtelierScene),
  { ssr: false }
);

const STATIONS = [
  {
    title: "Hide selection",
    body: "Each hide, yarn and woven strip is inspected by hand for consistency and natural character. Only the top 20% makes it into a Carry Atelier bag.",
  },
  {
    title: "Pattern & cutting",
    body: "Pieces are loomed, crocheted, knitted or cut so the structure runs continuously across the front. No corrected leather, no imitations, no logos.",
  },
  {
    title: "Saddle stitching",
    body: "Two needles, one thread, locked by hand at every seam. If a stitch ever gives way, we repair it for life.",
  },
  {
    title: "Edge burnishing",
    body: "Edges are sanded, waxed and burnished in six passes until they are smooth to the touch and sealed against moisture.",
  },
] as const;

const OVERVIEW_BODY =
  "Four benches, four quiet disciplines. Move to a station to see how a material becomes a Carry Atelier bag — this is a digital interpretation of our workshop processes.";

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function AtelierTour() {
  const host = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [webglOk, setWebglOk] = useState<boolean | null>(null);
  const [active, setActive] = useState(-1);

  // Lazy-load the spatial scene only when it approaches the viewport.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { rootMargin: "320px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const ok = supportsWebGL();
    queueMicrotask(() => setWebglOk(ok));
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => {
      setActive((prev) => {
        const next = prev + dir;
        if (next < -1) return 3;
        if (next > 3) return -1;
        return next;
      });
    },
    []
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const code = e.code;
    if (code === "ArrowRight" || code === "KeyD" || code === "ArrowUp" || code === "KeyW") {
      e.preventDefault();
      step(1);
    } else if (code === "ArrowLeft" || code === "KeyA" || code === "ArrowDown" || code === "KeyS") {
      e.preventDefault();
      step(-1);
    } else if (code === "KeyR" || code === "Home") {
      e.preventDefault();
      setActive(-1);
    }
  };

  const current = active >= 0 ? STATIONS[active] : null;

  return (
    <section id="atelier-tour" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28" aria-label="Atelier spatial tour">
      <Reveal className="flex flex-col justify-between gap-6 border-b border-ink/12 pb-8 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-sky-deep">The atelier, in space</p>
          <h2 className="font-display mt-3 text-[clamp(2.4rem,4.6vw,4.4rem)] leading-none">
            Walk the <em className="italic text-sky-deep">workshop.</em>
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-ink/60">
          A digital interpretation of our benches. Choose a station, or use the arrow keys,
          to see how each piece is made.
        </p>
      </Reveal>

      <Reveal delay={0.05}>
        <div
          ref={host}
          tabIndex={0}
          onKeyDown={onKeyDown}
          aria-label="Interactive atelier tour. Use arrow keys, A and D, or W and S to move between stations, and R to return to the overview."
          className="mt-10 border border-ink/15 bg-[#241a12] outline-none focus-visible:ring-2 focus-visible:ring-sky-deep focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
        >
          <div className="relative aspect-[16/11] overflow-hidden sm:aspect-[16/8]">
            {webglOk === false ? (
              <div className="flex h-full flex-col justify-center gap-4 bg-[#2a211a] px-6 py-8 text-ivory sm:px-10" role="status">
                <p className="eyebrow text-sky">The four stations</p>
                <ol className="grid gap-3 sm:grid-cols-2">
                  {STATIONS.map((s, i) => (
                    <li key={s.title} className="border border-ivory/15 bg-ink/40 px-4 py-3">
                      <p className="font-display text-lg">
                        0{i + 1} · {s.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-ivory/65">{s.body}</p>
                    </li>
                  ))}
                </ol>
                <p className="text-xs text-ivory/50">Your browser could not start WebGL, so the walkthrough is shown as text.</p>
              </div>
            ) : inView && webglOk ? (
              <AtelierScene activeIndex={active} onSelectStation={setActive} />
            ) : (
              <div className="flex h-full items-center justify-center bg-[radial-gradient(ellipse_at_50%_40%,#4b392b,#211914_75%)]" role="status" aria-label="Preparing the atelier tour">
                <p className="text-[10px] uppercase tracking-[0.22em] text-ivory/60">Preparing the atelier…</p>
              </div>
            )}
            <span className="pointer-events-none absolute left-4 top-4 z-10 bg-ink/55 px-3 py-1.5 text-[9px] uppercase tracking-[0.18em] text-ivory/85 backdrop-blur-sm">
              {active === -1 ? "Overview" : `Station 0${active + 1} · ${STATIONS[active].title}`}
            </span>
          </div>

          {/* Station index + controls */}
          <div className="flex flex-col gap-4 border-t border-ivory/10 bg-ink px-4 py-4 text-ivory sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Atelier stations">
              <button
                type="button"
                onClick={() => setActive(-1)}
                aria-pressed={active === -1}
                className={`inline-flex items-center gap-1.5 border px-3.5 py-2 text-[10px] uppercase tracking-[0.16em] transition-colors ${
                  active === -1 ? "border-sky bg-sky/15 text-ivory" : "border-ivory/25 text-ivory/70 hover:border-ivory/60 hover:text-ivory"
                }`}
              >
                <RotateCcw size={12} /> Overview
              </button>
              {STATIONS.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-pressed={active === i}
                  className={`border px-3.5 py-2 text-[10px] uppercase tracking-[0.16em] transition-colors ${
                    active === i ? "border-sky bg-sky/15 text-ivory" : "border-ivory/25 text-ivory/70 hover:border-ivory/60 hover:text-ivory"
                  }`}
                >
                  0{i + 1} · {s.title}
                </button>
              ))}
            </div>
            <p className="hidden text-[10px] uppercase tracking-[0.16em] text-ivory/45 md:block">
              Arrow keys / A·D / W·S to move · R for overview
            </p>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.08}>
        <div className="mt-5 min-h-[104px] border border-ink/12 bg-paper/60 px-6 py-5" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="eyebrow text-sky-deep">
                {current ? `Station 0${active + 1} — ${current.title}` : "The workshop"}
              </p>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/75">
                {current ? current.body : OVERVIEW_BODY}
              </p>
              {current && (
                <button
                  type="button"
                  onClick={() => step(1)}
                  className="mt-3 inline-flex items-center gap-1.5 border-b border-ink/40 pb-0.5 text-[10px] uppercase tracking-[0.16em] transition-colors hover:border-sky-deep hover:text-sky-deep"
                >
                  Next station <ArrowRight size={12} />
                </button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}

"use client";

import { useState } from "react";
import { motion, useMotionValueEvent, type MotionValue } from "motion/react";

const CHAPTERS = [
  { id: "hook", label: "01 · Hook", at: 0 },
  { id: "material", label: "02 · Material", at: 0.5 },
  { id: "specs", label: "03 · The piece", at: 0.86 },
] as const;

export function chapterIndexAt(p: number): number {
  if (p < 0.32) return 0;
  if (p < 0.68) return 1;
  return 2;
}

/** Compact vertical chapter rail; buttons jump to each chapter's midpoint. */
export function StoryProgress({
  progress,
  onNavigate,
}: {
  progress: MotionValue<number>;
  onNavigate: (fraction: number) => void;
}) {
  const [active, setActive] = useState(0);

  useMotionValueEvent(progress, "change", (v) => {
    const idx = chapterIndexAt(v);
    setActive((prev) => (prev === idx ? prev : idx));
  });

  return (
    <nav
      aria-label="Story chapters"
      className="pointer-events-none absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-3 sm:flex lg:right-8"
    >
      <span className="sr-only" aria-live="polite">
        Chapter {active + 1} of 3: {CHAPTERS[active].label}
      </span>
      {CHAPTERS.map((chapter, i) => (
        <button
          key={chapter.id}
          type="button"
          onClick={() => onNavigate(chapter.at)}
          aria-current={active === i ? "true" : undefined}
          className="group pointer-events-auto flex items-center gap-2.5 py-1 text-right"
        >
          <span
            className={`text-[9px] uppercase tracking-[0.2em] transition-colors ${
              active === i ? "text-ivory" : "text-ivory/45 group-hover:text-ivory/80"
            }`}
          >
            {chapter.label}
          </span>
          <span
            className={`block transition-all duration-500 ${
              active === i ? "h-6 w-[3px] bg-sky" : "h-3 w-[2px] bg-ivory/35 group-hover:bg-ivory/70"
            }`}
          />
        </button>
      ))}
      <span className="mt-2 block h-16 w-[2px] overflow-hidden bg-ivory/20" aria-hidden="true">
        <motion.span className="block h-full w-full origin-top bg-sky" style={{ scaleY: progress }} />
      </span>
    </nav>
  );
}

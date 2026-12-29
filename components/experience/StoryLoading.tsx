"use client";

import { AnimatePresence, motion } from "motion/react";
import { useProgress } from "@react-three/drei";

/**
 * Stage-local loading overlay driven by real asset progress
 * (drei useProgress over the shared THREE loading manager).
 * Only appears once loading has actually started; the page copy
 * underneath stays readable, and it fades out with no minimum wait.
 */
export function StoryLoading() {
  const { progress } = useProgress();

  // Visible only while real loading is under way (0% = not started yet,
  // 100% = done); the viewer's own placeholder covers the gap before assets
  // begin, so the page never shows a blank canvas or a fake percentage.
  const visible = progress > 0 && progress < 100;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="story-loading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
          role="status"
          aria-label={`Loading the Étoile star woven bag, ${Math.round(progress)} percent`}
        >
          <span className="absolute inset-0 bg-[#211914]/45 backdrop-blur-[2px]" aria-hidden="true" />
          <span className="relative flex flex-col items-center text-center">
            <span className="font-display text-2xl tracking-[0.3em] text-ivory">Carry Atelier</span>
            <span className="mt-4 block h-px w-44 overflow-hidden bg-ivory/25" aria-hidden="true">
              <span
                className="block h-full bg-sky transition-[width] duration-300 ease-out"
                style={{ width: `${Math.min(100, progress)}%` }}
              />
            </span>
            <span className="mt-3 text-[10px] uppercase tracking-[0.22em] text-ivory/70 tabular-nums">
              Preparing the piece · {Math.round(progress)}%
            </span>
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

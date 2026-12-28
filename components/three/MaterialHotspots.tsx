"use client";

import { AnimatePresence, motion } from "motion/react";
import type { Product } from "@/lib/products";

export type MaterialHotspot = {
  id: string;
  label: string;
  /** Position over the stage, percent. */
  x: number;
  y: number;
  /** Bag presentation when selected (damped in the 3D rig). */
  yaw: number;
  pitch: number;
  blurb: (product: Product) => string;
};

export const MATERIAL_HOTSPOTS: MaterialHotspot[] = [
  {
    id: "material",
    label: "Leather surface",
    x: 44,
    y: 58,
    yaw: -0.25,
    pitch: 0.04,
    blurb: (p) =>
      `${p.material}. The grain is never corrected or embossed, so natural pores and character stay on the surface.`,
  },
  {
    id: "handles",
    label: "Handles",
    x: 52,
    y: 15,
    yaw: 0.15,
    pitch: -0.16,
    blurb: () =>
      "Handles are shaped and burnished to settle into the hand, then anchored through the rim so weight travels into the body, not the stitches.",
  },
  {
    id: "stitching",
    label: "Saddle stitching",
    x: 30,
    y: 40,
    yaw: -0.55,
    pitch: 0.16,
    blurb: () =>
      "Two needles, one thread, locked by hand at every seam. If a stitch ever gives way, we repair it for life.",
  },
  {
    id: "hardware",
    label: "Brass hardware",
    x: 50,
    y: 34,
    yaw: -0.05,
    pitch: 0.12,
    blurb: () =>
      "Solid brushed brass — unplated and made to mellow with use rather than flake or peel.",
  },
  {
    id: "edges",
    label: "Hand-finished edges",
    x: 79,
    y: 56,
    yaw: 0.85,
    pitch: 0.1,
    blurb: () =>
      "Edges are sanded, waxed and burnished in six passes until smooth to the touch and sealed against moisture.",
  },
  {
    id: "interior",
    label: "Interior lining",
    x: 63,
    y: 23,
    yaw: 0.1,
    pitch: 0.3,
    blurb: (p) =>
      `${p.lining} lining, cut to the interior volume so the bag keeps its shape and everything inside has its place.`,
  },
];

/** Accessible HTML hotspot markers floating over the 3D stage. */
export function MaterialHotspotMarkers({
  active,
  onSelect,
}: {
  active: MaterialHotspot;
  onSelect: (hotspot: MaterialHotspot) => void;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {MATERIAL_HOTSPOTS.map((hotspot) => {
        const isActive = hotspot.id === active.id;
        return (
          <button
            key={hotspot.id}
            type="button"
            onClick={() => onSelect(hotspot)}
            aria-label={`Inspect ${hotspot.label}`}
            aria-pressed={isActive}
            style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
            className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 p-2"
          >
            <span className="relative block h-4 w-4">
              {!isActive && (
                <span className="absolute inset-0 animate-ping rounded-full bg-sky/50" aria-hidden="true" />
              )}
              <span
                className={`absolute inset-0 rounded-full border shadow-sm transition-all ${
                  isActive
                    ? "scale-110 border-ink bg-sky"
                    : "border-ink/30 bg-ivory/95 hover:scale-110 hover:border-ink"
                }`}
                aria-hidden="true"
              />
              <span className="absolute inset-[5px] rounded-full bg-ink/70" aria-hidden="true" />
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Context panel that explains the selected region of the bag. */
export function MaterialHotspotPanel({
  product,
  active,
}: {
  product: Product;
  active: MaterialHotspot;
}) {
  return (
    <div className="mt-4 border border-ink/12 bg-paper/60 px-5 py-4" aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow text-sky-deep">{active.label}</p>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/75">{active.blurb(product)}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

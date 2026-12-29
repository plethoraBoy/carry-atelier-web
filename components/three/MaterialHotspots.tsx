"use client";

import { AnimatePresence, motion } from "motion/react";
import type { Product } from "@/lib/products";

export type MaterialHotspot = {
  id: string;
  label: string;
  x: number;
  y: number;
  yaw: number;
  pitch: number;
  blurb: (product: Product) => string;
};

function materialBlurb(p: Product): string {
  switch (p.materialKind) {
    case "weave":
      return `${p.material}. Strips are layered, crossed and tensioned by hand, so every panel carries the rhythm of the loom \u2014 no two pieces resolve exactly alike.`;
    case "crochet":
      return `${p.material}. Worked stitch by stitch in a continuous spiral; the surface stays soft, breathable and quietly textured.`;
    case "knit":
      return `${p.material}. Knitted at a fine gauge and grafted seamlessly, so the body reads as one made surface rather than joined panels.`;
    case "canvas":
      return `${p.material}. A slub-textured plain weave chosen for structure and lightness \u2014 it softens with use rather than marking.`;
    default:
      return `${p.material}. The grain is never corrected or embossed, so natural pores and character stay on the surface.`;
  }
}

function stitchBlurb(p: Product): string {
  if (p.materialKind === "leather")
    return "Two needles, one thread, locked by hand at every seam. If a stitch ever gives way, we repair it for life.";
  if (p.materialKind === "crochet" || p.materialKind === "knit")
    return "Every stitch is formed by hand and secured by structure, not surface glue \u2014 a loose loop is reworked in the workshop, for life.";
  return "Panels are crossed, tensioned and finished by hand; edges are bound so the weave cannot unravel in use.";
}

export const MATERIAL_HOTSPOTS: MaterialHotspot[] = [
  {
    id: "material",
    label: "Material surface",
    x: 44, y: 58, yaw: -0.25, pitch: 0.04,
    blurb: materialBlurb,
  },
  {
    id: "handles",
    label: "Handles",
    x: 52, y: 15, yaw: 0.15, pitch: -0.16,
    blurb: (p) =>
      `${p.handleType}. Shaped to settle into the hand and anchored through the body so weight travels into the bag, not onto a seam.`,
  },
  {
    id: "stitching",
    label: "Stitch & construction",
    x: 30, y: 40, yaw: -0.55, pitch: 0.16,
    blurb: stitchBlurb,
  },
  {
    id: "hardware",
    label: "Brass hardware",
    x: 50, y: 34, yaw: -0.05, pitch: 0.12,
    blurb: (p) =>
      p.materialKind === "leather" || p.materialKind === "canvas"
        ? "Solid brushed brass \u2014 unplated and made to mellow with use rather than flake or peel."
        : "Where a closure is needed it is kept minimal and unplated, so the textile surface stays the story.",
  },
  {
    id: "edges",
    label: "Hand-finished edges",
    x: 79, y: 56, yaw: 0.85, pitch: 0.1,
    blurb: () =>
      "Edges are sanded, waxed and burnished in six passes until smooth to the touch and sealed against moisture.",
  },
  {
    id: "interior",
    label: "Interior lining",
    x: 63, y: 23, yaw: 0.1, pitch: 0.3,
    blurb: (p) =>
      `${p.lining} lining, cut to the interior volume so the bag keeps its shape and everything inside has its place.`,
  },
];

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
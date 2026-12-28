"use client";

import { ScrollStory } from "@/components/experience/ScrollStory";

/**
 * Homepage hero: a scroll-driven 3D story (hook → material close-up →
 * specs/CTA) driven by one Motion scroll source. GSAP no longer
 * animates the hero, so DOM and camera transforms never compete.
 */
export function Hero() {
  return <ScrollStory />;
}

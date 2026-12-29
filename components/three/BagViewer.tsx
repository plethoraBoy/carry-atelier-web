"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useReducedMotion } from "motion/react";
import type { BagVariant } from "@/components/three/bagGeometry";
import type { BagMaterialKind } from "@/components/three/LeatherBag";
import type { BagSceneMode, Interaction } from "@/components/three/BagScene";

const BagScene = dynamic(
  () => import("@/components/three/BagScene").then((m) => m.BagScene),
  { ssr: false }
);

type BagViewerProps = {
  color: string;
  mode?: BagSceneMode;
  variant?: BagVariant;
  materialKind?: BagMaterialKind;
  yaw?: number;
  pitch?: number;
  /** Product-mode extras: pinch/wheel zoom, optional slow auto-rotation. */
  autoRotate?: boolean;
  zoomControls?: boolean;
  /** Shared scroll progress for story mode. */
  storyProgressRef?: React.MutableRefObject<number>;
  ariaLabel: string;
  className?: string;
  onReady?: () => void;
};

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

export function BagViewer({
  color,
  mode = "hero",
  variant = "tote",
  materialKind = "leather",
  yaw = 0,
  pitch = 0,
  autoRotate = false,
  zoomControls = true,
  storyProgressRef,
  ariaLabel,
  className = "",
  onReady,
}: BagViewerProps) {
  const reduceMotion = Boolean(useReducedMotion());
  const host = useRef<HTMLDivElement>(null);
  const interaction = useRef<Interaction>({ yaw: 0, pitch: 0, zoom: 1, autoRotate: false });
  useEffect(() => { interaction.current.autoRotate = autoRotate; }, [autoRotate]);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const [zoomLevel, setZoomLevel] = useState(1);
  const [spinning, setSpinning] = useState(autoRotate);
  const [prevAutoRotate, setPrevAutoRotate] = useState(autoRotate);
  if (autoRotate !== prevAutoRotate) {
    setPrevAutoRotate(autoRotate);
    setSpinning(autoRotate);
  }
  const applyZoom = (z: number) => {
    const clamped = Math.min(1.9, Math.max(0.55, z));
    interaction.current.zoom = clamped;
    setZoomLevel(clamped);
  };
  const resetView = () => {
    interaction.current.yaw = 0;
    interaction.current.pitch = 0;
    applyZoom(1);
  };
  const scrollProgress = useRef(0);
  const dragging = useRef<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [visible, setVisible] = useState(false);
  const [quality, setQuality] = useState<"high" | "low">("high");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const ok = supportsWebGL();
    const cores = navigator.hardwareConcurrency ?? 8;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    const q: "high" | "low" = cores <= 4 || memory <= 4 || window.innerWidth < 700 ? "low" : "high";
    queueMicrotask(() => {
      setWebgl(ok);
      setQuality(q);
    });
  }, []);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let unmountTimer: number | null = null;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (unmountTimer !== null) {
            window.clearTimeout(unmountTimer);
            unmountTimer = null;
          }
          setVisible(true);
        } else {
          setReady(false);
          // Hysteresis: don't tear the canvas down instantly at the viewport
          // edge — rapid create/destroy churn races R3F's event connect.
          if (unmountTimer === null) {
            unmountTimer = window.setTimeout(() => {
              unmountTimer = null;
              setVisible(false);
            }, 800);
          }
        }
      },
      { rootMargin: "160px" }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (unmountTimer !== null) window.clearTimeout(unmountTimer);
    };
  }, []);

  useEffect(() => {
    if (mode !== "hero") return;
    const section = host.current?.closest("section");
    if (!section) return;
    const update = () => {
      const rect = section.getBoundingClientRect();
      scrollProgress.current = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [mode]);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (mode === "product") {
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const pts = [...pointers.current.values()];
      if (pts.length === 2) {
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const prev = (pointers.current as unknown as { _d?: number })._d;
        if (prev) applyZoom((interaction.current.zoom ?? 1) * (prev / Math.max(1, d)));
        (pointers.current as unknown as { _d?: number })._d = d;
        return;
      }
    }
    if (mode === "product" && dragging.current) {
      const dx = event.clientX - dragging.current.x;
      const dy = event.clientY - dragging.current.y;
      dragging.current = { x: event.clientX, y: event.clientY };
      interaction.current.yaw += dx * 0.008;
      interaction.current.pitch = Math.min(0.5, Math.max(-0.42, interaction.current.pitch + dy * 0.004));
      if (interaction.current.autoRotate) { interaction.current.autoRotate = false; setSpinning(false); }
      return;
    }
    if ((mode !== "hero" && mode !== "story") || reduceMotion || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    interaction.current.yaw = nx * 0.42;
    interaction.current.pitch = -ny * 0.14;
  };

  const handlePointerLeave = () => {
    dragging.current = null;
    setIsDragging(false);
    if (mode === "hero" || mode === "story") {
      interaction.current.yaw = 0;
      interaction.current.pitch = 0;
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = 0.16;
    if (event.key === "ArrowLeft") interaction.current.yaw -= step;
    else if (event.key === "ArrowRight") interaction.current.yaw += step;
    else if (event.key === "ArrowUp") interaction.current.pitch = Math.max(-0.28, interaction.current.pitch - step * 0.5);
    else if (event.key === "ArrowDown") interaction.current.pitch = Math.min(0.32, interaction.current.pitch + step * 0.5);
    else return;
    event.preventDefault();
  };

  const mounted = webgl === true && visible;
  const sceneQuality = mode === "card" ? "low" : quality;

  return (
    <div
      ref={host}
      data-grabbing={isDragging ? "true" : undefined}
      style={mode === "product" ? { touchAction: "none" } : undefined}
      className={`mare-viewer ${mode === "product" ? "cursor-grab active:cursor-grabbing" : ""} ${mode === "card" ? "pointer-events-none" : ""} ${className}`.trim()}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={(e) => {
        if (mode === "product") {
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          dragging.current = { x: e.clientX, y: e.clientY };
          setIsDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      }}
      onPointerCancel={(e) => {
        pointers.current.delete(e.pointerId);
        dragging.current = null;
        setIsDragging(false);
      }}
      onWheel={(e) => {
        if (mode === "product" && zoomControls) {
          applyZoom((interaction.current.zoom ?? 1) * (e.deltaY > 0 ? 1.08 : 0.93));
        }
      }}
      onPointerUp={(e) => {
        pointers.current.delete(e.pointerId);
        dragging.current = null;
        setIsDragging(false);
        if (mode === "product" && e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onKeyDown={handleKeyDown}
      role="img"
      aria-label={ariaLabel}
      tabIndex={mode === "product" ? 0 : undefined}
    >
      {mounted ? (
        <BagScene
          color={color}
          mode={mode}
          quality={sceneQuality}
          reduceMotion={reduceMotion}
          interaction={interaction}
          scrollProgress={scrollProgress}
          variant={variant}
          materialKind={materialKind}
          yaw={yaw}
          pitch={pitch}
          storyProgressRef={storyProgressRef}
          frameloop="always"
          onReady={() => {
            setReady(true);
            onReady?.();
          }}
          onContextLost={() => setWebgl(false)}
        />
      ) : (
        <div
          className="mare-viewer__placeholder"
          style={{
            background: `radial-gradient(ellipse 90% 70% at 50% 38%, ${color}59, transparent 68%), radial-gradient(ellipse at 50% 100%, rgba(26,18,12,.28), transparent 62%)`,
          }}
          aria-hidden="true"
        />
      )}
      {mounted && !ready && (
        <span className="mare-viewer__loading" aria-hidden="true">
          Preparing object…
        </span>
      )}
      {mode === "product" && mounted && zoomControls && (
        <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1" onPointerDown={(e) => e.stopPropagation()}>
          <button type="button" aria-label="Zoom out" onClick={() => applyZoom((interaction.current.zoom ?? 1) * 1.18)} className="flex h-9 w-9 items-center justify-center bg-ivory/92 text-base leading-none text-ink shadow-sm hover:bg-ivory">−</button>
          <span className="min-w-11 text-center text-[10px] tabular-nums text-ivory/85">{Math.round(100 / zoomLevel)}%</span>
          <button type="button" aria-label="Zoom in" onClick={() => applyZoom((interaction.current.zoom ?? 1) * 0.85)} className="flex h-9 w-9 items-center justify-center bg-ivory/92 text-base leading-none text-ink shadow-sm hover:bg-ivory">+</button>
          <button type="button" aria-label={spinning ? "Pause rotation" : "Auto-rotate"} aria-pressed={spinning} onClick={() => { const v = !spinning; setSpinning(v); interaction.current.autoRotate = v; }} className="ml-1 flex h-9 items-center justify-center bg-ivory/92 px-2.5 text-[10px] uppercase tracking-[0.12em] text-ink shadow-sm hover:bg-ivory">{spinning ? "Pause" : "Rotate"}</button>
          <button type="button" aria-label="Reset view" onClick={resetView} className="flex h-9 items-center justify-center bg-ivory/92 px-2.5 text-[10px] uppercase tracking-[0.12em] text-ink shadow-sm hover:bg-ivory">Reset</button>
        </div>
      )}
    </div>
  );
}

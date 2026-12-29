
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const TWO_PI = Math.PI * 2;

/** Deterministic pseudo-random from an integer seed (stable across renders/exports). */
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Sculptural star outline radius R(theta).
 * Five long, slightly unequal points separated by deep valleys, plus a
 * low-frequency irregularity so no two points are identical — the folded,
 * hand-woven character of the reference bag. Rotated so a valley sits at
 * the top centre, where the bag opens and the handles anchor.
 */
export function starRadius(theta: number): number {
  const p = 5;
  const phase = theta * p + Math.PI / 2;
  const c = Math.cos(phase);
  const point = Math.pow(Math.max(c, 0), 1.35);
  const idx = Math.floor(((phase % TWO_PI) + TWO_PI) % TWO_PI / (TWO_PI / p));
  const lenVar = 0.94 + hash(idx * 3 + 1) * 0.13;
  let r = (0.7 + 0.46 * point) * lenVar;
  r *= 1 + 0.045 * Math.sin(theta * 7 + 1.7) + 0.03 * Math.sin(theta * 13 + 0.6);
  // Slight flattening where the bag rests on its lowest points.
  return r;
}

export const STAR_W = 1.42;
export const STAR_H = 1.38;
const CORE_DEPTH = 0.34;

/** Puff depth of the star faces at radial fraction f (centre → rim). */
function puffZ(f: number, theta: number): number {
  const base = Math.pow(Math.sin(Math.min(1, f * 1.12) * Math.PI * 0.5), 0.75);
  const rim = 0.16 + 0.84 * base;
  const ripple = 1 + 0.1 * Math.sin(theta * 10 + f * 8) * f + 0.05 * Math.sin(theta * 23 - f * 5);
  return CORE_DEPTH * rim * ripple;
}

function starPoint(f: number, theta: number, side: 1 | -1): THREE.Vector3 {
  const r = starRadius(theta) * f;
  const x = Math.cos(theta) * r * STAR_W;
  let y = Math.sin(theta) * r * STAR_H;
  // Points droop slightly as they reach out — soft folded textile, not cardboard.
  y -= Math.pow(Math.max(-Math.sin(theta), 0), 2) * 0.08 * f;
  const z = side * puffZ(f, theta);
  return new THREE.Vector3(x, y, z);
}

/** Puffy closed star body: front face, back face and a stitched rim wall. */
export function createStarCoreGeometry(rings = 26, segments = 180): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const addFace = (side: 1 | -1, flip: boolean) => {
    const start = positions.length / 3;
    for (let j = 0; j <= rings; j++) {
      const f = j / rings;
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * TWO_PI;
        const p = starPoint(f, theta, side);
        positions.push(p.x, p.y, p.z);
        uvs.push((p.x / (STAR_W * 2.4)) * 3 + 0.5, (p.y / (STAR_H * 2.4)) * 3 + 0.5);
      }
    }
    const stride = segments + 1;
    for (let j = 0; j < rings; j++) {
      for (let i = 0; i < segments; i++) {
        const a = start + j * stride + i;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        if (flip) indices.push(a, b, c, b, d, c);
        else indices.push(a, c, b, b, c, d);
      }
    }
    return start;
  };
  const frontStart = addFace(1, false);
  const backStart = addFace(-1, true);
  // Rim wall joining the two faces at f=1.
  const stride = segments + 1;
  for (let i = 0; i < segments; i++) {
    const f0 = frontStart + rings * stride + i;
    const f1 = f0 + 1;
    const b0 = backStart + rings * stride + i;
    const b1 = b0 + 1;
    indices.push(f0, b0, f1, f1, b0, b1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

/**
 * Surface point on either face for (x,y) in bag space, or null outside the star.
 * frac is the elliptical-star radial fraction (0 centre → 1 rim).
 */
function surfacePoint(x: number, y: number, side: 1 | -1): { p: THREE.Vector3; frac: number } | null {
  const theta = Math.atan2(y / STAR_H, x / STAR_W);
  const frac = Math.hypot(x / STAR_W, y / STAR_H) / starRadius(theta);
  if (frac > 0.985) return null;
  const sr = starRadius(theta);
  const px = Math.cos(theta) * sr * frac * STAR_W;
  const py = Math.sin(theta) * sr * frac * STAR_H - Math.pow(Math.max(-Math.sin(theta), 0), 2) * 0.08 * frac;
  const z = side * (puffZ(frac, theta) + 0.018);
  return { p: new THREE.Vector3(px, py, z), frac };
}

export interface StarYarnGeometry {
  light: THREE.BufferGeometry;
  dark: THREE.BufferGeometry;
}

function tubeAlong(points: THREE.Vector3[], radius: number, radial = 6): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const segs = Math.max(16, points.length * 3);
  return new THREE.TubeGeometry(curve, segs, radius, radial, false);
}

/**
 * Real interlaced yarns: horizontal (weft) and vertical (warp) flattened
 * tubes laid over both faces. Each strip rides up/down over its crossings
 * with opposite phase, so the weave genuinely passes over and under itself.
 * Light ivory and dark charcoal yarns share the same geometry builder and
 * are merged into two cheap draws.
 */
export function createStarYarnGeometry(detail: "hero" | "product" | "card"): StarYarnGeometry {
  const step = detail === "card" ? 0.15 : 0.092;
  const radius = detail === "card" ? 0.045 : 0.037;
  const radial = detail === "card" ? 5 : 6;
  const light: THREE.BufferGeometry[] = [];
  const dark: THREE.BufferGeometry[] = [];
  const maxX = STAR_W * 1.25;
  const maxY = STAR_H * 1.25;

  const weaveZ = (along: number, acrossIdx: number, isWarp: boolean) => {
    const over = Math.sin((along / step + acrossIdx * 0.5) * Math.PI);
    return over * 0.02 * (isWarp ? -1 : 1);
  };

  for (const side of [1, -1] as const) {
    // Weft (horizontal strips)
    for (let row = 0; ; row++) {
      const y = -maxY + row * step;
      if (y > maxY) break;
      const pts: THREE.Vector3[] = [];
      for (let x = -maxX; x <= maxX; x += step * 0.5) {
        const s = surfacePoint(x, y, side);
        if (!s) { if (pts.length > 5) break; else { pts.length = 0; continue; } }
        const weave = weaveZ(x, row, false);
        pts.push(new THREE.Vector3(s.p.x, s.p.y + Math.sin(x * 9 + row) * 0.004, s.p.z + weave * side));
      }
      if (pts.length < 6) continue;
      const isDark = hash(row * 7 + side * 13) < 0.34;
      (isDark ? dark : light).push(tubeAlong(pts, radius, radial));
    }
    // Warp (vertical strips)
    for (let col = 0; ; col++) {
      const x = -maxX + col * step;
      if (x > maxX) break;
      const pts: THREE.Vector3[] = [];
      for (let y = maxY; y >= -maxY; y -= step * 0.5) {
        const s = surfacePoint(x, y, side);
        if (!s) { if (pts.length > 5) break; else { pts.length = 0; continue; } }
        const weave = weaveZ(y, col, true);
        pts.push(new THREE.Vector3(s.p.x + Math.sin(y * 8 + col * 2) * 0.004, s.p.y, s.p.z + weave * side));
      }
      if (pts.length < 6) continue;
      const isDark = hash(col * 11 + side * 5 + 31) < 0.3;
      (isDark ? dark : light).push(tubeAlong(pts, radius, radial));
    }
  }

  const merge = (list: THREE.BufferGeometry[]) => {
    const merged = mergeGeometries(list) ?? new THREE.BufferGeometry();
    list.forEach((g) => g.dispose());
    return merged;
  };
  return { light: merge(light), dark: merge(dark) };
}

/** Braided rim following the star outline. */
export function createStarRimGeometry(detail: "hero" | "product" | "card"): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const n = detail === "card" ? 140 : 260;
  for (let i = 0; i < n; i++) {
    const theta = (i / n) * TWO_PI;
    const p = starPoint(1.0, theta, 1);
    p.z = 0;
    pts.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal");
  return new THREE.TubeGeometry(curve, detail === "card" ? 220 : 420, 0.05, 10, true);
}

function braidArchGeometry(z: number, apex: number, spread: number, baseY: number, turns: number, detail: string): THREE.BufferGeometry {
  const arch = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-spread, baseY - 0.12, z),
    new THREE.Vector3(-spread * 1.02, baseY + 0.42, z),
    new THREE.Vector3(-spread * 0.66, apex - 0.14, z),
    new THREE.Vector3(0, apex, z),
    new THREE.Vector3(spread * 0.66, apex - 0.14, z),
    new THREE.Vector3(spread * 1.02, baseY + 0.42, z),
    new THREE.Vector3(spread, baseY - 0.12, z),
  ]);
  const samples = detail === "card" ? 130 : 220;
  const strands: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 3; k++) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const point = arch.getPoint(t);
      const tangent = arch.getTangent(t).normalize();
      const normal = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize();
      const binormal = new THREE.Vector3(0, 0, 1);
      const ang = t * turns * TWO_PI + (k * TWO_PI) / 3;
      const off = normal.multiplyScalar(Math.cos(ang) * 0.052).addScaledVector(binormal, Math.sin(ang) * 0.052);
      pts.push(point.clone().add(off));
    }
    strands.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), detail === "card" ? 180 : 300, 0.052, 8, false));
  }
  const merged = mergeGeometries(strands) ?? new THREE.BufferGeometry();
  strands.forEach((g) => g.dispose());
  return merged;
}

/** Two thick three-strand braided handles anchored at the top star points. */
export function createStarHandleGeometry(detail: "hero" | "product" | "card"): THREE.BufferGeometry {
  const front = braidArchGeometry(0.16, 2.28, 0.82, 1.08, 26, detail);
  const back = braidArchGeometry(-0.16, 2.2, 0.82, 1.08, 26, detail);
  const merged = mergeGeometries([front, back]) ?? new THREE.BufferGeometry();
  front.dispose(); back.dispose();
  return merged;
}

/** Anchor tabs where the braids meet the body. */
export function createStarAnchorGeometries(): { left: THREE.BufferGeometry; right: THREE.BufferGeometry } {
  const mk = (x: number) => {
    const g = new THREE.CylinderGeometry(0.09, 0.11, 0.3, 12);
    g.rotateZ(x > 0 ? -0.35 : 0.35);
    g.translate(x, 1.18, 0);
    return g;
  };
  return { left: mk(-0.82), right: mk(0.82) };
}

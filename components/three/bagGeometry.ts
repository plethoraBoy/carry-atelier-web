import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const TWO_PI = Math.PI * 2;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export type BagVariant = "tote" | "shoulder" | "crossbody" | "mini" | "woven" | "star" | "geometric" | "sculptural";

export interface BagProfile {
  height: number;
  hwBottom: number;
  hwTop: number;
  hdBottom: number;
  hdTop: number;
  bellyW: number;
  bellyD: number;
  exponent: number;
  handleApex: number;
  handleSpread: number;
  handleWidth: number;
  handleThickness: number;
  handleKind: "strap" | "braid";
  cornerDroop: number;
  cornerWiden: number;
  fitScale: number;
  /** Star-burst silhouette modulation (0 = off). */
  starAmp?: number;
  starPoints?: number;
  /** Horizontal shear for sculptural asymmetry. */
  skew?: number;
  /** Flat-shaded facets for geometric constructions. */
  facet?: boolean;
}

export const TOTE_PROFILE: BagProfile = {
  height: 2.48,
  hwBottom: 1.58,
  hwTop: 1.41,
  hdBottom: 0.62,
  hdTop: 0.55,
  bellyW: 0.045,
  bellyD: 0.055,
  exponent: 4.2,
  handleApex: 2.52,
  handleSpread: 1.08,
  handleWidth: 0.19,
  handleThickness: 0.055,
  handleKind: "strap",
  cornerDroop: 0,
  cornerWiden: 0,
  fitScale: 1,
};

export const BAG_PROFILES: Record<BagVariant, BagProfile> = {
  tote: TOTE_PROFILE,
  shoulder: {
    ...TOTE_PROFILE,
    height: 2.2,
    hwBottom: 1.44,
    hwTop: 1.3,
    hdBottom: 0.58,
    hdTop: 0.5,
    bellyW: 0.05,
    bellyD: 0.05,
    exponent: 4.0,
    handleApex: 3.05,
    handleSpread: 1.02,
    handleWidth: 0.17,
    handleThickness: 0.05,
    fitScale: 0.94,
  },
  crossbody: {
    ...TOTE_PROFILE,
    height: 1.78,
    hwBottom: 1.56,
    hwTop: 1.44,
    hdBottom: 0.5,
    hdTop: 0.43,
    bellyW: 0.04,
    bellyD: 0.04,
    exponent: 4.4,
    handleApex: 3.35,
    handleSpread: 1.28,
    handleWidth: 0.12,
    handleThickness: 0.045,
    fitScale: 0.8,
  },
  mini: {
    ...TOTE_PROFILE,
    height: 1.84,
    hwBottom: 1.14,
    hwTop: 1.02,
    hdBottom: 0.54,
    hdTop: 0.47,
    bellyW: 0.05,
    bellyD: 0.05,
    exponent: 4.0,
    handleApex: 2.3,
    handleSpread: 0.82,
    handleWidth: 0.16,
    handleThickness: 0.05,
    fitScale: 0.92,
  },
  // Woven bag from the reference photo: gathered top, pointed soft corners,
  // tall braided handles.
  woven: {
    ...TOTE_PROFILE,
    height: 2.55,
    hwBottom: 1.68,
    hwTop: 1.36,
    hdBottom: 0.66,
    hdTop: 0.5,
    bellyW: 0.09,
    bellyD: 0.07,
    exponent: 3.1,
    handleApex: 3.3,
    handleSpread: 0.8,
    handleWidth: 0.17,
    handleThickness: 0.055,
    handleKind: "braid",
    cornerDroop: 0.22,
    cornerWiden: 0.13,
    fitScale: 0.88,
  },
  // Sculptural star silhouette: 5-point radial modulation around the body,
  // tallest at the belly, gathered at top — echoes the reference woven bag.
  star: {
    ...TOTE_PROFILE,
    height: 2.5,
    hwBottom: 1.7,
    hwTop: 1.28,
    hdBottom: 0.72,
    hdTop: 0.5,
    bellyW: 0.22,
    bellyD: 0.16,
    exponent: 2.6,
    handleApex: 3.35,
    handleSpread: 0.78,
    handleWidth: 0.18,
    handleThickness: 0.06,
    handleKind: "braid",
    cornerDroop: 0.3,
    cornerWiden: 0.2,
    fitScale: 0.86,
    starAmp: 0.3,
    starPoints: 5,
  },
  geometric: {
    ...TOTE_PROFILE,
    height: 2.3,
    hwBottom: 1.5,
    hwTop: 1.42,
    hdBottom: 0.52,
    hdTop: 0.48,
    bellyW: 0.0,
    bellyD: 0.0,
    exponent: 8,
    handleApex: 2.75,
    handleSpread: 1.05,
    handleWidth: 0.14,
    handleThickness: 0.06,
    fitScale: 0.9,
    facet: true,
  },
  sculptural: {
    ...TOTE_PROFILE,
    height: 2.35,
    hwBottom: 1.45,
    hwTop: 1.15,
    hdBottom: 0.6,
    hdTop: 0.42,
    bellyW: 0.12,
    bellyD: 0.08,
    exponent: 3.4,
    handleApex: 3.0,
    handleSpread: 0.95,
    handleWidth: 0.15,
    handleThickness: 0.05,
    fitScale: 0.9,
    skew: 0.16,
  },
};

/** Superellipse cross-section of the softly structured tote at height t (0 bottom → 1 top). */
export function bagHalfExtents(
  t: number,
  profile: BagProfile = TOTE_PROFILE
): { hw: number; hd: number } {
  const belly = Math.sin(Math.PI * t);
  const bevelBottom = 0.86 + 0.14 * smoothstep(0, 0.09, t);
  const bevelTop = 0.9 + 0.1 * smoothstep(0, 0.07, 1 - t);
  const bevel = bevelBottom * bevelTop;
  const hwBase = profile.hwBottom + (profile.hwTop - profile.hwBottom) * t + profile.bellyW * belly;
  const hdBase = profile.hdBottom + (profile.hdTop - profile.hdBottom) * t + profile.bellyD * belly;
  return { hw: hwBase * bevel, hd: hdBase * bevel };
}

export function bagCrossSection(
  t: number,
  theta: number,
  scale = 1,
  profile: BagProfile = TOTE_PROFILE
): THREE.Vector3 {
  const { hw, hd } = bagHalfExtents(t, profile);
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const n = profile.exponent;
  let x = hw * Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * scale;
  const z = hd * Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * scale;
  let y = -profile.height / 2 + t * profile.height;
  // Soft empty corners droop and splay slightly (woven reference bag).
  const corner = Math.pow(Math.abs(c), 6);
  const nearBottom = Math.min(1, Math.max(0, 1 - t / 0.22));
  x *= 1 + profile.cornerWiden * corner * nearBottom;
  y -= profile.cornerDroop * corner * nearBottom * nearBottom;
  // Star-burst: radial scalloping strongest at the belly so the front reads
  // as folded woven points, easing to the gathered rim at top.
  let sx = x, sz = z;
  if (profile.starAmp) {
    const pts = profile.starPoints ?? 5;
    const burst = Math.sin(t * Math.PI * 0.82 + 0.18);
    const scallop = 1 + profile.starAmp * burst * Math.cos(theta * pts);
    sx = x * scallop; sz = z * (1 + profile.starAmp * 0.55 * burst * Math.cos(theta * pts));
    y += profile.starAmp * 0.35 * burst * Math.cos(theta * pts) * Math.abs(Math.sin(theta * pts * 0.5));
  }
  if (profile.skew) sx += profile.skew * (t - 0.4) * 1.6;
  return new THREE.Vector3(sx, y, sz);
}

/** Closed, softly bevelled body with continuous UVs for tileable grain. */
export function createBagBodyGeometry(
  ringSegments = 128,
  heightSegments = 56,
  profile: BagProfile = TOTE_PROFILE
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let j = 0; j <= heightSegments; j++) {
    const t = j / heightSegments;
    for (let i = 0; i <= ringSegments; i++) {
      const theta = (i / ringSegments) * TWO_PI;
      const p = bagCrossSection(t, theta, 1, profile);
      positions.push(p.x, p.y, p.z);
      uvs.push((i / ringSegments) * 2.4, t * 1.9);
    }
  }

  const stride = ringSegments + 1;
  for (let j = 0; j < heightSegments; j++) {
    for (let i = 0; i < ringSegments; i++) {
      const a = j * stride + i;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  // Slightly domed base so the bag rests on its brass feet, not a hard flat plane.
  const baseCenter = positions.length / 3;
  positions.push(0, -profile.height / 2 - 0.005, 0);
  uvs.push(0.5, 0.5);
  for (let i = 0; i <= ringSegments; i++) {
    const theta = (i / ringSegments) * TWO_PI;
    const p = bagCrossSection(0, theta, 1, profile);
    positions.push(p.x, p.y, p.z);
    uvs.push(0.5 + p.x * 0.3, 0.5 + p.z * 0.3);
  }
  for (let i = 0; i < ringSegments; i++) {
    indices.push(baseCenter, baseCenter + 1 + i, baseCenter + 1 + i + 1);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Rolled lip around the open top. */
export function createRimGeometry(
  profile: BagProfile = TOTE_PROFILE,
  tubularSegments = 192,
  radialSegments = 12
): THREE.BufferGeometry {
  const points: THREE.Vector3[] = [];
  const segments = 96;
  for (let i = 0; i < segments; i++) {
    points.push(bagCrossSection(1, (i / segments) * TWO_PI, 1, profile));
  }
  const curve = new THREE.CatmullRomCurve3(points, true, "centripetal");
  return new THREE.TubeGeometry(curve, tubularSegments, 0.055, radialSegments, true);
}

/** Recessed interior visible when the camera rises. */
export function createInteriorGeometry(
  profile: BagProfile = TOTE_PROFILE,
  rings = 12,
  segments = 96
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const topY = profile.height / 2 - 0.04;
  for (let r = 0; r <= rings; r++) {
    const frac = r / rings;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * TWO_PI;
      const p = bagCrossSection(1, theta, frac * 0.94, profile);
      positions.push(p.x, topY - (1 - frac) * 0.1, p.z);
      uvs.push(i / segments, frac);
    }
  }
  const stride = segments + 1;
  for (let r = 0; r < rings; r++) {
    for (let i = 0; i < segments; i++) {
      const a = r * stride + i;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Rounded-rectangle 2D profile used for swept folded-leather straps. */
function strapProfile(width: number, thickness: number, segments = 16): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  const rw = Math.min(width * 0.42, thickness * 0.5);
  const rx = width / 2 - rw;
  const ry = thickness / 2 - rw;
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * TWO_PI;
    const qx = Math.sign(Math.cos(a));
    const qy = Math.sign(Math.sin(a));
    const cx = qx * rx;
    const cy = qy * ry;
    pts.push([cx + Math.cos(a) * rw, cy + Math.sin(a) * rw]);
  }
  return pts;
}

function handleArchCurve(
  z: number,
  apexHeight: number,
  profile: BagProfile
): THREE.CatmullRomCurve3 {
  const spread = profile.handleSpread;
  const topY = profile.height / 2 - 0.05;
  const midY = topY + (apexHeight - topY) * 0.45;
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(-spread, topY, z),
    new THREE.Vector3(-spread * 0.98, midY, z),
    new THREE.Vector3(-spread * 0.62, apexHeight - 0.12, z),
    new THREE.Vector3(0, apexHeight, z),
    new THREE.Vector3(spread * 0.62, apexHeight - 0.12, z),
    new THREE.Vector3(spread * 0.98, midY, z),
    new THREE.Vector3(spread, topY, z),
  ]);
}

/** Sweep a folded leather strap along an arch lying in the XY plane. */
export function createHandleGeometry(
  z: number,
  apexHeight: number,
  width = 0.19,
  thickness = 0.055,
  profile: BagProfile = TOTE_PROFILE,
  steps = 140
): THREE.BufferGeometry {
  const curve = handleArchCurve(z, apexHeight, profile);

  const profilePts = strapProfile(width, thickness);
  const ring = profilePts.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const point = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    // Arch is in XY, so the strap's width stays along Z and its thickness normal to the curve.
    const normal = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize();
    const binormal = new THREE.Vector3(0, 0, 1);
    for (let p = 0; p <= ring; p++) {
      const [u, v] = profilePts[p % ring];
      const vertex = point.clone()
        .addScaledVector(binormal, u)
        .addScaledVector(normal, v);
      positions.push(vertex.x, vertex.y, vertex.z);
      uvs.push(t * 3.2, p / ring);
    }
  }

  const stride = ring + 1;
  for (let s = 0; s < steps; s++) {
    for (let p = 0; p < ring; p++) {
      const a = s * stride + p;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Two twisted strands swept along the arch — the braided handles in the photo. */
export function createBraidHandleGeometry(
  z: number,
  apexHeight: number,
  profile: BagProfile = BAG_PROFILES.woven,
  turns = 30
): THREE.BufferGeometry {
  const curve = handleArchCurve(z, apexHeight, profile);
  const samples = 220;
  const strands: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 2; k++) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const point = curve.getPoint(t);
      const tangent = curve.getTangent(t).normalize();
      const normal = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize();
      const binormal = new THREE.Vector3(0, 0, 1);
      const ang = t * turns * TWO_PI + k * Math.PI;
      const off = normal.multiplyScalar(Math.cos(ang) * 0.05).addScaledVector(binormal, Math.sin(ang) * 0.05);
      pts.push(point.clone().add(off));
    }
    const strandCurve = new THREE.CatmullRomCurve3(pts);
    strands.push(new THREE.TubeGeometry(strandCurve, 260, 0.056, 10, false));
  }
  const merged = mergeGeometries(strands);
  strands.forEach((g) => g.dispose());
  return merged ?? new THREE.BufferGeometry();
}

/** Flat woven band crossing the front face diagonally (the X straps in the photo). */
export function createCrossStrapGeometry(
  sign: 1 | -1,
  profile: BagProfile = BAG_PROFILES.woven,
  steps = 36,
  width = 0.17
): THREE.BufferGeometry {
  const n = profile.exponent;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= steps; i++) {
    const s = -1 + (i / steps) * 2;
    const y = sign * s * profile.height * 0.3;
    const t = Math.min(0.92, Math.max(0.08, (y + profile.height / 2) / profile.height));
    const { hw, hd } = bagHalfExtents(t, profile);
    const x = s * hw * 0.8;
    const z = hd * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x / hw), n)), 1 / n) + 0.05;
    pts.push(new THREE.Vector3(x, y, z));
  }

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const p = pts[i];
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(steps, i + 1)];
    const tangent = next.clone().sub(prev).normalize();
    const t = Math.min(1, Math.max(0, (p.y + profile.height / 2) / profile.height));
    const { hw, hd } = bagHalfExtents(t, profile);
    const normal = new THREE.Vector3(p.x / (hw * hw), 0.15, Math.max(0.1, p.z) / (hd * hd)).normalize();
    let widthDir = new THREE.Vector3().crossVectors(normal, tangent);
    if (widthDir.lengthSq() < 1e-6) widthDir = new THREE.Vector3(1, 0, 0);
    widthDir.normalize();
    const left = p.clone().addScaledVector(widthDir, -width / 2);
    const right = p.clone().addScaledVector(widthDir, width / 2);
    positions.push(left.x, left.y, left.z, right.x, right.y, right.z);
    const u = (i / steps) * 3;
    uvs.push(u, 0, u, 1);
    if (i < steps) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Thin leather anchor tab where each handle meets the rim. */
export function createAnchorGeometry(x: number, z: number, topY = 1.16): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const w = 0.28;
  const h = 0.42;
  const r = 0.055;
  shape.moveTo(-w / 2 + r, -h / 2);
  shape.lineTo(w / 2 - r, -h / 2);
  shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  shape.lineTo(w / 2, h / 2 - r);
  shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  shape.lineTo(-w / 2 + r, h / 2);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  shape.lineTo(-w / 2, -h / 2 + r);
  shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.rotateY(x > 0 ? -0.14 : 0.14);
  geometry.translate(x, topY, z);
  return geometry;
}

/** Curved piping seam running down the front corners of the body. */
export function createSeamGeometry(
  side: -1 | 1,
  profile: BagProfile = TOTE_PROFILE
): THREE.BufferGeometry {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = 0.04 + (i / 24) * 0.92;
    const p = bagCrossSection(t, side > 0 ? 0.58 : Math.PI - 0.58, 1.006, profile);
    points.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, 64, 0.014, 8, false);
}

/** Returns matrices for a running saddle-stitch line along a curve on the leather surface. */
export function stitchMatrices(curve: THREE.CatmullRomCurve3, count: number): THREE.Matrix4[] {
  const matrices: THREE.Matrix4[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const q = new THREE.Quaternion();
  const scale = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const point = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    q.setFromUnitVectors(up, tangent);
    matrices.push(new THREE.Matrix4().compose(point, q, scale));
  }
  return matrices;
}

export function createFrontStitchCurve(
  profile: BagProfile = TOTE_PROFILE
): THREE.CatmullRomCurve3 {
  const points: THREE.Vector3[] = [];
  const steps = 12;
  // Follow the front upper panel just below the rolled rim.
  for (let i = 0; i <= steps; i++) {
    const theta = 0.38 + (i / steps) * (Math.PI - 0.76);
    points.push(bagCrossSection(0.94, theta, 1.006, profile));
  }
  return new THREE.CatmullRomCurve3(points);
}

import * as THREE from "three";

const TWO_PI = Math.PI * 2;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Superellipse cross-section of the softly structured tote at height t (0 bottom → 1 top). */
export function bagHalfExtents(t: number): { hw: number; hd: number } {
  const belly = Math.sin(Math.PI * t);
  const bevelBottom = 0.86 + 0.14 * smoothstep(0, 0.09, t);
  const bevelTop = 0.9 + 0.1 * smoothstep(0, 0.07, 1 - t);
  const bevel = bevelBottom * bevelTop;
  return {
    hw: (1.58 - 0.17 * t + 0.045 * belly) * bevel,
    hd: (0.62 - 0.07 * t + 0.055 * belly) * bevel,
  };
}

export function bagCrossSection(t: number, theta: number, scale = 1): THREE.Vector3 {
  const { hw, hd } = bagHalfExtents(t);
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const n = 4.2;
  const x = hw * Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * scale;
  const z = hd * Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * scale;
  return new THREE.Vector3(x, -1.24 + t * 2.48, z);
}

/** Closed, softly bevelled leather body with continuous UVs for tileable grain. */
export function createBagBodyGeometry(ringSegments = 96, heightSegments = 44): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let j = 0; j <= heightSegments; j++) {
    const t = j / heightSegments;
    for (let i = 0; i <= ringSegments; i++) {
      const theta = (i / ringSegments) * TWO_PI;
      const p = bagCrossSection(t, theta);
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
  positions.push(0, -1.245, 0);
  uvs.push(0.5, 0.5);
  for (let i = 0; i <= ringSegments; i++) {
    const theta = (i / ringSegments) * TWO_PI;
    const p = bagCrossSection(0, theta);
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

/** Rolled leather lip around the open top. */
export function createRimGeometry(): THREE.BufferGeometry {
  const points: THREE.Vector3[] = [];
  const segments = 96;
  for (let i = 0; i < segments; i++) {
    points.push(bagCrossSection(1, (i / segments) * TWO_PI));
  }
  const curve = new THREE.CatmullRomCurve3(points, true, "centripetal");
  return new THREE.TubeGeometry(curve, 128, 0.055, 10, true);
}

/** Recessed suede interior visible when the camera rises. */
export function createInteriorGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const rings = 10;
  const segments = 64;
  for (let r = 0; r <= rings; r++) {
    const frac = r / rings;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * TWO_PI;
      const p = bagCrossSection(1, theta, frac * 0.94);
      positions.push(p.x, 1.2 - (1 - frac) * 0.1, p.z);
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

/** Sweep a folded leather strap along an arch lying in the XY plane. */
export function createHandleGeometry(
  z: number,
  apexHeight: number,
  width = 0.19,
  thickness = 0.055
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.08, 1.19, z),
    new THREE.Vector3(-1.06, 1.78, z),
    new THREE.Vector3(-0.68, apexHeight - 0.12, z),
    new THREE.Vector3(0, apexHeight, z),
    new THREE.Vector3(0.68, apexHeight - 0.12, z),
    new THREE.Vector3(1.06, 1.78, z),
    new THREE.Vector3(1.08, 1.19, z),
  ]);

  const steps = 72;
  const profile = strapProfile(width, thickness);
  const ring = profile.length;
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
      const [u, v] = profile[p % ring];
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

/** Thin leather anchor tab where each handle meets the rim. */
export function createAnchorGeometry(x: number, z: number): THREE.BufferGeometry {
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
  geometry.translate(x, 1.16, z);
  return geometry;
}

/** Curved piping seam running down the front corners of the body. */
export function createSeamGeometry(side: -1 | 1): THREE.BufferGeometry {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = 0.04 + (i / 24) * 0.92;
    const p = bagCrossSection(t, side > 0 ? 0.58 : Math.PI - 0.58, 1.006);
    points.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, 48, 0.014, 6, false);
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

export function createFrontStitchCurve(): THREE.CatmullRomCurve3 {
  const points: THREE.Vector3[] = [];
  const steps = 12;
  // Follow the front upper panel just below the rolled rim.
  for (let i = 0; i <= steps; i++) {
    const theta = 0.38 + (i / steps) * (Math.PI - 0.76);
    points.push(bagCrossSection(0.94, theta, 1.006));
  }
  return new THREE.CatmullRomCurve3(points);
}

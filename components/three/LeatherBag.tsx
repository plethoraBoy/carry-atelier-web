"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { StarBag } from "@/components/three/StarBag";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Gltf, useTexture } from "@react-three/drei";

const TEXTURE_KINDS = ["leather", "weave", "crochet", "knit", "canvas"] as const;
for (const kind of TEXTURE_KINDS) {
  useTexture.preload(`/textures/${kind}-grain.webp`);
  useTexture.preload(`/textures/${kind}-normal.webp`);
  useTexture.preload(`/textures/${kind}-roughness.webp`);
}
import {
  BAG_PROFILES,
  TOTE_PROFILE,
  bagCrossSection,
  createAnchorGeometry,
  createBagBodyGeometry,
  createBraidHandleGeometry,
  createCrossStrapGeometry,
  createFrontStitchCurve,
  createHandleGeometry,
  createInteriorGeometry,
  createRimGeometry,
  createSeamGeometry,
  stitchMatrices,
  type BagVariant,
} from "@/components/three/bagGeometry";

export type BagMaterialKind = "leather" | "weave" | "crochet" | "knit" | "canvas";

type LeatherBagProps = {
  color: string;
  detail?: "hero" | "product" | "card";
  variant?: BagVariant;
  materialKind?: BagMaterialKind;
  /** GLB path when the product ships a model file (e.g. the star bag). */
  modelUrl?: string;
};

export function LeatherBag(props: LeatherBagProps) {
  // Étoile is a fully sculptural model of its own — not a tote variant.
  if (props.variant === "star") {
    // Products with model.kind === "glb" render their file; others fall back
    // to the procedural StarBag.
    if (props.modelUrl) return <Gltf src={props.modelUrl} />;
    return <StarBag color={props.color} detail={props.detail ?? "hero"} />;
  }
  return <StructuredBag {...props} />;
}

function StructuredBag({
  color,
  detail = "hero",
  variant = "tote",
  materialKind = "leather",
}: LeatherBagProps) {
  const profile = BAG_PROFILES[variant];
  const woven = materialKind !== "leather";
  const [grain, normal, roughness] = useTexture([
    `/textures/${materialKind}-grain.webp`,
    `/textures/${materialKind}-normal.webp`,
    `/textures/${materialKind}-roughness.webp`,
  ]);

  useMemo(() => {
    for (const tex of [grain, normal, roughness]) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
    }
  }, [grain, normal, roughness]);

  // Handle maps get their own offset/repeat so the pattern never lines up
  // with the body panels (no visible tiling rhythm).
  const handleMaps = useMemo(() => {
    const braid = profile.handleKind === "braid" && detail !== "card";
    const mk = (src: THREE.Texture, rx: number, ry: number) => {
      const t = src.clone();
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.offset.set(0.37, 0.61);
      t.anisotropy = 8;
      t.needsUpdate = true;
      return t;
    };
    if (braid) {
      return { grain: mk(grain, 10, 2), normal: mk(normal, 10, 2), roughness: mk(roughness, 10, 2) };
    }
    return { grain: mk(grain, 1, 1), normal: mk(normal, 1, 1), roughness: mk(roughness, 1, 1) };
  }, [grain, normal, roughness, profile.handleKind, detail]);

  useEffect(() => {
    return () => {
      Object.values(handleMaps).forEach((t) => t.dispose());
    };
  }, [handleMaps]);

  const geometries = useMemo(() => {
    const counts =
      detail === "hero"
        ? { ring: 168, height: 84, rimTube: 208, rimRadial: 14, interiorSeg: 112, handleSteps: 160 }
        : detail === "product"
          ? { ring: 132, height: 60, rimTube: 168, rimRadial: 12, interiorSeg: 96, handleSteps: 128 }
          : { ring: 72, height: 36, rimTube: 96, rimRadial: 8, interiorSeg: 56, handleSteps: 88 };
    const handleZ = profile.hdTop * 0.4;
    const topY = profile.height / 2 - 0.08;
    const braid = profile.handleKind === "braid" && detail !== "card";
    const frontApex = profile.handleApex;
    const backApex = profile.handleApex - 0.06;
    const makeHandle = (z: number, apex: number) =>
      braid
        ? createBraidHandleGeometry(z, apex, profile)
        : createHandleGeometry(z, apex, profile.handleWidth, profile.handleThickness, profile, counts.handleSteps);
    return {
      body: createBagBodyGeometry(counts.ring, counts.height, profile),
      rim: createRimGeometry(profile, counts.rimTube, counts.rimRadial),
      interior: createInteriorGeometry(profile, detail === "card" ? 8 : 12, counts.interiorSeg),
      handleFront: makeHandle(handleZ, frontApex),
      handleBack: makeHandle(-handleZ, backApex),
      anchorLeft: createAnchorGeometry(-profile.handleSpread, handleZ, topY),
      anchorRight: createAnchorGeometry(profile.handleSpread, handleZ, topY),
      seamLeft: createSeamGeometry(-1, profile),
      seamRight: createSeamGeometry(1, profile),
      strapA: (materialKind === "weave" || materialKind === "crochet") ? createCrossStrapGeometry(1, profile) : null,
      strapB: (materialKind === "weave" || materialKind === "crochet") ? createCrossStrapGeometry(-1, profile) : null,
      clasp: new RoundedBoxGeometry(0.36, 0.15, 0.048, 4, 0.025),
      claspBar: new RoundedBoxGeometry(0.15, 0.036, 0.032, 2, 0.012),
      foot: new THREE.CylinderGeometry(0.055, 0.042, 0.07, detail === "card" ? 12 : 24),
      rivet: new THREE.SphereGeometry(0.025, detail === "card" ? 8 : 16, detail === "card" ? 6 : 12),
      stitch: new THREE.CylinderGeometry(0.006, 0.006, 0.032, 5),
      handleZ,
      topY,
    };
  }, [detail, profile, materialKind]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => {
        if (g && typeof g === "object" && "dispose" in g && typeof g.dispose === "function") {
          g.dispose();
        }
      });
    };
  }, [geometries]);

  const materials = useMemo(() => {
    const base = new THREE.Color(color);
    if (woven) {
      base.lerp(new THREE.Color("#4a4238"), 0.12);
    } else {
      base.lerp(new THREE.Color("#6a5443"), 0.18);
    }
    // Very dark colourways (espresso, slate) disappear into the dark stage;
    // lift them toward warm tan so the form stays readable under the low sun.
    const luminance = 0.2126 * base.r + 0.7152 * base.g + 0.0722 * base.b;
    if (luminance < 0.22) {
      base.lerp(new THREE.Color("#8a7358"), Math.min(0.5, (0.22 - luminance) * 1.8));
    }
    const edge = base.clone().multiplyScalar(0.62);
    const stitchColor = base.clone().lerp(new THREE.Color("#ecd8ba"), 0.6);

    // Physical material: base coat + clear-coat sheen layer over the grain.
    // Roughness comes from the map (dry leather ~0.72–0.95, ribbon crowns
    // smoother, grooves rougher) so light breaks up across the surface.
    const body = new THREE.MeshPhysicalMaterial({
      color: base,
      map: grain,
      normalMap: normal,
      normalScale: new THREE.Vector2(woven ? 1.15 : 0.7, woven ? 1.15 : 0.7),
      roughnessMap: roughness,
      roughness: 1.0,
      metalness: 0.02,
      clearcoat: materialKind === "leather" ? 0.55 : materialKind === "weave" ? 0.7 : 0.12,
      clearcoatRoughness: woven ? 0.25 : 0.3,
      sheen: materialKind === "knit" || materialKind === "crochet" ? 0.85 : woven ? 0.45 : 0.25,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color("#e4c9a7"),
      flatShading: !!profile.facet,
      envMapIntensity: woven ? 1.45 : 1.35,
    });
    const handle = new THREE.MeshPhysicalMaterial({
      color: base,
      map: handleMaps.grain,
      normalMap: handleMaps.normal,
      normalScale: new THREE.Vector2(woven ? 1.0 : 0.6, woven ? 1.0 : 0.6),
      roughnessMap: handleMaps.roughness,
      roughness: 1.0,
      metalness: 0.02,
      clearcoat: woven ? 0.65 : 0.5,
      clearcoatRoughness: woven ? 0.28 : 0.32,
      envMapIntensity: 1.35,
    });
    const crossStrap = new THREE.MeshPhysicalMaterial({
      color: base.clone().multiplyScalar(0.82),
      map: grain,
      normalMap: normal,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: roughness,
      roughness: 1.0,
      metalness: 0.02,
      clearcoat: 0.6,
      clearcoatRoughness: 0.3,
      envMapIntensity: 1.3,
      side: THREE.DoubleSide,
    });
    const edgePaint = new THREE.MeshPhysicalMaterial({
      color: edge,
      normalMap: handleMaps.normal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.48,
      clearcoat: 0.35,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.9,
    });
    const suede = new THREE.MeshStandardMaterial({
      color: base.clone().multiplyScalar(0.45),
      normalMap: handleMaps.normal,
      normalScale: new THREE.Vector2(0.25, 0.25),
      roughness: 0.96,
      metalness: 0,
    });
    const brass = new THREE.MeshStandardMaterial({
      color: "#c9a574",
      metalness: 1.0,
      roughness: 0.3,
      envMapIntensity: 1.5,
    });
    const thread = new THREE.MeshStandardMaterial({
      color: stitchColor,
      roughness: 0.82,
      metalness: 0,
    });
    return { body, handle, crossStrap, edgePaint, suede, brass, thread };
  }, [color, woven, materialKind, grain, normal, roughness, handleMaps, profile.facet]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  const stitchRef = useRef<THREE.InstancedMesh>(null);
  const seamStitchRef = useRef<THREE.InstancedMesh>(null);
  const isLeather = !woven;

  useLayoutEffect(() => {
    const top = stitchRef.current;
    if (top) {
      const matrices = stitchMatrices(createFrontStitchCurve(profile), 44);
      matrices.forEach((m, i) => top.setMatrixAt(i, m));
      top.instanceMatrix.needsUpdate = true;
    }
    const seam = seamStitchRef.current;
    if (seam) {
      // Vertical saddle stitch running along each front corner piping.
      const seamCurve = new THREE.CatmullRomCurve3(
        Array.from({ length: 14 }, (_, i) => {
          const t = 0.07 + (i / 13) * 0.86;
          return bagCrossSection(t, Math.PI * 0.18, 1.012, profile);
        })
      );
      const matrices = stitchMatrices(seamCurve, 28);
      matrices.forEach((m, i) => seam.setMatrixAt(i, m));
      seam.instanceMatrix.needsUpdate = true;
    }
  }, [geometries, profile, isLeather]);

  const feet = useMemo(
    () =>
      [
        [-profile.handleSpread * 0.94, -profile.height / 2 - 0.045, profile.hdBottom * 0.62],
        [profile.handleSpread * 0.94, -profile.height / 2 - 0.045, profile.hdBottom * 0.62],
        [-profile.handleSpread * 0.94, -profile.height / 2 - 0.045, -profile.hdBottom * 0.62],
        [profile.handleSpread * 0.94, -profile.height / 2 - 0.045, -profile.hdBottom * 0.62],
      ] as const,
    [profile]
  );

  const claspT = 0.78;
  const claspFront = bagCrossSection(claspT, Math.PI / 2, 1, profile);
  const showClasp = materialKind === "leather" && (variant === "tote" || variant === "shoulder" || variant === "sculptural");
  const fit = profile.fitScale;
  const offsetY = -TOTE_PROFILE.height / 2 + (profile.height * fit) / 2;

  return (
    <group name="mare-bag" dispose={null} position={[0, offsetY, 0]} scale={fit}>
      <mesh geometry={geometries.body} material={materials.body} castShadow receiveShadow />
      <mesh geometry={geometries.interior} material={materials.suede} receiveShadow />
      <mesh geometry={geometries.rim} material={woven ? materials.body : materials.edgePaint} castShadow receiveShadow />
      <mesh geometry={geometries.handleFront} material={materials.handle} castShadow receiveShadow />
      <mesh geometry={geometries.handleBack} material={materials.handle} castShadow receiveShadow />
      {isLeather && (
        <>
          <mesh geometry={geometries.anchorLeft} material={materials.body} castShadow />
          <mesh geometry={geometries.anchorRight} material={materials.body} castShadow />
          <mesh geometry={geometries.seamLeft} material={materials.edgePaint} />
          <mesh geometry={geometries.seamRight} material={materials.edgePaint} />
        </>
      )}
      {geometries.strapA && geometries.strapB && (
        <>
          <mesh geometry={geometries.strapA} material={materials.crossStrap} castShadow receiveShadow />
          <mesh geometry={geometries.strapB} material={materials.crossStrap} castShadow receiveShadow />
        </>
      )}

      {showClasp && (
        <>
          {/* Brushed brass turn-lock at the upper front panel */}
          <mesh geometry={geometries.clasp} material={materials.brass} position={[0, claspFront.y, claspFront.z + 0.03]} castShadow />
          <mesh geometry={geometries.claspBar} material={materials.brass} position={[0, claspFront.y, claspFront.z + 0.068]} castShadow />
          <mesh geometry={geometries.rivet} material={materials.brass} position={[-0.125, claspFront.y, claspFront.z + 0.062]} />
          <mesh geometry={geometries.rivet} material={materials.brass} position={[0.125, claspFront.y, claspFront.z + 0.062]} />
        </>
      )}

      {/* Handle rivets (stitched leather handles only) */}
      {isLeather &&
        [-profile.handleSpread, profile.handleSpread].map((x) =>
          [-0.06, 0.06].map((dz) => (
            <mesh
              key={`${x}-${dz}`}
              geometry={geometries.rivet}
              material={materials.brass}
              position={[x, geometries.topY + 0.06, geometries.handleZ + dz]}
            />
          ))
        )}

      {/* Protective brass feet */}
      {isLeather &&
        feet.map(([x, y, z], i) => (
          <mesh key={i} geometry={geometries.foot} material={materials.brass} position={[x, y, z]} />
        ))}

      {/* Hand saddle stitching */}
      {isLeather && (
        <>
          <instancedMesh
            ref={stitchRef}
            args={[geometries.stitch, materials.thread, 44]}
            frustumCulled={false}
          />
          <instancedMesh
            ref={seamStitchRef}
            args={[geometries.stitch, materials.thread, 28]}
            frustumCulled={false}
          />
        </>
      )}
    </group>
  );
}

"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useTexture } from "@react-three/drei";
import {
  bagCrossSection,
  createAnchorGeometry,
  createBagBodyGeometry,
  createFrontStitchCurve,
  createHandleGeometry,
  createInteriorGeometry,
  createRimGeometry,
  createSeamGeometry,
  stitchMatrices,
} from "@/components/three/bagGeometry";

type LeatherBagProps = {
  color: string;
  detail?: "hero" | "product";
};

export function LeatherBag({ color, detail = "hero" }: LeatherBagProps) {
  const [grain, normal, roughness] = useTexture([
    "/textures/leather-grain.webp",
    "/textures/leather-normal.webp",
    "/textures/leather-roughness.webp",
  ]);

  useMemo(() => {
    for (const tex of [grain, normal, roughness]) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
    }
  }, [grain, normal, roughness]);

  const geometries = useMemo(() => {
    const body = createBagBodyGeometry(detail === "hero" ? 96 : 64, detail === "hero" ? 44 : 32);
    return {
      body,
      rim: createRimGeometry(),
      interior: createInteriorGeometry(),
      handleFront: createHandleGeometry(0.22, 2.52),
      handleBack: createHandleGeometry(-0.22, 2.46),
      anchorLeft: createAnchorGeometry(-1.08, 0.22),
      anchorRight: createAnchorGeometry(1.08, 0.22),
      seamLeft: createSeamGeometry(-1),
      seamRight: createSeamGeometry(1),
      clasp: new RoundedBoxGeometry(0.36, 0.15, 0.048, 3, 0.025),
      claspBar: new RoundedBoxGeometry(0.15, 0.036, 0.032, 2, 0.012),
      foot: new THREE.CylinderGeometry(0.055, 0.042, 0.07, 16),
      rivet: new THREE.SphereGeometry(0.025, 12, 10),
      stitch: new THREE.CylinderGeometry(0.006, 0.006, 0.032, 5),
    };
  }, [detail]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  const materials = useMemo(() => {
    const base = new THREE.Color(color);
    const edge = base.clone().multiplyScalar(0.55);
    const stitchColor = base.clone().lerp(new THREE.Color("#e2c7a2"), 0.55);

    const leather = new THREE.MeshPhysicalMaterial({
      color: base,
      map: grain,
      normalMap: normal,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: roughness,
      roughness: 0.96,
      metalness: 0,
      clearcoat: 0.14,
      clearcoatRoughness: 0.45,
      sheen: 0.25,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color("#d8b891"),
      envMapIntensity: 1.25,
    });
    const edgePaint = new THREE.MeshPhysicalMaterial({
      color: edge,
      normalMap: normal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.48,
      clearcoat: 0.28,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.9,
    });
    const suede = new THREE.MeshStandardMaterial({
      color: "#4a3c30",
      normalMap: normal,
      normalScale: new THREE.Vector2(0.25, 0.25),
      roughness: 0.96,
      metalness: 0,
    });
    const brass = new THREE.MeshStandardMaterial({
      color: "#c9a574",
      metalness: 0.94,
      roughness: 0.26,
      envMapIntensity: 1.4,
    });
    const thread = new THREE.MeshStandardMaterial({
      color: stitchColor,
      roughness: 0.82,
      metalness: 0,
    });
    return { leather, edgePaint, suede, brass, thread };
  }, [color, grain, normal, roughness]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  const stitchRef = useRef<THREE.InstancedMesh>(null);
  const seamStitchRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const top = stitchRef.current;
    if (top) {
      const matrices = stitchMatrices(createFrontStitchCurve(), 44);
      matrices.forEach((m, i) => top.setMatrixAt(i, m));
      top.instanceMatrix.needsUpdate = true;
    }
    const seam = seamStitchRef.current;
    if (seam) {
      // Vertical saddle stitch running along each front corner piping.
      const seamCurve = new THREE.CatmullRomCurve3(
        Array.from({ length: 14 }, (_, i) => {
          const t = 0.07 + (i / 13) * 0.86;
          return bagCrossSection(t, Math.PI * 0.18, 1.012);
        })
      );
      const matrices = stitchMatrices(seamCurve, 28);
      matrices.forEach((m, i) => seam.setMatrixAt(i, m));
      seam.instanceMatrix.needsUpdate = true;
    }
  }, [geometries]);

  const feet = useMemo(
    () => [
      [-1.02, -1.285, 0.38],
      [1.02, -1.285, 0.38],
      [-1.02, -1.285, -0.38],
      [1.02, -1.285, -0.38],
    ] as const,
    []
  );

  return (
    <group name="mare-solen-bag" dispose={null}>
      <mesh geometry={geometries.body} material={materials.leather} castShadow receiveShadow />
      <mesh geometry={geometries.interior} material={materials.suede} receiveShadow />
      <mesh geometry={geometries.rim} material={materials.edgePaint} castShadow receiveShadow />
      <mesh geometry={geometries.handleFront} material={materials.leather} castShadow receiveShadow />
      <mesh geometry={geometries.handleBack} material={materials.leather} castShadow receiveShadow />
      <mesh geometry={geometries.anchorLeft} material={materials.leather} castShadow />
      <mesh geometry={geometries.anchorRight} material={materials.leather} castShadow />
      <mesh geometry={geometries.seamLeft} material={materials.edgePaint} />
      <mesh geometry={geometries.seamRight} material={materials.edgePaint} />

      {/* Brushed brass turn-lock at the upper front panel */}
      <mesh geometry={geometries.clasp} material={materials.brass} position={[0, 0.76, 0.652]} castShadow />
      <mesh geometry={geometries.claspBar} material={materials.brass} position={[0, 0.76, 0.69]} castShadow />
      <mesh geometry={geometries.rivet} material={materials.brass} position={[-0.125, 0.76, 0.684]} />
      <mesh geometry={geometries.rivet} material={materials.brass} position={[0.125, 0.76, 0.684]} />

      {/* Handle rivets */}
      {[-1.08, 1.08].map((x) =>
        [-0.06, 0.06].map((dz) => (
          <mesh
            key={`${x}-${dz}`}
            geometry={geometries.rivet}
            material={materials.brass}
            position={[x, 1.22, 0.22 + dz]}
          />
        ))
      )}

      {/* Protective brass feet */}
      {feet.map(([x, y, z], i) => (
        <mesh key={i} geometry={geometries.foot} material={materials.brass} position={[x, y, z]} />
      ))}

      {/* Hand saddle stitching */}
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
    </group>
  );
}

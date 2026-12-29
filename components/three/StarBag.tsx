
"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";
import {
  createStarAnchorGeometries,
  createStarCoreGeometry,
  createStarHandleGeometry,
  createStarRimGeometry,
  createStarYarnGeometry,
} from "@/components/three/starBagGeometry";
import { BAG_PROFILES, TOTE_PROFILE } from "@/components/three/bagGeometry";

type StarBagProps = {
  color: string;
  detail?: "hero" | "product" | "card";
};

/**
 * Étoile — the sculptural star-shaped woven handbag.
 * A puffy star body (autonomous geometry, not a tote with a star on it)
 * wrapped in individually modelled interlaced yarns: ivory warp/weft over
 * a dark core, a braided rim, and two three-strand braided handles.
 * The product colourway tints the ivory yarns; the charcoal yarns stay
 * constant, matching the two-tone weave of the reference piece.
 */
export function StarBag({ color, detail = "product" }: StarBagProps) {
  const profile = BAG_PROFILES.star;
  const [grain, normal, roughness] = useTexture([
    "/textures/weave-grain.webp",
    "/textures/weave-normal.webp",
    "/textures/weave-roughness.webp",
  ]);

  useMemo(() => {
    for (const tex of [grain, normal, roughness]) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
    }
  }, [grain, normal, roughness]);

  const geometries = useMemo(() => {
    const yarns = createStarYarnGeometry(detail);
    const anchors = createStarAnchorGeometries();
    return {
      core: createStarCoreGeometry(detail === "card" ? 16 : 26, detail === "card" ? 110 : 180),
      yarnLight: yarns.light,
      yarnDark: yarns.dark,
      rim: createStarRimGeometry(detail),
      handles: createStarHandleGeometry(detail),
      anchorLeft: anchors.left,
      anchorRight: anchors.right,
      opening: new THREE.TorusGeometry(0.34, 0.045, 10, 40),
    };
  }, [detail]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  const materials = useMemo(() => {
    const tint = new THREE.Color(color);
    // Ivory yarns take the colourway; keep them luminous like the reference.
    const lightColor = new THREE.Color("#ece0ca").lerp(tint, 0.38);
    const darkColor = new THREE.Color("#37302a").lerp(tint, 0.18);
    const coreColor = new THREE.Color("#4d443a").lerp(tint, 0.22);
    const yarn = (c: THREE.Color, rep: number) => {
      const g = grain.clone(); g.repeat.set(rep, rep); g.needsUpdate = true;
      const n = normal.clone(); n.repeat.set(rep, rep); n.needsUpdate = true;
      const r = roughness.clone(); r.repeat.set(rep, rep); r.needsUpdate = true;
      return new THREE.MeshPhysicalMaterial({
        color: c,
        map: g,
        normalMap: n,
        normalScale: new THREE.Vector2(0.9, 0.9),
        roughnessMap: r,
        roughness: 0.92,
        metalness: 0,
        sheen: 0.7,
        sheenRoughness: 0.55,
        sheenColor: new THREE.Color("#f2e4c8"),
        envMapIntensity: 1.15,
      });
    };
    const mats = {
      light: yarn(lightColor, 6),
      dark: yarn(darkColor, 6),
      handle: yarn(lightColor.clone().lerp(new THREE.Color("#8a7a5f"), 0.25), 10),
      core: new THREE.MeshPhysicalMaterial({
        color: coreColor,
        map: grain,
        normalMap: normal,
        normalScale: new THREE.Vector2(1.2, 1.2),
        roughnessMap: roughness,
        roughness: 0.96,
        metalness: 0,
        sheen: 0.5,
        sheenRoughness: 0.6,
        sheenColor: new THREE.Color("#e4c9a7"),
        envMapIntensity: 1.0,
      }),
      lining: new THREE.MeshStandardMaterial({
        color: new THREE.Color("#2e2822"),
        roughness: 0.98,
        metalness: 0,
      }),
    };
    return mats;
  }, [color, grain, normal, roughness]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => {
        for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t && t !== grain && t !== normal && t !== roughness) t.dispose();
        m.dispose();
      });
    };
  }, [materials, grain, normal, roughness]);

  const fit = profile.fitScale;
  const offsetY = -TOTE_PROFILE.height / 2 + (profile.height * fit) / 2;

  return (
    <group name="etoile-star-bag" dispose={null} position={[0, offsetY, 0]} scale={fit}>
      <mesh geometry={geometries.core} material={materials.core} castShadow receiveShadow />
      <mesh geometry={geometries.yarnLight} material={materials.light} castShadow receiveShadow />
      <mesh geometry={geometries.yarnDark} material={materials.dark} castShadow receiveShadow />
      <mesh geometry={geometries.rim} material={materials.dark} castShadow receiveShadow />
      <mesh geometry={geometries.handles} material={materials.handle} castShadow receiveShadow />
      <mesh geometry={geometries.anchorLeft} material={materials.handle} castShadow />
      <mesh geometry={geometries.anchorRight} material={materials.handle} castShadow />
      {/* Soft opening between the top points, ringed with folded yarn. */}
      <mesh
        geometry={geometries.opening}
        material={materials.lining}
        position={[0, 1.02, 0]}
        rotation={[Math.PI / 2.4, 0, 0]}
        scale={[1, 0.62, 1]}
      />
    </group>
  );
}

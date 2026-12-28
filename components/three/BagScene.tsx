"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  PerspectiveCamera,
} from "@react-three/drei";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { SSAOPass } from "three/examples/jsm/postprocessing/SSAOPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { LeatherBag, type BagMaterialKind } from "@/components/three/LeatherBag";
import type { BagVariant } from "@/components/three/bagGeometry";

export type Interaction = { yaw: number; pitch: number };
export type BagSceneMode = "hero" | "product" | "card";

type BagSceneProps = {
  color: string;
  mode: BagSceneMode;
  quality: "high" | "low";
  reduceMotion: boolean;
  interaction: React.MutableRefObject<Interaction>;
  scrollProgress: React.MutableRefObject<number>;
  variant?: BagVariant;
  materialKind?: BagMaterialKind;
  yaw?: number;
  frameloop?: "always" | "demand";
  onReady?: () => void;
  onContextLost?: () => void;
};

// One warm sun, ~14° above the horizon: position [6.5, 2, 4.5] gives
// elevation atan(2 / sqrt(6.5² + 4.5²)) ≈ 14°, so shadows stretch long.
const SUN_POSITION: [number, number, number] = [6.5, 2.0, 4.5];

function StudioEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer
        form="rect"
        intensity={6.5}
        color="#fff4e6"
        position={[4, 5.5, 4]}
        scale={[7, 6, 1]}
        target={[0, 0.4, 0]}
      />
      <Lightformer
        form="rect"
        intensity={5.2}
        color="#f3ddc2"
        position={[-5, 3, 2.5]}
        scale={[2.2, 9, 1]}
        target={[0, 0.4, 0]}
      />
      <Lightformer
        form="rect"
        intensity={5.6}
        color="#e8c499"
        position={[0, 4.5, -6]}
        scale={[9, 3.2, 1]}
        target={[0, 0.4, 0]}
      />
      <Lightformer
        form="rect"
        intensity={3.2}
        color="#fff6eb"
        position={[0, 8, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[7, 7, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.1}
        color="#8c6342"
        position={[0, -3, 3]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[8, 8, 1]}
      />
    </Environment>
  );
}

/**
 * Height-fog backdrop: warm haze is thickest near the ground plane and
 * thins upward, with a soft sun glow upper-right where the key light sits.
 */
function FogBackdrop() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        depthWrite: false,
        uniforms: {
          topColor: { value: new THREE.Color("#150e08") },
          horizonColor: { value: new THREE.Color("#57402b") },
          groundColor: { value: new THREE.Color("#2a1d12") },
        },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 world = modelMatrix * vec4(position, 1.0);
            vWorld = world.xyz;
            gl_Position = projectionMatrix * viewMatrix * world;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 topColor;
          uniform vec3 horizonColor;
          uniform vec3 groundColor;
          varying vec3 vWorld;
          void main() {
            float h = clamp((vWorld.y + 2.0) / 12.0, 0.0, 1.0);
            vec3 col = mix(groundColor, horizonColor, smoothstep(0.0, 0.38, h));
            col = mix(col, topColor, smoothstep(0.38, 1.0, h));
            // Height fog band: densest haze hugs the ground plane.
            float fogBand = exp(-max(vWorld.y + 1.4, 0.0) * 0.55);
            col = mix(col, horizonColor * 1.15, fogBand * 0.45);
            // Soft glow toward the low sun (upper right).
            float sunGlow = pow(clamp(1.0 - distance(vWorld.xy, vec2(7.0, 4.5)) / 16.0, 0.0, 1.0), 2.0);
            col += vec3(1.0, 0.72, 0.42) * sunGlow * 0.28;
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    []
  );
  useEffect(() => {
    return () => material.dispose();
  }, [material]);
  return (
    <mesh position={[0, 2, -9]} material={material} renderOrder={-1}>
      <planeGeometry args={[48, 26]} />
    </mesh>
  );
}

/** Faint volumetric shaft along the sun direction; soft-edged additive cone. */
function LightShaft({ intensity = 0.1 }: { intensity?: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          glowColor: { value: new THREE.Color("#ffdcb0") },
          strength: { value: intensity },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            vUv = uv;
            vec4 world = modelMatrix * vec4(position, 1.0);
            vNormal = normalize(mat3(modelMatrix) * normal);
            vViewDir = normalize(cameraPosition - world.xyz);
            gl_Position = projectionMatrix * viewMatrix * world;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 glowColor;
          uniform float strength;
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            float facing = abs(dot(normalize(vNormal), normalize(vViewDir)));
            float softEdge = pow(facing, 1.6);
            float along = pow(vUv.y, 1.8);
            gl_FragColor = vec4(glowColor, softEdge * along * strength);
          }
        `,
      }),
    [intensity]
  );
  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const sunDir = new THREE.Vector3(...SUN_POSITION).normalize();
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sunDir);
    m.position.copy(sunDir.clone().multiplyScalar(3.4)).add(new THREE.Vector3(0, 0.4, 0));
  }, []);

  return (
    <mesh ref={mesh} material={material} renderOrder={6}>
      <coneGeometry args={[2.6, 10, 32, 1, true]} />
    </mesh>
  );
}

function Plinth({ high, reflective }: { high: boolean; reflective: boolean }) {
  return (
    <group position={[0, -1.51, 0]}>
      <mesh receiveShadow castShadow>
        <cylinderGeometry args={[2.48, 2.55, 0.36, high ? 96 : 48]} />
        <meshStandardMaterial color="#2c221b" roughness={0.58} metalness={0.08} envMapIntensity={0.55} />
      </mesh>
      {reflective ? (
        // Planar reflection: the floor mirrors the scene, blurred by roughness.
        <mesh position={[0, 0.182, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[2.48, 72]} />
          <MeshReflectorMaterial
            blur={[280, 60]}
            resolution={high ? 1024 : 512}
            mixBlur={1}
            mixStrength={6}
            roughness={0.85}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#241a13"
            metalness={0.4}
            mirror={0.6}
          />
        </mesh>
      ) : null}
      <mesh position={[0, 0.181, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.46, 0.011, 8, high ? 96 : 48]} />
        <meshStandardMaterial color="#b9936c" roughness={0.3} metalness={0.92} envMapIntensity={1.2} />
      </mesh>
    </group>
  );
}

/**
 * Post chain (high quality hero/product only):
 * Render → SSAO (corners/crevices darken) → selective bloom (only pixels
 * brighter than the threshold, i.e. sunlit brass/speculars) → OutputPass
 * applies ACES filmic tone mapping LAST so highlights roll off softly.
 */
function Effects() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);

  const composer = useMemo(() => {
    const c = new EffectComposer(gl);
    c.addPass(new RenderPass(scene, camera));
    const ssao = new SSAOPass(scene, camera, size.width, size.height, 32);
    ssao.kernelRadius = 0.35;
    ssao.minDistance = 0.02;
    ssao.maxDistance = 0.6;
    c.addPass(ssao);
    const bloom = new UnrealBloomPass(new THREE.Vector2(size.width, size.height), 0.32, 0.55, 1.0);
    c.addPass(bloom);
    c.addPass(new OutputPass());
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera]);

  useEffect(() => {
    composer.setSize(size.width, size.height);
  }, [composer, size]);

  useEffect(() => {
    return () => {
      composer.renderTarget1.dispose();
      composer.renderTarget2.dispose();
    };
  }, [composer]);

  // Priority 1: we render manually through the composer.
  useFrame(() => {
    composer.render();
  }, 1);

  return null;
}

function Rig({
  mode,
  reduceMotion,
  interaction,
  scrollProgress,
  yawOffset = 0,
  children,
}: Pick<BagSceneProps, "mode" | "reduceMotion" | "interaction" | "scrollProgress"> & {
  yawOffset?: number;
  children: React.ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  const camera = useRef<THREE.PerspectiveCamera>(null);
  const clock = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    clock.current += dt;
    const scroll = mode === "hero" ? Math.min(1, Math.max(0, scrollProgress.current)) : 0;
    // Cards stay perfectly still (they are many); hero/product get a gentle
    // idle sway. All camera/group motion is velocity-damped below, so the
    // bag itself never smears — only the viewpoint eases.
    const idle = reduceMotion || mode === "card" ? 0 : Math.sin(clock.current * 0.45) * 0.055;
    const baseYaw =
      mode === "hero" ? -0.44 + scroll * 0.52 + yawOffset : mode === "card" ? -0.55 + yawOffset : -0.36 + yawOffset;
    const basePitch = mode === "hero" ? 0.04 + scroll * 0.1 : 0.06;

    if (group.current) {
      const targetYaw = baseYaw + interaction.current.yaw + idle;
      const targetPitch = basePitch + interaction.current.pitch;
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetYaw, 3.4, dt);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetPitch, 3.4, dt);
      const floatY = reduceMotion || mode === "card" ? 0 : Math.sin(clock.current * 0.85) * 0.035;
      group.current.position.y = THREE.MathUtils.damp(group.current.position.y, floatY, 3, dt);
    }

    if (camera.current) {
      const targetX = mode === "hero" ? 3.9 - scroll * 2.2 : mode === "card" ? 3.2 : 2.8;
      const targetY = mode === "hero" ? 2.0 + scroll * 1.15 : mode === "card" ? 1.7 : 1.55;
      const targetZ = mode === "hero" ? 8.6 - scroll * 0.7 : mode === "card" ? 8.6 : 8.2;
      camera.current.position.x = THREE.MathUtils.damp(camera.current.position.x, targetX, 2.6, dt);
      camera.current.position.y = THREE.MathUtils.damp(camera.current.position.y, targetY, 2.6, dt);
      camera.current.position.z = THREE.MathUtils.damp(camera.current.position.z, targetZ, 2.6, dt);
      camera.current.lookAt(0, 0.42 + scroll * 0.12, 0);
    }
  });

  return (
    <>
      <PerspectiveCamera
        ref={camera}
        makeDefault
        fov={32}
        near={0.1}
        far={60}
        position={mode === "hero" ? [3.9, 2.0, 8.6] : mode === "card" ? [3.2, 1.7, 8.6] : [2.8, 1.55, 8.2]}
      />
      <group ref={group} scale={1.08}>{children}</group>
    </>
  );
}

export function BagScene({
  color,
  mode,
  quality,
  reduceMotion,
  interaction,
  scrollProgress,
  variant = "tote",
  materialKind = "leather",
  yaw = 0,
  frameloop = "always",
  onReady,
  onContextLost,
}: BagSceneProps) {
  const high = quality === "high";
  const cinematic = high && mode !== "card";
  return (
    <Canvas
      frameloop={frameloop}
      shadows={high ? "soft" : true}
      dpr={mode === "card" ? [1, 1.5] : high ? [1, 1.75] : [1, 1.15]}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        // ACES filmic tone mapping is applied by OutputPass (last in the
        // chain) when post-processing runs; standalone card renders use it
        // directly on the renderer.
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
      }}
      onCreated={(state) => {
        onReady?.();
        if (onContextLost) {
          state.gl.domElement.addEventListener("webglcontextlost", onContextLost, { once: true });
        }
      }}
    >
      <ambientLight intensity={0.35} color="#f7eee4" />
      {/* Single warm sun at ~14° elevation: long, soft shadows. */}
      <directionalLight
        position={SUN_POSITION}
        intensity={6}
        color="#ffd9ae"
        castShadow
        shadow-mapSize={[high ? 2048 : 1024, high ? 2048 : 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={6}
        shadow-camera-left={-5.5}
        shadow-camera-right={5.5}
        shadow-camera-top={5.5}
        shadow-camera-bottom={-5.5}
        shadow-camera-near={1}
        shadow-camera-far={25}
      />
      {mode !== "card" && <fog attach="fog" args={["#2e2117", 13, 30]} />}

      <Suspense fallback={null}>
        <StudioEnvironment />
        {mode !== "card" && <FogBackdrop />}
        {mode !== "card" && <LightShaft intensity={mode === "hero" ? 0.1 : 0.07} />}
        <Rig
          mode={mode}
          reduceMotion={reduceMotion}
          interaction={interaction}
          scrollProgress={scrollProgress}
          yawOffset={yaw}
        >
          <LeatherBag color={color} detail={mode} variant={variant} materialKind={materialKind} />
        </Rig>
        <Plinth high={high} reflective={cinematic} />
        <ContactShadows
          position={[0, -1.318, 0]}
          scale={8.8}
          opacity={0.62}
          blur={high ? 2.5 : 1.8}
          far={3.2}
          resolution={high ? 512 : 256}
          color="#120b07"
          frames={1}
        />
      </Suspense>
      {cinematic && <Effects />}
    </Canvas>
  );
}

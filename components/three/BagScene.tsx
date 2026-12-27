"use client";

import { Suspense, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, PerspectiveCamera } from "@react-three/drei";
import { LeatherBag } from "@/components/three/LeatherBag";

export type Interaction = { yaw: number; pitch: number };

type BagSceneProps = {
  color: string;
  mode: "hero" | "product";
  quality: "high" | "low";
  reduceMotion: boolean;
  interaction: React.MutableRefObject<Interaction>;
  scrollProgress: React.MutableRefObject<number>;
  frameloop?: "always" | "demand";
  onReady?: () => void;
  onContextLost?: () => void;
};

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

function Plinth({ high }: { high: boolean }) {
  return (
    <group position={[0, -1.51, 0]}>
      <mesh receiveShadow castShadow>
        <cylinderGeometry args={[2.48, 2.55, 0.36, high ? 72 : 40]} />
        <meshStandardMaterial color="#2c221b" roughness={0.58} metalness={0.08} envMapIntensity={0.55} />
      </mesh>
      <mesh position={[0, 0.181, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.46, 0.011, 8, high ? 96 : 48]} />
        <meshStandardMaterial color="#b9936c" roughness={0.3} metalness={0.92} envMapIntensity={1.2} />
      </mesh>
    </group>
  );
}

function Rig({
  mode,
  reduceMotion,
  interaction,
  scrollProgress,
  children,
}: Pick<BagSceneProps, "mode" | "reduceMotion" | "interaction" | "scrollProgress"> & {
  children: React.ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  const camera = useRef<THREE.PerspectiveCamera>(null);
  const clock = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    clock.current += dt;
    const scroll = mode === "hero" ? Math.min(1, Math.max(0, scrollProgress.current)) : 0;
    const idle = reduceMotion ? 0 : Math.sin(clock.current * 0.45) * 0.055;
    const baseYaw = mode === "hero" ? -0.44 + scroll * 0.52 : -0.36;
    const basePitch = mode === "hero" ? 0.04 + scroll * 0.1 : 0.02;

    if (group.current) {
      const targetYaw = baseYaw + interaction.current.yaw + idle;
      const targetPitch = basePitch + interaction.current.pitch;
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetYaw, 3.4, dt);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetPitch, 3.4, dt);
      const floatY = reduceMotion ? 0 : Math.sin(clock.current * 0.85) * 0.035;
      group.current.position.y = THREE.MathUtils.damp(group.current.position.y, floatY, 3, dt);
    }

    if (camera.current) {
      const targetX = mode === "hero" ? 3.9 - scroll * 2.2 : 2.8;
      const targetY = mode === "hero" ? 2.0 + scroll * 1.15 : 1.55;
      const targetZ = mode === "hero" ? 8.6 - scroll * 0.7 : 8.2;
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
        position={mode === "hero" ? [3.9, 2.0, 8.6] : [2.8, 1.55, 8.2]}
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
  frameloop = "always",
  onReady,
  onContextLost,
}: BagSceneProps) {
  const high = quality === "high";
  return (
    <Canvas
      frameloop={frameloop}
      shadows={high}
      dpr={high ? [1, 1.75] : [1, 1.15]}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.45,
      }}
      onCreated={(state) => {
        onReady?.();
        if (onContextLost) {
          state.gl.domElement.addEventListener("webglcontextlost", onContextLost, { once: true });
        }
      }}
    >
      <ambientLight intensity={0.9} color="#f7eee4" />
      <directionalLight
        position={[5, 8, 5]}
        intensity={4.8}
        color="#fff4e6"
        castShadow={high}
        shadow-mapSize={[high ? 2048 : 1024, high ? 2048 : 1024]}
        shadow-bias={-0.0005}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={1}
        shadow-camera-far={20}
      />
      <directionalLight position={[-5, 3, -4]} intensity={2.6} color="#e0b88a" />
      <directionalLight position={[-2, 2.5, 7]} intensity={2.4} color="#fff1de" />
      <pointLight position={[0, 4, -3]} intensity={3.2} color="#f2cfa8" distance={14} />
      <pointLight position={[1.5, 1.2, 5]} intensity={1.8} color="#fff3e4" distance={12} />
      <spotLight
        position={[2.5, 6.5, 6]}
        angle={0.6}
        penumbra={0.9}
        intensity={52}
        color="#ffecd8"
        distance={18}
        decay={2}
      />

      <Suspense fallback={null}>
        <StudioEnvironment />
        <Rig
          mode={mode}
          reduceMotion={reduceMotion}
          interaction={interaction}
          scrollProgress={scrollProgress}
        >
          <LeatherBag color={color} detail={mode} />
        </Rig>
        <Plinth high={high} />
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
    </Canvas>
  );
}

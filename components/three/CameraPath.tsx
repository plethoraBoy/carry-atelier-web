"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import type { Interaction } from "@/components/three/BagScene";

type CameraPathProps = {
  /** Unified scroll progress (0–1), written by one Motion subscription. */
  progressRef: React.MutableRefObject<number>;
  interaction: React.MutableRefObject<Interaction>;
  reduceMotion: boolean;
  children: React.ReactNode;
};

// Camera journey: hook → material close-up → specs wide shot.
const CAM_POINTS = [
  new THREE.Vector3(4.2, 2.1, 8.8),
  new THREE.Vector3(3.4, 1.9, 7.6),
  new THREE.Vector3(1.35, 1.55, 4.3),
  new THREE.Vector3(0.7, 1.75, 3.1),
  new THREE.Vector3(1.8, 1.7, 5.2),
  new THREE.Vector3(3.6, 2.0, 8.6),
];
const LOOK_POINTS = [
  new THREE.Vector3(0, 0.45, 0),
  new THREE.Vector3(0, 0.5, 0),
  new THREE.Vector3(0.15, 0.95, 0.4),
  new THREE.Vector3(0.1, 1.1, 0.45),
  new THREE.Vector3(0, 0.7, 0.2),
  new THREE.Vector3(0, 0.45, 0),
];

// Bag yaw keyframes across the journey (slow turntable, front-facing at close-up).
const YAW_KEYS: Array<[number, number]> = [
  [0, -0.5],
  [0.32, -0.38],
  [0.5, -0.08],
  [0.68, 0.18],
  [1, 0.5],
];

function yawAt(p: number): number {
  for (let i = 0; i < YAW_KEYS.length - 1; i++) {
    const [p0, y0] = YAW_KEYS[i];
    const [p1, y1] = YAW_KEYS[i + 1];
    if (p >= p0 && p <= p1) {
      const t = (p - p0) / Math.max(1e-5, p1 - p0);
      const s = t * t * (3 - 2 * t);
      return y0 + (y1 - y0) * s;
    }
  }
  return YAW_KEYS[YAW_KEYS.length - 1][1];
}

function quantize(p: number): number {
  // Reduced motion: settle at each chapter's resting frame instead of travelling.
  if (p < 0.32) return 0.14;
  if (p < 0.68) return 0.5;
  return 0.86;
}

export function CameraPath({ progressRef, interaction, reduceMotion, children }: CameraPathProps) {
  const group = useRef<THREE.Group>(null);
  const camera = useRef<THREE.PerspectiveCamera>(null);
  const clock = useRef(0);
  const lookTarget = useRef(new THREE.Vector3(0, 0.45, 0));

  const { camCurve, lookCurve } = useMemo(() => {
    return {
      camCurve: new THREE.CatmullRomCurve3(CAM_POINTS, false, "centripetal"),
      lookCurve: new THREE.CatmullRomCurve3(LOOK_POINTS, false, "centripetal"),
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    clock.current += dt;
    const raw = Math.min(1, Math.max(0, progressRef.current));
    const p = reduceMotion ? quantize(raw) : raw;

    // Pull the camera back on portrait/tablet viewports so framing holds.
    const aspect = state.size.width / Math.max(1, state.size.height);
    const distScale = aspect < 0.9 ? 1.45 : aspect < 1.3 ? 1.18 : 1;

    const pos = camCurve.getPoint(p);
    const look = lookCurve.getPoint(p);
    if (distScale !== 1) {
      pos.x = look.x + (pos.x - look.x) * distScale;
      pos.z = look.z + (pos.z - look.z) * distScale;
      pos.y = look.y + (pos.y - look.y) * Math.sqrt(distScale);
    }

    if (camera.current) {
      const lambda = reduceMotion ? 8 : 4.5;
      camera.current.position.x = THREE.MathUtils.damp(camera.current.position.x, pos.x, lambda, dt);
      camera.current.position.y = THREE.MathUtils.damp(camera.current.position.y, pos.y, lambda, dt);
      camera.current.position.z = THREE.MathUtils.damp(camera.current.position.z, pos.z, lambda, dt);
      lookTarget.current.x = THREE.MathUtils.damp(lookTarget.current.x, look.x, lambda, dt);
      lookTarget.current.y = THREE.MathUtils.damp(lookTarget.current.y, look.y, lambda, dt);
      lookTarget.current.z = THREE.MathUtils.damp(lookTarget.current.z, look.z, lambda, dt);
      camera.current.lookAt(lookTarget.current);
    }

    if (group.current) {
      // Pointer parallax lives in the hook chapter only and fades with travel.
      const pointerWeight = Math.min(1, Math.max(0, 1 - p / 0.32));
      const idle = reduceMotion ? 0 : Math.sin(clock.current * 0.45) * 0.035 * pointerWeight;
      const targetYaw = yawAt(p) + interaction.current.yaw * pointerWeight + idle;
      const targetPitch = 0.04 + interaction.current.pitch * pointerWeight;
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetYaw, 4, dt);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetPitch, 4, dt);
      const floatY = reduceMotion ? 0 : Math.sin(clock.current * 0.85) * 0.03 * pointerWeight;
      group.current.position.y = THREE.MathUtils.damp(group.current.position.y, floatY, 3, dt);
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
        position={[4.2, 2.1, 8.8]}
      />
      <group ref={group} scale={1.08}>{children}</group>
    </>
  );
}

"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

type AmbientShaderProps = {
  /** Optional scroll progress (0–1) that slowly shifts the atmosphere. */
  progressRef?: React.MutableRefObject<number>;
  reduceMotion?: boolean;
};

/**
 * Lightweight custom GLSL studio backdrop, rendered inside the existing
 * bag renderer (no extra WebGL context): espresso gradient with height-fog
 * band, slow organic ripples, restrained pointer parallax, warm sun glow
 * and low-contrast film grain. Time freezes for prefers-reduced-motion
 * and while the document is hidden.
 */
export function AmbientShader({ progressRef, reduceMotion = false }: AmbientShaderProps) {
  const mesh = useRef<THREE.Mesh>(null);
  const time = useRef(0);
  const paused = useRef(false);
  const pointerSmooth = useRef(new THREE.Vector2(0, 0));
  const scrollSmooth = useRef(0);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uScroll: { value: 0 },
          uResolution: { value: new THREE.Vector2(1, 1) },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vWorld;
          void main() {
            vUv = uv;
            vec4 world = modelMatrix * vec4(position, 1.0);
            vWorld = world.xyz;
            gl_Position = projectionMatrix * viewMatrix * world;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec2 uPointer;
          uniform float uScroll;
          uniform vec2 uResolution;
          varying vec2 vUv;
          varying vec3 vWorld;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }

          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
              mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }

          float fbm(vec2 p) {
            float v = 0.0;
            float a = 0.5;
            for (int i = 0; i < 3; i++) {
              v += a * noise(p);
              p = p * 2.03 + vec2(17.3, 9.1);
              a *= 0.5;
            }
            return v;
          }

          void main() {
            // Restrained pointer parallax: sample the atmosphere slightly off.
            vec2 uv = vUv + uPointer * 0.018;

            // Warm espresso studio gradient with a height-fog horizon band.
            float h = clamp((vWorld.y + 2.0 + uScroll * 1.5) / 13.0, 0.0, 1.0);
            vec3 top = vec3(0.055, 0.038, 0.024);
            vec3 horizon = vec3(0.36, 0.25, 0.165);
            vec3 ground = vec3(0.135, 0.09, 0.055);
            vec3 col = mix(ground, horizon, smoothstep(0.0, 0.42, h));
            col = mix(col, top, smoothstep(0.42, 1.0, h));
            float fogBand = exp(-max(vWorld.y + 1.4, 0.0) * 0.5);
            col = mix(col, horizon * 1.18, fogBand * 0.4);

            // Slow organic ripples drifting through the atmosphere.
            vec2 drift = vec2(
              sin(uTime * 0.05 + uv.y * 5.0) * 0.12,
              cos(uTime * 0.04 + uv.x * 4.0) * 0.12
            );
            float ripples = fbm(uv * vec2(3.0, 2.2) + drift + uScroll * vec2(0.0, 0.6));
            col += (ripples - 0.5) * 0.055;

            // Soft warm glow toward the low sun, upper right.
            vec2 sunUv = vec2(0.8 + uPointer.x * 0.02, 0.82 - uScroll * 0.12);
            float glow = pow(clamp(1.0 - distance(uv * vec2(1.6, 1.0), sunUv * vec2(1.6, 1.0)) * 0.85, 0.0, 1.0), 2.4);
            col += vec3(1.0, 0.7, 0.4) * glow * 0.16;

            // Vignette keeps the edges quiet.
            float vig = smoothstep(1.25, 0.45, distance(vUv, vec2(0.5, 0.55)));
            col *= mix(0.82, 1.0, vig);

            // Low-contrast film grain (frozen when reduced motion).
            float grainPhase = floor(uTime * 24.0) * 0.37;
            float grain = hash(vUv * uResolution * 0.6 + vec2(grainPhase, grainPhase * 1.7));
            col += (grain - 0.5) * 0.028;

            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    []
  );

  useEffect(() => {
    const onVisibility = () => {
      paused.current = document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      material.dispose();
    };
  }, [material]);

  const materialRef = useRef(material);

  useFrame((state, delta) => {
    const m = materialRef.current;
    if (!m) return;
    const uniforms = m.uniforms;
    uniforms.uResolution.value.set(state.size.width, state.size.height);
    if (paused.current) return;

    const dt = Math.min(delta, 0.05);
    if (!reduceMotion) time.current += dt;
    uniforms.uTime.value = time.current;

    // Smoothed pointer parallax (state.pointer is the canvas NDC pointer).
    const target = reduceMotion ? new THREE.Vector2(0, 0) : state.pointer;
    pointerSmooth.current.x = THREE.MathUtils.damp(pointerSmooth.current.x, target.x, 3, dt);
    pointerSmooth.current.y = THREE.MathUtils.damp(pointerSmooth.current.y, target.y, 3, dt);
    (uniforms.uPointer.value as THREE.Vector2).copy(pointerSmooth.current);

    const scrollTarget = progressRef?.current ?? 0;
    scrollSmooth.current = THREE.MathUtils.damp(scrollSmooth.current, scrollTarget, 5, dt);
    uniforms.uScroll.value = scrollSmooth.current;
  });

  return (
    <mesh ref={mesh} position={[0, 2, -9]} material={material} renderOrder={-1}>
      <planeGeometry args={[48, 26]} />
    </mesh>
  );
}

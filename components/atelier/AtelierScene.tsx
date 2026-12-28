"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LeatherBag } from "@/components/three/LeatherBag";

export const STATION_VIEWS = [
  { pos: [6.8, 4.4, 7.8] as const, look: [0, 1, -1.2] as const, focus: [-4.6, 1.0, -1.4] as const },
  { pos: [-1.2, 2.1, 2.6] as const, look: [-4.4, 1.1, -1.2] as const, focus: [-2.6, 1.02, -2.0] as const },
  { pos: [-1.4, 2.4, 0.8] as const, look: [-1.6, 0.95, -2.3] as const, focus: [3.9, 1.05, -1.6] as const },
  { pos: [5.2, 2.0, 1.6] as const, look: [3.9, 1.05, -1.6] as const, focus: [0.2, 1.08, -2.5] as const },
  { pos: [1.6, 1.9, 0.2] as const, look: [0.4, 1.1, -2.5] as const, focus: [0.2, 1.08, -2.5] as const },
];
// Index 0 = overview, 1..4 = stations. Focus points sit on the relevant bench.
const FOCUS_POINTS: Array<[number, number, number]> = [
  [-4.6, 1.0, -1.4],
  [-2.4, 1.02, -2.3],
  [3.9, 1.05, -1.6],
  [0.2, 1.08, -2.5],
];

function CameraRig({ activeIndex }: { activeIndex: number }) {
  const look = useRef(new THREE.Vector3(0, 1, -1.2));
  useFrame((state, delta) => {
    const view = STATION_VIEWS[activeIndex + 1];
    const dt = Math.min(delta, 0.05);
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, view.pos[0], 2.2, dt);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, view.pos[1], 2.2, dt);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, view.pos[2], 2.2, dt);
    look.current.x = THREE.MathUtils.damp(look.current.x, view.look[0], 2.2, dt);
    look.current.y = THREE.MathUtils.damp(look.current.y, view.look[1], 2.2, dt);
    look.current.z = THREE.MathUtils.damp(look.current.z, view.look[2], 2.2, dt);
    state.camera.lookAt(look.current);
  });
  return null;
}

function HighlightRing({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (mat.current) mat.current.emissiveIntensity = 0.9 + Math.sin(t * 2) * 0.35;
    if (ref.current) {
      const s = 1 + Math.sin(t * 2) * 0.06;
      ref.current.scale.set(s, s, s);
    }
  });
  return (
    <mesh ref={ref} position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.62, 0.022, 8, 48]} />
      <meshStandardMaterial ref={mat} color="#b9936c" emissive="#c9a574" emissiveIntensity={1} roughness={0.4} metalness={0.6} />
    </mesh>
  );
}

function HotspotMarker({
  position,
  label,
  onSelect,
}: {
  position: [number, number, number];
  label: string;
  onSelect: () => void;
}) {
  return (
    <group position={position}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
      >
        <sphereGeometry args={[0.075, 16, 12]} />
        <meshStandardMaterial color="#f5f0e8" emissive="#e8c499" emissiveIntensity={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, -0.02]}>
        <torusGeometry args={[0.17, 0.016, 8, 32]} />
        <meshStandardMaterial color="#b9936c" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.09, 0]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#b9936c" metalness={0.7} roughness={0.35} />
      </mesh>
      <group name={label} />
    </group>
  );
}

function Bench({
  position,
  size,
  rotationY = 0,
}: {
  position: [number, number, number];
  size: [number, number];
  rotationY?: number;
}) {
  const [w, d] = size;
  const legH = 0.9;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, legH + 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, 0.1, d]} />
        <meshStandardMaterial color="#6b4a2f" roughness={0.8} />
      </mesh>
      {(
        [
          [-w / 2 + 0.12, -d / 2 + 0.12],
          [w / 2 - 0.12, -d / 2 + 0.12],
          [-w / 2 + 0.12, d / 2 - 0.12],
          [w / 2 - 0.12, d / 2 - 0.12],
        ] as const
      ).map(([x, z], i) => (
        <mesh key={i} position={[x, legH / 2, z]} castShadow>
          <boxGeometry args={[0.09, legH, 0.09]} />
          <meshStandardMaterial color="#4c3520" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <boxGeometry args={[w - 0.3, 0.05, d - 0.3]} />
        <meshStandardMaterial color="#5d3f27" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Spool({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[0.075, 0.075, 0.16, 20]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.095, 0.095, 0.025, 20]} />
        <meshStandardMaterial color="#8a6a4b" roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.095, 0.095, 0.025, 20]} />
        <meshStandardMaterial color="#8a6a4b" roughness={0.8} />
      </mesh>
    </group>
  );
}

function Workshop({ activeIndex, onSelectStation }: { activeIndex: number; onSelectStation: (i: number) => void }) {
  const [grain] = useTexture(["/textures/leather-grain.webp"]);
  const floorMaps = useMemo(() => {
    const g = grain.clone();
    g.wrapS = THREE.RepeatWrapping;
    g.wrapT = THREE.RepeatWrapping;
    g.repeat.set(6, 4);
    g.needsUpdate = true;
    return g;
  }, [grain]);
  useEffect(() => {
    return () => floorMaps.dispose();
  }, [floorMaps]);

  const panelGeos = useMemo(
    () => [
      new RoundedBoxGeometry(1.5, 0.035, 1.0, 2, 0.012),
      new RoundedBoxGeometry(1.5, 0.035, 1.0, 2, 0.012),
      new RoundedBoxGeometry(1.3, 0.035, 0.9, 2, 0.012),
    ],
    []
  );
  useEffect(() => {
    return () => panelGeos.forEach((g) => g.dispose());
  }, [panelGeos]);

  return (
    <group>
      {/* Floor + walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 12]} />
        <meshStandardMaterial color="#77685a" roughness={0.92} map={floorMaps} />
      </mesh>
      <mesh position={[0, 2.5, -4.5]} receiveShadow>
        <planeGeometry args={[16, 5]} />
        <meshStandardMaterial color="#ddd3c4" roughness={0.95} />
      </mesh>
      <mesh position={[-7, 2.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[12, 5]} />
        <meshStandardMaterial color="#d5c8b4" roughness={0.95} />
      </mesh>

      {/* Window with daylight glow (back wall, right) */}
      <group position={[3.9, 2.9, -4.44]}>
        <mesh>
          <planeGeometry args={[3.4, 2.3]} />
          <meshStandardMaterial color="#fff3dd" emissive="#ffedc9" emissiveIntensity={1.1} roughness={0.4} />
        </mesh>
        {[
          [0, 1.18, 3.6, 0.1],
          [0, -1.18, 3.6, 0.1],
          [-1.75, 0, 0.1, 2.46],
          [1.75, 0, 0.1, 2.46],
          [0, 0, 0.07, 2.3],
          [-0.85, 0, 0.07, 2.3],
          [0.85, 0, 0.07, 2.3],
          [0, 0, 3.4, 0.07],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.03]}>
            <boxGeometry args={[w, h, 0.06]} />
            <meshStandardMaterial color="#4c3520" roughness={0.8} />
          </mesh>
        ))}
      </group>

      {/* Main workbench, cutting table, stitching desk */}
      <Bench position={[0, 0, -2.6]} size={[4.8, 1.5]} />
      <Bench position={[-4.4, 0, -0.6]} size={[2.7, 1.6]} rotationY={0.32} />
      <Bench position={[3.9, 0, -1.6]} size={[2.2, 1.1]} />

      {/* Leather panels on the cutting table */}
      {(
        [
          ["#7e4e2e", -4.5, 1.04, -0.7, 0.3],
          ["#484e38", -4.35, 1.08, -0.55, 0.55],
          ["#602a26", -4.6, 1.12, -0.45, 0.12],
        ] as const
      ).map(([c, x, y, z, r], i) => (
        <mesh key={i} geometry={panelGeos[i]} position={[x, y, z]} rotation={[0, r, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={c} roughness={0.85} />
        </mesh>
      ))}

      {/* Hide samples leaning by the left wall */}
      {(
        [
          ["#7e4e2e", -6.35, -2.4],
          ["#484e38", -6.4, -1.5],
          ["#b09e88", -6.3, -0.6],
        ] as const
      ).map(([c, x, z], i) => (
        <mesh key={i} position={[x, 0.78, z]} rotation={[-0.14, Math.PI / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 1.55, 0.04]} />
          <meshStandardMaterial color={c} roughness={0.9} />
        </mesh>
      ))}

      {/* Shelf with finished bags (back wall) */}
      <mesh position={[-2.7, 2.3, -4.12]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.09, 0.55]} />
        <meshStandardMaterial color="#5d3f27" roughness={0.85} />
      </mesh>
      <group position={[-4.1, 2.35 + 0.52, -4.05]} scale={0.42}>
        <LeatherBag color="#36628a" detail="card" variant="tote" materialKind="leather" />
      </group>
      <group position={[-2.8, 2.35 + 0.52, -4.08]} scale={0.42}>
        <LeatherBag color="#b09e88" detail="card" variant="mini" materialKind="leather" />
      </group>
      <group position={[-1.6, 2.35 + 0.62, -4.05]} scale={0.5}>
        <LeatherBag color="#2c2622" detail="card" variant="woven" materialKind="weave" />
      </group>

      {/* Finished woven bag on the workbench */}
      <group position={[-0.9, 1.05 + 0.62, -2.6]} rotation={[0, 0.45, 0]} scale={0.5}>
        <LeatherBag color="#2c2622" detail="card" variant="woven" materialKind="weave" />
      </group>

      {/* Tools on the bench: mallet, brass ruler, awl */}
      <group position={[0.75, 1.12, -2.35]} rotation={[0, -0.5, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.035, 0.045, 0.55, 12]} />
          <meshStandardMaterial color="#8a6a4b" roughness={0.8} />
        </mesh>
        <mesh position={[0.32, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.11, 0.22, 16]} />
          <meshStandardMaterial color="#5d3f27" roughness={0.85} />
        </mesh>
      </group>
      <mesh position={[1.35, 1.06, -2.8]} rotation={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[1.0, 0.018, 0.1]} />
        <meshStandardMaterial color="#c9a574" metalness={0.9} roughness={0.35} />
      </mesh>
      <group position={[1.15, 1.1, -2.15]} rotation={[0, 0.9, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2.4]}>
          <cylinderGeometry args={[0.012, 0.03, 0.3, 10]} />
          <meshStandardMaterial color="#3a3a3a" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh position={[0.1, 0.06, 0]} rotation={[0, 0, Math.PI / 2.4]}>
          <cylinderGeometry args={[0.045, 0.045, 0.14, 12]} />
          <meshStandardMaterial color="#8a6a4b" roughness={0.8} />
        </mesh>
      </group>

      {/* Thread spools at the stitching desk + bench */}
      <Spool position={[3.35, 1.15, -1.35]} color="#2c2622" />
      <Spool position={[3.6, 1.15, -1.85]} color="#36628a" />
      <Spool position={[4.45, 1.15, -1.45]} color="#b09e88" />
      <Spool position={[0.15, 1.15, -2.95]} color="#602a26" />

      {/* Stitching lamp */}
      <group position={[4.5, 1.05, -1.95]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.9, 10]} />
          <meshStandardMaterial color="#3a3a3a" metalness={0.6} roughness={0.5} />
        </mesh>
        <mesh position={[-0.15, 0.95, 0.1]} rotation={[0.5, 0, 0.6]}>
          <coneGeometry args={[0.22, 0.24, 24, 1, true]} />
          <meshStandardMaterial color="#b9936c" metalness={0.7} roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-0.2, 0.88, 0.14]}>
          <sphereGeometry args={[0.055, 12, 10]} />
          <meshStandardMaterial color="#fff3dd" emissive="#ffe9c4" emissiveIntensity={2.2} />
        </mesh>
        <pointLight position={[-0.2, 0.85, 0.15]} intensity={5} distance={5} decay={2} color="#ffe3bb" />
      </group>

      {/* Pendant lights over the bench */}
      {[-1.6, 1.6].map((x) => (
        <group key={x} position={[x, 0, -2.6]}>
          <mesh position={[0, 4.2, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 1.8, 8]} />
            <meshStandardMaterial color="#3a3a3a" />
          </mesh>
          <mesh position={[0, 3.25, 0]}>
            <coneGeometry args={[0.42, 0.4, 24, 1, true]} />
            <meshStandardMaterial color="#4c3520" roughness={0.6} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 3.12, 0]}>
            <sphereGeometry args={[0.07, 12, 10]} />
            <meshStandardMaterial color="#fff3dd" emissive="#ffe9c4" emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}

      {/* Stool at the cutting table */}
      <group position={[-3.4, 0, 0.9]}>
        <mesh position={[0, 0.62, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.06, 24]} />
          <meshStandardMaterial color="#6b4a2f" roughness={0.8} />
        </mesh>
        {[
          [-0.2, -0.2],
          [0.2, -0.2],
          [-0.2, 0.2],
          [0.2, 0.2],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.3, z]}>
            <cylinderGeometry args={[0.03, 0.03, 0.6, 10]} />
            <meshStandardMaterial color="#4c3520" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Station hotspot markers + active highlight */}
      {FOCUS_POINTS.map((focus, i) => (
        <HotspotMarker
          key={i}
          position={[focus[0], focus[1] + 1.15, focus[2]]}
          label={`Station ${i + 1}`}
          onSelect={() => onSelectStation(i)}
        />
      ))}
      {activeIndex >= 0 && <HighlightRing position={[FOCUS_POINTS[activeIndex][0], FOCUS_POINTS[activeIndex][1] + 0.03, FOCUS_POINTS[activeIndex][2]]} />}
    </group>
  );
}

export function AtelierScene({
  activeIndex = -1,
  onSelectStation,
}: {
  activeIndex?: number;
  onSelectStation: (index: number) => void;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ position: [6.8, 4.4, 7.8], fov: 42, near: 0.1, far: 60 }}
    >
      <color attach="background" args={["#241a12"]} />
      <ambientLight intensity={0.5} color="#f3e9dc" />
      <hemisphereLight args={["#fff4e0", "#4a3826", 0.5]} />
      <directionalLight
        position={[4.5, 5, 0.5]}
        intensity={3.2}
        color="#ffe7c4"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
      />
      <CameraRig activeIndex={activeIndex} />
      <Suspense fallback={null}>
        <Workshop activeIndex={activeIndex} onSelectStation={onSelectStation} />
      </Suspense>
    </Canvas>
  );
}

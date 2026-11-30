"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import type { Mesh, PointLight } from "three";

export type OrbitPlanet = { slug: string; title: string; color: string };

function PointerLight() {
  const light = useRef<PointLight>(null);
  useFrame(({ pointer }) => {
    if (!light.current) return;
    light.current.position.x = pointer.x * 4.2;
    light.current.position.y = 1.2 + pointer.y * 1.6;
  });
  return <pointLight ref={light} intensity={24} distance={14} color="#f6f1e6" />;
}

function GlassPlanet({ planet, index, total, onOpen }: { planet: OrbitPlanet; index: number; total: number; onOpen: (slug: string) => void }) {
  const mesh = useRef<Mesh>(null);
  const angle = (index / total) * Math.PI * 2;
  const radius = total > 1 ? 2.35 : 0;
  useFrame((_, delta) => {
    if (mesh.current) mesh.current.rotation.y += delta * 0.25;
  });
  return (
    <Float speed={1.1} floatIntensity={0.28} rotationIntensity={0.12}>
      <mesh
        ref={mesh}
        position={[Math.cos(angle) * radius, Math.sin(angle * 2) * 0.18, Math.sin(angle) * radius]}
        onClick={(event) => {
          event.stopPropagation();
          onOpen(planet.slug);
        }}
      >
        <sphereGeometry args={[total > 1 ? 0.46 : 0.9, 48, 48]} />
        <meshPhysicalMaterial
          color={planet.color}
          roughness={0.16}
          metalness={0.04}
          transmission={0.62}
          thickness={0.45}
          clearcoat={1}
          clearcoatRoughness={0.12}
          emissive={planet.color}
          emissiveIntensity={0.22}
          transparent
        />
      </mesh>
    </Float>
  );
}

function Companion() {
  const mesh = useRef<Mesh>(null);
  useFrame((_, delta) => {
    if (mesh.current) mesh.current.rotation.y += delta * 0.35;
  });
  return (
    <mesh ref={mesh} position={[0, 0.15, 0]}>
      <icosahedronGeometry args={[0.34, 0]} />
      <meshPhysicalMaterial color="#f4efe6" roughness={0.08} metalness={0.05} transmission={0.78} thickness={0.5} clearcoat={1} emissive="#d7e4ff" emissiveIntensity={0.35} transparent />
    </mesh>
  );
}

export default function OrbitScene({ planets, onOpen }: { planets: OrbitPlanet[]; onOpen: (slug: string) => void }) {
  const items = useMemo(() => planets, [planets]);
  return (
    <Canvas camera={{ position: [0, 2.2, items.length > 1 ? 6.4 : 3.4], fov: 42 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
      <color attach="background" args={["#07080d"]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 4, 2]} intensity={1.4} color="#fff6e8" />
      <PointerLight />
      {items.length > 1 && <Companion />}
      {items.map((planet, index) => (
        <GlassPlanet key={planet.slug} planet={planet} index={index} total={items.length} onOpen={onOpen} />
      ))}
      <OrbitControls enablePan={false} minDistance={3} maxDistance={9} autoRotate={items.length > 1} autoRotateSpeed={0.35} />
      <EffectComposer>
        <Bloom intensity={0.32} luminanceThreshold={0.18} mipmapBlur />
      </EffectComposer>
    </Canvas>
  );
}

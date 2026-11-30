"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { OrbitPlanet } from "@/components/learner/orbit-scene";

const OrbitScene = dynamic(() => import("@/components/learner/orbit-scene"), {
  ssr: false,
  loading: () => <div className="orbit-stage" aria-hidden="true" />,
});

function GlassRing({ planets, onOpen }: { planets: OrbitPlanet[]; onOpen: (slug: string) => void }) {
  return (
    <div className="glass-ring" aria-label="Worlds">
      {planets.map((planet) => (
        <button key={planet.slug} type="button" className="glass-disc" style={{ background: planet.color }} onClick={() => onOpen(planet.slug)}>
          <span>{planet.title}</span>
        </button>
      ))}
    </div>
  );
}

class WebGLBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export function OrbitView({ planets, calm, hrefFor }: { planets: OrbitPlanet[]; calm: boolean; hrefFor: (slug: string) => string }) {
  const router = useRouter();
  const open = (slug: string) => router.push(hrefFor(slug));
  const fallback = <GlassRing planets={planets} onOpen={open} />;
  if (calm) return fallback;
  return (
    <WebGLBoundary fallback={fallback}>
      <div className="orbit-stage">
        <OrbitScene planets={planets} onOpen={open} />
      </div>
    </WebGLBoundary>
  );
}

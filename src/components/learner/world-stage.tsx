"use client";

import { useReducedMotion } from "framer-motion";
import { OrbitView } from "@/components/learner/orbit-view";

export function WorldStage({ slug, title, color }: { slug: string; title: string; color: string }) {
  const reduce = useReducedMotion();
  return <OrbitView planets={[{ slug, title, color }]} calm={Boolean(reduce)} hrefFor={() => `/learner/activities`} />;
}

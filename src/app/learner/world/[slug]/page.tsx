import Link from "next/link";
import { notFound } from "next/navigation";
import { getActivity } from "@/lib/activities";
import { getWorld } from "@/lib/worlds";
import { planetTones } from "@/lib/planet-tones";
import { WorldStage } from "@/components/learner/world-stage";

export const instant = false;

export default async function WorldPage({ params }: PageProps<"/learner/world/[slug]">) {
  const { slug } = await params;
  const world = getWorld(slug);
  if (!world || world.id === "tide") notFound();
  return (
    <section>
      <p className="ks-kicker">{world.domain}</p>
      <h1 className="ks-display" style={{ fontSize: "clamp(2.8rem, 6vw, 4.8rem)" }}>{world.title}</h1>
      <p>{world.summary}</p>
      <WorldStage slug={world.slug} title={world.title} color={planetTones[world.id] ?? "#d7e4ff"} />
      <div className="ks-log">
        {world.activityKeys.map((key) => {
          const activity = getActivity(key);
          return (
            <article key={key}>
              <span className="ks-index">Go</span>
              <div><strong>{activity?.title ?? key}</strong><p>{activity?.objective}</p></div>
              <Link href={`/learner/activities/${key}`}>Play</Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}

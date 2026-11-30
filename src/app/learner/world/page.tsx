import Link from "next/link";
import { worlds } from "@/lib/worlds";

export const instant = false;

export default function WorldsPage() {
  return (
    <section>
      <h1 className="ks-display" style={{ fontSize: "3.4rem" }}>Seven worlds</h1>
      <div className="ks-worlds">
        {worlds.map((world) => (
          <Link key={world.slug} className="ks-world" data-world={world.id} href={`/learner/world/${world.slug}`}>
            <span className="ks-kicker">{world.domain}</span>
            <strong>{world.title}</strong>
            <span>{world.summary}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

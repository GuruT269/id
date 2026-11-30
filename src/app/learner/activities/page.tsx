import Link from "next/link";
import { activities } from "@/lib/activities";

export const instant = false;

export default function ActivitiesPage() {
  return (
    <section>
      <h1 className="ks-display" style={{ fontSize: "3.2rem" }}>All activities</h1>
      <div className="ks-log">
        {activities.map((activity) => (
          <article key={activity.key}>
            <span className="ks-index">{activity.difficulty}</span>
            <div><strong>{activity.title}</strong><p>{activity.objective}</p></div>
            <Link href={`/learner/activities/${activity.key}`}>Play</Link>
          </article>
        ))}
      </div>
    </section>
  );
}

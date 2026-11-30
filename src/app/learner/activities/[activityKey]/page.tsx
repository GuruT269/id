import { notFound } from "next/navigation";
import { getActivity } from "@/lib/activities";
import { ActivityPlayer } from "@/components/learner/activity-player";

export const instant = false;

export default async function ActivityPage({ params }: PageProps<"/learner/activities/[activityKey]">) {
  const { activityKey } = await params;
  const activity = getActivity(activityKey);
  if (!activity) notFound();
  return <ActivityPlayer activity={activity} />;
}

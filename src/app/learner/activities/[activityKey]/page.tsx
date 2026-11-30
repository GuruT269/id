import { notFound } from 'next/navigation';
import { ActivityRunner } from '@/components/activity-runner';
import { getActivity } from '@/lib/activities';

export const instant = false;

export default async function ActivityPage({ params }: PageProps<'/learner/activities/[activityKey]'>) {
  const { activityKey } = await params;
  const activity = getActivity(activityKey);
  if (!activity) notFound();
  return <ActivityRunner key={activity.key} activity={activity} />;
}

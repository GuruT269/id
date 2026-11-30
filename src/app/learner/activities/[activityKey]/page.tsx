import { ActivityStage } from '@/components/orbit/activity-stage';

export const instant = false;

export default async function ActivityPage({ params }: PageProps<'/learner/activities/[activityKey]'>) {
  const { activityKey } = await params;
  return <ActivityStage activityKey={activityKey} />;
}

import { ActivityRunner } from '@/components/activity-runner';
import { getActivity } from '@/lib/activities';

export default function PictureMatchActivity() {
  const activity = getActivity('picture-match');
  if (!activity) return null;
  return <ActivityRunner activity={activity} />;
}

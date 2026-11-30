import { LearnerRecordDetail } from '@/components/learner-record-detail';
export const instant = false;
export default async function ParentLearnerPage({ params }: PageProps<'/parent/learners/[id]'>) {
  const { id } = await params;
  return <LearnerRecordDetail role="PARENT" learnerId={id} />;
}

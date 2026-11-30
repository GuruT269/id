import { LearnerRecordDetail } from '@/components/learner-record-detail';
export const instant = false;
export default async function TeacherLearnerPage({ params }: PageProps<'/teacher/learners/[id]'>) {
  const { id } = await params;
  return <LearnerRecordDetail role="TEACHER" learnerId={id} />;
}

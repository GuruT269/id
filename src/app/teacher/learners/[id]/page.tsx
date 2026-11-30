import { TeacherApp } from '@/components/studio/teacher-app';

export const instant = false;

export default async function TeacherLearnerPage({ params }: PageProps<'/teacher/learners/[id]'>) {
  const { id } = await params;
  return <TeacherApp section="evidence" focusLearner={id} />;
}

import { LearnerRecord } from "@/components/staff/learner-record";

export const instant = false;

export default async function TeacherLearnerPage({ params }: PageProps<"/teacher/learners/[id]">) {
  const { id } = await params;
  return <LearnerRecord id={id} />;
}

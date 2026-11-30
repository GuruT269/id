import { notFound } from 'next/navigation';
import { RoleSection } from '@/components/role-section';

export const instant = false;

const allowed = ['learners', 'activities', 'assignments', 'analytics', 'observations', 'reports', 'ai-assistant'];
export default async function TeacherSectionPage({ params }: PageProps<'/teacher/[section]'>) {
  const { section } = await params;
  if (!allowed.includes(section)) notFound();
  return <RoleSection role="TEACHER" section={section} />;
}

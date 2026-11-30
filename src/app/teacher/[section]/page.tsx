import { notFound } from 'next/navigation';
import { TeacherApp } from '@/components/studio/teacher-app';

export const instant = false;

const allowed = ['learners', 'evidence', 'roadmaps', 'library', 'studio', 'assignments', 'outcomes', 'recommendations', 'analytics', 'copilot', 'knowledge', 'agents', 'gestures', 'wellbeing', 'planner', 'messages', 'reports', 'notifications', 'settings', 'activities', 'observations', 'ai-assistant'];

export default async function TeacherSectionPage({ params }: PageProps<'/teacher/[section]'>) {
  const { section } = await params;
  if (!allowed.includes(section)) notFound();
  const mapped = section === 'activities' ? 'library' : section === 'observations' ? 'evidence' : section === 'ai-assistant' ? 'copilot' : section;
  return <TeacherApp section={mapped} />;
}

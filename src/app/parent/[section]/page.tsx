import { notFound } from 'next/navigation';
import { ParentApp } from '@/components/studio/parent-app';

export const instant = false;

const allowed = ['learners', 'activities', 'progress', 'messages', 'reports', 'consent', 'settings'];

export default async function ParentSectionPage({ params }: PageProps<'/parent/[section]'>) {
  const { section } = await params;
  if (!allowed.includes(section)) notFound();
  return <ParentApp section={section} />;
}

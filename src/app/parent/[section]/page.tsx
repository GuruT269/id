import { notFound } from 'next/navigation';
import { RoleSection } from '@/components/role-section';

export const instant = false;

const allowed = ['learners', 'activities', 'progress', 'reports', 'communication'];
export default async function ParentSectionPage({ params }: PageProps<'/parent/[section]'>) {
  const { section } = await params;
  if (!allowed.includes(section)) notFound();
  return <RoleSection role="PARENT" section={section} />;
}

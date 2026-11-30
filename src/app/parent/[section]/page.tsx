import { notFound } from "next/navigation";
import { ParentDesk } from "@/components/staff/parent-desk";

export const instant = false;

const allowed = ["milestones", "activities", "progress", "home", "messages", "reports", "consent"];

export default async function ParentSectionPage({ params }: PageProps<"/parent/[section]">) {
  const { section } = await params;
  if (!allowed.includes(section)) notFound();
  return <ParentDesk section={section} />;
}

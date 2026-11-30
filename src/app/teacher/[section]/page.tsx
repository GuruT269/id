import { notFound } from "next/navigation";
import { TeacherDesk } from "@/components/staff/teacher-desk";

export const instant = false;

const allowed = ["learners", "roadmaps", "library", "studio", "assign", "outcomes", "recommendations", "analytics", "copilot", "knowledge", "agents", "gestures", "wellbeing", "planner", "messages", "reports", "notifications", "settings"];

export default async function TeacherSectionPage({ params }: PageProps<"/teacher/[section]">) {
  const { section } = await params;
  if (!allowed.includes(section)) notFound();
  return <TeacherDesk section={section} />;
}

import Link from "next/link";
import { ArrowLeft, Leaf } from "lucide-react";
import { ActivityExperienceProvider } from '@/components/activity-experience';
import "./activities.css";
import "./studio.css";

export const instant = false;

export default function ActivitiesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ActivityExperienceProvider>
    <>
      <header className="act-header">
        <Link href="/learner" className="act-back">
          <ArrowLeft size={19} /> Back to learning space
        </Link>
        <div className="act-brand">
          <Leaf size={18} />
          <strong>SAMANVAYA</strong>
        </div>
      </header>
      <div className="act-container">{children}</div>
    </>
  </ActivityExperienceProvider>;
}

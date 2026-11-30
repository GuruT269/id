import { Suspense } from "react";
import { StaffShell } from "@/components/staff/staff-shell";

export const instant = false;

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<main className="ks-staff"><p className="ks-desk">Opening the observatory…</p></main>}>
      <StaffShell role="teacher">{children}</StaffShell>
    </Suspense>
  );
}

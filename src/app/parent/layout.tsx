import { Suspense } from "react";
import { StaffShell } from "@/components/staff/staff-shell";

export const instant = false;

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<main className="ks-staff parent"><p className="ks-desk">Opening the family desk…</p></main>}>
      <StaffShell role="parent">{children}</StaffShell>
    </Suspense>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthProvider, useAuth } from "@/components/auth-provider";

const teacherLinks = [
  ["dashboard", "Overview"],
  ["learners", "Learners"],
  ["roadmaps", "Roadmaps"],
  ["library", "Library"],
  ["studio", "Studio"],
  ["assign", "Assign"],
  ["outcomes", "Outcomes"],
  ["recommendations", "Recommendations"],
  ["analytics", "Analytics"],
  ["copilot", "Copilot"],
  ["knowledge", "Knowledge"],
  ["agents", "Agents"],
  ["gestures", "Gestures"],
  ["wellbeing", "Wellbeing"],
  ["planner", "Planner"],
  ["messages", "Messages"],
  ["reports", "Reports"],
  ["notifications", "Notifications"],
  ["settings", "Settings"],
];

const parentLinks = [
  ["dashboard", "Home"],
  ["milestones", "Milestones"],
  ["activities", "Activities"],
  ["progress", "Progress"],
  ["home", "Home practice"],
  ["messages", "Messages"],
  ["reports", "Reports"],
  ["consent", "Consent"],
];

function Frame({ role, children }: { role: "teacher" | "parent"; children: React.ReactNode }) {
  const pathname = usePathname();
  const { logout } = useAuth();
  if (pathname === `/${role}/login`) return <>{children}</>;
  const links = role === "teacher" ? teacherLinks : parentLinks;
  return (
    <div className={`ks-staff ${role}`}>
      <nav className="ks-rail" aria-label={role}>
        <strong className="ks-display" style={{ padding: "8px 12px 16px" }}>{role === "teacher" ? "Observatory" : "Family desk"}</strong>
        {links.map(([href, label]) => {
          const path = `/${role}/${href}`;
          return <Link key={path} href={path} aria-current={pathname === path ? "page" : undefined}>{label}</Link>;
        })}
        <button className="ks-button ghost" type="button" onClick={logout}>Sign out</button>
      </nav>
      <div className="ks-desk" id="main">{children}</div>
    </div>
  );
}

export function StaffShell({ role, children }: { role: "teacher" | "parent"; children: React.ReactNode }) {
  return (
    <AuthProvider home={`/${role}/login`}>
      <Frame role={role}>{children}</Frame>
    </AuthProvider>
  );
}

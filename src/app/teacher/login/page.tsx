import { SignIn } from "@/components/auth/sign-in";

export const instant = false;

export default function TeacherLoginPage() {
  return <SignIn role="TEACHER" />;
}

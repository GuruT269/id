import { SignIn } from "@/components/auth/sign-in";

export const instant = false;

export default function LearnerAuthPage() {
  return <SignIn role="LEARNER" />;
}

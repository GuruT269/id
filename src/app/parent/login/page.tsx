import { SignIn } from "@/components/auth/sign-in";

export const instant = false;

export default function ParentLoginPage() {
  return <SignIn role="PARENT" />;
}

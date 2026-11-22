import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/auth";
import { SignupForm } from "./SignupForm";

export const metadata = {
  title: "Create Account",
  description: "Create your Acadexa account.",
};

export default async function SignupPage() {
  // Redirect authenticated users away from signup
  const { isAuthenticated } = await getCurrentUser();
  if (isAuthenticated) {
    redirect("/dashboard");
  }

  return <SignupForm />;
}

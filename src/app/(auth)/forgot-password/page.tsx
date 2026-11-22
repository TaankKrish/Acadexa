import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/auth";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

export const metadata = {
  title: "Forgot Password",
  description: "Reset your Acadexa account password.",
};

export default async function ForgotPasswordPage() {
  const { isAuthenticated } = await getCurrentUser();
  if (isAuthenticated) {
    redirect("/dashboard");
  }

  return <ForgotPasswordForm />;
}

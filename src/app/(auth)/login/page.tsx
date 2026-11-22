import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/auth";
import { LoginForm } from "./LoginForm";

export const metadata = {
  title: "Sign In",
  description: "Sign in to your Acadexa account.",
};

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  // Redirect authenticated users away from login
  const { isAuthenticated } = await getCurrentUser();
  if (isAuthenticated) {
    redirect("/dashboard");
  }

  const params = await searchParams;

  return (
    <LoginForm
      redirectTo={params.redirect}
      callbackError={params.error}
    />
  );
}

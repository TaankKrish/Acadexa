"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, ArrowRight, Mail, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { loginAction } from "@/lib/auth/actions";
import { loginSchema } from "@/lib/auth/validation";

interface LoginFormProps {
  redirectTo?: string;
  callbackError?: string;
}

export function LoginForm({ redirectTo, callbackError }: LoginFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(
    callbackError === "auth_callback_failed"
      ? "Authentication link has expired or is invalid. Please try again."
      : null
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    // Client-side validation
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        const field = String(err.path[0]);
        errors[field] = err.message;
      });
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);

    try {
      if (redirectTo) {
        formData.set("redirect", redirectTo);
      }

      const actionResult = await loginAction(formData);
      if (!actionResult.success && actionResult.error) {
        setError(actionResult.error);
      }
    } catch {
      // Expected redirect() throws NEXT_REDIRECT
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="relative rounded-2xl border border-slate-200/90 bg-white shadow-elevation overflow-hidden">
      {/* Top Accent Line */}
      <div className="h-1.5 w-full bg-brand-indigo" />

      <div className="p-6 sm:p-8 space-y-6">
        {/* Top Tag & Standard Pill */}
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-indigo">
            Institutional Access
          </span>
          <Badge variant="secondary" className="text-[10px] uppercase font-mono px-2 py-0.5">
            CBSE OASIS v4.2
          </Badge>
        </div>

        {/* Heading */}
        <div className="space-y-1.5">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
            Sign in to your account
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Enter your institutional credentials to enter the administrative console
          </p>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} method="POST" action="/login" className="space-y-4" noValidate>
          {error && (
            <Alert variant="danger">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Email Field with Prefix Icon */}
          <div className="space-y-1.5">
            <Label htmlFor="email" required className="text-xs font-semibold text-slate-700">
              Institutional Email Address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="principal@school.edu.in"
                autoComplete="email"
                autoFocus
                disabled={isLoading}
                error={!!fieldErrors.email}
                className="pl-9 text-sm rounded-lg"
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
              />
            </div>
            {fieldErrors.email && (
              <p id="email-error" className="text-xs text-semantic-danger">
                {fieldErrors.email}
              </p>
            )}
          </div>

          {/* Password Field with Prefix Icon & Visibility Toggle */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" required className="text-xs font-semibold text-slate-700">
                Security Password
              </Label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-brand-indigo hover:text-brand-indigo-hover hover:underline"
                tabIndex={-1}
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your security password"
                autoComplete="current-password"
                disabled={isLoading}
                error={!!fieldErrors.password}
                className="pl-9 pr-10 text-sm rounded-lg"
                aria-describedby={fieldErrors.password ? "password-error" : undefined}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p id="password-error" className="text-xs text-semantic-danger">
                {fieldErrors.password}
              </p>
            )}
          </div>

          {/* Submit Action */}
          <Button
            type="submit"
            className="w-full h-10 rounded-lg bg-brand-indigo hover:bg-brand-indigo-hover text-white font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 mt-2"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Spinner size="sm" className="text-white" />
                Authenticating…
              </>
            ) : (
              <>
                <span>Sign In to ERP Portal</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        {/* Security Trust Box */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 flex items-center justify-between text-[11px] text-slate-600">
          <div className="flex items-center gap-1.5 font-medium">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Protected by Acadexa Shield</span>
          </div>
          <span className="text-slate-400">•</span>
          <span className="font-medium text-slate-700">CBSE OASIS API Compliant</span>
        </div>

        {/* Account Creation Footer */}
        <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100">
          <span>Need an individual user account? </span>
          <Link
            href="/signup"
            className="font-semibold text-brand-indigo hover:underline"
          >
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { siteConfig } from "@/config/site";

/**
 * Shared layout for all authentication pages (login, signup, forgot-password, reset-password).
 * Provides consistent Acadexa branding and centered card layout.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-canvas p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <Link href="/" className="block text-center space-y-2 group">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-navy text-white shadow-md group-hover:shadow-lg transition-shadow">
            <GraduationCap className="h-7 w-7 text-brand-indigo" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-navy">
            {siteConfig.name}
          </h1>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            School Management Platform
          </p>
        </Link>

        {/* Page Content */}
        {children}

        {/* Footer */}
        <p className="text-center text-xs text-slate-400">
          © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
        </p>
      </div>
    </div>
  );
}

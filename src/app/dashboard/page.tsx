import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/supabase/auth";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ShieldCheck, LogOut, LayoutDashboard } from "lucide-react";

export default async function DashboardPage() {
  const { user, isAuthenticated } = await getCurrentUser();

  // If unauthenticated, redirect to login page (double-guard on server alongside middleware)
  if (!isAuthenticated || !user) {
    redirect("/login?redirect=/dashboard");
  }

  const navItems = [
    {
      title: "Overview",
      href: "/dashboard",
      icon: LayoutDashboard,
      active: true,
    },
  ];

  return (
    <AppShell
      title="Protected Application Entry"
      schoolName="Acadexa Platform"
      role="Authenticated User"
      navItems={navItems}
      userInitials={user.email ? user.email.substring(0, 2).toUpperCase() : "US"}
    >
      <div className="space-y-6">
        <Alert variant="success" className="bg-emerald-50 border-emerald-200">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <AlertTitle className="text-emerald-900 font-bold">
            Verified Server-Side Session Active
          </AlertTitle>
          <AlertDescription className="text-emerald-800 mt-1">
            Authenticated as <strong className="font-mono">{user.email}</strong>. 
            Identity verified at the server boundary using <code className="font-mono bg-emerald-100 px-1 rounded text-xs">auth.getUser()</code>.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Session Infrastructure Status</CardTitle>
            <CardDescription>
              Phase 1 / Milestone 3 — Next.js 15 App Router + Supabase SSR
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-lg border border-surface-border bg-surface-canvas p-4">
                <div className="text-xs font-semibold uppercase text-slate-400">Authenticated User ID</div>
                <div className="font-mono text-xs text-slate-900 mt-1 break-all">{user.id}</div>
              </div>
              <div className="rounded-lg border border-surface-border bg-surface-canvas p-4">
                <div className="text-xs font-semibold uppercase text-slate-400">Auth Token Verification</div>
                <div className="font-semibold text-emerald-700 mt-1">Valid (Server-Verified)</div>
              </div>
            </div>

            <div className="pt-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/">
                  <LogOut className="mr-2 h-4 w-4" />
                  Return to Home
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

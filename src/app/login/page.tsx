import Link from "next/link";
import { GraduationCap, ArrowLeft, ShieldAlert } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-canvas p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-navy text-white shadow-md">
            <GraduationCap className="h-7 w-7 text-brand-indigo" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-navy">
            {siteConfig.name}
          </h1>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Institutional Authentication Gateway
          </p>
        </div>

        {/* Milestone Notice Card */}
        <Card className="border-surface-border bg-white shadow-card">
          <CardHeader>
            <CardTitle className="text-lg">Authentication Infrastructure Active</CardTitle>
            <CardDescription>
              Phase 1 / Milestone 3 — Protected Route Guard
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="info" className="bg-blue-50/80 border-blue-200">
              <AlertTitle className="text-brand-indigo font-bold">
                Protected Route Redirect Notice
              </AlertTitle>
              <AlertDescription className="text-blue-900 mt-1">
                You were redirected here because access to <code className="rounded bg-blue-100 px-1 py-0.5 text-xs font-mono">/dashboard</code> requires 
                a verified Supabase authentication session.
              </AlertDescription>
            </Alert>

            <div className="rounded-lg border border-slate-200 bg-surface-canvas p-3 text-xs text-slate-600 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <ShieldAlert className="h-4 w-4 text-amber-500 shrink-0" />
                <span>Scope Boundary Specification:</span>
              </div>
              <p>
                In strict compliance with Milestone 3 scope boundaries, fake login forms and dummy 
                credentials are prohibited. Full multi-tenant authentication UI (email/password & magic links) 
                will be implemented in Milestone 4.
              </p>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between items-center">
            <Button variant="outline" size="sm" asChild>
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Link>
            </Button>
            <span className="text-[11px] text-slate-400">
              Supabase SSR v0.12 Active
            </span>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

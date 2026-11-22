import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/env";

/** Routes that require authentication */
const PROTECTED_PREFIXES = ["/dashboard"];

/** Routes that should redirect to dashboard if already authenticated */
const AUTH_ROUTES = ["/login", "/signup", "/forgot-password"];

/**
 * Refreshes the user's Supabase authentication session and synchronizes cookies.
 * Enforces protected route boundary redirects at the edge.
 * Redirects authenticated users away from auth pages.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  try {
    const { url, anonKey } = getSupabaseEnv();

    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    });

    // IMPORTANT: Use getUser() for server verification instead of getSession()
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const pathname = request.nextUrl.pathname;

    // Protected Route Boundary:
    // If the path is under /dashboard and the user is not authenticated, redirect to /login.
    const isProtectedRoute = PROTECTED_PREFIXES.some((prefix) =>
      pathname.startsWith(prefix)
    );
    if (isProtectedRoute && !user) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/login";
      redirectUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(redirectUrl);
    }

    // Auth Route Boundary:
    // If the user is already authenticated and tries to visit login/signup/forgot-password,
    // redirect them to the dashboard.
    const isAuthRoute = AUTH_ROUTES.some((route) => pathname === route);
    if (isAuthRoute && user) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/dashboard";
      redirectUrl.search = "";
      return NextResponse.redirect(redirectUrl);
    }

    return supabaseResponse;
  } catch (error) {
    // If environment variables are missing or misconfigured, pass request through
    // so error states can be handled by application error boundaries rather than breaking middleware.
    console.error("Middleware session update notice:", error instanceof Error ? error.message : "Unknown error");
    return supabaseResponse;
  }
}

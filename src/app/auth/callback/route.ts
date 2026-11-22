import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/env";

/**
 * Auth Callback Route Handler
 *
 * Handles Supabase Auth redirects for:
 * 1. Email confirmation after signup
 * 2. Magic link authentication
 * 3. Password recovery token exchange
 *
 * Exchanges the authorization code for a session, then redirects
 * the user to the appropriate page.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const type = searchParams.get("type");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const { url, anonKey } = getSupabaseEnv();

    const supabaseResponse = NextResponse.next({ request });

    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    });

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // For password recovery, redirect to the reset-password page
      if (type === "recovery") {
        const redirectUrl = new URL("/reset-password", origin);
        const response = NextResponse.redirect(redirectUrl);
        // Copy session cookies from the supabase response
        supabaseResponse.cookies.getAll().forEach((cookie) => {
          response.cookies.set(cookie.name, cookie.value);
        });
        return response;
      }

      // For email confirmation or magic link, redirect to the next page
      const forwardUrl = new URL(next, origin);
      const response = NextResponse.redirect(forwardUrl);
      supabaseResponse.cookies.getAll().forEach((cookie) => {
        response.cookies.set(cookie.name, cookie.value);
      });
      return response;
    }
  }

  // If code exchange fails or no code, redirect to login with error
  const errorUrl = new URL("/login", origin);
  errorUrl.searchParams.set(
    "error",
    "auth_callback_failed"
  );
  return NextResponse.redirect(errorUrl);
}

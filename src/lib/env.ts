/**
 * Environment variable resolution and validation for Acadexa.
 * Provides safe, clear error reporting without exposing secret values.
 */

export interface SupabaseEnvConfig {
  url: string;
  anonKey: string;
}

/**
 * Validates and retrieves required public Supabase configuration.
 * Supports both standard publishable key and legacy anon key formats.
 */
export function getSupabaseEnv(): SupabaseEnvConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || url.trim() === "") {
    throw new Error(
      "Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL. Please set it in .env.local."
    );
  }

  if (!anonKey || anonKey.trim() === "") {
    throw new Error(
      "Missing required environment variable: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY). Please set it in .env.local."
    );
  }

  return {
    url: url.trim(),
    anonKey: anonKey.trim(),
  };
}

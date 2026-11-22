import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getSupabaseEnv } from "@/lib/env";

describe("Environment Variable Validation (getSupabaseEnv)", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("should successfully return configuration when both URL and publishable key are set", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test_key_123";

    const config = getSupabaseEnv();
    expect(config.url).toBe("https://example.supabase.co");
    expect(config.anonKey).toBe("sb_publishable_test_key_123");
  });

  it("should support legacy NEXT_PUBLIC_SUPABASE_ANON_KEY as fallback", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "legacy_anon_key_456";

    const config = getSupabaseEnv();
    expect(config.anonKey).toBe("legacy_anon_key_456");
  });

  it("should throw a clear error if NEXT_PUBLIC_SUPABASE_URL is missing", () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "some_key";

    expect(() => getSupabaseEnv()).toThrowError(
      /Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL/
    );
  });

  it("should throw a clear error if both publishable and anon keys are missing", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    expect(() => getSupabaseEnv()).toThrowError(
      /Missing required environment variable: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY/
    );
  });
});

-- ==============================================================================
-- Migration: 20261128000002_create_profiles_and_auth_trigger
-- Description: Phase 2 Milestone 1 - User profiles table, RLS, helper function, and auth sync trigger
-- ==============================================================================

-- 1. Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for email lookups
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- 2. Automatic updated_at timestamp trigger on profiles
DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- 3. Automatic user profile synchronization from auth.users
-- Fix 4: ON CONFLICT synchronization rule:
-- - email is always synchronized with auth.users to preserve consistency.
-- - full_name preserves an existing customized profile name (COALESCE(public.profiles.full_name, ...))
--   so an auth metadata change or re-authentication does not overwrite user edits.
-- - phone and avatar_url fallback to existing profile values if auth metadata does not specify them.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email, phone, avatar_url)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        NEW.email,
        NEW.phone,
        NEW.raw_user_meta_data->>'avatar_url'
    )
    ON CONFLICT (id) DO UPDATE
    SET
        email = EXCLUDED.email,
        full_name = COALESCE(NULLIF(public.profiles.full_name, ''), EXCLUDED.full_name),
        phone = COALESCE(public.profiles.phone, EXCLUDED.phone),
        avatar_url = COALESCE(public.profiles.avatar_url, EXCLUDED.avatar_url),
        updated_at = now();

    RETURN NEW;
END;
$$;

-- Fix 3: Revoke execution on trigger function from public, anon, and authenticated
-- Triggers run with the privileges of the table owner / SECURITY DEFINER, so users do NOT need EXECUTE.
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;

-- Trigger on auth.users insert or update
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT OR UPDATE OF email, raw_user_meta_data, phone ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- 4. Fix 2: Helper Function for Shared-School Profile Visibility
-- Avoids RLS recursion and prevents the inner subquery from being blocked by school_memberships RLS.
-- Strictly returns boolean; does not expose any membership rows or data.
CREATE OR REPLACE FUNCTION public.shares_active_school_with(target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.school_memberships m1
        JOIN public.school_memberships m2 ON m1.school_id = m2.school_id
        WHERE m1.user_id = auth.uid()
          AND m1.status = 'active'
          AND m2.user_id = target_user_id
          AND m2.status = 'active'
    );
$$;

-- Restrict function execution permissions
REVOKE EXECUTE ON FUNCTION public.shares_active_school_with(UUID) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.shares_active_school_with(UUID) FROM anon;
GRANT EXECUTE ON FUNCTION public.shares_active_school_with(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.shares_active_school_with(UUID) TO service_role;

-- 5. Row Level Security (RLS) on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Revoke all table-level access from anon and authenticated
REVOKE ALL ON public.profiles FROM anon;
REVOKE ALL ON public.profiles FROM authenticated;

-- Authenticated users can SELECT profiles
GRANT SELECT ON public.profiles TO authenticated;

-- Fix 1: Column-specific UPDATE grant for authenticated users
-- Strictly restricts updates to editable user fields.
-- Prevents authenticated users from modifying id, email, created_at, or updated_at.
GRANT UPDATE (full_name, phone, avatar_url) ON public.profiles TO authenticated;

-- RLS SELECT Policy: Users can view their own profile, OR profiles of users in shared active schools
DROP POLICY IF EXISTS select_shared_school_profiles ON public.profiles;
CREATE POLICY select_shared_school_profiles ON public.profiles
    FOR SELECT
    TO authenticated
    USING (
        id = auth.uid()
        OR public.shares_active_school_with(id)
    );

-- RLS UPDATE Policy: Authenticated users can ONLY update their own row
DROP POLICY IF EXISTS update_own_profile ON public.profiles;
CREATE POLICY update_own_profile ON public.profiles
    FOR UPDATE
    TO authenticated
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

-- 6. Backfill profiles for existing users in auth.users
INSERT INTO public.profiles (id, full_name, email, phone, avatar_url)
SELECT
    id,
    COALESCE(raw_user_meta_data->>'full_name', split_part(email, '@', 1)),
    email,
    phone,
    raw_user_meta_data->>'avatar_url'
FROM auth.users
WHERE email IS NOT NULL
ON CONFLICT (id) DO NOTHING;

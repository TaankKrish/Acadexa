-- ==============================================================================
-- Migration: 20261123000001_create_schools_and_memberships
-- Description: Foundation schema for multi-tenant isolation, schools, memberships, and RLS
-- ==============================================================================

-- 1. Create schools table
CREATE TABLE IF NOT EXISTS public.schools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    board TEXT NOT NULL DEFAULT 'CBSE',
    timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for slug lookups
CREATE INDEX IF NOT EXISTS idx_schools_slug ON public.schools(slug);

-- 2. Create school_memberships table
CREATE TABLE IF NOT EXISTS public.school_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('principal', 'school_admin', 'teacher', 'student', 'parent')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT school_memberships_user_school_unique UNIQUE (user_id, school_id)
);

-- Indexes for performance and lookup patterns
CREATE INDEX IF NOT EXISTS idx_memberships_user_id ON public.school_memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_memberships_school_id ON public.school_memberships(school_id);
CREATE INDEX IF NOT EXISTS idx_memberships_user_status ON public.school_memberships(user_id, status);

-- 3. Automatic updated_at timestamp triggers
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_schools_updated_at ON public.schools;
CREATE TRIGGER set_schools_updated_at
    BEFORE UPDATE ON public.schools
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_school_memberships_updated_at ON public.school_memberships;
CREATE TRIGGER set_school_memberships_updated_at
    BEFORE UPDATE ON public.school_memberships
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- 4. RLS Helper Functions (SECURITY DEFINER with fixed search_path)
CREATE OR REPLACE FUNCTION public.is_active_school_member(lookup_school_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.school_memberships
        WHERE school_id = lookup_school_id
          AND user_id = auth.uid()
          AND status = 'active'
    );
$$;

CREATE OR REPLACE FUNCTION public.has_school_role(lookup_school_id UUID, allowed_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.school_memberships
        WHERE school_id = lookup_school_id
          AND user_id = auth.uid()
          AND status = 'active'
          AND role = ANY(allowed_roles)
    );
$$;

-- Restrict function execution permissions
REVOKE EXECUTE ON FUNCTION public.is_active_school_member(UUID) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.is_active_school_member(UUID) FROM anon;
GRANT EXECUTE ON FUNCTION public.is_active_school_member(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_active_school_member(UUID) TO service_role;

REVOKE EXECUTE ON FUNCTION public.has_school_role(UUID, TEXT[]) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.has_school_role(UUID, TEXT[]) FROM anon;
GRANT EXECUTE ON FUNCTION public.has_school_role(UUID, TEXT[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_school_role(UUID, TEXT[]) TO service_role;

-- 5. Row Level Security Policies
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_memberships ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.schools FROM anon;
REVOKE ALL ON public.school_memberships FROM anon;

GRANT SELECT ON public.schools TO authenticated;
GRANT SELECT ON public.school_memberships TO authenticated;

-- Authenticated users can ONLY view their own memberships
DROP POLICY IF EXISTS select_own_memberships ON public.school_memberships;
CREATE POLICY select_own_memberships ON public.school_memberships
    FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

-- Authenticated users can ONLY view schools where they have an active membership
DROP POLICY IF EXISTS select_active_member_schools ON public.schools;
CREATE POLICY select_active_member_schools ON public.schools
    FOR SELECT
    TO authenticated
    USING (public.is_active_school_member(id));

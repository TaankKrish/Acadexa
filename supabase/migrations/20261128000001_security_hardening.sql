-- ==============================================================================
-- Migration: 20261128000001_security_hardening
-- Description: Revoke unsafe public test helper functions and restrict table mutation grants
-- ==============================================================================

-- 1. Remove dangerous ephemeral test helper functions left in the public schema
DROP FUNCTION IF EXISTS public.clean_tests();
DROP FUNCTION IF EXISTS public.run_isolation_verification_test();
DROP FUNCTION IF EXISTS public.verify_rls_isolation(UUID, UUID, UUID, UUID);
DROP FUNCTION IF EXISTS public.verify_role_and_suspension();

-- 2. Ensure search_path is set on handle_updated_at trigger function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

-- 3. Explicitly revoke INSERT, UPDATE, DELETE privileges on tenant tables from authenticated role
-- All tenant mutations in Phase 1 are reserved for administrative provisioning (service_role only).
-- This defense-in-depth step prevents client-side direct table tampering even if RLS policies are misconfigured.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.schools FROM authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.school_memberships FROM authenticated;

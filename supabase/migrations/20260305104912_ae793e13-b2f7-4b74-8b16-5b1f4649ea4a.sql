
-- Drop the restrictive INSERT policy and recreate as permissive
DROP POLICY IF EXISTS "Allow anonymous newsletter signup" ON public.newsletter_leads;

CREATE POLICY "Allow anonymous newsletter signup"
ON public.newsletter_leads
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

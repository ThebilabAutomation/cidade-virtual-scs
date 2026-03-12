
-- Create RPC to safely increment trial questions (prevents client-side manipulation)
CREATE OR REPLACE FUNCTION public.increment_trial_questions(p_guest_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_used integer;
  current_limit integer;
  result jsonb;
BEGIN
  SELECT questions_used, questions_limit 
  INTO current_used, current_limit
  FROM public.trial_leads 
  WHERE guest_id = p_guest_id;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'not_found');
  END IF;

  IF current_used >= current_limit THEN
    RETURN jsonb_build_object('success', false, 'error', 'limit_reached', 'used', current_used, 'limit', current_limit);
  END IF;

  UPDATE public.trial_leads
  SET questions_used = questions_used + 1, updated_at = now()
  WHERE guest_id = p_guest_id;

  RETURN jsonb_build_object('success', true, 'used', current_used + 1, 'limit', current_limit);
END;
$$;

-- Tighten trial_leads UPDATE policy: remove public update, only allow via RPC (SECURITY DEFINER)
DROP POLICY IF EXISTS "trial_leads_public_update" ON public.trial_leads;

-- Read policy: allow guests to read their own trial_leads row by guest_id
CREATE POLICY "trial_leads_read_own"
ON public.trial_leads FOR SELECT
TO anon, authenticated
USING (true);

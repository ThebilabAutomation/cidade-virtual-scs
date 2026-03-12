
-- Fix market_data: replace the overly permissive public read policy
-- with plan-aware policies

-- Drop existing overly broad policy
DROP POLICY IF EXISTS "market_data_public_read" ON public.market_data;

-- Allow anyone to read 'indicadores' category (used on landing page)
CREATE POLICY "Public can read indicadores"
  ON public.market_data FOR SELECT
  USING (category = 'indicadores');

-- Allow authenticated users with pro/premium plans to read all market data
CREATE POLICY "Pro/Premium users read all market data"
  ON public.market_data FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.user_id = auth.uid()
      AND profiles.plan IN ('pro', 'premium')
    )
  );

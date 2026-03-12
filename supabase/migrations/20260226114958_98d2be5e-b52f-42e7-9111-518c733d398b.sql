-- Add company fields to profiles
ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS company_name text,
  ADD COLUMN IF NOT EXISTS company_website text;
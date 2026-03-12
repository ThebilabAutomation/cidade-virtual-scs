
-- 1. Create admin role system
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS: users can read their own roles
CREATE POLICY "Users can read own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Admins can manage all roles
CREATE POLICY "Admins can manage roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 2. Add consent fields to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS consent_privacy boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS consent_marketing boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS consent_cookies boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS phone text,
ADD COLUMN IF NOT EXISTS cpf text,
ADD COLUMN IF NOT EXISTS city text,
ADD COLUMN IF NOT EXISTS state text,
ADD COLUMN IF NOT EXISTS updated_at timestamp with time zone DEFAULT now();

-- 3. Insert profile for existing admin user
INSERT INTO public.profiles (user_id, full_name, plan, questions_used, questions_limit)
VALUES ('0f19955c-0dfb-4e71-9ce7-6deb2c4ade1a', 'Antonio Filho', 'premium', 0, -1)
ON CONFLICT DO NOTHING;

-- 4. Insert admin role for the user
INSERT INTO public.user_roles (user_id, role)
VALUES ('0f19955c-0dfb-4e71-9ce7-6deb2c4ade1a', 'admin');

-- 5. Update password for the admin user (handled via auth, not SQL)
-- We'll use the edge function for this

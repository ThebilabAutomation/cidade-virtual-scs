-- Enable RLS on cidades_perfil and add public read policy
ALTER TABLE public.cidades_perfil ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read cidades_perfil"
ON public.cidades_perfil
FOR SELECT
TO anon, authenticated
USING (true);
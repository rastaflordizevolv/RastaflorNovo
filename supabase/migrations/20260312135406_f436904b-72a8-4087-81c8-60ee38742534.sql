ALTER TABLE public.especies
  ADD COLUMN meses_floracao text[] DEFAULT NULL,
  ADD COLUMN meses_frutificacao text[] DEFAULT NULL;
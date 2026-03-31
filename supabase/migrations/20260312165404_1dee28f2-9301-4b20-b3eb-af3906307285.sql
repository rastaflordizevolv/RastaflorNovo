ALTER TABLE public.especies
  ADD COLUMN IF NOT EXISTS inicio_floracao date,
  ADD COLUMN IF NOT EXISTS fim_floracao date,
  ADD COLUMN IF NOT EXISTS inicio_frutificacao date,
  ADD COLUMN IF NOT EXISTS fim_frutificacao date;
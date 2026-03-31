-- Drop old check constraint first
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_role_check;

-- Migrate role data (order matters: Gestor->Administrador before Administrador->User Master would conflict, but we do Administrador->User Master first)
UPDATE public.users SET role = 'User Master' WHERE role = 'Administrador';
UPDATE public.users SET role = 'Administrador' WHERE role = 'Gestor';
UPDATE public.users SET role = 'Técnico Interno' WHERE role = 'Tecnico';

-- Add new check constraint
ALTER TABLE public.users ADD CONSTRAINT users_role_check 
  CHECK (role = ANY (ARRAY['User Master'::text, 'Administrador'::text, 'Técnico Interno'::text, 'Técnico Externo'::text, 'Financeiro'::text]));
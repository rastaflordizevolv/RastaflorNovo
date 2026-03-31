import { useAuth } from "@/hooks/useAuth";

export function useEmpresaId() {
  const { profile } = useAuth();
  return profile?.empresa_id ?? null;
}

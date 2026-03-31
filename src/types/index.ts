export type UserRole = "User Master" | "Administrador" | "Técnico Interno" | "Técnico Externo" | "Financeiro";
export type UserStatus = "Ativo" | "Inativo" | "Convite ADM";
export type CompanyType = "Privada" | "ONG" | "Cooperativa";
export type ModuleType = "Coleta" | "Restauração" | "Ambos";

export interface IUser {
  id: string;
  nome: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  ultimo_login?: string;
}

export interface IProjeto {
  id: string;
  nome: string;
  status: "Ativo" | "Inativo";
  data_inicio: string;
  meta_hectares: number;
}

export interface IPropriedade {
  id: string;
  nome: string;
  municipio: string;
  area_total: number;
  tipo: CompanyType;
}

export interface IEmpresa {
  id: string;
  razao_social: string;
  cnpj: string;
  email_admin: string;
  modulo: ModuleType;
  tipo: CompanyType;
  endereco: string;
  cidade: string;
  estado: string;
  contato: string;
  logo_url?: string;
}

export interface IRegistroOffline {
  id: string;
  tecnico_id: string;
  data_coleta: string;
  referencia_texto: string;
  status: "Pendente" | "Aprovado" | "Reprovado";
}

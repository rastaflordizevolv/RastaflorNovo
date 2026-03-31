export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      arvores_matrizes: {
        Row: {
          coordenadas_gps: string | null
          created_at: string | null
          data_registro: string
          empresa_id: string
          especie_id: string | null
          etapa_fenologia: string | null
          id: string
          local_texto: string | null
          num_identificacao: string
          propriedade_id: string | null
          status_sincronizacao: string | null
        }
        Insert: {
          coordenadas_gps?: string | null
          created_at?: string | null
          data_registro: string
          empresa_id: string
          especie_id?: string | null
          etapa_fenologia?: string | null
          id?: string
          local_texto?: string | null
          num_identificacao: string
          propriedade_id?: string | null
          status_sincronizacao?: string | null
        }
        Update: {
          coordenadas_gps?: string | null
          created_at?: string | null
          data_registro?: string
          empresa_id?: string
          especie_id?: string | null
          etapa_fenologia?: string | null
          id?: string
          local_texto?: string | null
          num_identificacao?: string
          propriedade_id?: string | null
          status_sincronizacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "arvores_matrizes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "arvores_matrizes_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "especies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "arvores_matrizes_propriedade_id_fkey"
            columns: ["propriedade_id"]
            isOneToOne: false
            referencedRelation: "propriedades"
            referencedColumns: ["id"]
          },
        ]
      }
      atividades_projeto: {
        Row: {
          created_at: string | null
          data_atividade: string
          descricao: string | null
          empresa_id: string
          id: string
          image_url: string | null
          observacao: string | null
          projeto_id: string
          status_sincronizacao: string | null
          tipo: string
        }
        Insert: {
          created_at?: string | null
          data_atividade: string
          descricao?: string | null
          empresa_id: string
          id?: string
          image_url?: string | null
          observacao?: string | null
          projeto_id: string
          status_sincronizacao?: string | null
          tipo: string
        }
        Update: {
          created_at?: string | null
          data_atividade?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          image_url?: string | null
          observacao?: string | null
          projeto_id?: string
          status_sincronizacao?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "atividades_projeto_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atividades_projeto_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_restauracao"
            referencedColumns: ["id"]
          },
        ]
      }
      bugs_reportados: {
        Row: {
          created_at: string | null
          descricao: string
          empresa_id: string | null
          id: string
          status: string | null
          titulo: string
          usuario_id: string | null
        }
        Insert: {
          created_at?: string | null
          descricao: string
          empresa_id?: string | null
          id?: string
          status?: string | null
          titulo: string
          usuario_id?: string | null
        }
        Update: {
          created_at?: string | null
          descricao?: string
          empresa_id?: string | null
          id?: string
          status?: string | null
          titulo?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bugs_reportados_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bugs_reportados_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      coletas: {
        Row: {
          coletor_id: string | null
          created_at: string | null
          data_coleta: string
          empresa_id: string
          especie_id: string | null
          id: string
          matriz_id: string | null
          peso_kg: number
          propriedade_id: string | null
          status: string | null
          status_sincronizacao: string | null
          tipo_coleta: string | null
        }
        Insert: {
          coletor_id?: string | null
          created_at?: string | null
          data_coleta: string
          empresa_id: string
          especie_id?: string | null
          id?: string
          matriz_id?: string | null
          peso_kg: number
          propriedade_id?: string | null
          status?: string | null
          status_sincronizacao?: string | null
          tipo_coleta?: string | null
        }
        Update: {
          coletor_id?: string | null
          created_at?: string | null
          data_coleta?: string
          empresa_id?: string
          especie_id?: string | null
          id?: string
          matriz_id?: string | null
          peso_kg?: number
          propriedade_id?: string | null
          status?: string | null
          status_sincronizacao?: string | null
          tipo_coleta?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coletas_coletor_id_fkey"
            columns: ["coletor_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coletas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coletas_especie_id_fkey"
            columns: ["especie_id"]
            isOneToOne: false
            referencedRelation: "especies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coletas_matriz_id_fkey"
            columns: ["matriz_id"]
            isOneToOne: false
            referencedRelation: "arvores_matrizes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coletas_propriedade_id_fkey"
            columns: ["propriedade_id"]
            isOneToOne: false
            referencedRelation: "propriedades"
            referencedColumns: ["id"]
          },
        ]
      }
      contratos_projeto: {
        Row: {
          arquivo_url: string | null
          created_at: string | null
          criado_por: string | null
          data: string | null
          empresa_id: string
          id: string
          nome: string
          projeto_id: string
        }
        Insert: {
          arquivo_url?: string | null
          created_at?: string | null
          criado_por?: string | null
          data?: string | null
          empresa_id: string
          id?: string
          nome: string
          projeto_id: string
        }
        Update: {
          arquivo_url?: string | null
          created_at?: string | null
          criado_por?: string | null
          data?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          projeto_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contratos_projeto_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_projeto_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_restauracao"
            referencedColumns: ["id"]
          },
        ]
      }
      despesas: {
        Row: {
          categoria: string
          comprovante_url: string | null
          created_at: string | null
          data_despesa: string
          descricao: string | null
          empresa_id: string
          id: string
          status: string | null
          usuario_id: string
          valor: number
        }
        Insert: {
          categoria: string
          comprovante_url?: string | null
          created_at?: string | null
          data_despesa: string
          descricao?: string | null
          empresa_id: string
          id?: string
          status?: string | null
          usuario_id: string
          valor: number
        }
        Update: {
          categoria?: string
          comprovante_url?: string | null
          created_at?: string | null
          data_despesa?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          status?: string | null
          usuario_id?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "despesas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "despesas_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      empresas: {
        Row: {
          cidade: string | null
          cnpj: string
          contato: string | null
          created_at: string | null
          email_admin: string
          endereco: string | null
          estado: string | null
          id: string
          logo_url: string | null
          modulo: string | null
          razao_social: string
          status: string | null
          tipo: string | null
        }
        Insert: {
          cidade?: string | null
          cnpj: string
          contato?: string | null
          created_at?: string | null
          email_admin: string
          endereco?: string | null
          estado?: string | null
          id?: string
          logo_url?: string | null
          modulo?: string | null
          razao_social: string
          status?: string | null
          tipo?: string | null
        }
        Update: {
          cidade?: string | null
          cnpj?: string
          contato?: string | null
          created_at?: string | null
          email_admin?: string
          endereco?: string | null
          estado?: string | null
          id?: string
          logo_url?: string | null
          modulo?: string | null
          razao_social?: string
          status?: string | null
          tipo?: string | null
        }
        Relationships: []
      }
      equipe_membros: {
        Row: {
          created_at: string | null
          data_admissao: string | null
          email: string | null
          empresa_id: string
          funcao: string | null
          id: string
          nome: string
          status: string | null
          telefone: string | null
        }
        Insert: {
          created_at?: string | null
          data_admissao?: string | null
          email?: string | null
          empresa_id: string
          funcao?: string | null
          id?: string
          nome: string
          status?: string | null
          telefone?: string | null
        }
        Update: {
          created_at?: string | null
          data_admissao?: string | null
          email?: string | null
          empresa_id?: string
          funcao?: string | null
          id?: string
          nome?: string
          status?: string | null
          telefone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "equipe_membros_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      especies: {
        Row: {
          bioma_origem: string | null
          categoria_sucessional: string | null
          created_at: string | null
          empresa_id: string
          familia_botanica: string | null
          fim_floracao: string | null
          fim_frutificacao: string | null
          genero: string | null
          id: string
          inicio_floracao: string | null
          inicio_frutificacao: string | null
          meses_floracao: string[] | null
          meses_frutificacao: string[] | null
          nome_cientifico: string
          nome_popular: string
          observacoes: string | null
          status: string | null
          status_conservacao: string | null
        }
        Insert: {
          bioma_origem?: string | null
          categoria_sucessional?: string | null
          created_at?: string | null
          empresa_id: string
          familia_botanica?: string | null
          fim_floracao?: string | null
          fim_frutificacao?: string | null
          genero?: string | null
          id?: string
          inicio_floracao?: string | null
          inicio_frutificacao?: string | null
          meses_floracao?: string[] | null
          meses_frutificacao?: string[] | null
          nome_cientifico: string
          nome_popular: string
          observacoes?: string | null
          status?: string | null
          status_conservacao?: string | null
        }
        Update: {
          bioma_origem?: string | null
          categoria_sucessional?: string | null
          created_at?: string | null
          empresa_id?: string
          familia_botanica?: string | null
          fim_floracao?: string | null
          fim_frutificacao?: string | null
          genero?: string | null
          id?: string
          inicio_floracao?: string | null
          inicio_frutificacao?: string | null
          meses_floracao?: string[] | null
          meses_frutificacao?: string[] | null
          nome_cientifico?: string
          nome_popular?: string
          observacoes?: string | null
          status?: string | null
          status_conservacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "especies_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      financiadores: {
        Row: {
          cnpj: string | null
          created_at: string | null
          email: string | null
          empresa_id: string
          endereco: string | null
          id: string
          nome: string
          representante: string | null
          telefone: string | null
          valor_investido: number | null
        }
        Insert: {
          cnpj?: string | null
          created_at?: string | null
          email?: string | null
          empresa_id: string
          endereco?: string | null
          id?: string
          nome: string
          representante?: string | null
          telefone?: string | null
          valor_investido?: number | null
        }
        Update: {
          cnpj?: string | null
          created_at?: string | null
          email?: string | null
          empresa_id?: string
          endereco?: string | null
          id?: string
          nome?: string
          representante?: string | null
          telefone?: string | null
          valor_investido?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "financiadores_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      fornecedores: {
        Row: {
          cnpj: string | null
          created_at: string | null
          email: string | null
          empresa_id: string
          endereco: string | null
          id: string
          nome_fantasia: string | null
          razao_social: string
          telefone: string | null
        }
        Insert: {
          cnpj?: string | null
          created_at?: string | null
          email?: string | null
          empresa_id: string
          endereco?: string | null
          id?: string
          nome_fantasia?: string | null
          razao_social: string
          telefone?: string | null
        }
        Update: {
          cnpj?: string | null
          created_at?: string | null
          email?: string | null
          empresa_id?: string
          endereco?: string | null
          id?: string
          nome_fantasia?: string | null
          razao_social?: string
          telefone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fornecedores_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      monitoramentos_matrizes: {
        Row: {
          created_at: string | null
          data_monitoramento: string
          empresa_id: string
          estagios: string[] | null
          id: string
          matriz_id: string
          observacoes: string | null
          responsavel_id: string | null
          status_sincronizacao: string | null
        }
        Insert: {
          created_at?: string | null
          data_monitoramento: string
          empresa_id: string
          estagios?: string[] | null
          id?: string
          matriz_id: string
          observacoes?: string | null
          responsavel_id?: string | null
          status_sincronizacao?: string | null
        }
        Update: {
          created_at?: string | null
          data_monitoramento?: string
          empresa_id?: string
          estagios?: string[] | null
          id?: string
          matriz_id?: string
          observacoes?: string | null
          responsavel_id?: string | null
          status_sincronizacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "monitoramentos_matrizes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monitoramentos_matrizes_matriz_id_fkey"
            columns: ["matriz_id"]
            isOneToOne: false
            referencedRelation: "arvores_matrizes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monitoramentos_matrizes_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      notas_fiscais_projeto: {
        Row: {
          arquivo_url: string | null
          categoria: string | null
          created_at: string | null
          data: string | null
          empresa_id: string
          financiador: string | null
          fornecedor: string | null
          id: string
          numero: string
          observacoes: string | null
          projeto_id: string
          total: number | null
        }
        Insert: {
          arquivo_url?: string | null
          categoria?: string | null
          created_at?: string | null
          data?: string | null
          empresa_id: string
          financiador?: string | null
          fornecedor?: string | null
          id?: string
          numero: string
          observacoes?: string | null
          projeto_id: string
          total?: number | null
        }
        Update: {
          arquivo_url?: string | null
          categoria?: string | null
          created_at?: string | null
          data?: string | null
          empresa_id?: string
          financiador?: string | null
          fornecedor?: string | null
          id?: string
          numero?: string
          observacoes?: string | null
          projeto_id?: string
          total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "notas_fiscais_projeto_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notas_fiscais_projeto_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_restauracao"
            referencedColumns: ["id"]
          },
        ]
      }
      plantios_projeto: {
        Row: {
          area_id: string | null
          area_texto: string | null
          created_at: string | null
          data_plantio: string
          empresa_id: string
          hectares_plantados: number
          id: string
          modelo_restauracao: string | null
          numero_mudas: number | null
          projeto_id: string
          status_sincronizacao: string | null
          volume_sementes_kg: number | null
        }
        Insert: {
          area_id?: string | null
          area_texto?: string | null
          created_at?: string | null
          data_plantio: string
          empresa_id: string
          hectares_plantados: number
          id?: string
          modelo_restauracao?: string | null
          numero_mudas?: number | null
          projeto_id: string
          status_sincronizacao?: string | null
          volume_sementes_kg?: number | null
        }
        Update: {
          area_id?: string | null
          area_texto?: string | null
          created_at?: string | null
          data_plantio?: string
          empresa_id?: string
          hectares_plantados?: number
          id?: string
          modelo_restauracao?: string | null
          numero_mudas?: number | null
          projeto_id?: string
          status_sincronizacao?: string | null
          volume_sementes_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "plantios_projeto_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "propriedades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plantios_projeto_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plantios_projeto_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_restauracao"
            referencedColumns: ["id"]
          },
        ]
      }
      projetos_restauracao: {
        Row: {
          created_at: string | null
          data_inicio: string | null
          empresa_id: string
          etapa: string | null
          id: string
          meta_hectares: number | null
          nome: string
          status: string | null
        }
        Insert: {
          created_at?: string | null
          data_inicio?: string | null
          empresa_id: string
          etapa?: string | null
          id?: string
          meta_hectares?: number | null
          nome: string
          status?: string | null
        }
        Update: {
          created_at?: string | null
          data_inicio?: string | null
          empresa_id?: string
          etapa?: string | null
          id?: string
          meta_hectares?: number | null
          nome?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projetos_restauracao_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      propriedades: {
        Row: {
          area_disponivel: number | null
          area_total: number | null
          areas_associadas: string | null
          coordenadas_gps: string | null
          created_at: string | null
          empresa_id: string
          estado: string
          id: string
          municipio: string
          nome: string
          num_areas: number | null
          proprietarios: string | null
        }
        Insert: {
          area_disponivel?: number | null
          area_total?: number | null
          areas_associadas?: string | null
          coordenadas_gps?: string | null
          created_at?: string | null
          empresa_id: string
          estado: string
          id?: string
          municipio: string
          nome: string
          num_areas?: number | null
          proprietarios?: string | null
        }
        Update: {
          area_disponivel?: number | null
          area_total?: number | null
          areas_associadas?: string | null
          coordenadas_gps?: string | null
          created_at?: string | null
          empresa_id?: string
          estado?: string
          id?: string
          municipio?: string
          nome?: string
          num_areas?: number | null
          proprietarios?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "propriedades_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      rotulos_sementes: {
        Row: {
          cnpj_produtor: string | null
          coleta_id: string | null
          created_at: string | null
          destino: string | null
          empresa_id: string
          id: string
          lote_sementes: string
          municipio_coleta: string | null
          nome_comprador: string | null
          peso_embalagem_kg: number | null
          porcentagem_germinacao: number | null
          renasem: string | null
          validade_germinacao: string | null
        }
        Insert: {
          cnpj_produtor?: string | null
          coleta_id?: string | null
          created_at?: string | null
          destino?: string | null
          empresa_id: string
          id?: string
          lote_sementes: string
          municipio_coleta?: string | null
          nome_comprador?: string | null
          peso_embalagem_kg?: number | null
          porcentagem_germinacao?: number | null
          renasem?: string | null
          validade_germinacao?: string | null
        }
        Update: {
          cnpj_produtor?: string | null
          coleta_id?: string | null
          created_at?: string | null
          destino?: string | null
          empresa_id?: string
          id?: string
          lote_sementes?: string
          municipio_coleta?: string | null
          nome_comprador?: string | null
          peso_embalagem_kg?: number | null
          porcentagem_germinacao?: number | null
          renasem?: string | null
          validade_germinacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rotulos_sementes_coleta_id_fkey"
            columns: ["coleta_id"]
            isOneToOne: false
            referencedRelation: "coletas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rotulos_sementes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      tarefas_projeto: {
        Row: {
          created_at: string | null
          descricao: string | null
          empresa_id: string
          id: string
          nome: string
          prazo: string | null
          prioridade: string | null
          projeto_id: string | null
          responsavel_id: string | null
          status: string | null
          status_sincronizacao: string | null
        }
        Insert: {
          created_at?: string | null
          descricao?: string | null
          empresa_id: string
          id?: string
          nome: string
          prazo?: string | null
          prioridade?: string | null
          projeto_id?: string | null
          responsavel_id?: string | null
          status?: string | null
          status_sincronizacao?: string | null
        }
        Update: {
          created_at?: string | null
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          prazo?: string | null
          prioridade?: string | null
          projeto_id?: string | null
          responsavel_id?: string | null
          status?: string | null
          status_sincronizacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tarefas_projeto_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_projeto_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos_restauracao"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_projeto_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          auto_save: boolean | null
          created_at: string | null
          id: string
          notif_email: boolean | null
          notif_relatorios: boolean | null
          notif_tarefas: boolean | null
          user_id: string
        }
        Insert: {
          auto_save?: boolean | null
          created_at?: string | null
          id?: string
          notif_email?: boolean | null
          notif_relatorios?: boolean | null
          notif_tarefas?: boolean | null
          user_id: string
        }
        Update: {
          auto_save?: boolean | null
          created_at?: string | null
          id?: string
          notif_email?: boolean | null
          notif_relatorios?: boolean | null
          notif_tarefas?: boolean | null
          user_id?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          created_at: string | null
          email: string
          empresa_id: string | null
          id: string
          limite_contas: number | null
          nome: string
          role: string | null
          status: string | null
          ultimo_login: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          empresa_id?: string | null
          id: string
          limite_contas?: number | null
          nome: string
          role?: string | null
          status?: string | null
          ultimo_login?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          empresa_id?: string | null
          id?: string
          limite_contas?: number | null
          nome?: string
          role?: string | null
          status?: string | null
          ultimo_login?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_empresa_id: { Args: never; Returns: string }
      is_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

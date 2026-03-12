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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      chat_messages: {
        Row: {
          content: string | null
          created_at: string | null
          id: string
          intent: string | null
          processing_time_ms: number | null
          role: string | null
          session_id: string | null
          user_id: string | null
        }
        Insert: {
          content?: string | null
          created_at?: string | null
          id?: string
          intent?: string | null
          processing_time_ms?: number | null
          role?: string | null
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          content?: string | null
          created_at?: string | null
          id?: string
          intent?: string | null
          processing_time_ms?: number | null
          role?: string | null
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      chat_sessions: {
        Row: {
          created_at: string | null
          id: string
          session_title: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          session_title?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          session_title?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      cidades_perfil: {
        Row: {
          destaque: string | null
          estado: string
          fonte: string
          fonte_completa: string | null
          id: string
          key: string
          label: string
          perfil_mercado: string | null
          periodicidade: string | null
          preco_medio_m2: string | null
          proximo_update: string | null
          referencia_periodo: string | null
          regiao: string | null
          updated_at: string | null
        }
        Insert: {
          destaque?: string | null
          estado: string
          fonte: string
          fonte_completa?: string | null
          id?: string
          key: string
          label: string
          perfil_mercado?: string | null
          periodicidade?: string | null
          preco_medio_m2?: string | null
          proximo_update?: string | null
          referencia_periodo?: string | null
          regiao?: string | null
          updated_at?: string | null
        }
        Update: {
          destaque?: string | null
          estado?: string
          fonte?: string
          fonte_completa?: string | null
          id?: string
          key?: string
          label?: string
          perfil_mercado?: string | null
          periodicidade?: string | null
          preco_medio_m2?: string | null
          proximo_update?: string | null
          referencia_periodo?: string | null
          regiao?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      conversation_memory: {
        Row: {
          id: string
          key_topics: string[] | null
          last_intent: string | null
          messages_count: number | null
          session_id: string | null
          summary: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          id?: string
          key_topics?: string[] | null
          last_intent?: string | null
          messages_count?: number | null
          session_id?: string | null
          summary?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          id?: string
          key_topics?: string[] | null
          last_intent?: string | null
          messages_count?: number | null
          session_id?: string | null
          summary?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      imoveis: {
        Row: {
          area_privativa_m2: number | null
          area_total_m2: number | null
          ativo: boolean
          bairro: string
          banheiros: number | null
          cidade: string
          codigo_imobiliaria: string | null
          created_at: string
          descricao: string | null
          dormitorios: number | null
          duplicata: boolean
          duplicata_de_id: string | null
          fonte: string
          foto_principal: string | null
          garagem: number | null
          id: string
          latitude: number | null
          longitude: number | null
          scraped_at: string
          source_url: string | null
          tipo: string
          tipo_original: string | null
          titulo: string | null
          total_fotos: number | null
          transacao: string
          uf: string
          updated_at: string
          valor: number
          valor_condominio: number | null
          valor_iptu: number | null
        }
        Insert: {
          area_privativa_m2?: number | null
          area_total_m2?: number | null
          ativo?: boolean
          bairro: string
          banheiros?: number | null
          cidade?: string
          codigo_imobiliaria?: string | null
          created_at?: string
          descricao?: string | null
          dormitorios?: number | null
          duplicata?: boolean
          duplicata_de_id?: string | null
          fonte?: string
          foto_principal?: string | null
          garagem?: number | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          scraped_at?: string
          source_url?: string | null
          tipo: string
          tipo_original?: string | null
          titulo?: string | null
          total_fotos?: number | null
          transacao: string
          uf?: string
          updated_at?: string
          valor: number
          valor_condominio?: number | null
          valor_iptu?: number | null
        }
        Update: {
          area_privativa_m2?: number | null
          area_total_m2?: number | null
          ativo?: boolean
          bairro?: string
          banheiros?: number | null
          cidade?: string
          codigo_imobiliaria?: string | null
          created_at?: string
          descricao?: string | null
          dormitorios?: number | null
          duplicata?: boolean
          duplicata_de_id?: string | null
          fonte?: string
          foto_principal?: string | null
          garagem?: number | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          scraped_at?: string
          source_url?: string | null
          tipo?: string
          tipo_original?: string | null
          titulo?: string | null
          total_fotos?: number | null
          transacao?: string
          uf?: string
          updated_at?: string
          valor?: number
          valor_condominio?: number | null
          valor_iptu?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "imoveis_duplicata_de_id_fkey"
            columns: ["duplicata_de_id"]
            isOneToOne: false
            referencedRelation: "imoveis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imoveis_duplicata_de_id_fkey"
            columns: ["duplicata_de_id"]
            isOneToOne: false
            referencedRelation: "imoveis_unicos"
            referencedColumns: ["id"]
          },
        ]
      }
      market_data: {
        Row: {
          category: string
          id: string
          key: string
          label: string
          source: string | null
          trend: string | null
          updated_at: string | null
          value: string
        }
        Insert: {
          category: string
          id?: string
          key: string
          label: string
          source?: string | null
          trend?: string | null
          updated_at?: string | null
          value: string
        }
        Update: {
          category?: string
          id?: string
          key?: string
          label?: string
          source?: string | null
          trend?: string | null
          updated_at?: string | null
          value?: string
        }
        Relationships: []
      }
      n8n_chat_histories: {
        Row: {
          id: number
          message: Json
          session_id: string
        }
        Insert: {
          id?: number
          message: Json
          session_id: string
        }
        Update: {
          id?: number
          message?: Json
          session_id?: string
        }
        Relationships: []
      }
      newsletter_leads: {
        Row: {
          consent_marketing: boolean | null
          created_at: string | null
          email: string
          id: string
          source: string | null
        }
        Insert: {
          consent_marketing?: boolean | null
          created_at?: string | null
          email: string
          id?: string
          source?: string | null
        }
        Update: {
          consent_marketing?: boolean | null
          created_at?: string | null
          email?: string
          id?: string
          source?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          city: string | null
          company_name: string | null
          company_website: string | null
          consent_cookies: boolean | null
          consent_marketing: boolean | null
          consent_privacy: boolean | null
          cpf: string | null
          created_at: string | null
          full_name: string | null
          id: string
          phone: string | null
          plan: string | null
          questions_limit: number | null
          questions_used: number | null
          state: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          city?: string | null
          company_name?: string | null
          company_website?: string | null
          consent_cookies?: boolean | null
          consent_marketing?: boolean | null
          consent_privacy?: boolean | null
          cpf?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          plan?: string | null
          questions_limit?: number | null
          questions_used?: number | null
          state?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          city?: string | null
          company_name?: string | null
          company_website?: string | null
          consent_cookies?: boolean | null
          consent_marketing?: boolean | null
          consent_privacy?: boolean | null
          cpf?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          plan?: string | null
          questions_limit?: number | null
          questions_used?: number | null
          state?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      query_analytics: {
        Row: {
          created_at: string | null
          id: string
          intent: string | null
          plan: string | null
          profile: string | null
          query_length: number | null
          response_time_ms: number | null
          session_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          intent?: string | null
          plan?: string | null
          profile?: string | null
          query_length?: number | null
          response_time_ms?: number | null
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          intent?: string | null
          plan?: string | null
          profile?: string | null
          query_length?: number | null
          response_time_ms?: number | null
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          daily_count: number | null
          id: string
          last_reset: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          daily_count?: number | null
          id?: string
          last_reset?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          daily_count?: number | null
          id?: string
          last_reset?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      tipo_normalizado: {
        Row: {
          fonte: string
          id: number
          tipo_norm: string
          tipo_raw: string
        }
        Insert: {
          fonte: string
          id?: number
          tipo_norm: string
          tipo_raw: string
        }
        Update: {
          fonte?: string
          id?: number
          tipo_norm?: string
          tipo_raw?: string
        }
        Relationships: []
      }
      trial_leads: {
        Row: {
          consent_cookies: boolean | null
          consent_marketing: boolean | null
          converted_to_user: boolean | null
          created_at: string | null
          email: string
          first_name: string
          guest_id: string | null
          id: string
          last_name: string
          phone: string | null
          questions_limit: number | null
          questions_used: number | null
          state: string
          updated_at: string | null
        }
        Insert: {
          consent_cookies?: boolean | null
          consent_marketing?: boolean | null
          converted_to_user?: boolean | null
          created_at?: string | null
          email: string
          first_name: string
          guest_id?: string | null
          id?: string
          last_name: string
          phone?: string | null
          questions_limit?: number | null
          questions_used?: number | null
          state: string
          updated_at?: string | null
        }
        Update: {
          consent_cookies?: boolean | null
          consent_marketing?: boolean | null
          converted_to_user?: boolean | null
          created_at?: string | null
          email?: string
          first_name?: string
          guest_id?: string | null
          id?: string
          last_name?: string
          phone?: string | null
          questions_limit?: number | null
          questions_used?: number | null
          state?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      bairros_stats: {
        Row: {
          alugueis_count: number | null
          aluguel_max: number | null
          aluguel_media: number | null
          aluguel_mediana: number | null
          aluguel_min: number | null
          bairro: string | null
          cidade: string | null
          lat_centro: number | null
          lng_centro: number | null
          preco_m2_medio: number | null
          total_fontes: number | null
          total_imoveis: number | null
          uf: string | null
          ultima_atualizacao: string | null
          venda_max: number | null
          venda_media: number | null
          venda_mediana: number | null
          venda_min: number | null
          vendas_count: number | null
          yield_bruto_pct: number | null
        }
        Relationships: []
      }
      cobertura_fontes: {
        Row: {
          alugueis: number | null
          cidade: string | null
          duplicatas: number | null
          fonte: string | null
          pct_duplicatas: number | null
          total_scrapeado: number | null
          ultimo_scrape: string | null
          unicos: number | null
          vendas: number | null
        }
        Relationships: []
      }
      get_list_of_tables_and_columns: {
        Row: {
          columns_with_types_and_fks: string | null
          table_name: unknown
          table_schema: unknown
        }
        Relationships: []
      }
      imoveis_unicos: {
        Row: {
          area_privativa_m2: number | null
          area_total_m2: number | null
          ativo: boolean | null
          bairro: string | null
          banheiros: number | null
          cidade: string | null
          codigo_imobiliaria: string | null
          created_at: string | null
          descricao: string | null
          dormitorios: number | null
          duplicata: boolean | null
          duplicata_de_id: string | null
          fonte: string | null
          foto_principal: string | null
          garagem: number | null
          id: string | null
          latitude: number | null
          longitude: number | null
          scraped_at: string | null
          source_url: string | null
          tipo: string | null
          tipo_original: string | null
          titulo: string | null
          total_fotos: number | null
          transacao: string | null
          uf: string | null
          updated_at: string | null
          valor: number | null
          valor_condominio: number | null
          valor_iptu: number | null
        }
        Insert: {
          area_privativa_m2?: number | null
          area_total_m2?: number | null
          ativo?: boolean | null
          bairro?: string | null
          banheiros?: number | null
          cidade?: string | null
          codigo_imobiliaria?: string | null
          created_at?: string | null
          descricao?: string | null
          dormitorios?: number | null
          duplicata?: boolean | null
          duplicata_de_id?: string | null
          fonte?: string | null
          foto_principal?: string | null
          garagem?: number | null
          id?: string | null
          latitude?: number | null
          longitude?: number | null
          scraped_at?: string | null
          source_url?: string | null
          tipo?: string | null
          tipo_original?: string | null
          titulo?: string | null
          total_fotos?: number | null
          transacao?: string | null
          uf?: string | null
          updated_at?: string | null
          valor?: number | null
          valor_condominio?: number | null
          valor_iptu?: number | null
        }
        Update: {
          area_privativa_m2?: number | null
          area_total_m2?: number | null
          ativo?: boolean | null
          bairro?: string | null
          banheiros?: number | null
          cidade?: string | null
          codigo_imobiliaria?: string | null
          created_at?: string | null
          descricao?: string | null
          dormitorios?: number | null
          duplicata?: boolean | null
          duplicata_de_id?: string | null
          fonte?: string | null
          foto_principal?: string | null
          garagem?: number | null
          id?: string | null
          latitude?: number | null
          longitude?: number | null
          scraped_at?: string | null
          source_url?: string | null
          tipo?: string | null
          tipo_original?: string | null
          titulo?: string | null
          total_fotos?: number | null
          transacao?: string | null
          uf?: string | null
          updated_at?: string | null
          valor?: number | null
          valor_condominio?: number | null
          valor_iptu?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "imoveis_duplicata_de_id_fkey"
            columns: ["duplicata_de_id"]
            isOneToOne: false
            referencedRelation: "imoveis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imoveis_duplicata_de_id_fkey"
            columns: ["duplicata_de_id"]
            isOneToOne: false
            referencedRelation: "imoveis_unicos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      atualizar_memoria: {
        Args: { p_intent: string; p_session_id: string; p_user_id: string }
        Returns: undefined
      }
      check_question_limits_library: {
        Args: { user_uuid: string }
        Returns: {
          can_ask: boolean
          daily_remaining: number
          monthly_remaining: number
        }[]
      }
      deduplicar_imoveis: {
        Args: { p_cidade?: string }
        Returns: {
          duplicatas_encontradas: number
          masters_restantes: number
        }[]
      }
      earth: { Args: never; Returns: number }
      ensure_question_limits: { Args: { user_id: string }; Returns: undefined }
      get_user_question_limits: {
        Args: { user_uuid: string }
        Returns: {
          can_ask: boolean
          monthly_limit: number
          monthly_used: number
          plan_name: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_question_count_library: {
        Args: { user_uuid: string }
        Returns: boolean
      }
      increment_trial_questions: { Args: { p_guest_id: string }; Returns: Json }
      increment_user_questions: {
        Args: { user_uuid: string }
        Returns: boolean
      }
      match_consumo: {
        Args: { filter?: Json; match_count?: number; query_embedding: string }
        Returns: {
          content: string
          id: number
          metadata: Json
          similarity: number
        }[]
      }
      match_documentslovable: {
        Args: { filter?: Json; match_count?: number; query_embedding: string }
        Returns: {
          content: string
          id: number
          metadata: Json
          similarity: number
        }[]
      }
      match_ragtesten8n: {
        Args: { filter?: Json; match_count?: number; query_embedding: string }
        Returns: {
          content: string
          id: number
          metadata: Json
          similarity: number
        }[]
      }
      match_thebilabmentor: {
        Args: { filter?: Json; match_count?: number; query_embedding: string }
        Returns: {
          content: string
          id: number
          metadata: Json
          similarity: number
        }[]
      }
      pizzaria_recalc_totais: { Args: { p_pedido: string }; Returns: undefined }
      salvar_mensagens: {
        Args: {
          p_assistant_message: string
          p_intent: string
          p_plan: string
          p_processing_time_ms: number
          p_profile: string
          p_query_length: number
          p_session_id: string
          p_user_id: string
          p_user_message: string
        }
        Returns: undefined
      }
      user_owns_session: { Args: { session_uuid: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      pizzaria_estoque_categoria: "alimento" | "embalagem" | "limpeza"
      pizzaria_item_tipo: "pizza" | "bebida" | "sobremesa" | "outro"
      pizzaria_order_status:
        | "criado"
        | "preparando"
        | "a_caminho"
        | "entregue"
        | "cancelado"
      pizzaria_payment_method:
        | "dinheiro"
        | "debito"
        | "credito"
        | "pix"
        | "vale_refeicao"
        | "online"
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
    Enums: {
      app_role: ["admin", "moderator", "user"],
      pizzaria_estoque_categoria: ["alimento", "embalagem", "limpeza"],
      pizzaria_item_tipo: ["pizza", "bebida", "sobremesa", "outro"],
      pizzaria_order_status: [
        "criado",
        "preparando",
        "a_caminho",
        "entregue",
        "cancelado",
      ],
      pizzaria_payment_method: [
        "dinheiro",
        "debito",
        "credito",
        "pix",
        "vale_refeicao",
        "online",
      ],
    },
  },
} as const

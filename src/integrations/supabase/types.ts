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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      companies: {
        Row: {
          id: string;
          nome_fantasia: string;
          razao_social: string;
          cnpj: string;
          endereco: string;
          responsavel: string;
          is_active: boolean;
        };
        Insert: {
          id?: string;
          nome_fantasia: string;
          razao_social: string;
          cnpj: string;
          endereco: string;
          responsavel: string;
          is_active?: boolean;
        };
        Update: {
          id?: string;
          nome_fantasia?: string;
          razao_social?: string;
          cnpj?: string;
          endereco?: string;
          responsavel?: string;
          is_active?: boolean;
        };
        Relationships: [];
      },
      activity_log: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string | null
          data_json: Json | null
          entity_id: string
          entity_type: string
          id: string
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string | null
          data_json?: Json | null
          entity_id: string
          entity_type: string
          id?: string
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string | null
          data_json?: Json | null
          entity_id?: string
          entity_type?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_log_actor_user_id_fkey"
            columns: ["actor_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      applications: {
        Row: {
          breakdown_json: Json | null
          candidate_id: string | null
          created_at: string | null
          id: string
          job_id: string | null
          notes_internal: string | null
          score: number | null
          status: Database["public"]["Enums"]["application_status"] | null
          tags: string[] | null
          updated_at: string | null
        }
        Insert: {
          breakdown_json?: Json | null
          candidate_id?: string | null
          created_at?: string | null
          id?: string
          job_id?: string | null
          notes_internal?: string | null
          score?: number | null
          status?: Database["public"]["Enums"]["application_status"] | null
          tags?: string[] | null
          updated_at?: string | null
        }
        Update: {
          breakdown_json?: Json | null
          candidate_id?: string | null
          created_at?: string | null
          id?: string
          job_id?: string | null
          notes_internal?: string | null
          score?: number | null
          status?: Database["public"]["Enums"]["application_status"] | null
          tags?: string[] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "applications_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "candidates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      candidates: {
        Row: {
          certifications: string[] | null
          city: string | null
          consent_lgpd: boolean | null
          created_at: string | null
          id: string
          languages: string[] | null
          linkedin: string | null
          phone: string | null
          portfolio: string | null
          resume_url: string | null
          salary_expectation: number | null
          skills_extracted: string[] | null
          state: string | null
          updated_at: string | null
          user_id: string | null
          years_experience: number | null
        }
        Insert: {
          certifications?: string[] | null
          city?: string | null
          consent_lgpd?: boolean | null
          created_at?: string | null
          id?: string
          languages?: string[] | null
          linkedin?: string | null
          phone?: string | null
          portfolio?: string | null
          resume_url?: string | null
          salary_expectation?: number | null
          skills_extracted?: string[] | null
          state?: string | null
          updated_at?: string | null
          user_id?: string | null
          years_experience?: number | null
        }
        Update: {
          certifications?: string[] | null
          city?: string | null
          consent_lgpd?: boolean | null
          created_at?: string | null
          id?: string
          languages?: string[] | null
          linkedin?: string | null
          phone?: string | null
          portfolio?: string | null
          resume_url?: string | null
          salary_expectation?: number | null
          skills_extracted?: string[] | null
          state?: string | null
          updated_at?: string | null
          user_id?: string | null
          years_experience?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "candidates_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          created_at: string | null
          id: string
          language: string | null
          level: string | null
          provider: string | null
          tags: string[] | null
          title: string
          updated_at: string | null
          url: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          language?: string | null
          level?: string | null
          provider?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
          url?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          language?: string | null
          level?: string | null
          provider?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
          url?: string | null
        }
        Relationships: []
      }
      jobs: {
        Row: {
          area: string
          certifications: string[] | null
          city: string | null
          created_at: string | null
          created_by: string
          description_md: string | null
          id: string
          is_active: boolean | null
          languages: string[] | null
          salary_max: number | null
          salary_min: number | null
          seniority: Database["public"]["Enums"]["seniority_level"]
          skills_nice: string[] | null
          skills_required: string[] | null
          state: string | null
          title: string
          updated_at: string | null
          work_model: Database["public"]["Enums"]["work_model"]
        }
        Insert: {
          area: string
          certifications?: string[] | null
          city?: string | null
          created_at?: string | null
          created_by: string
          description_md?: string | null
          id?: string
          is_active?: boolean | null
          languages?: string[] | null
          salary_max?: number | null
          salary_min?: number | null
          seniority: Database["public"]["Enums"]["seniority_level"]
          skills_nice?: string[] | null
          skills_required?: string[] | null
          state?: string | null
          title: string
          updated_at?: string | null
          work_model: Database["public"]["Enums"]["work_model"]
        }
        Update: {
          area?: string
          certifications?: string[] | null
          city?: string | null
          created_at?: string | null
          created_by?: string
          description_md?: string | null
          id?: string
          is_active?: boolean | null
          languages?: string[] | null
          salary_max?: number | null
          salary_min?: number | null
          seniority?: Database["public"]["Enums"]["seniority_level"]
          skills_nice?: string[] | null
          skills_required?: string[] | null
          state?: string | null
          title?: string
          updated_at?: string | null
          work_model?: Database["public"]["Enums"]["work_model"]
        }
        Relationships: [
          {
            foreignKeyName: "jobs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string | null
          id: string
          name: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id: string
          name: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_role: {
        Args: { user_uuid: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
    }
    Enums: {
      app_role: "candidate" | "recruiter" | "admin"
      application_status:
        | "novo"
        | "triagem"
        | "entrevista"
        | "oferta"
        | "rejeitado"
        | "contratado"
      seniority_level: "junior" | "pleno" | "senior" | "lead"
      work_model: "remoto" | "presencial" | "hibrido"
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
      app_role: ["candidate", "recruiter", "admin"],
      application_status: [
        "novo",
        "triagem",
        "entrevista",
        "oferta",
        "rejeitado",
        "contratado",
      ],
      seniority_level: ["junior", "pleno", "senior", "lead"],
      work_model: ["remoto", "presencial", "hibrido"],
    },
  },
} as const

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
      category_modalities: {
        Row: {
          category: Database["public"]["Enums"]["teaching_category"]
          id: string
          modality_id: string
        }
        Insert: {
          category: Database["public"]["Enums"]["teaching_category"]
          id?: string
          modality_id: string
        }
        Update: {
          category?: Database["public"]["Enums"]["teaching_category"]
          id?: string
          modality_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "category_modalities_modality_id_fkey"
            columns: ["modality_id"]
            isOneToOne: false
            referencedRelation: "modalities"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollment_config: {
        Row: {
          created_at: string | null
          edition_year: number
          enrollment_end: string
          enrollment_start: string
          id: string
          is_active: boolean | null
        }
        Insert: {
          created_at?: string | null
          edition_year?: number
          enrollment_end: string
          enrollment_start: string
          id?: string
          is_active?: boolean | null
        }
        Update: {
          created_at?: string | null
          edition_year?: number
          enrollment_end?: string
          enrollment_start?: string
          id?: string
          is_active?: boolean | null
        }
        Relationships: []
      }
      enrollment_modalities: {
        Row: {
          category: Database["public"]["Enums"]["teaching_category"]
          created_at: string | null
          enrollment_id: string
          gender: Database["public"]["Enums"]["gender_option"]
          id: string
          modality_id: string
        }
        Insert: {
          category: Database["public"]["Enums"]["teaching_category"]
          created_at?: string | null
          enrollment_id: string
          gender: Database["public"]["Enums"]["gender_option"]
          id?: string
          modality_id: string
        }
        Update: {
          category?: Database["public"]["Enums"]["teaching_category"]
          created_at?: string | null
          enrollment_id?: string
          gender?: Database["public"]["Enums"]["gender_option"]
          id?: string
          modality_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollment_modalities_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollment_modalities_modality_id_fkey"
            columns: ["modality_id"]
            isOneToOne: false
            referencedRelation: "modalities"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollments: {
        Row: {
          created_at: string | null
          edition_year: number
          id: string
          school_id: string
          status: Database["public"]["Enums"]["enrollment_status"] | null
          submitted_at: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          edition_year?: number
          id?: string
          school_id: string
          status?: Database["public"]["Enums"]["enrollment_status"] | null
          submitted_at?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          edition_year?: number
          id?: string
          school_id?: string
          status?: Database["public"]["Enums"]["enrollment_status"] | null
          submitted_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      modalities: {
        Row: {
          display_order: number | null
          has_pcd: boolean | null
          id: string
          name: string
        }
        Insert: {
          display_order?: number | null
          has_pcd?: boolean | null
          id?: string
          name: string
        }
        Update: {
          display_order?: number | null
          has_pcd?: boolean | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      recovery_tokens: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          school_id: string
          token_hash: string
          used_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          school_id: string
          token_hash: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          school_id?: string
          token_hash?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recovery_tokens_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      registration_requests: {
        Row: {
          created_at: string | null
          document_path: string | null
          id: string
          inep_code: string
          ip_address: unknown
          manager_email: string
          manager_name: string
          manager_phone: string | null
          rejection_reason: string | null
          requested_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          school_name: string
          status: string
          term_path: string | null
        }
        Insert: {
          created_at?: string | null
          document_path?: string | null
          id?: string
          inep_code: string
          ip_address?: unknown
          manager_email: string
          manager_name: string
          manager_phone?: string | null
          rejection_reason?: string | null
          requested_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          school_name: string
          status?: string
          term_path?: string | null
        }
        Update: {
          created_at?: string | null
          document_path?: string | null
          id?: string
          inep_code?: string
          ip_address?: unknown
          manager_email?: string
          manager_name?: string
          manager_phone?: string | null
          rejection_reason?: string | null
          requested_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          school_name?: string
          status?: string
          term_path?: string | null
        }
        Relationships: []
      }
      school_contacts: {
        Row: {
          created_at: string | null
          id: string
          manager_name: string
          manager_whatsapp: string
          school_id: string
          teacher_name: string
          teacher_whatsapp: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          manager_name: string
          manager_whatsapp: string
          school_id: string
          teacher_name: string
          teacher_whatsapp: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          manager_name?: string
          manager_whatsapp?: string
          school_id?: string
          teacher_name?: string
          teacher_whatsapp?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "school_contacts_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: true
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      schools: {
        Row: {
          auth_user_id: string | null
          contact_updated: boolean | null
          created_at: string | null
          email: string
          id: string
          inep_code: string
          is_admin: boolean
          name: string
          password_changed: boolean | null
          temp_password_hash: string | null
          term_accepted: boolean | null
          term_accepted_at: string | null
          updated_at: string | null
        }
        Insert: {
          auth_user_id?: string | null
          contact_updated?: boolean | null
          created_at?: string | null
          email: string
          id?: string
          inep_code: string
          is_admin?: boolean
          name: string
          password_changed?: boolean | null
          temp_password_hash?: string | null
          term_accepted?: boolean | null
          term_accepted_at?: string | null
          updated_at?: string | null
        }
        Update: {
          auth_user_id?: string | null
          contact_updated?: boolean | null
          created_at?: string | null
          email?: string
          id?: string
          inep_code?: string
          is_admin?: boolean
          name?: string
          password_changed?: boolean | null
          temp_password_hash?: string | null
          term_accepted?: boolean | null
          term_accepted_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cleanup_expired_tokens: { Args: never; Returns: undefined }
    }
    Enums: {
      enrollment_status: "draft" | "submitted"
      gender_option: "male" | "female" | "pcd"
      teaching_category: "fundamental_i" | "pre_mirim" | "mirim"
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
      enrollment_status: ["draft", "submitted"],
      gender_option: ["male", "female", "pcd"],
      teaching_category: ["fundamental_i", "pre_mirim", "mirim"],
    },
  },
} as const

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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      audience_sync_settings: {
        Row: {
          id: boolean
          token: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          token?: string
        }
        Update: {
          id?: boolean
          token?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author: string
          category: string | null
          content: string
          created_at: string
          excerpt: string
          id: string
          image_src: string
          meta_description: string | null
          published: boolean
          published_at: string
          slug: string
          target_keyword: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          category?: string | null
          content: string
          created_at?: string
          excerpt: string
          id?: string
          image_src: string
          meta_description?: string | null
          published?: boolean
          published_at?: string
          slug: string
          target_keyword?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          author?: string
          category?: string | null
          content?: string
          created_at?: string
          excerpt?: string
          id?: string
          image_src?: string
          meta_description?: string | null
          published?: boolean
          published_at?: string
          slug?: string
          target_keyword?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      consent_receipts: {
        Row: {
          advertising: boolean
          analytics: boolean
          created_at: string
          id: string
          notice_version: string
        }
        ComputedFields: never
        Insert: {
          advertising: boolean
          analytics: boolean
          created_at?: string
          id?: string
          notice_version: string
        }
        Update: {
          advertising?: boolean
          analytics?: boolean
          created_at?: string
          id?: string
          notice_version?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          consent: boolean
          created_at: string
          email: string | null
          first_name: string | null
          followup_due_at: string | null
          followup_sent_at: string | null
          id: string
          message: string | null
          metadata: Json | null
          page_path: string | null
          postal_code: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          created_at?: string
          email?: string | null
          first_name?: string | null
          followup_due_at?: string | null
          followup_sent_at?: string | null
          id?: string
          message?: string | null
          metadata?: Json | null
          page_path?: string | null
          postal_code?: string | null
          source?: string
        }
        Update: {
          consent?: boolean
          created_at?: string
          email?: string | null
          first_name?: string | null
          followup_due_at?: string | null
          followup_sent_at?: string | null
          id?: string
          message?: string | null
          metadata?: Json | null
          page_path?: string | null
          postal_code?: string | null
          source?: string
        }
        Relationships: []
      }
      simulations: {
        Row: {
          created_at: string
          email: string
          estimated_aid: number | null
          household_size: number | null
          housing_type: string | null
          id: string
          income_category: string | null
          inputs: Json | null
          phone: string | null
          postal_code: string | null
          result: Json | null
          work_types: string[] | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          estimated_aid?: number | null
          household_size?: number | null
          housing_type?: string | null
          id?: string
          income_category?: string | null
          inputs?: Json | null
          phone?: string | null
          postal_code?: string | null
          result?: Json | null
          work_types?: string[] | null
        }
        Update: {
          created_at?: string
          email?: string
          estimated_aid?: number | null
          household_size?: number | null
          housing_type?: string | null
          id?: string
          income_category?: string | null
          inputs?: Json | null
          phone?: string | null
          postal_code?: string | null
          result?: Json | null
          work_types?: string[] | null
        }
        Relationships: []
      }
      site_audience_daily: {
        Row: {
          day: string
          event: string
          page_path: string
          total: number
        }
        ComputedFields: never
        Insert: {
          day: string
          event: string
          page_path: string
          total?: number
        }
        Update: {
          day?: string
          event?: string
          page_path?: string
          total?: number
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          city: string
          content: string
          created_at: string
          display_order: number
          id: string
          name: string
          photo_url: string | null
          publication_authorized: boolean
          published: boolean
          rating: number
          savings: string | null
          service: string
          updated_at: string
          verification_source: string | null
        }
        ComputedFields: never
        Insert: {
          city: string
          content: string
          created_at?: string
          display_order?: number
          id?: string
          name: string
          photo_url?: string | null
          publication_authorized?: boolean
          published?: boolean
          rating?: number
          savings?: string | null
          service: string
          updated_at?: string
          verification_source?: string | null
        }
        Update: {
          city?: string
          content?: string
          created_at?: string
          display_order?: number
          id?: string
          name?: string
          photo_url?: string | null
          publication_authorized?: boolean
          published?: boolean
          rating?: number
          savings?: string | null
          service?: string
          updated_at?: string
          verification_source?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_site_audience: { Args: { p_events: Json }; Returns: undefined }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "user"],
    },
  },
} as const

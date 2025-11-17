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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_notes: {
        Row: {
          created_at: string
          created_by: string
          entity_id: string
          entity_type: string
          id: string
          note: string
        }
        Insert: {
          created_at?: string
          created_by: string
          entity_id: string
          entity_type: string
          id?: string
          note: string
        }
        Update: {
          created_at?: string
          created_by?: string
          entity_id?: string
          entity_type?: string
          id?: string
          note?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_notes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          admin_user_id: string
          after_json: Json | null
          before_json: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          ip: string | null
        }
        Insert: {
          action: string
          admin_user_id: string
          after_json?: Json | null
          before_json?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          ip?: string | null
        }
        Update: {
          action?: string
          admin_user_id?: string
          after_json?: Json | null
          before_json?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_admin_user_id_fkey"
            columns: ["admin_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      balance_adjustments: {
        Row: {
          amount_usd: number
          approved_by: string | null
          created_at: string
          created_by: string
          id: string
          reason: string
          status: string
          user_id: string
        }
        Insert: {
          amount_usd: number
          approved_by?: string | null
          created_at?: string
          created_by: string
          id?: string
          reason: string
          status?: string
          user_id: string
        }
        Update: {
          amount_usd?: number
          approved_by?: string | null
          created_at?: string
          created_by?: string
          id?: string
          reason?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "balance_adjustments_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "balance_adjustments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "balance_adjustments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      banners: {
        Row: {
          body: string
          created_at: string
          end_at: string
          id: string
          is_active: boolean
          slot: string
          start_at: string
          title: string
          updated_at: string
        }
        Insert: {
          body: string
          created_at?: string
          end_at: string
          id?: string
          is_active?: boolean
          slot: string
          start_at: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          end_at?: string
          id?: string
          is_active?: boolean
          slot?: string
          start_at?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      bans: {
        Row: {
          active: boolean
          created_at: string
          created_by: string
          expires_at: string | null
          id: string
          reason: string
          user_id: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          created_by: string
          expires_at?: string | null
          id?: string
          reason: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string
          expires_at?: string | null
          id?: string
          reason?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bans_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      candles: {
        Row: {
          id: string
          market_id: string
          p_close: number
          p_high: number
          p_low: number
          p_open: number
          ref_outcome_key: string | null
          t_open: string
        }
        Insert: {
          id?: string
          market_id: string
          p_close: number
          p_high: number
          p_low: number
          p_open: number
          ref_outcome_key?: string | null
          t_open: string
        }
        Update: {
          id?: string
          market_id?: string
          p_close?: number
          p_high?: number
          p_low?: number
          p_open?: number
          ref_outcome_key?: string | null
          t_open?: string
        }
        Relationships: [
          {
            foreignKeyName: "candles_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
        ]
      }
      comment_reactions: {
        Row: {
          comment_id: string
          created_at: string
          id: string
          reaction_type: string
          user_id: string
        }
        Insert: {
          comment_id: string
          created_at?: string
          id?: string
          reaction_type?: string
          user_id: string
        }
        Update: {
          comment_id?: string
          created_at?: string
          id?: string
          reaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comment_reactions_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          content: string
          created_at: string
          id: string
          market_id: string
          parent_comment_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          market_id: string
          parent_comment_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          market_id?: string
          parent_comment_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      disputes: {
        Row: {
          created_at: string
          id: string
          market_id: string
          notes: string | null
          reason: string
          status: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          market_id: string
          notes?: string | null
          reason: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          market_id?: string
          notes?: string | null
          reason?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "disputes_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          config: Json | null
          created_at: string
          enabled: boolean
          key: string
          updated_at: string
        }
        Insert: {
          config?: Json | null
          created_at?: string
          enabled?: boolean
          key: string
          updated_at?: string
        }
        Update: {
          config?: Json | null
          created_at?: string
          enabled?: boolean
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      leaderboard_snapshots: {
        Row: {
          id: string
          rows_json: Json
          taken_at: string
        }
        Insert: {
          id?: string
          rows_json: Json
          taken_at?: string
        }
        Update: {
          id?: string
          rows_json?: Json
          taken_at?: string
        }
        Relationships: []
      }
      markets: {
        Row: {
          b: number
          canonical_params: Json | null
          canonical_topic: string | null
          category: string
          created_at: string
          description: string
          dimension_key: string | null
          ends_at: string
          id: string
          metadata: Json | null
          polymarket_order: number | null
          resolution: string | null
          slug: string
          source: string | null
          source_id: string | null
          status: string
          thumbnail_url: string | null
          title: string
        }
        Insert: {
          b?: number
          canonical_params?: Json | null
          canonical_topic?: string | null
          category: string
          created_at?: string
          description: string
          dimension_key?: string | null
          ends_at: string
          id?: string
          metadata?: Json | null
          polymarket_order?: number | null
          resolution?: string | null
          slug: string
          source?: string | null
          source_id?: string | null
          status?: string
          thumbnail_url?: string | null
          title: string
        }
        Update: {
          b?: number
          canonical_params?: Json | null
          canonical_topic?: string | null
          category?: string
          created_at?: string
          description?: string
          dimension_key?: string | null
          ends_at?: string
          id?: string
          metadata?: Json | null
          polymarket_order?: number | null
          resolution?: string | null
          slug?: string
          source?: string | null
          source_id?: string | null
          status?: string
          thumbnail_url?: string | null
          title?: string
        }
        Relationships: []
      }
      nonces: {
        Row: {
          consumed: boolean
          created_at: string
          id: string
          nonce: string
          wallet_address: string
          wallet_chain: string
        }
        Insert: {
          consumed?: boolean
          created_at?: string
          id?: string
          nonce: string
          wallet_address: string
          wallet_chain?: string
        }
        Update: {
          consumed?: boolean
          created_at?: string
          id?: string
          nonce?: string
          wallet_address?: string
          wallet_chain?: string
        }
        Relationships: []
      }
      outcomes: {
        Row: {
          color: string | null
          id: string
          key: string
          label: string
          market_id: string
          shares: number
        }
        Insert: {
          color?: string | null
          id?: string
          key: string
          label: string
          market_id: string
          shares?: number
        }
        Update: {
          color?: string | null
          id?: string
          key?: string
          label?: string
          market_id?: string
          shares?: number
        }
        Relationships: [
          {
            foreignKeyName: "outcomes_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
        ]
      }
      positions: {
        Row: {
          created_at: string
          id: string
          market_id: string
          outcome_key: string
          shares: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          market_id: string
          outcome_key: string
          shares?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          market_id?: string
          outcome_key?: string
          shares?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "positions_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
        ]
      }
      sessions: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          ip: string | null
          jwt_id: string
          scope: string | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          ip?: string | null
          jwt_id: string
          scope?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          ip?: string | null
          jwt_id?: string
          scope?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      system_settings: {
        Row: {
          id: string
          key: string
          updated_at: string
          value: string
        }
        Insert: {
          id?: string
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      trades: {
        Row: {
          cost_usd: number
          created_at: string
          id: string
          market_id: string
          outcome_key: string
          price: number
          shares: number
          side: string
          user_id: string
        }
        Insert: {
          cost_usd: number
          created_at?: string
          id?: string
          market_id: string
          outcome_key: string
          price: number
          shares: number
          side: string
          user_id: string
        }
        Update: {
          cost_usd?: number
          created_at?: string
          id?: string
          market_id?: string
          outcome_key?: string
          price?: number
          shares?: number
          side?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trades_market_id_fkey"
            columns: ["market_id"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trades_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          avatar_url: string | null
          balance_usd: number
          created_at: string
          id: string
          last_login_at: string
          role: Database["public"]["Enums"]["app_role"]
          username: string
          wallet_address: string
          wallet_chain: string
        }
        Insert: {
          avatar_url?: string | null
          balance_usd?: number
          created_at?: string
          id?: string
          last_login_at?: string
          role?: Database["public"]["Enums"]["app_role"]
          username: string
          wallet_address: string
          wallet_chain?: string
        }
        Update: {
          avatar_url?: string | null
          balance_usd?: number
          created_at?: string
          id?: string
          last_login_at?: string
          role?: Database["public"]["Enums"]["app_role"]
          username?: string
          wallet_address?: string
          wallet_chain?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_admin_user: {
        Args: {
          p_email: string
          p_password: string
          p_role?: Database["public"]["Enums"]["app_role"]
          p_username: string
        }
        Returns: Json
      }
      format_outcome_label: {
        Args: {
          dimension_key: string
          market_metadata: Json
          outcome_key: string
        }
        Returns: string
      }
      has_role: {
        Args: { required_role: string; user_id: string }
        Returns: boolean
      }
      increment_user_balance: {
        Args: { amount: number; user_id_param: string }
        Returns: undefined
      }
      is_user_banned: { Args: { user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "USER" | "MOD" | "ADMIN" | "OWNER"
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
      app_role: ["USER", "MOD", "ADMIN", "OWNER"],
    },
  },
} as const

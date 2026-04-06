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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      bounties: {
        Row: {
          category: string
          completed_by: string | null
          created_at: string | null
          description: string | null
          expires_at: string | null
          gold_reward: number
          id: string
          is_completed: boolean
          is_encounter: boolean
          pause_until: string | null
          title: string
          xp_reward: number
        }
        Insert: {
          category: string
          completed_by?: string | null
          created_at?: string | null
          description?: string | null
          expires_at?: string | null
          gold_reward?: number
          id?: string
          is_completed?: boolean
          is_encounter?: boolean
          pause_until?: string | null
          title: string
          xp_reward?: number
        }
        Update: {
          category?: string
          completed_by?: string | null
          created_at?: string | null
          description?: string | null
          expires_at?: string | null
          gold_reward?: number
          id?: string
          is_completed?: boolean
          is_encounter?: boolean
          pause_until?: string | null
          title?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "bounties_completed_by_fkey"
            columns: ["completed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      house_stats: {
        Row: {
          current_fortitude: number
          current_harmony: number
          current_sanity: number
          id: number
          last_decay_tick: string | null
        }
        Insert: {
          current_fortitude?: number
          current_harmony?: number
          current_sanity?: number
          id?: number
          last_decay_tick?: string | null
        }
        Update: {
          current_fortitude?: number
          current_harmony?: number
          current_sanity?: number
          id?: number
          last_decay_tick?: string | null
        }
        Relationships: []
      }
      market_state: {
        Row: {
          closes_at: string | null
          id: number
          is_active: boolean
          market_type: string
          opens_at: string | null
        }
        Insert: {
          closes_at?: string | null
          id?: number
          is_active?: boolean
          market_type?: string
          opens_at?: string | null
        }
        Update: {
          closes_at?: string | null
          id?: number
          is_active?: boolean
          market_type?: string
          opens_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          full_name: string | null
          gold: number
          id: string
          name: string | null
          updated_at: string | null
          xp: number
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          gold?: number
          id: string
          name?: string | null
          updated_at?: string | null
          xp?: number
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          gold?: number
          id?: string
          name?: string | null
          updated_at?: string | null
          xp?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      complete_bounty: {
        Args: { p_bounty_id: string; p_profile_id: string }
        Returns: undefined
      }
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

export type Tables<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Row"]

export type TablesInsert<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Insert"]

export type TablesUpdate<T extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][T]["Update"]

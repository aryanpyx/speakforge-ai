export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          email: string | null
          phone: string | null
          location: string | null
          bio: string | null
          avatar_url: string | null
          created_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          email?: string | null
          phone?: string | null
          location?: string | null
          bio?: string | null
          avatar_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          email?: string | null
          phone?: string | null
          location?: string | null
          bio?: string | null
          avatar_url?: string | null
          created_at?: string
        }
      }
      user_settings: {
        Row: {
          id: string
          theme: string
          notifications: Json
          privacy: Json
          audio: Json
          updated_at: string
        }
        Insert: {
          id: string
          theme?: string
          notifications?: Json
          privacy?: Json
          audio?: Json
          updated_at?: string
        }
        Update: {
          id?: string
          theme?: string
          notifications?: Json
          privacy?: Json
          audio?: Json
          updated_at?: string
        }
      }
    }
  }
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          is_admin: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          is_admin?: boolean
        }
        Update: {
          email?: string | null
          is_admin?: boolean
        }
        Relationships: []
      }
      categories: {
        Row: {
          id: string
          slug: string
          sort_order: number
          image_local_source: string | null
          image_storage_path: string | null
          image_position: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          slug: string
          sort_order?: number
        }
        Update: {
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      tours: {
        Row: {
          id: string
          slug: string
          category_id: string
          currency: 'USD'
          status: 'draft' | 'published'
          featured: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          slug: string
          category_id: string
          status?: 'draft' | 'published'
          featured?: boolean
          sort_order?: number
        }
        Update: {
          slug?: string
          category_id?: string
          status?: 'draft' | 'published'
          featured?: boolean
          sort_order?: number
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          id: number
          whatsapp_number: string
          whatsapp_display: string
          instagram_handle: string | null
          instagram_url: string | null
          email: string | null
          location: string
          hours: string | null
          facebook_url: string | null
          updated_at: string
        }
        Insert: {
          id?: number
          whatsapp_number: string
          whatsapp_display: string
          location: string
        }
        Update: {
          whatsapp_number?: string
          whatsapp_display?: string
          instagram_handle?: string | null
          instagram_url?: string | null
          email?: string | null
          location?: string
          hours?: string | null
          facebook_url?: string | null
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      is_admin: {
        Args: Record<string, never>
        Returns: boolean
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

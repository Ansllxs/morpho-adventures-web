export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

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
          category_id: string | null
          currency: 'USD'
          status: 'draft' | 'published'
          featured: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          slug: string
          category_id?: string | null
          status?: 'draft' | 'published'
          featured?: boolean
          sort_order?: number
        }
        Update: {
          slug?: string
          category_id?: string | null
          status?: 'draft' | 'published'
          featured?: boolean
          sort_order?: number
        }
        Relationships: []
      }
      category_translations: {
        Row: {
          category_id: string
          language: 'en' | 'es'
          name: string
          home_label: string
          description: string | null
          alt_text: string | null
        }
        Insert: Record<string, never>
        Update: Record<string, never>
        Relationships: []
      }
      tour_translations: {
        Row: {
          tour_id: string
          language: 'en' | 'es'
          name: string
          summary: string
          description: string | null
          bring: string | null
          location: string | null
          duration: string | null
          difficulty: string | null
          minimum_age: string | null
          minimum_group_size: string | null
          transportation: string | null
          meals: string | null
          recommendations: string | null
          important: string | null
          schedule: string | null
          departure_times: string[]
          highlights: string[]
          included: string[]
          excluded: string[]
          what_to_bring: string[]
          requirements: string[]
        }
        Insert: Record<string, never>
        Update: Record<string, never>
        Relationships: []
      }
      tour_itinerary_items: {
        Row: {
          id: string
          tour_id: string
          language: 'en' | 'es'
          sort_order: number
          title: string
          detail: string | null
        }
        Insert: Record<string, never>
        Update: Record<string, never>
        Relationships: []
      }
      tour_pricing: {
        Row: {
          id: string
          tour_id: string
          code: string
          amount: number
          sort_order: number
        }
        Insert: Record<string, never>
        Update: Record<string, never>
        Relationships: []
      }
      tour_pricing_translations: {
        Row: {
          pricing_id: string
          language: 'en' | 'es'
          label: string
        }
        Insert: Record<string, never>
        Update: Record<string, never>
        Relationships: []
      }
      tour_images: {
        Row: {
          id: string
          tour_id: string
          role: 'cover' | 'gallery'
          sort_order: number
          local_source: string | null
          storage_path: string | null
          object_position: string | null
          alt_en: string | null
          alt_es: string | null
        }
        Insert: Record<string, never>
        Update: {
          storage_path?: string | null
        }
        Relationships: []
      }
      tour_faqs: {
        Row: {
          id: string
          tour_id: string
          language: 'en' | 'es'
          sort_order: number
          question: string
          answer: string
        }
        Insert: Record<string, never>
        Update: Record<string, never>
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
          whatsapp_templates: Json | null
          updated_at: string
        }
        Insert: {
          id?: number
          whatsapp_number: string
          whatsapp_display: string
          location: string
          whatsapp_templates?: Json | null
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
          whatsapp_templates?: Json | null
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
      admin_save_tour: {
        Args: { payload: Json }
        Returns: Json
      }
      admin_delete_tour: {
        Args: { target: string }
        Returns: Json
      }
      admin_set_tour_status: {
        Args: { target: string; next_status: string }
        Returns: Json
      }
      admin_set_tour_featured: {
        Args: { target: string; next_featured: boolean }
        Returns: Json
      }
      admin_reorder_tours: {
        Args: { ordered_ids: string[] }
        Returns: Json
      }
      admin_save_category: {
        Args: { payload: Json }
        Returns: Json
      }
      admin_delete_category: {
        Args: { target: string }
        Returns: Json
      }
      admin_reorder_categories: {
        Args: { ordered_ids: string[] }
        Returns: Json
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

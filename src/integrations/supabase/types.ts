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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      device_tokens: {
        Row: {
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          platform?: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      document_print_history: {
        Row: {
          created_at: string
          kind: string
          order_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          kind: string
          order_id: string
        }
        Update: {
          created_at?: string
          kind?: string
          order_id?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          address: string
          city: string
          created_at: string
          customer_name: string
          doc_date: string
          driver_name: string
          driver_phone: string
          due_date: string | null
          id: string
          items: NonNullable<Json>
          kind: string
          notes: string
          number: string
          order_id: string | null
          phone: string
          print_count: number
          sales_name: string
          sales_phone: string
          source_id: string | null
          status: string
          total: number
        }
        ComputedFields: never
        Insert: {
          address?: string
          city?: string
          created_at?: string
          customer_name?: string
          doc_date?: string
          driver_name?: string
          driver_phone?: string
          due_date?: string | null
          id?: string
          items?: NonNullable<Json>
          kind: string
          notes?: string
          number: string
          order_id?: string | null
          phone?: string
          print_count?: number
          sales_name?: string
          sales_phone?: string
          source_id?: string | null
          status?: string
          total?: number
        }
        Update: {
          address?: string
          city?: string
          created_at?: string
          customer_name?: string
          doc_date?: string
          driver_name?: string
          driver_phone?: string
          due_date?: string | null
          id?: string
          items?: NonNullable<Json>
          kind?: string
          notes?: string
          number?: string
          order_id?: string | null
          phone?: string
          print_count?: number
          sales_name?: string
          sales_phone?: string
          source_id?: string | null
          status?: string
          total?: number
        }
        Relationships: []
      }
      duplicate_pin: {
        Row: {
          id: number
          pin_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          pin_hash: string
          updated_at?: string
        }
        Update: {
          id?: number
          pin_hash?: string
          updated_at?: string
        }
        Relationships: []
      }
      home_sections: {
        Row: {
          active: boolean
          config: NonNullable<Json>
          created_at: string
          id: string
          position: number
          type: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          config?: NonNullable<Json>
          created_at?: string
          id?: string
          position?: number
          type: string
        }
        Update: {
          active?: boolean
          config?: NonNullable<Json>
          created_at?: string
          id?: string
          position?: number
          type?: string
        }
        Relationships: []
      }
      offers: {
        Row: {
          active: boolean
          created_at: string
          description: string
          ends_at: string
          id: string
          images: NonNullable<Json>
          old_price: number | null
          price: number
          product_id: string | null
          show_popup: boolean
          starts_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string
          ends_at?: string
          id?: string
          images?: NonNullable<Json>
          old_price?: number | null
          price?: number
          product_id?: string | null
          show_popup?: boolean
          starts_at?: string
          title: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string
          ends_at?: string
          id?: string
          images?: NonNullable<Json>
          old_price?: number | null
          price?: number
          product_id?: string | null
          show_popup?: boolean
          starts_at?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "offers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: string
          city: string
          created_at: string
          customer_name: string
          delivered_at: string | null
          id: string
          items: NonNullable<Json>
          notes: string | null
          phone: string
          shipping: number
          source: string
          status: string
          total: number
        }
        ComputedFields: never
        Insert: {
          address: string
          city: string
          created_at?: string
          customer_name: string
          delivered_at?: string | null
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          phone: string
          shipping?: number
          source?: string
          status?: string
          total?: number
        }
        Update: {
          address?: string
          city?: string
          created_at?: string
          customer_name?: string
          delivered_at?: string | null
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          phone?: string
          shipping?: number
          source?: string
          status?: string
          total?: number
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          customer_name: string
          id: string
          invoice_id: string | null
          method: string
          notes: string
          paid_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          customer_name?: string
          id?: string
          invoice_id?: string | null
          method?: string
          notes?: string
          paid_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          customer_name?: string
          id?: string
          invoice_id?: string | null
          method?: string
          notes?: string
          paid_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          active: boolean
          bundle_ids: NonNullable<Json>
          category: string
          compare_price: number | null
          composition: NonNullable<Json>
          created_at: string
          delivery_note: string
          description: string
          dimensions: Json | null
          dimensions_image_url: string | null
          direction_images: NonNullable<Json>
          fabrics: NonNullable<Json>
          has_direction: boolean
          id: string
          media: NonNullable<Json>
          model_url: string | null
          position: number
          price: number
          related_ids: NonNullable<Json>
          sku: string | null
          slug: string
          specs: NonNullable<Json>
          spin_images: NonNullable<Json>
          stock: number
          stock_min: number
          title: string
          variant_groups: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          bundle_ids?: NonNullable<Json>
          category?: string
          compare_price?: number | null
          composition?: NonNullable<Json>
          created_at?: string
          delivery_note?: string
          description?: string
          dimensions?: Json | null
          dimensions_image_url?: string | null
          direction_images?: NonNullable<Json>
          fabrics?: NonNullable<Json>
          has_direction?: boolean
          id?: string
          media?: NonNullable<Json>
          model_url?: string | null
          position?: number
          price?: number
          related_ids?: NonNullable<Json>
          sku?: string | null
          slug: string
          specs?: NonNullable<Json>
          spin_images?: NonNullable<Json>
          stock?: number
          stock_min?: number
          title: string
          variant_groups?: NonNullable<Json>
        }
        Update: {
          active?: boolean
          bundle_ids?: NonNullable<Json>
          category?: string
          compare_price?: number | null
          composition?: NonNullable<Json>
          created_at?: string
          delivery_note?: string
          description?: string
          dimensions?: Json | null
          dimensions_image_url?: string | null
          direction_images?: NonNullable<Json>
          fabrics?: NonNullable<Json>
          has_direction?: boolean
          id?: string
          media?: NonNullable<Json>
          model_url?: string | null
          position?: number
          price?: number
          related_ids?: NonNullable<Json>
          sku?: string | null
          slug?: string
          specs?: NonNullable<Json>
          spin_images?: NonNullable<Json>
          stock?: number
          stock_min?: number
          title?: string
          variant_groups?: NonNullable<Json>
        }
        Relationships: []
      }
      reviews: {
        Row: {
          approved: boolean
          body: string
          city: string
          created_at: string
          id: string
          name: string
          order_id: string | null
          photos: NonNullable<Json>
          product_id: string
          quality: number | null
          rating: number
          recommend: boolean
          title: string
          value: number | null
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          body?: string
          city?: string
          created_at?: string
          id?: string
          name: string
          order_id?: string | null
          photos?: NonNullable<Json>
          product_id: string
          quality?: number | null
          rating: number
          recommend?: boolean
          title?: string
          value?: number | null
        }
        Update: {
          approved?: boolean
          body?: string
          city?: string
          created_at?: string
          id?: string
          name?: string
          order_id?: string | null
          photos?: NonNullable<Json>
          product_id?: string
          quality?: number | null
          rating?: number
          recommend?: boolean
          title?: string
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          buttons: NonNullable<Json>
          categories: NonNullable<Json>
          contact_email: string | null
          facebook: string | null
          google_review_url: string | null
          id: number
          instagram: string | null
          logo_url: string | null
          maps_query: string | null
          notify_email: string | null
          notify_sound_url: string | null
          product_layout: Json | null
          review_delay_minutes: number
          review_sound_url: string | null
          store_address: string | null
          store_name: string
          theme: NonNullable<Json>
          tiktok: string | null
          trust_items: Json | null
          trust_title: string | null
          updated_at: string
          whatsapp: string
          youtube: string | null
        }
        ComputedFields: never
        Insert: {
          buttons?: NonNullable<Json>
          categories?: NonNullable<Json>
          contact_email?: string | null
          facebook?: string | null
          google_review_url?: string | null
          id?: number
          instagram?: string | null
          logo_url?: string | null
          maps_query?: string | null
          notify_email?: string | null
          notify_sound_url?: string | null
          product_layout?: Json | null
          review_delay_minutes?: number
          review_sound_url?: string | null
          store_address?: string | null
          store_name?: string
          theme?: NonNullable<Json>
          tiktok?: string | null
          trust_items?: Json | null
          trust_title?: string | null
          updated_at?: string
          whatsapp?: string
          youtube?: string | null
        }
        Update: {
          buttons?: NonNullable<Json>
          categories?: NonNullable<Json>
          contact_email?: string | null
          facebook?: string | null
          google_review_url?: string | null
          id?: number
          instagram?: string | null
          logo_url?: string | null
          maps_query?: string | null
          notify_email?: string | null
          notify_sound_url?: string | null
          product_layout?: Json | null
          review_delay_minutes?: number
          review_sound_url?: string | null
          store_address?: string | null
          store_name?: string
          theme?: NonNullable<Json>
          tiktok?: string | null
          trust_items?: Json | null
          trust_title?: string | null
          updated_at?: string
          whatsapp?: string
          youtube?: string | null
        }
        Relationships: []
      }
      sliders: {
        Row: {
          autoplay: boolean
          created_at: string
          height: number
          id: string
          interval_ms: number
          items: NonNullable<Json>
          max_width: number
          mobile_height: number
          name: string
        }
        ComputedFields: never
        Insert: {
          autoplay?: boolean
          created_at?: string
          height?: number
          id?: string
          interval_ms?: number
          items?: NonNullable<Json>
          max_width?: number
          mobile_height?: number
          name?: string
        }
        Update: {
          autoplay?: boolean
          created_at?: string
          height?: number
          id?: string
          interval_ms?: number
          items?: NonNullable<Json>
          max_width?: number
          mobile_height?: number
          name?: string
        }
        Relationships: []
      }
      staff_members: {
        Row: {
          created_at: string
          id: string
          name: string
          phone: string
          role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          phone?: string
          role: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          phone?: string
          role?: string
        }
        Relationships: []
      }
      stock_movements: {
        Row: {
          created_at: string
          id: string
          product_id: string
          qty: number
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          qty: number
          reason?: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          qty?: number
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      tracking_settings: {
        Row: {
          custom_body: string
          custom_enabled: boolean
          custom_head: string
          ga4_enabled: boolean
          ga4_id: string
          gtm_enabled: boolean
          gtm_id: string
          id: number
          meta_enabled: boolean
          meta_id: string
          test_mode: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          custom_body?: string
          custom_enabled?: boolean
          custom_head?: string
          ga4_enabled?: boolean
          ga4_id?: string
          gtm_enabled?: boolean
          gtm_id?: string
          id?: number
          meta_enabled?: boolean
          meta_id?: string
          test_mode?: boolean
          updated_at?: string
        }
        Update: {
          custom_body?: string
          custom_enabled?: boolean
          custom_head?: string
          ga4_enabled?: boolean
          ga4_id?: string
          gtm_enabled?: boolean
          gtm_id?: string
          id?: number
          meta_enabled?: boolean
          meta_id?: string
          test_mode?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      [_ in never]: never
    }
    Functions: {
      admin_exists: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_duplicate_pin: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      reset_document_duplicate: {
        Args: { _doc_id: string; _pin: string }
        Returns: undefined
      }
      set_duplicate_pin: {
        Args: { _new_pin: string; _old_pin?: string }
        Returns: undefined
      }
      storefront_settings: { Args: Record<PropertyKey, never>; Returns: Json }
      storefront_tracking_settings: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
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

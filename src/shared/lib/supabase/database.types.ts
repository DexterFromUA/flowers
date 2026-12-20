export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      language_packs: {
        Row: { locale: string; messages: Json; updated_at: string };
        Insert: { locale: string; messages: Json; updated_at?: string };
        Update: { locale?: string; messages?: Json; updated_at?: string };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
}

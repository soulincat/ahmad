import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export interface PortfolioItem {
  id: string;
  category: string;
  title: string;
  description?: string;
  collaboration?: string;
  date: string;
  media_url?: string;
  link_url?: string;
  user_id: string;
  created_at: string;
}
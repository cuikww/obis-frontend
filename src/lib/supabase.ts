import { createClient } from '@supabase/supabase-js';

// Menggunakan prefix NEXT_PUBLIC_ agar bisa dibaca di browser
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Supabase URL atau Anon Key tidak ditemukan di environment variables!");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
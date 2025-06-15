
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConnected = !!(supabaseUrl && supabaseAnonKey);

let supabase;

if (isSupabaseConnected) {
  supabase = createClient(supabaseUrl, supabaseAnonKey)
} else {
  console.error("Las variables de entorno de Supabase (URL y Anon Key) son obligatorias. Asegúrate de que tu proyecto Lovable está conectado a Supabase.");
  supabase = null;
}

export { supabase };

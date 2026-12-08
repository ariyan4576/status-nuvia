import { readEnv } from './env';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

/** The public (anon) connection details of the main Nuvia Supabase project, or null if not set. */
export function readSupabaseConfig(): SupabaseConfig | null {
  const url = readEnv('SUPABASE_URL');
  const anonKey = readEnv('SUPABASE_ANON_KEY');
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ''), anonKey };
}

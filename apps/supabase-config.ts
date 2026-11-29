const FALLBACK_SUPABASE_URL = "https://fsncymdbnxvcmnogzixt.supabase.co";
const FALLBACK_SUPABASE_ANON_KEY = "sb_publishable_oBQEgLjzM63jrRNjwvueag_tIs2jaKe";

export function getSupabaseConfig() {
  const url = (
    (import.meta.env?.VITE_SUPABASE_URL as string | undefined)?.trim() || FALLBACK_SUPABASE_URL
  ).replace(/\/+$/, "");
  const anonKey =
    (import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
    FALLBACK_SUPABASE_ANON_KEY;

  return { url, anonKey };
}

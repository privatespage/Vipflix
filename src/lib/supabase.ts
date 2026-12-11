import { createClient, SupabaseClient } from "@supabase/supabase-js";

export function getSupabaseAnon(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  return createClient(url, key);
}

export function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function assertAdmin(req: Request): boolean {
  const secret = process.env.ADMIN_SECRET || "";
  if (!secret) return false;
  const h = req.headers.get("x-admin-secret") || "";
  const auth = req.headers.get("authorization") || "";
  if (h && h === secret) return true;
  if (auth.startsWith("Bearer ") && auth.slice(7) === secret) return true;
  return false;
}

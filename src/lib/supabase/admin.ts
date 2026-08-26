import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * SERVICE-ROLE client. Bypasses Row Level Security entirely.
 *
 * ⚠️ Server-only. Never import this file from a Client Component, and never
 * expose SUPABASE_SERVICE_ROLE_KEY via a NEXT_PUBLIC_ variable. This file
 * will throw if accidentally bundled for the browser because
 * SUPABASE_SERVICE_ROLE_KEY is not defined client-side.
 *
 * Use ONLY for operations that legitimately require bypassing RLS, e.g.
 * inviting a new staff member via Supabase Auth admin APIs from
 * /admin/settings. Everything else should go through
 * `@/lib/supabase/server`, which respects the signed-in user's session
 * and the RLS policies in supabase/migrations.
 */
export function createAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error("createAdminClient must never be called from the browser.");
  }
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

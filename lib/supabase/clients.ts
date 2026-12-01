import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseKey, supabaseSecret, supabaseUrl } from "@/lib/auth-config";

/** Supabase client for server components and route handlers: reads and writes the person's login cookies. */
export async function serverClient() {
  const store = await cookies();
  return createServerClient(supabaseUrl(), supabaseKey(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          /* called from a server component, which can't set cookies; the proxy refreshes the session instead */
        }
      },
    },
  });
}

/** Admin client (secret key): can create one-time login links. Server only, never sent to the browser. */
export const adminClient = () => createClient(supabaseUrl(), supabaseSecret(), { auth: { autoRefreshToken: false, persistSession: false } });

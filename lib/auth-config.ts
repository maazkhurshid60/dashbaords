/* Which login the site uses, decided only by which server settings exist:
     Supabase sign-in  → NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or …_ANON_KEY) + SUPABASE_SECRET_KEY
                         (or SUPABASE_SERVICE_ROLE_KEY). Each person signs in with an emailed link.
     Shared password   → SITE_PASSWORD (what the site used before)
     Open              → neither (local development)
   With no Supabase settings nothing changes: the site behaves exactly as before. The secret key is server-only:
   never give it a NEXT_PUBLIC_ name. */

export const supabaseUrl = () => process.env.NEXT_PUBLIC_SUPABASE_URL || "";
export const supabaseKey = () => process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
export const supabaseSecret = () => process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export type AuthMode = "supabase" | "password" | "open";

export function authMode(): AuthMode {
  if (supabaseUrl() && supabaseKey() && supabaseSecret()) return "supabase";
  if (process.env.SITE_PASSWORD) return "password";
  return "open";
}

/** Safety net: these emails can always sign in and are always admins, even if Team Members is empty or Airtable is down.
    AUTH_ADMIN_EMAILS=you@company.com,other@company.com */
export const adminEmails = (): string[] =>
  (process.env.AUTH_ADMIN_EMAILS || "")
    .split(/[\s,;]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

/** A same-site path to go to after signing in; anything else (another site, "//evil.com") becomes "/". */
export const safeNext = (v: unknown): string => (typeof v === "string" && /^\/(?![/\\])/.test(v) ? v : "/");

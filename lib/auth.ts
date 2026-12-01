import "server-only";
import { authMode } from "./auth-config";
import { type Member, resolveAccess } from "./auth-members";
import { serverClient } from "./supabase/clients";

/** The signed-in person (name, email, role), or null: not signed in, no longer on the team, or the site isn't in
    Supabase sign-in mode. Safe to call from any server component or route handler. */
export async function currentMember(): Promise<Member | null> {
  if (authMode() !== "supabase") return null;
  try {
    const supabase = await serverClient();
    const { data } = await supabase.auth.getClaims();
    const email = typeof data?.claims?.email === "string" ? data.claims.email : "";
    return email ? await resolveAccess(email) : null;
  } catch {
    return null;
  }
}

import { NextResponse } from "next/server";
import { authMode, safeNext } from "@/lib/auth-config";
import { resolveAccess } from "@/lib/auth-members";
import { serverClient } from "@/lib/supabase/clients";

/* POST /api/auth/confirm  (form: token_hash, type, next)
   Finishes a login: checks the one-time token with Supabase (which sets the login cookies), then checks again that the
   person is still allowed in. Anyone who isn't is signed straight back out. */
const TYPES = new Set(["magiclink", "email", "signup", "recovery", "invite"]);

export async function POST(req: Request) {
  const to = (path: string) => NextResponse.redirect(new URL(path, req.url), 303);
  if (authMode() !== "supabase") return to("/login");
  const f = await req.formData().catch(() => null);
  const token_hash = typeof f?.get("token_hash") === "string" ? (f?.get("token_hash") as string) : "";
  const type = typeof f?.get("type") === "string" ? (f?.get("type") as string) : "";
  const next = safeNext(f?.get("next"));
  if (!token_hash || !TYPES.has(type)) return to("/login?error=link");

  const supabase = await serverClient();
  const { data, error } = await supabase.auth.verifyOtp({ type: type as "magiclink", token_hash });
  const email = data?.user?.email;
  if (error || !email) return to("/login?error=link");

  const member = await resolveAccess(email);
  if (!member) {
    await supabase.auth.signOut();
    return to("/login?error=denied");
  }
  return to(next);
}

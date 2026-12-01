import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseKey, supabaseUrl } from "@/lib/auth-config";

/* Used by proxy.ts: refreshes the person's login cookies on each request and says whether they are signed in.
   Returns the response to hand back (it carries any refreshed cookies) and the signed-in person's email, if any. */
export async function updateSession(req: NextRequest): Promise<{ res: NextResponse; email: string | null }> {
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(supabaseUrl(), supabaseKey(), {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  // getClaims() checks the login token's signature; it never trusts the cookie as-is.
  const { data } = await supabase.auth.getClaims();
  const email = typeof data?.claims?.email === "string" ? data.claims.email : null;
  return { res, email: data?.claims ? email || "" : null };
}

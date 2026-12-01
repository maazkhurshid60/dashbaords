import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authMode } from "@/lib/auth-config";
import { AUTH_COOKIE, authToken, sameToken, sitePassword } from "@/lib/site-auth";
import { updateSession } from "@/lib/supabase/proxy-session";

/* The login gate. Which login applies depends only on which settings exist (see lib/auth-config.ts):
     Supabase sign-in → each person signs in with an emailed link; pages go to /login, API calls get 401 JSON.
     Shared password  → SITE_PASSWORD, as before.
     Open             → no gate (local development). */
export async function proxy(req: NextRequest) {
  const mode = authMode();
  if (mode === "open") return NextResponse.next();
  const { pathname, search } = req.nextUrl;
  // Shared P.I.C.S links are opened by people without a login; those pages check their own link token + key.
  const shared = pathname.startsWith("/shared/") || pathname.startsWith("/api/shared/");

  if (mode === "supabase") {
    const { res, email } = await updateSession(req);
    const open = shared || pathname === "/login" || pathname.startsWith("/auth/") || pathname.startsWith("/api/auth/");
    if (open || email !== null) return res;
    if (pathname.startsWith("/api/")) return NextResponse.json({ ok: false, message: "Sign in required" }, { status: 401 });
    const url = new URL("/login", req.url);
    if (pathname !== "/") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  // Shared password (SITE_PASSWORD)
  const pw = sitePassword();
  if (pathname === "/login" || pathname === "/api/login" || shared) return NextResponse.next();
  const have = req.cookies.get(AUTH_COOKIE)?.value || "";
  if (have && sameToken(have, await authToken(pw))) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ ok: false, message: "Sign in required" }, { status: 401 });
  const url = new URL("/login", req.url);
  if (pathname !== "/") url.searchParams.set("next", pathname + search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|.*\\.(?:png|jpg|jpeg|svg|webp|ico|woff2?)$).*)"],
};

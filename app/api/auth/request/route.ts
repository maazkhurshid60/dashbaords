import { NextResponse } from "next/server";
import { authMode, safeNext } from "@/lib/auth-config";
import { isEmail, resolveAccess } from "@/lib/auth-members";
import { escHtml, sendEmail } from "@/lib/email.server";
import { siteOrigin } from "@/lib/site-origin";
import { adminClient } from "@/lib/supabase/clients";

/* POST /api/auth/request  { email, next? }
   Sends a one-time login link to the email — but only if that email is allowed in (Team Members, see lib/auth-members.ts).
   The answer is always the same ("if that email has access…"), so nobody can use this to find out who is on the team.
   The link is made with Supabase's admin API and sent through our own email (Resend), so Supabase's email settings
   are not involved. It opens /auth/confirm, which needs one click: email scanners that "open" links can't use it up. */

const GENERIC = "If that email has access, a login link is on its way. It works once and expires in about an hour.";

/* Best-effort limit (per server instance): 5 links per email and 20 per address in 10 minutes. */
const hits = ((globalThis as { __authHits?: Map<string, number[]> }).__authHits ??= new Map<string, number[]>());
function tooMany(key: string, max: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

export async function POST(req: Request) {
  if (authMode() !== "supabase") return NextResponse.json({ ok: false, message: "Personal sign-in isn't set up on this site" }, { status: 404 });
  try {
    const b = (await req.json().catch(() => ({}))) as { email?: unknown; next?: unknown };
    const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
    if (!isEmail(email)) return NextResponse.json({ ok: false, message: "Enter a valid email address" }, { status: 400 });

    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
    if (tooMany(`e:${email}`, 5) || tooMany(`ip:${ip}`, 20)) {
      return NextResponse.json({ ok: false, message: "Too many tries. Please wait a few minutes." }, { status: 429 });
    }

    const member = await resolveAccess(email);
    if (!member) return NextResponse.json({ ok: true, message: GENERIC }); // not on the team: say nothing, send nothing

    const { data, error } = await adminClient().auth.admin.generateLink({ type: "magiclink", email });
    const hashed = data?.properties?.hashed_token;
    if (error || !hashed) {
      console.error("[auth] generateLink failed", error?.message);
      return NextResponse.json({ ok: false, message: "Couldn't create a login link right now. Please try again." }, { status: 502 });
    }
    const type = data.properties.verification_type || "magiclink";
    const link = `${siteOrigin(req)}/auth/confirm?token_hash=${encodeURIComponent(hashed)}&type=${encodeURIComponent(type)}&next=${encodeURIComponent(safeNext(b.next))}`;

    const sent = await sendEmail({
      to: email,
      toName: member.name,
      subject: "Your VCG Intranet login link",
      html: `<div style="font-family:system-ui,sans-serif;font-size:14px;line-height:1.5;color:#1c1c28">
        <p>Hi ${escHtml(member.name)},</p>
        <p>Use this button to sign in to the VCG Intranet. The link works once and expires in about an hour.</p>
        <p><a href="${escHtml(link)}" style="display:inline-block;padding:9px 16px;background:#4b2bd6;color:#fff;border-radius:8px;text-decoration:none">Sign in</a></p>
        <p style="color:#6b6b7b;font-size:12px">If you didn't ask for this, you can ignore this email.</p></div>`,
      text: `Hi ${member.name},\n\nSign in to the VCG Intranet: ${link}\n\nThe link works once and expires in about an hour. If you didn't ask for this, ignore this email.`,
    });
    if (!sent.sent) console.error("[auth] login email not sent:", sent.reason);

    // Local development only: with no email provider set up, show the link instead so the flow can still be tried.
    const dev = process.env.NODE_ENV !== "production" && !sent.sent ? { devLink: link, devNote: sent.reason } : {};
    return NextResponse.json({ ok: true, message: GENERIC, ...dev });
  } catch (e) {
    console.error("[api/auth/request]", e);
    return NextResponse.json({ ok: false, message: "Something went wrong. Please try again." }, { status: 500 });
  }
}

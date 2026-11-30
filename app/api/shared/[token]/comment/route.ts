import { NextResponse } from "next/server";
import { AirtableError } from "@/lib/airtable.server";
import { addComment } from "@/lib/pics-comments";
import { accessFor, getShare } from "@/lib/pics-shares";

/* POST /api/shared/<token>/comment  { k, text }
   Leaves a comment on the shared P.I.C.S. Allowed for Commenter and Editor only, and only through a personal link
   (the anonymous "anyone with the link" access is Viewer, so it can't comment). Reachable without the team password,
   so everything is checked here: token, expiry, personal key and role. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const b = (await req.json().catch(() => ({}))) as { k?: unknown; text?: unknown };
    const lookup = await getShare(token);
    if (!lookup.ok) return NextResponse.json({ ok: false, message: lookup.reason === "expired" ? "This link has expired" : "Link not found" }, { status: lookup.reason === "expired" ? 410 : 404 });
    const share = lookup.share;
    const access = accessFor(share, typeof b.k === "string" ? b.k : null);
    if (!access || !access.who) return NextResponse.json({ ok: false, message: "Open your personal link to comment" }, { status: 403 });
    if (access.role === "Viewer") return NextResponse.json({ ok: false, message: "Your access is view only" }, { status: 403 });
    if (share.kind !== "pics") return NextResponse.json({ ok: false, message: "Comments aren't available here" }, { status: 400 });
    const c = await addComment({ targetId: share.targetId, token, author: access.who, role: access.role, text: typeof b.text === "string" ? b.text : "" });
    return NextResponse.json({ ok: true, id: c.id });
  } catch (e) {
    const status = e instanceof AirtableError ? e.status : 500;
    if (status >= 500 && status !== 503) console.error("[api/shared/comment]", e);
    return NextResponse.json({ ok: false, message: e instanceof Error ? e.message : "Couldn't save the comment" }, { status });
  }
}

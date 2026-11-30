import { NextResponse } from "next/server";
import { AirtableError, updateRecord } from "@/lib/airtable.server";
import { choice } from "@/lib/pics-airtable";
import { PICS_TABLES, loadPics } from "@/lib/pics-live";
import { accessFor, getShare } from "@/lib/pics-shares";

/* POST /api/shared/<token>/checklist  { k, atId, done }
   Editor only: ticks a checklist item of the shared P.I.C.S done (Completed) or not done (Not Started).
   Guards: valid token + personal key + Editor role; the share must include Checklists; the item must belong to the
   shared P.I.C.S; items that are in review, approved or rejected are left to the normal dashboard. Only the Status
   field can change, and the edit is logged in the Dashboard Sync Queue with the editor's name. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const fail = (message: string, status: number) => NextResponse.json({ ok: false, message }, { status });
  try {
    const { token } = await params;
    const b = (await req.json().catch(() => ({}))) as { k?: unknown; atId?: unknown; done?: unknown };
    const lookup = await getShare(token);
    if (!lookup.ok) return fail(lookup.reason === "expired" ? "This link has expired" : "Link not found", lookup.reason === "expired" ? 410 : 404);
    const share = lookup.share;
    const access = accessFor(share, typeof b.k === "string" ? b.k : null);
    if (!access || !access.who) return fail("Open your personal link", 403);
    if (access.role !== "Editor") return fail("Only editors can change checklist items", 403);
    if (share.kind !== "pics" || !share.include["Checklists"]) return fail("Checklists aren't part of this share", 403);
    if (typeof b.atId !== "string" || typeof b.done !== "boolean") return fail("Send atId and done", 400);

    const rec = (await loadPics()).data.records.find((r) => r.id === share.targetId);
    const item = rec?.checklist.find((c) => c.atId === b.atId);
    if (!rec || !item) return fail("That item isn't part of this P.I.C.S", 404);
    if (item.approvalStatus && item.approvalStatus !== "Not Started") return fail("This item is in review, so it can't be changed here", 409);

    const status = await choice(PICS_TABLES.checklist, "Status", b.done ? "Completed" : "Not Started");
    await updateRecord(PICS_TABLES.checklist, b.atId, { Status: status }, ["Status"], false, {
      dashboard: "PICS Operations",
      area: `Shared link · ${access.who} (Editor)`,
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    const status = e instanceof AirtableError ? e.status : 500;
    if (status >= 500 && status !== 503) console.error("[api/shared/checklist]", e);
    return NextResponse.json({ ok: false, message: e instanceof Error ? e.message : "Couldn't update the item" }, { status });
  }
}

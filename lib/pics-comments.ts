import "server-only";
import { AirtableError, createRecord, listRecords, str } from "./airtable.server";

/* Comments left on a shared P.I.C.S page by people with the Commenter or Editor role (OPS-22).

   STORAGE (same pattern as the shares table)
   • With PICS_COMMENTS_TABLE_ID set → one row per comment in that Airtable table.
   • Without it → kept in server memory. That is only for local development; in production a missing table is
     refused instead of pretending to save.

   Airtable table "P.I.C.S Comments" (create once, then set PICS_COMMENTS_TABLE_ID=tbl…):
     Summary (single line text, primary) · Comment (long text) · Target Record ID (single line text)
     Share Token (single line text) · Author (single line text) · Author Role (single line text) */

export interface Comment {
  id: string;
  targetId: string;
  token: string;
  author: string;
  role: string;
  text: string;
  /** ISO time. */
  at: string;
}

export const MAX_COMMENT = 2000;
/** Most comments one person can leave through one share link: stops a leaked link from flooding the page. */
export const MAX_PER_PERSON = 50;

const COMMENT_FIELDS = ["Summary", "Comment", "Target Record ID", "Share Token", "Author", "Author Role"] as const;
const tableId = () => process.env.PICS_COMMENTS_TABLE_ID || "";
export const commentsStorage = () => (tableId() ? "airtable" : "memory");

const mem = ((globalThis as { __picsComments?: Comment[] }).__picsComments ??= []);

/** All comments on one P.I.C.S, oldest first. */
export async function listComments(targetId: string): Promise<Comment[]> {
  if (!/^[\w.:-]+$/.test(targetId)) return [];
  if (!tableId()) return mem.filter((c) => c.targetId === targetId).sort((a, b) => a.at.localeCompare(b.at));
  const rows = await listRecords(tableId(), { filterByFormula: `{Target Record ID}='${targetId}'` });
  return rows
    .map((r) => ({
      id: r.id,
      targetId,
      token: str(r.fields["Share Token"]),
      author: str(r.fields["Author"]),
      role: str(r.fields["Author Role"]),
      text: str(r.fields["Comment"]),
      at: r.createdTime,
    }))
    .sort((a, b) => a.at.localeCompare(b.at));
}

export async function addComment(input: { targetId: string; token: string; author: string; role: string; text: string }): Promise<Comment> {
  const text = input.text.trim();
  if (!text) throw new AirtableError("Write a comment first", 400);
  if (text.length > MAX_COMMENT) throw new AirtableError(`Comments can be up to ${MAX_COMMENT} characters`, 400);

  const existing = await listComments(input.targetId);
  if (existing.filter((c) => c.token === input.token && c.author === input.author).length >= MAX_PER_PERSON) {
    throw new AirtableError("You've reached the comment limit for this link", 429);
  }

  if (!tableId()) {
    if (process.env.NODE_ENV === "production") throw new AirtableError("Comment storage isn't set up yet (PICS_COMMENTS_TABLE_ID)", 503);
    const c: Comment = { id: `mem_${Date.now()}_${mem.length}`, ...input, text, at: new Date().toISOString() };
    mem.push(c);
    return c;
  }
  const rec = await createRecord(
    tableId(),
    {
      Summary: text.replace(/\s+/g, " ").slice(0, 80),
      Comment: text,
      "Target Record ID": input.targetId,
      "Share Token": input.token,
      Author: input.author,
      "Author Role": input.role,
    },
    COMMENT_FIELDS,
    false,
    { dashboard: "PICS Operations", area: "Shared link · comment" },
  );
  return { id: rec.id, ...input, text, at: rec.createdTime };
}

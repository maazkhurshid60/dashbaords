import "server-only";
import { listRecords, str } from "./airtable.server";
import { adminEmails } from "./auth-config";

/* Who may sign in, and with what role — read from the Airtable "Team Members" table (the site has no user database).
   Allowed = a Team Members row whose Email matches AND "Active Roster" is ticked, or an email in AUTH_ADMIN_EMAILS.
   Role   = Admin if Intranet Role is "Admin" (or the email is in AUTH_ADMIN_EMAILS); otherwise "Team member".
   Team Members is cached for a short time, so a change there takes effect within about a minute. */

const TEAM = "tbl35kTjgPye2KTQ0";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type Role = "Admin" | "Team member";
export interface Member {
  /** Team Members record id; null for a safety-net admin with no row. */
  id: string | null;
  name: string;
  email: string;
  role: Role;
}

/** The Email column is free text: it may hold several addresses or extra words. */
const emailsOf = (v: unknown) =>
  str(v)
    .toLowerCase()
    .split(/[\s,;<>()]+/)
    .filter((e) => EMAIL_RE.test(e));

const nameFromEmail = (email: string) =>
  email
    .split("@")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ") || email;

export const isEmail = (v: string) => EMAIL_RE.test(v);

export async function resolveAccess(emailRaw: string): Promise<Member | null> {
  const email = emailRaw.trim().toLowerCase();
  if (!isEmail(email)) return null;
  const fixedAdmin = adminEmails().includes(email);

  let rows;
  try {
    rows = await listRecords(TEAM, { fields: ["Name", "Email", "Intranet Role", "Active Roster"] });
  } catch (e) {
    console.error("[auth] could not read Team Members", e);
    rows = null;
    if (!fixedAdmin) return null; // Airtable unreachable: only the safety-net admins get in
  }

  // Several rows can share an email (duplicates): prefer the one that is on the roster, then one that has a role.
  const rank = (r: { fields: Record<string, unknown> }) => (r.fields["Active Roster"] ? 2 : 0) + (str(r.fields["Intranet Role"]) ? 1 : 0);
  const row = (rows ?? []).filter((r) => emailsOf(r.fields["Email"]).includes(email)).sort((a, b) => rank(b) - rank(a))[0] ?? null;

  if (!fixedAdmin && !(row && row.fields["Active Roster"])) return null;
  const typedName = row ? str(row.fields["Name"]).trim() : "";
  return {
    id: row?.id ?? null,
    name: typedName && !isEmail(typedName) ? typedName : nameFromEmail(email),
    email,
    role: fixedAdmin || (row && str(row.fields["Intranet Role"]) === "Admin") ? "Admin" : "Team member",
  };
}

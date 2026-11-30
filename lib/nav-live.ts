import "server-only";
import { listRecords, str } from "./airtable.server";

/* Sidebar menu from Airtable ("Site Map & Architecture").
   Rows with Product = "VCG Intranet" are the menu. Order: the optional "Menu Order" number column, else creation order:
     Page Name   → the label
     Live URL    → the page's path on this site, e.g. /pics
     Page Status → "Live" makes it a link; anything else (In Development, QA & Testing, …) shows as "Soon"
   If there are no such rows, or Airtable can't be read, this returns null and the sidebar keeps the menu
   typed into components/AppShell.tsx, so the menu can never come out empty. */

export const SITE_MAP_TABLE = "tblElR6EYDtchNnRu";
export const INTRANET_PRODUCT = "VCG Intranet";

/** The order of the menu typed into components/AppShell.tsx — the tie-breaker when Airtable gives no order. */
const BUILT_IN_ORDER = [
  "Home", "Departments", "Tools", "Team Resources", "ANT Connector", "Social Impact", "Operations",
  "Productivity", "Product", "Communications", "Marketing & Sales", "Briefs Hub", "DAM", "Automations",
];

export interface NavEntry {
  label: string;
  /** Present only for Live pages. Always a path on this site (starts with a single "/"). */
  href?: string;
}

/** Only same-site paths are accepted, so a typo (or a bad edit) in Airtable can't point the menu at another site. */
const sitePath = (v: string) => {
  const s = v.trim();
  return /^\/(?!\/)[\w\-./]*$/.test(s) ? s : "";
};

export async function loadNavEntries(): Promise<NavEntry[] | null> {
  try {
    // No `fields` list on purpose: "Menu Order" is optional, and asking Airtable for a column that doesn't exist is an error.
    const rows = await listRecords(SITE_MAP_TABLE, { filterByFormula: `{Product}='${INTRANET_PRODUCT}'` });
    // Airtable doesn't promise any order. Sort by the "Menu Order" number column when the table has one (rows without a
    // number go last); ties and rows without one keep the order they were created in.
    const order = (r: (typeof rows)[number]) => {
      const n = Number(str(r.fields["Menu Order"]));
      return Number.isFinite(n) && str(r.fields["Menu Order"]) !== "" ? n : Number.POSITIVE_INFINITY;
    };
    // createdTime is only accurate to the second, so rows made together can tie: next rule is the built-in menu order,
    // then creation time (new pages the built-in list doesn't know about go after it).
    const builtIn = (r: (typeof rows)[number]) => {
      const i = BUILT_IN_ORDER.indexOf(str(r.fields["Page Name"]).trim());
      return i === -1 ? Number.POSITIVE_INFINITY : i;
    };
    rows.sort((a, b) => {
      const oa = order(a);
      const ob = order(b);
      if (oa !== ob) return oa < ob ? -1 : 1;
      const ba = builtIn(a);
      const bb = builtIn(b);
      if (ba !== bb) return ba < bb ? -1 : 1;
      return a.createdTime.localeCompare(b.createdTime);
    });
    const out: NavEntry[] = [];
    for (const r of rows) {
      const label = str(r.fields["Page Name"]).trim();
      if (!label) continue;
      const path = sitePath(str(r.fields["Live URL"]));
      const live = str(r.fields["Page Status"]).trim() === "Live";
      out.push(live && path ? { label, href: path } : { label });
    }
    return out.length ? out : null;
  } catch {
    return null;
  }
}

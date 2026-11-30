"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/* The two interactive pieces of a shared page (OPS-22): the comment box (Commenter + Editor) and ticking checklist
   items (Editor). They only send the person's private key (?k=) back to the API, which re-checks token, key and role. */

async function post(url: string, body: unknown): Promise<{ ok: boolean; message?: string }> {
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = (await r.json().catch(() => ({}))) as { ok?: boolean; message?: string };
    return { ok: r.ok && j.ok !== false, message: j.message };
  } catch {
    return { ok: false, message: "Network error — nothing was saved" };
  }
}

export function CommentForm({ token, k }: { token: string; k: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    setErr("");
    const r = await post(`/api/shared/${token}/comment`, { k, text });
    setBusy(false);
    if (!r.ok) return setErr(r.message || "Couldn't post the comment");
    setText("");
    router.refresh();
  }

  return (
    <form onSubmit={send} className="space-y-2">
      <textarea
        className="field"
        rows={3}
        maxLength={2000}
        placeholder="Write a comment…"
        aria-label="Comment"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="flex items-center gap-3">
        <button type="submit" className="btn btn-brand btn-sm" disabled={busy || !text.trim()}>
          {busy ? "Posting…" : "Post comment"}
        </button>
        {err && <span className="text-[12.5px] font-semibold text-bad">{err}</span>}
      </div>
    </form>
  );
}

export interface EditableItem {
  atId: string;
  item: string;
  due: string;
  done: boolean;
  overdue: boolean;
  /** In review / approved / rejected: shown but not changeable here. */
  locked: boolean;
}

export function EditableChecklist({ token, k, items }: { token: string; k: string; items: EditableItem[] }) {
  const router = useRouter();
  const [done, setDone] = useState<Record<string, boolean>>(() => Object.fromEntries(items.map((i) => [i.atId, i.done])));
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");

  async function toggle(i: EditableItem) {
    if (busy) return;
    const next = !done[i.atId];
    setBusy(i.atId);
    setErr("");
    setDone((d) => ({ ...d, [i.atId]: next }));
    const r = await post(`/api/shared/${token}/checklist`, { k, atId: i.atId, done: next });
    setBusy(null);
    if (!r.ok) {
      setDone((d) => ({ ...d, [i.atId]: !next }));
      return setErr(r.message || "Couldn't update the item");
    }
    router.refresh();
  }

  return (
    <div>
      <ul className="divide-y divide-line text-[13px]">
        {items.map((i) => (
          <li key={i.atId} className="flex items-start gap-3 py-2">
            <input
              type="checkbox"
              className="mt-0.5 size-4 shrink-0 accent-[var(--color-brand)]"
              checked={!!done[i.atId]}
              disabled={i.locked || busy !== null}
              onChange={() => void toggle(i)}
              aria-label={i.item}
            />
            <span className={done[i.atId] ? "flex-1 text-muted line-through" : "flex-1"}>{i.item}</span>
            <span className="shrink-0 text-muted">
              {i.locked ? "In review" : done[i.atId] ? "Done" : i.overdue ? "Overdue" : "Upcoming"}
              {i.due ? ` · ${i.due}` : ""}
            </span>
          </li>
        ))}
      </ul>
      {err && <p className="mt-2 text-[12.5px] font-semibold text-bad">{err}</p>}
    </div>
  );
}

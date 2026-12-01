"use client";

import { useState } from "react";

/* Personal sign-in: the person types their email and gets a one-time login link (only if they are on the team). */
export function EmailLoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [devLink, setDevLink] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr("");
    setMsg("");
    setDevLink("");
    try {
      const r = await fetch("/api/auth/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, next }) });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; message?: string; devLink?: string };
      if (!r.ok || j.ok === false) setErr(j.message || "Something went wrong. Please try again.");
      else {
        setMsg(j.message || "Check your email for a login link.");
        if (j.devLink) setDevLink(j.devLink);
      }
    } catch {
      setErr("Network error. Please try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <input
        type="email"
        required
        autoFocus
        autoComplete="email"
        placeholder="Your work email"
        aria-label="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="h-11 w-full rounded-xl border border-line bg-white px-4 text-[14px] outline-none focus:ring-2 focus:ring-brand"
      />
      {err && <p className="text-[12.5px] font-semibold text-bad">{err}</p>}
      {msg && <p className="text-[12.5px] font-semibold text-good">{msg}</p>}
      {devLink && (
        <p className="break-all rounded-xl bg-plane p-3 text-[11.5px] text-ink-2">
          Local development only: email isn&apos;t set up, so here is the link. <a className="font-bold text-brand underline" href={devLink}>Open it</a>
        </p>
      )}
      <button type="submit" disabled={busy || !email} className="btn btn-brand w-full justify-center">
        {busy ? "Sending…" : "Email me a login link"}
      </button>
    </form>
  );
}

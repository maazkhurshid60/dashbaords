import type { Metadata } from "next";
import { authMode, safeNext } from "@/lib/auth-config";
import { EmailLoginForm } from "./EmailLoginForm";

export const metadata: Metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  denied: "That email doesn't have access to the intranet. Ask an admin to add you to the team.",
  link: "That login link didn't work (it may have been used or expired). Ask for a new one.",
};

/* Sign-in. Rendered without the app shell (see AppShell's bare-route check). Shows the personal email sign-in when
   Supabase is set up (lib/auth-config.ts), otherwise the shared-password form used before. */
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next = "/", error } = await searchParams;
  const personal = authMode() === "supabase";
  return (
    <main className="grid min-h-screen place-items-center bg-shell px-4">
      <div className="card w-full max-w-sm space-y-4 p-8">
        <div>
          <div className="eyebrow text-brand">VCG Intranet</div>
          <h1 className="mt-1 text-[24px] font-extrabold">Sign in</h1>
          <p className="mt-1 text-[13px] text-ink-2">
            {personal ? "Enter your work email and we'll send you a login link." : "Enter the team password to open the dashboards."}
          </p>
        </div>
        {personal ? (
          <>
            {error && ERRORS[error] && <p className="text-[12.5px] font-semibold text-bad">{ERRORS[error]}</p>}
            <EmailLoginForm next={safeNext(next)} />
          </>
        ) : (
          <form method="post" action="/api/login" className="space-y-4">
            <input type="hidden" name="next" value={next} />
            <input
              type="password"
              name="password"
              required
              autoFocus
              autoComplete="current-password"
              placeholder="Password"
              aria-label="Password"
              className="h-11 w-full rounded-xl border border-line bg-white px-4 text-[14px] outline-none focus:ring-2 focus:ring-brand"
            />
            {error && <p className="text-[12.5px] font-semibold text-bad">That password isn&apos;t right. Try again.</p>}
            <button type="submit" className="btn btn-brand w-full justify-center">
              Sign in
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import { safeNext } from "@/lib/auth-config";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false }, referrer: "no-referrer" };

/* The page the emailed link opens. It only shows a button: the login happens when the person clicks it (POST), so
   email scanners and link previews that merely open the link can't use up the one-time login. */
export default async function ConfirmPage({ searchParams }: { searchParams: Promise<{ token_hash?: string; type?: string; next?: string }> }) {
  const { token_hash, type, next } = await searchParams;
  const valid = !!token_hash && !!type;
  return (
    <main className="grid min-h-screen place-items-center bg-shell px-4">
      <form method="post" action="/api/auth/confirm" className="card w-full max-w-sm space-y-4 p-8">
        <div>
          <div className="eyebrow text-brand">VCG Intranet</div>
          <h1 className="mt-1 text-[24px] font-extrabold">Sign in</h1>
          <p className="mt-1 text-[13px] text-ink-2">{valid ? "Click the button to finish signing in." : "This sign-in link isn't complete. Ask for a new one."}</p>
        </div>
        {valid ? (
          <>
            <input type="hidden" name="token_hash" value={token_hash} />
            <input type="hidden" name="type" value={type} />
            <input type="hidden" name="next" value={safeNext(next)} />
            <button type="submit" className="btn btn-brand w-full justify-center">
              Sign in
            </button>
          </>
        ) : (
          <a href="/login" className="btn btn-brand w-full justify-center">
            Back to sign in
          </a>
        )}
      </form>
    </main>
  );
}

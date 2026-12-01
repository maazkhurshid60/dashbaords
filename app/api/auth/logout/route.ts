import { NextResponse } from "next/server";
import { authMode } from "@/lib/auth-config";
import { serverClient } from "@/lib/supabase/clients";

/* POST /api/auth/logout — signs the person out (clears their login cookies). */
export async function POST() {
  if (authMode() === "supabase") {
    const supabase = await serverClient();
    await supabase.auth.signOut();
  }
  return NextResponse.json({ ok: true });
}

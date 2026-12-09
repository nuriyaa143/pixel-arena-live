import { type NextRequest, NextResponse } from "next/server";
import { sessionDatabase } from "../../../lib/supabase";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code) return NextResponse.redirect(new URL("/admin/login?status=confirm-error", request.url));
  const client = await sessionDatabase();
  const { error } = await client.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL("/admin/login?status=confirm-error", request.url));
  await client.auth.signOut({ scope: "local" });
  return NextResponse.redirect(new URL("/admin/login?status=confirmed", request.url));
}

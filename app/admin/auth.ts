import "server-only";
import { redirect } from "next/navigation";
import { sessionDatabase } from "../lib/supabase";

export async function requireOwner() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY) redirect("/admin/login?status=config");
  const client = await sessionDatabase();
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) redirect("/admin/login");
  const permission = await client.rpc("pa_is_owner");
  if (permission.error || permission.data !== true) redirect("/admin/login?status=owner");
  return client;
}

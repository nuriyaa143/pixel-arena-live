"use server";

import { redirect } from "next/navigation";
import { sessionDatabase } from "../../lib/supabase";

export async function signIn(form: FormData) {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !password || password.length > 256) {
    redirect("/admin/login?status=invalid");
  }

  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY) redirect("/admin/login?status=config");
  const client = await sessionDatabase();
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) redirect("/admin/login?status=invalid");
  const { data, error: permissionError } = await client.rpc("pa_is_owner");
  if (permissionError || data !== true) {
    await client.auth.signOut({ scope: "local" });
    redirect("/admin/login?status=owner");
  }
  redirect("/admin");
}

export async function activate(form: FormData) {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!process.env.ARENA_OWNER_EMAIL || email !== process.env.ARENA_OWNER_EMAIL.toLowerCase() ||
      password.length < 12 || password.length > 72) {
    redirect("/admin/login?status=activation");
  }

  const client = await sessionDatabase();
  const origin = process.env.ARENA_ADMIN_ORIGIN;
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: origin ? { emailRedirectTo: new URL("/admin/login/confirm", origin).href } : undefined,
  });
  if (data.session) await client.auth.signOut({ scope: "local" });
  if (error) redirect("/admin/login?status=mail-error");
  redirect("/admin/login?status=mail");
}

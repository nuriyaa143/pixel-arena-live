"use server";

import { redirect } from "next/navigation";
import { requireOwner } from "./auth";
import { validDate, validZone } from "../lib/booking";

const bookingActions = ["complete", "cancel", "pay", "void_payment"] as const;
const parseAmount = (text: string) => {
  const clean = text.trim().replace(",", ".");
  if (!/^\d{1,6}(?:\.\d{1,2})?$/.test(clean)) return NaN;
  return Math.round(Number(clean) * 100);
};
const value = (form: FormData, key: string) => String(form.get(key) ?? "");
const result = (date: string, status: string, section: string): never =>
  redirect(`/admin?date=${encodeURIComponent(date)}&status=${status}#${section}`);

export async function updateStation(form: FormData) {
  const client = await requireOwner();
  const date = carryDate(form);
  const zone = value(form, "zone");
  const code = value(form, "code").trim().toUpperCase();
  if (!validZone(zone) || !/^[A-Z0-9-]{2,24}$/.test(code)) result(date, "invalid", "stations");
  const { error } = await client.rpc("pa_admin_station", { p_code: code, p_zone: zone, p_active: form.get("active") === "yes" });
  result(date, error?.message === "station_has_bookings" ? "station-booked" : error ? "failed" : "saved", "stations");
}

export async function updateRates(form: FormData) {
  const client = await requireOwner();
  const date = carryDate(form);
  const zone = value(form, "zone");
  const hourly = parseAmount(value(form, "hourly"));
  const bundle = parseAmount(value(form, "bundle"));
  if (!validZone(zone) || !Number.isSafeInteger(hourly) || !Number.isSafeInteger(bundle) ||
      hourly > 10000000 || bundle > 10000000) result(date, "invalid", "rates");
  const { error } = await client.rpc("pa_admin_rates", { p_zone: zone, p_hourly: hourly, p_package: bundle });
  result(date, error ? "failed" : "saved", "rates");
}

export async function updateBooking(form: FormData) {
  const client = await requireOwner();
  const date = carryDate(form);
  const id = value(form, "id");
  const action = value(form, "action") as (typeof bookingActions)[number];
  const method = value(form, "method");
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id) || !bookingActions.includes(action) ||
      (action === "pay" && method !== "cash" && method !== "card") ||
      ((action === "cancel" || action === "void_payment") && form.get("confirm") !== "yes")) {
    result(date, "invalid", "bookings");
  }
  const { error } = await client.rpc("pa_admin_booking", { p_id: id, p_action: action, p_method: method || null });
  result(date, error?.message === "payment_active" ? "paid" : error ? "failed" : "saved", "bookings");
}

export async function signOut() {
  const client = await requireOwner();
  await client.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

function carryDate(form: FormData) {
  const day = value(form, "date");
  return validDate(day) ? day : "";
}

export async function removeBooking(form: FormData) {
  const client = await requireOwner();
  const date = carryDate(form);
  const id = value(form, "id");
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id) || form.get("confirm") !== "yes") result(date,"invalid","bookings");
  const {error} = await client.rpc("pa4_remove_cancelled_booking", {p_id:id});
  result(date,error?"failed":"saved","bookings");
}

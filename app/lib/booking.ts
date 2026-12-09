import type { ZoneId } from "../demo";

export type Rate = { id: ZoneId; hourlyCents: number; packageCents: number; stations: string[] };
export type BookingSelection = { date: string; hour: number; duration: 1 | 3 };
export type Receipt = { code: string; totalCents: number };

export function bookingDay() {
  const fields = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Baku", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts();
  const value = (name: string) => fields.find((field) => field.type === name)?.value;
  return `${value("year")}-${value("month")}-${value("day")}`;
}

export function validDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

export function validSelection(date: string, hour: number, duration: number) {
  return validDate(date) && Number.isInteger(hour) && hour >= 12 && hour <= 22 &&
    (duration === 1 || duration === 3) && hour + duration <= 23;
}

export function validZone(value: string): value is ZoneId {
  return value === "pc" || value === "ps" || value === "vr";
}

export function money(cents: number) {
  return `${new Intl.NumberFormat("az-AZ", { maximumFractionDigits: 2 }).format(cents / 100)} ₼`;
}

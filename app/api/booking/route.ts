import { type NextRequest, NextResponse } from "next/server";
import { validSelection, validZone } from "../../lib/booking";
import { publicDatabase } from "../../lib/supabase";

function fail(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const date = query.get("date");
  const database = publicDatabase();
  if (date === null) {
    const { data, error } = await database.rpc("pa_catalog");
    return error ? fail("Qiymətlər hazırda yüklənmir.", 503) : NextResponse.json({ rates: data });
  }

  const zone = query.get("zone") ?? "";
  const hour = Number(query.get("hour"));
  const duration = Number(query.get("duration"));
  if (!validZone(zone) || !validSelection(date, hour, duration)) return fail("Tarix və saatı yoxla.", 400);
  const { data, error } = await database.rpc("pa_availability", {
    p_day: date, p_hour: hour, p_duration: duration, p_zone: zone,
  });
  if (!error) return NextResponse.json({ available: data });
  if (error.code === "22023") return fail("Bu vaxt seçilə bilmir. Başqa tarix və ya saat seç.", 400);
  return fail("Boş yerləri yoxlamaq mümkün olmadı.", 503);
}

export async function POST(request: NextRequest) {
  if (Number(request.headers.get("content-length")) > 4096) return fail("Məlumat çox uzundur.", 413);
  let values: Record<string, unknown>;
  try {
    const content = await request.text();
    if (content.length > 4096) return fail("Məlumat çox uzundur.", 413);
    const parsed: unknown = JSON.parse(content);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return fail("Məlumatı yoxla.", 400);
    values = parsed as Record<string, unknown>;
  } catch {
    return fail("Məlumatı yoxla.", 400);
  }
  const { date, hour, duration, station, name, phone, requestId, expected } = values;
  if (typeof date !== "string" || typeof hour !== "number" || typeof duration !== "number" ||
      !validSelection(date, hour, duration) || typeof station !== "string" || !/^[A-Z0-9-]{2,24}$/.test(station) ||
      typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100 || typeof phone !== "string" ||
      phone.length > 30 || !/^\+?[0-9]{7,15}$/.test(phone.trim().replace(/[\s()-]/g, "")) ||
      typeof expected !== "number" || !Number.isInteger(expected) || expected < 0 || expected > 10000000 ||
      typeof requestId !== "string" || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(requestId)) {
    return fail("Tarix, oyun yeri və əlaqə məlumatlarını yoxla.", 400);
  }

  const { data, error } = await publicDatabase().rpc("pa_book", {
    p_request: requestId, p_day: date, p_hour: hour, p_duration: duration, p_station: station,
    p_name: name, p_phone: phone, p_expected: expected,
  });
  if (!error) return NextResponse.json(data, { status: 201 });
  if (error.code === "23P01") return fail("Bu yer artıq doludur. Başqa yer seç.", 409);
  if (error.message === "price_changed") return fail("Qiymət dəyişib. Yeni qiyməti yoxla və yenidən təsdiqlə.", 412);
  if (error.code === "22023") return fail("Bu vaxt seçilə bilmir. Tarix və saatı yoxla.", 400);
  return fail("Bronu təsdiqləmək mümkün olmadı. Yenidən yoxla.", 503);
}

import { bookingDay, money, validDate } from "../lib/booking";
import { requireOwner } from "./auth";
import { signOut, updateBooking, updateRates, updateStation, removeBooking } from "./actions";

export const dynamic = "force-dynamic";

const labels: Record<string, string> = { pc: "PC", ps: "PlayStation", vr: "VR" };
const statuses: Record<string, string> = { confirmed: "Təsdiqlənib", completed: "Tamamlanıb", cancelled: "Ləğv edilib" };
const notices: Record<string, string> = {
  saved: "Dəyişiklik saxlanıldı.", invalid: "Məlumatları və təsdiq seçimini yoxla.",
  failed: "Dəyişiklik saxlanılmadı.", "station-booked": "Bu oyun yerində qarşıdakı bron var.",
  paid: "Rezervasiyanı ləğv etməzdən əvvəl ödəniş qeydini ləğv et.",
};

type Payment = { id: number; method: "card" | "cash"; amount_cents: number; received_at: string; voided_at: string | null };
type Booking = { date?: string; id: string; code: string; station: string; name: string; phone: string; hour: string; duration: number;
  totalCents: number; status: "confirmed" | "completed" | "cancelled"; payments: Payment[] };
type Snapshot = { zones: { id: string; hourly_cents: number; package_cents: number }[];
  stations: { id: number; zone_id: string; code: string; active: boolean }[];
  bookings: Booking[]; activeStations: number; bookedHours: number; dailyRevenue: number; monthlyRevenue: number };

function BookingActions({ booking, date }: { booking: Booking; date: string }) {
  if (booking.status === "cancelled") return <form action={removeBooking}>
    <input type="hidden" name="id" value={booking.id}/><input type="hidden" name="date" value={date}/>
    <label className="admin-check"><input type="checkbox" name="confirm" value="yes" required/> Silinməni təsdiqlə</label>
    <button className="button outline">Paneldən sil</button></form>;
  const paid = booking.payments.some((payment) => !payment.voided_at);
  return <div className="admin-actions">
    {booking.status === "confirmed" && <form action={updateBooking}>
      <input type="hidden" name="id" value={booking.id} /><input type="hidden" name="date" value={date} />
      <button className="button outline" name="action" value="complete">Tamamla</button>
    </form>}
    {!paid && <form action={updateBooking}>
      <input type="hidden" name="id" value={booking.id} /><input type="hidden" name="date" value={date} />
      <select name="method" aria-label="Ödəniş üsulu"><option value="cash">Nağd</option><option value="card">Kart</option></select>
      <button className="button outline" name="action" value="pay">Ödənişi qeyd et</button>
    </form>}
    {(paid || booking.status === "confirmed") && <details>
      <summary>{paid ? "Ödəniş qeydini ləğv et" : "Rezervasiyanı ləğv et"}</summary>
      <form action={updateBooking}>
        <input type="hidden" name="id" value={booking.id} /><input type="hidden" name="date" value={date} />
        <label className="admin-check"><input type="checkbox" name="confirm" value="yes" required /> Təsdiqləyirəm</label>
        <button className="button outline" name="action" value={paid ? "void_payment" : "cancel"}>Ləğvi təsdiqlə</button>
      </form>
    </details>}
  </div>;
}

const paymentTime = new Intl.DateTimeFormat("az-AZ", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Baku" });

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ date?: string; status?: string; page?: string }> }) {
  const client = await requireOwner();
  const query = await searchParams;
  const filter = query.date && validDate(query.date) ? query.date : "";
  const date = filter || bookingDay();
  const requestedPage = Number(query.page || 1);
  const page = Number.isInteger(requestedPage) && requestedPage >= 1 && requestedPage <= 10000 ? requestedPage : 1;
  const list = await client.rpc("pa3_admin_booking_list", {p_day: filter || null, p_page: page});
  const bookingList = list.data as {rows: Booking[];hasMore:boolean} | null;
  const { data, error } = await client.rpc("pa_admin_snapshot", { p_day: date });
  const snapshot = data as Snapshot | null;
  const availableHours = snapshot ? (snapshot.activeStations + new Set(
    snapshot.bookings.filter((booking) => booking.status !== "cancelled" &&
      snapshot.stations.some((station) => station.code === booking.station && !station.active))
      .map((booking) => booking.station),
  ).size) * 11 : 0;
  const occupancy = snapshot && availableHours > 0
    ? Math.round(snapshot.bookedHours / availableHours * 100) : null;
  return <main className="shell admin-dashboard">
    <header className="admin-header">
      <div><div className="section-tag"><span /> PIXEL ARENA</div><h1>İdarə paneli</h1></div>
      <form action={signOut}><button className="button outline">Çıxış</button></form>
    </header>
    <nav className="admin-nav" aria-label="İdarə panelinin bölmələri">
      <a href="#summary">Göstəricilər</a><a href="#bookings">Rezervasiyalar</a><a href="#stations">Oyun yerləri</a><a href="#rates">Qiymətlər</a><a href="/admin/reviews">Rəylər</a><a href="/admin/messages">Mesajlar</a><a href="/admin/content">Məzmun</a>
    </nav>
    <form className="admin-date">
      <label>Tarix <input type="date" name="date" defaultValue={filter} /></label>
      <button className="button outline">Göstər</button>
    </form>
    {query.status && Object.hasOwn(notices, query.status) && <p className="admin-notice" role="status">{notices[query.status]}</p>}
    {error || !snapshot ? <p role="alert">Məlumatlar yüklənmədi. Səhifəni yenilə.</p> : <>
      <section id="summary" className="admin-section" aria-labelledby="summary-title">
        <h2 id="summary-title">Göstəricilər</h2>
        <dl className="admin-metrics">
          <div className="panel"><dt>Bron saatları</dt><dd>{snapshot.bookedHours}</dd></div>
          <div className="panel"><dt>Rezervasiya doluluğu</dt><dd>{occupancy === null ? "—" : `${occupancy}%`}</dd></div>
          <div className="panel"><dt>Günlük gəlir</dt><dd>{money(snapshot.dailyRevenue)}</dd></div>
          <div className="panel"><dt>Aylıq gəlir</dt><dd>{money(snapshot.monthlyRevenue)}</dd></div>
        </dl>
        <p className="admin-note">Doluluq 12:00–23:00 aralığındakı bron saatlarının oyun yerlərinin ümumi saatlarına nisbətidir. Gəlir arenada qeydə alınmış ödənişlərdən hesablanır.</p>
      </section>
      <section id="bookings" className="admin-section" aria-labelledby="bookings-title">
        <h2 id="bookings-title">Rezervasiyalar</h2>
        {list.error || !bookingList ? <p role="alert">Rezervasiyalar yüklənmədi.</p> : bookingList.rows.length === 0 ? <p className="admin-note">Rezervasiya yoxdur.</p> :
          <div className="admin-bookings">{bookingList.rows.map((booking) => <article className="panel admin-box" key={booking.id}>
            <div className="admin-booking-title"><h3>{booking.station} · {booking.date} · {booking.hour}</h3><span>{statuses[booking.status]}</span></div>
            <p>{booking.code} · {booking.duration} saat · {money(booking.totalCents)}</p>
            <p>{booking.name} · <a href={`tel:${booking.phone}`}>{booking.phone}</a></p>
            {booking.payments.map((payment) => <p className="admin-note" key={payment.id}>
              {payment.method === "cash" ? "Nağd" : "Kart"} · {money(payment.amount_cents)} · {paymentTime.format(new Date(payment.received_at))}
              {payment.voided_at && " · Qeyd ləğv edilib"}
            </p>)}
            <BookingActions booking={booking} date={filter} />
          </article>)}</div>}
        <nav className="admin-nav">{page>1&&<a href={`/admin?date=${filter}&page=${page-1}#bookings`}>Əvvəlki</a>}{bookingList?.hasMore&&page<10000&&<a href={`/admin?date=${filter}&page=${page+1}#bookings`}>Növbəti</a>}</nav>
      </section>
      <section id="stations" className="admin-section" aria-labelledby="stations-title">
        <h2 id="stations-title">Oyun yerləri</h2>
        <div className="admin-stations">{snapshot.stations.map((station) => <form className="panel admin-box" action={updateStation} key={station.id}>
          <input type="hidden" name="code" value={station.code} /><input type="hidden" name="zone" value={station.zone_id} />
          <input type="hidden" name="date" value={date} /><input type="hidden" name="active" value={station.active ? "no" : "yes"} />
          <strong>{station.code}</strong><p>{labels[station.zone_id]} · {station.active ? "Aktivdir" : "Bağlıdır"}</p>
          <button className="button outline">{station.active ? "Yeri bağla" : "Yeri aktivləşdir"}</button>
        </form>)}</div>
        <form className="panel admin-box admin-form admin-new" action={updateStation}>
          <h3>Yeni oyun yeri</h3>
          <input type="hidden" name="date" value={date} />
          <label>Kod<input name="code" placeholder="PC-05" required minLength={2} maxLength={24} /></label>
          <label>Zona<select name="zone">{Object.entries(labels).map(([id, label]) => <option value={id} key={id}>{label}</option>)}</select></label>
          <label className="admin-check"><input type="checkbox" name="active" value="yes" /> Dərhal aktivləşdir</label>
          <button className="button primary">Oyun yerini əlavə et</button>
        </form>
      </section>
      <section id="rates" className="admin-section" aria-labelledby="rates-title">
        <h2 id="rates-title">Qiymətlər</h2>
        <div className="admin-stations">{snapshot.zones.map((zone) => <form className="panel admin-box admin-form" action={updateRates} key={zone.id}>
          <input type="hidden" name="date" value={date} /><input type="hidden" name="zone" value={zone.id} />
          <h3>{labels[zone.id]}</h3>
          <label>Saatlıq (₼)<input name="hourly" type="number" min="0" max="100000" step=".01" defaultValue={zone.hourly_cents / 100} required /></label>
          <label>3 saatlıq paket (₼)<input name="bundle" type="number" min="0" max="100000" step=".01" defaultValue={zone.package_cents / 100} required /></label>
          <button className="button primary">Qiymətləri saxla</button>
        </form>)}</div>
      </section>
    </>}
  </main>;
}

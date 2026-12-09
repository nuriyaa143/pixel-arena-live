"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Check, Clock3, Gamepad2, Headset, Menu, Monitor, Sparkles, Trophy, UserRound, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { dateKey, events, players, times, zones, type ZoneId } from "./demo";
import { navigation, type ArenaPath } from "./routes";
import VideoIntro from "./video-intro";
import Contact from "./contact";
import Reviews from "./reviews";
import { About, EditorialArticle, Universe } from "./editorial";
import { liveArticles,safeImage,type PublicContent } from "./lib/content";
import { bookingDay, money, type Rate, type Receipt } from "./lib/booking";

const zoneIcons = { pc: Monitor, ps: Gamepad2, vr: Headset };
type DialogView = "booking" | "profile";
type Reservation = { date: string; time: string; station: string; code: string; duration: 1 | 3; totalCents?: number };
const introKey = "pixel-arena:intro:v6";
const bookingKey = "pixel-arena:demo-bookings:v1";

function readReservations(): Reservation[] {
  try {
    const values = JSON.parse(localStorage.getItem(bookingKey) ?? "[]") as unknown;
    if (Array.isArray(values)) {
      return values.filter((value): value is Reservation => value &&
        typeof value.date === "string" && typeof value.time === "string" &&
        typeof value.station === "string" && typeof value.code === "string").map((value) => ({
          ...value, duration: value.duration === 3 ? 3 : 1,
        }));
    }
  } catch { /* Demo remains usable when storage is unavailable. */ }
  return [];
}

function Logo({ href }: { href: string }) {
  return <a className="logo" href={href} aria-label="Pixel Arena, ana səhifə">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/mark.svg" alt="" width="40" height="40" />
    <span>PIXEL<strong>ARENA</strong></span>
  </a>;
}

export default function Arena({ path, offline = false, content, contentError=false }: { path: ArenaPath; offline?: boolean; content?:PublicContent; contentError?:boolean }) {
  const href = (target: ArenaPath) => offline ? `#${target}` : target;
  const home = path === "/";
  const selectedZone = zones.find((item) => path === `/oyun-zonalari/${item.id}`);
  const articles=content?liveArticles(content.copy):offline?liveArticles():[];
  const selectedArticle = articles.find((article) => path === `/bloq/${article.slug}`);
  const competition = path === "/turnirler" || path === "/liderler";
  const activeSection = selectedZone ? "/oyun-zonalari" : selectedArticle ? "/bloq" : competition ? "/turnirler" : path;
  const [intro, setIntro] = useState(false);
  const [introVisible, setIntroVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState<DialogView | null>(null);
  const [zoneId, setZoneId] = useState<ZoneId>("pc");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [station, setStation] = useState("");
  const [duration, setDuration] = useState<1 | 3>(1);
  const [bookings, setBookings] = useState<Reservation[]>([]);
  const [confirmation, setConfirmation] = useState<Reservation | null>(null);
  const [bookingError, setBookingError] = useState("");
  const [rates, setRates] = useState<Rate[]>([]);
  const [available, setAvailable] = useState<string[]>([]);
  const [availabilityError, setAvailabilityError] = useState("");
  const [checking, setChecking] = useState(false);
  const [bookingPending, setBookingPending] = useState(false);
  const [catalogRevision, reloadCatalog] = useState(0);
  const bookingRequest = useRef<{ data: string; id: string } | null>(null);
  const [eventFilter, setEventFilter] = useState<"all" | "upcoming" | "results">("all");
  const modal = useRef<HTMLDialogElement>(null);
  const zone = zones.find((item) => item.id === zoneId) ?? zones[0];
  const liveEvents=content?content.catalog.tournaments.map(t=>({day:new Date(t.startsAt).toLocaleDateString("az-AZ",{day:"2-digit",timeZone:"Asia/Baku"}),month:new Date(t.startsAt).toLocaleDateString("az-AZ",{month:"short",timeZone:"Asia/Baku"}),title:t.title,detail:t.description,status:({draft:"Qaralama",upcoming:"Qarşıdakı",completed:"Tamamlanıb",cancelled:"Ləğv edilib"} as Record<string,string>)[t.status]??t.status,result:t.result??""})):offline?events:[];
  const livePlayers=content?content.catalog.leaders.map(p=>({name:p.nickname,level:"—",score:String(p.score)})):offline?players:[];
  const eventList = liveEvents.filter((event) => eventFilter === "all" || (eventFilter === "results" ? event.result : !event.result));
  const selectedRate = rates.find((rate) => rate.id === zoneId);
  const stations = offline ? [...zone.stations] : selectedRate?.stations ?? [];
  const total = offline ? (duration === 3 ? zone.pack : zone.price) * 100
    : duration === 3 ? selectedRate?.packageCents : selectedRate?.hourlyCents;

  useEffect(() => {
    setDate(offline ? dateKey() : bookingDay());
    if (!offline) return;
    setBookings(readReservations());
    function syncBookings(event: StorageEvent) {
      if (event.key === bookingKey || event.key === null) setBookings(readReservations());
    }
    window.addEventListener("storage", syncBookings);
    return () => {
      window.removeEventListener("storage", syncBookings);
    };
  }, [offline]);

  useEffect(() => {
    if (offline) return;
    const controller = new AbortController();
    fetch("/api/booking", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("catalog");
        const data = await response.json() as { rates: Rate[] };
        setRates(data.rates);
      })
      .catch(() => { if (!controller.signal.aborted) setRates([]); });
    return () => controller.abort();
  }, [offline, catalogRevision]);

  useEffect(() => {
    if (offline || dialog !== "booking" || !date || !time || confirmation) return;
    const controller = new AbortController();
    setAvailable([]);
    setChecking(true);
    setAvailabilityError("");
    const query = new URLSearchParams({ date, hour: time.slice(0, 2), duration: String(duration), zone: zoneId });
    fetch("/api/booking?" + query, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json() as { available?: string[]; message?: string };
        if (controller.signal.aborted) return;
        if (!response.ok || !data.available) throw new Error(data.message);
        setAvailable(data.available);
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) setAvailabilityError(error.message || "Boş yerlər yoxlanıla bilmədi.");
      })
      .finally(() => { if (!controller.signal.aborted) setChecking(false); });
    return () => controller.abort();
  }, [offline, dialog, date, time, duration, zoneId, confirmation, catalogRevision]);

  useEffect(() => {
    if (!home) return;
    if (!offline && !window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
    try {
      if (!localStorage.getItem(introKey)) setIntro(true);
    } catch { setIntro(true); }
  }, [home, offline]);

  useEffect(() => {
    if (dialog && !modal.current?.open) modal.current?.showModal();
    if (!dialog && modal.current?.open) modal.current.close();
  }, [dialog]);

  const updateIntroVisibility = useCallback((visible: boolean) => {
    setIntroVisible(visible);
    if (visible) return;
    try { localStorage.setItem(introKey, "1"); } catch { /* The current visit can still continue. */ }
  }, []);

  function openBooking(id?: ZoneId, selectedDuration: 1 | 3 = 1) {
    if (id) setZoneId(id);
    setDate(offline ? dateKey() : bookingDay());
    setDuration(selectedDuration);
    setTime("");
    setStation("");
    setAvailable([]);
    setChecking(false);
    setAvailabilityError("");
    bookingRequest.current = null;
    if (!offline) reloadCatalog((current) => current + 1);
    setConfirmation(null);
    setBookingError("");
    setDialog("booking");
  }

  function unavailable(id: string, values = bookings) {
    if (!offline) return !available.includes(id);
    const start = times.indexOf(time);
    if (start < 0 || start + duration > times.length) return true;
    const demoConflict = id.endsWith("-02") ? times.indexOf("18:00")
      : id.endsWith("-01") ? times.indexOf("20:00") : -1;
    if (demoConflict >= start && demoConflict < start + duration) return true;
    return values.some((item) => {
      if (item.date !== date || item.station !== id) return false;
      const previousStart = times.indexOf(item.time);
      return previousStart >= 0 && start < previousStart + item.duration && previousStart < start + duration;
    });
  }

  async function reserve(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!offline) {
      if (bookingPending || checking || total === undefined || unavailable(station)) return;
      const form = new FormData(event.currentTarget);
      const selection = {
        date, hour: Number(time.slice(0, 2)), duration, station, expected: total,
        name: String(form.get("name") ?? "").trim(), phone: String(form.get("phone") ?? "").trim(),
      };
      const data = JSON.stringify(selection);
      if (bookingRequest.current?.data !== data) bookingRequest.current = { data, id: crypto.randomUUID() };
      setBookingError("");
      setBookingPending(true);
      try {
        const response = await fetch("/api/booking", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...selection, requestId: bookingRequest.current.id }),
        });
        const result = await response.json() as Receipt & { message?: string };
        if (!response.ok) {
          setBookingError(result.message || "Bronu təsdiqləmək mümkün olmadı.");
          if (response.status === 409 || response.status === 412) {
            setStation("");
            setAvailable([]);
            reloadCatalog((current) => current + 1);
          }
          return;
        }
        setConfirmation({ date, time, station, duration, code: result.code, totalCents: result.totalCents });
      } catch {
        setBookingError("Bağlantı kəsildi. Bronun nəticəsini almaq üçün yenidən təsdiqlə.");
      } finally {
        setBookingPending(false);
      }
      return;
    }
    if (!date || date < dateKey() || !times.includes(time) || !zone.stations.some((item) => item === station)) return;
    const latest = readReservations();
    if (unavailable(station, [...bookings, ...latest])) {
      setBookings(latest);
      setStation("");
      setBookingError("Bu yer artıq doludur. Başqa yer seç.");
      return;
    }
    const code = Array.from(crypto.getRandomValues(new Uint8Array(3)), (byte) => byte.toString(16).padStart(2, "0")).join("");
    const reservation = { date, time, station, duration, code: "PA-" + code.toUpperCase() };
    const next = [...latest, reservation];
    try { localStorage.setItem(bookingKey, JSON.stringify(next)); }
    catch { next.splice(0, latest.length, ...bookings); }
    setBookings(next);
    setConfirmation(reservation);
  }

  function zonePrice(id: ZoneId, isPackage = false) {
    const rate = rates.find((item) => item.id === id);
    if (rate) return money(isPackage ? rate.packageCents : rate.hourlyCents);
    const demo = zones.find((item) => item.id === id);
    return offline && demo ? money((isPackage ? demo.pack : demo.price) * 100) : "—";
  }

  return <>
    {intro && <VideoIntro onVisibilityChange={updateIntroVisibility} />}
    <div inert={introVisible ? true : undefined}>
      <header className="site-header">
        <div className="shell header-inner">
          <Logo href={href("/")} />
          <nav aria-label="Əsas menyu" className={menuOpen ? "navigation open" : "navigation"}>
            {navigation.map(([label, id]) => <a key={id} href={href(id)} className={activeSection === id ? "active" : ""} aria-current={activeSection === id ? "page" : undefined} onClick={() => setMenuOpen(false)}>{label}</a>)}
          </nav>
          <div className="header-actions">
            {offline&&<button type="button" className="icon-button profile-link" aria-label="Oyunçu profili" onClick={() => setDialog("profile")}><UserRound size={19} /></button>}
            <button type="button" className="button primary header-book" onClick={() => openBooking()}>Rezervasiya et <ArrowUpRight size={16} /></button>
            <button type="button" className="icon-button menu-button" aria-label={menuOpen ? "Menyunu bağla" : "Menyunu aç"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
          </div>
        </div>
      </header>

      <main id="page-top">
        {home && <section className="hero" aria-labelledby="hero-heading">
          <div className="hero-image" />
          <div className="shell hero-inner">
            <div className="hero-content">
              <div className="section-tag"><span /> PC <i /> PLAYSTATION <i /> VR</div>
              <h1 id="hero-heading" tabIndex={-1}>Reallıq fasilədədir.<br /><em>İndi növbə səndədir</em></h1>
              <p>Komandanı yığ, oyun zonanı seç və arenada yerini tut.</p>
              <div className="hero-actions">
                <button type="button" className="button primary" onClick={() => openBooking()}>Yerini rezerv et <ArrowUpRight size={19} /></button>
                <a className="button outline" href={href("/oyun-zonalari")}><Gamepad2 size={19} /> Zonaları kəşf et</a>
              </div>
            </div>
          </div>
        </section>}

        {(home || path === "/oyun-zonalari") && <section className="shell section zone-section">
          <div className="section-header"><div><div className="section-tag"><span /> ARENANI KƏŞF ET</div>{home ? <h2>Oyun zonaları<span>.</span></h2> : <h1>Oyun zonaları<span>.</span></h1>}</div></div>
          <div className="zone-grid">
            {zones.map((item) => {
              const Icon = zoneIcons[item.id];
              return <a className={`zone-card zone-${item.id}`} key={item.id} href={href(`/oyun-zonalari/${item.id}`)} aria-label={`${item.name} oyunları`}>
                <div className="zone-image" style={{ backgroundImage: `url(${item.image})` }} />
                <div className="zone-top"><span className="zone-icon"><Icon size={21} /></span><span className="price-badge">{zonePrice(item.id)} <small>/ saat</small></span></div>
                <div className="zone-body"><h3>{item.name}</h3><p>{item.detail}</p><ArrowUpRight className="zone-arrow" aria-hidden="true" size={21} /></div>
              </a>;
            })}
          </div>
        </section>}

        {selectedZone && <section className="shell section game-section">
          <a className="back-link" href={href("/oyun-zonalari")}><ArrowLeft size={16} /> Oyun zonaları</a>
          <div className="section-header">
            <div><h1>{selectedZone.name}<span>.</span></h1><p className="zone-lead">{selectedZone.detail}</p></div>
            <button className="button primary" onClick={() => openBooking(selectedZone.id)}>Yer seç <ArrowUpRight size={16} /></button>
          </div>
          <div className="price-grid">{(content?content.catalog.games.filter(g=>g.zone===selectedZone.id).map(g=>({name:g.title,genre:g.genre,description:g.description,image:safeImage(g.image,selectedZone.image)})):offline?selectedZone.games:[]).map((game) => <article className="panel game-card" key={game.name}>
            <img src={game.image} alt={`${game.genre} janrını göstərən konsept illüstrasiyası`} width="512" height="341" />
            <div className="game-info"><div className="game-genre">{game.genre}</div><h2>{game.name}</h2><p>{game.description}</p></div>
          </article>)}</div>
          {contentError?<p role="alert">Oyun kataloqu yüklənmədi.</p>:content&&!content.catalog.games.some(g=>g.zone===selectedZone.id)?<p>Bu zonada hələ oyun əlavə olunmayıb.</p>:<p className="game-caption">Oyun görüntüləri konsept illüstrasiyalarıdır.</p>}
        </section>}

        {path === "/qiymetler" && <section className="shell section">
          <div className="section-header"><div><div className="section-tag"><span /> SAATLIQ TARİFLƏR VƏ PAKETLƏR</div><h1>Qiymətlər<span>.</span></h1></div><p>{offline ? "Nümunə qiymətlər · " : ""}Ödəniş arenada</p></div>
          <div className="price-grid">{zones.map((item) => <article className="panel price-panel" key={item.id}>
            <h3>{item.name}</h3><p className="amount">{zonePrice(item.id)} <span>/ saat</span></p>
            <p className="package">3 saatlıq paket <strong>{zonePrice(item.id, true)}</strong></p>
            <button className="button outline" onClick={() => openBooking(item.id, 3)}>Paketi bron et <ArrowUpRight size={16} /></button>
          </article>)}</div>
        </section>}

        {competition && <div className="shell section competition-page">
          <div className="section-header"><h1>Turnirlər və liderlər<span>.</span></h1></div>
          <section aria-labelledby="tournaments-title">
            <div className="section-header"><div><div className="section-tag"><span /> YARIŞ TƏQVİMİ</div><h2 id="tournaments-title">Turnirlər<span>.</span></h2></div><p>{contentError?"Turnirlər yüklənmədi.":offline?"Nümunə turnir məlumatları":"Turnir təqvimi"}</p></div>
            <div className="filters" aria-label="Turnir filtri">
              <button aria-pressed={eventFilter === "all"} onClick={() => setEventFilter("all")}>Hamısı</button>
              <button aria-pressed={eventFilter === "upcoming"} onClick={() => setEventFilter("upcoming")}>Qarşıdakı</button>
              <button aria-pressed={eventFilter === "results"} onClick={() => setEventFilter("results")}>Nəticələr</button>
            </div>
            {!eventList.length&&!contentError&&<p>Bu filtr üzrə turnir yoxdur.</p>}<div className="entries">{eventList.map((item) => <article className="panel entry" key={item.title}>
              <div className="event-date"><strong>{item.day}</strong><small>{item.month}</small></div><div><h3>{item.title}</h3><p>{item.detail}{item.result && ` · ${item.result}`}</p></div><span className="event-status">{item.status}</span>
            </article>)}</div>
          </section>
          <section className="competition-leaders" aria-labelledby="leaders-title">
            <div className="section-header"><div><div className="section-tag"><span /> AYLIQ REYTİNQ</div><h2 id="leaders-title">Liderlər<span>.</span></h2></div></div>
            <div className="panel leaderboard"><table><caption>Liderlər cədvəli</caption><thead><tr><th scope="col">Yer</th><th scope="col">Oyunçu</th><th scope="col">Xal</th></tr></thead><tbody>{livePlayers.map((item, index) => <tr key={item.name}><td>{index === 0 ? <Trophy size={19} aria-label="Birinci yer" /> : String(index + 1).padStart(2, "0")}</td><th scope="row">{item.name}</th><td>{item.score}</td></tr>)}</tbody></table></div>
          </section>
        </div>}

        {home && !offline && <Reviews />}

        {contentError&&["/bloq","/haqqimizda","/elaqe"].includes(path)&&<p className="shell" role="alert">Yenilənmiş məlumatlar hazırda yüklənmir.</p>}
        {path === "/bloq" && <Universe href={href} items={articles} copy={content?.copy.blog} />}
        {path.startsWith("/bloq/")&&!selectedArticle&&<section className="shell section"><p>{contentError?"Məqalə hazırda yüklənmir.":"Məqalə tapılmadı."}</p><a href="/bloq">Bloqa qayıt</a></section>}
        {selectedArticle && <EditorialArticle article={selectedArticle} href={href} />}
        {path === "/haqqimizda" && <About href={href} copy={content?.copy.about} />}
        {path === "/elaqe" && <Contact copy={content?.copy.contact} />}
      </main>

      <footer><div className="shell footer-inner"><Logo href={href("/")} /><small>Pixel Arena{offline ? " · İnteraktiv prototip" : ""}</small>{!offline&&<a href="/#reviews-title">Rəylər</a>}<a href={offline ? href(path) : "#page-top"} onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "instant" }); }}>Yuxarı qayıt <ArrowUpRight size={15} /></a></div></footer>
    </div>

    <dialog ref={modal} className="modal" onCancel={(event) => { if (bookingPending) event.preventDefault(); }} onClose={() => setDialog(null)} aria-labelledby="dialog-title">
      {dialog && <div className="modal-inner">
        <button type="button" className="icon-button close" disabled={bookingPending} onClick={() => setDialog(null)} aria-label="Pəncərəni bağla"><X size={22} /></button>
        {dialog === "booking" && <>
          <div className="section-tag"><span /> PIXEL ARENA</div>
          {confirmation ? <div className="confirmation" aria-live="polite"><span className="confirm-icon"><Check size={28} /></span><h2 id="dialog-title">{offline ? "Sınaq bronu hazırdır" : "Rezervasiya təsdiqləndi"}</h2><p>{confirmation.station} · {confirmation.date} · {confirmation.time} · {confirmation.duration} saat</p><p>Kod <strong>{confirmation.code}</strong></p><p>{offline ? "Bu sınaq bronu brauzerində saxlanılır." : `Arenada ödəniləcək məbləğ ${money(confirmation.totalCents ?? 0)}.`}</p><button type="button" className="button primary" onClick={() => setDialog(null)}>Bağla <Check size={18} /></button></div> : <>
            <h2 id="dialog-title">Yerini rezerv et</h2><p className="modal-note">Qonaq kimi bron et. Ödəniş arenada.</p>
            <form onSubmit={reserve} className="booking-form">
              <fieldset disabled={bookingPending}><legend>Oyun zonası</legend><div className="choices">{zones.map((item) => <button type="button" key={item.id} aria-pressed={zoneId === item.id} onClick={() => { setZoneId(item.id); setStation(""); setBookingError(""); }}>{item.label}</button>)}</div></fieldset>
              <div className="form-row"><label><span><CalendarDays size={16} /> Tarix</span><input type="date" required disabled={bookingPending} min={offline ? dateKey() : bookingDay()} value={date} onChange={(event) => { setDate(event.target.value); setStation(""); setBookingError(""); }} /></label>
              <label><span><Clock3 size={16} /> Başlama saatı</span><select required disabled={bookingPending} value={time} onChange={(event) => { setTime(event.target.value); setStation(""); setBookingError(""); }}><option value="">Saat seç</option>{times.slice(0, times.length - duration + 1).map((item) => <option key={item} value={item}>{item}</option>)}</select></label></div>
              <fieldset disabled={bookingPending}><legend>Müddət</legend><div className="choices">{([1, 3] as const).map((item) => <button type="button" key={item} aria-pressed={duration === item} onClick={() => { setDuration(item); setTime(""); setStation(""); setBookingError(""); }}>{item} saat</button>)}</div></fieldset>
              <fieldset disabled={bookingPending}><legend>Oyun yeri</legend><div className="choices">{stations.map((item) => <button type="button" key={item} aria-pressed={station === item} disabled={!time || checking || unavailable(item)} onClick={() => { setStation(item); setBookingError(""); }}>{item}{time && !checking && !availabilityError && unavailable(item) ? " · Dolu" : ""}</button>)}</div></fieldset>
              {bookingError && <p role="alert" className="booking-error">{bookingError}</p>}
              {checking && time && <p role="status" className="modal-note">Boş yerlər yoxlanılır…</p>}
              {availabilityError && time && <p role="status" className="booking-error">{availabilityError}</p>}
              {!offline && selectedRate && stations.length === 0 && <p className="modal-note">Bu zonada aktiv oyun yeri yoxdur.</p>}
              {!offline && !selectedRate && <p className="modal-note">Bu zonanın qiymətləri hazırda əlçatan deyil.</p>}
              {time && !checking && !availabilityError && stations.length > 0 &&
                stations.every((item) => unavailable(item)) && <p role="status" className="modal-note">Bu saatda boş yer yoxdur. Başqa saat seç.</p>}
              {!offline && <div className="form-row">
                <label>Ad və soyad<input name="name" autoComplete="name" disabled={bookingPending} required minLength={2} maxLength={100} /></label>
                <label>Telefon<input name="phone" type="tel" autoComplete="tel" disabled={bookingPending} required maxLength={30} /></label>
              </div>}
              <div className="booking-total"><span>{duration} saatlıq {offline ? "nümunə " : ""}bron</span><strong>{total === undefined ? "—" : money(total)}</strong></div>
              <button className="button primary submit" type="submit" disabled={!date || !time || !station || checking || bookingPending || total === undefined || unavailable(station)}>{bookingPending ? "Göndərilir…" : offline ? "Sınaq bronunu təsdiqlə" : "Rezervasiyanı təsdiqlə"} <ArrowRight size={18} /></button>
            </form>
          </>}
        </>}
        {dialog === "profile" && <><div className="section-tag"><span /> NÜMUNƏ PROFİL</div><h2 id="dialog-title">Oyunçu profili</h2><div className="profile-demo"><span className="zone-icon"><UserRound size={25} /></span><div><strong>NovaStrike</strong><p>Diamond · 2 840 xal</p></div></div><h3>Nailiyyətlər</h3><ul className="achievement-list"><li><Sparkles size={19} /> İlk qələbə</li><li><Trophy size={19} /> Aylıq lider</li><li><Gamepad2 size={19} /> Komanda oyunçusu</li></ul><p className="modal-note">Bu nümunə profildir. Canlı hesablar inteqrasiya mərhələsində əlavə ediləcək.</p></>}
      </div>}
    </dialog>
  </>;
}

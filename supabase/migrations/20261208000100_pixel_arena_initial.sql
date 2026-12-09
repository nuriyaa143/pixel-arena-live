create schema pixel_arena;
revoke all on schema pixel_arena from public;
grant usage on schema pixel_arena to anon, authenticated;
create extension if not exists btree_gist with schema extensions;

create table pixel_arena.owner_account (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users(id) on delete cascade
);

create table pixel_arena.zones (
  id text primary key check (id in ('pc', 'ps', 'vr')),
  hourly_cents integer not null check (hourly_cents between 0 and 10000000),
  package_cents integer not null check (package_cents between 0 and 10000000)
);

create table pixel_arena.stations (
  id bigint generated always as identity primary key,
  zone_id text not null references pixel_arena.zones(id),
  code text not null unique check (code ~ '^[A-Z0-9-]{2,24}$'),
  active boolean not null default false
);

create table pixel_arena.bookings (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique,
  code text not null unique default ('PA-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))),
  station_id bigint not null references pixel_arena.stations(id),
  guest_name text not null check (char_length(guest_name) between 2 and 100),
  guest_phone text not null check (guest_phone ~ '^\+?[0-9]{7,15}$'),
  occupied tstzrange not null,
  duration smallint not null check (duration in (1, 3)),
  total_cents integer not null check (total_cents >= 0),
  status text not null default 'confirmed' check (status in ('confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  check (not isempty(occupied) and lower_inc(occupied) and not upper_inc(occupied)
    and upper(occupied) = lower(occupied) + make_interval(hours => duration)),
  exclude using gist (station_id extensions.gist_int8_ops with =, occupied with &&) where (status <> 'cancelled')
);

create table pixel_arena.payments (
  id bigint generated always as identity primary key,
  booking_id uuid not null references pixel_arena.bookings(id),
  amount_cents integer not null check (amount_cents >= 0),
  method text not null check (method in ('cash', 'card')),
  received_at timestamptz not null default now(),
  voided_at timestamptz
);

create unique index pa_one_active_payment_per_booking on pixel_arena.payments (booking_id) where voided_at is null;
create index pa_payments_booking_history on pixel_arena.payments (booking_id, id desc);
create index pa_payments_received on pixel_arena.payments (received_at) where voided_at is null;
create index pa_bookings_start on pixel_arena.bookings ((lower(occupied)));

alter table pixel_arena.owner_account enable row level security;
alter table pixel_arena.zones enable row level security;
alter table pixel_arena.stations enable row level security;
alter table pixel_arena.bookings enable row level security;
alter table pixel_arena.payments enable row level security;
revoke all on all tables in schema pixel_arena from public, anon, authenticated;

insert into pixel_arena.zones values ('pc', 400, 1000), ('ps', 600, 1500), ('vr', 1000, 2500);
insert into pixel_arena.stations (zone_id, code) values
  ('pc','PC-01'), ('pc','PC-02'), ('pc','PC-03'), ('pc','PC-04'),
  ('ps','PS5-01'), ('ps','PS5-02'), ('ps','PS5-03'), ('vr','VR-01'), ('vr','VR-02');

create function pixel_arena.is_owner() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from pixel_arena.owner_account
    where user_id = (select auth.uid())
  )
$$;

create function pixel_arena.catalog() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', z.id, 'hourlyCents', z.hourly_cents,
    'packageCents', z.package_cents, 'stations',
      coalesce((select jsonb_agg(s.code order by s.code) from pixel_arena.stations s where s.zone_id=z.id and s.active), '[]'::jsonb))), '[]'::jsonb)
  from pixel_arena.zones z
$$;

create function pixel_arena.requested_period(p_day date, p_hour integer, p_duration integer) returns tstzrange
language plpgsql stable set search_path = ''
as $$
declare
  local_day date := (now() at time zone 'Asia/Baku')::date;
  start_at timestamptz;
begin
  if p_day is null or p_day < local_day or p_day > local_day + 90 or
    p_hour is null or p_hour < 12 or p_hour > 22 or p_duration is null or
    p_duration not in (1, 3) or p_hour + p_duration > 23 then
    raise exception 'invalid_slot' using errcode = '22023';
  end if;
  start_at := (p_day + make_time(p_hour, 0, 0)) at time zone 'Asia/Baku';
  if start_at <= now() then raise exception 'past_slot' using errcode = '22023'; end if;
  return tstzrange(start_at, start_at + make_interval(hours => p_duration), '[)');
end
$$;

create function pixel_arena.availability(p_day date, p_hour integer, p_duration integer, p_zone text) returns jsonb
language sql stable security definer set search_path = ''
as $$
  with desired as materialized (select pixel_arena.requested_period(p_day, p_hour, p_duration) as slot)
  select coalesce(jsonb_agg(s.code order by s.code), '[]'::jsonb)
  from desired d cross join pixel_arena.stations s
  where s.active and s.zone_id=p_zone and not exists (
    select 1 from pixel_arena.bookings b where b.station_id=s.id and b.status <> 'cancelled' and b.occupied && d.slot
  )
$$;

create function pixel_arena.book(p_request uuid, p_day date, p_hour integer, p_duration integer, p_station text,
  p_name text, p_phone text, p_expected integer) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  target pixel_arena.stations%rowtype;
  row_data pixel_arena.bookings%rowtype;
  price integer;
  slot tstzrange;
  normalized_name text := btrim(p_name);
  normalized_phone text := regexp_replace(btrim(p_phone), '[[:space:]()-]', '', 'g');
begin
  if p_request is null or p_day is null or p_hour is null or p_hour not between 12 and 22 or
    p_duration is null or p_duration not in (1, 3) or p_expected is null or
    p_station is null or normalized_name is null or char_length(normalized_name) not between 2 and 100 or
    normalized_phone is null or normalized_phone !~ '^\+?[0-9]{7,15}$' then
    raise exception 'invalid_booking' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_request::text, 0));
  select * into row_data from pixel_arena.bookings b where b.request_id=p_request;
  if found then
    if not exists (select 1 from pixel_arena.stations where id=row_data.station_id and code=p_station) or
      row_data.guest_name <> normalized_name or row_data.guest_phone <> normalized_phone or
      row_data.duration <> p_duration or row_data.total_cents <> p_expected or
      lower(row_data.occupied) <> ((p_day + make_time(p_hour, 0, 0)) at time zone 'Asia/Baku') or row_data.status='cancelled' then
      raise exception 'invalid_booking' using errcode = '22023';
    end if;
  else
    slot := pixel_arena.requested_period(p_day, p_hour, p_duration);
    select * into target from pixel_arena.stations s where s.code=p_station and s.active for share;
    if not found then raise exception 'station_unavailable' using errcode = '23P01'; end if;
    select case when p_duration=3 then z.package_cents else z.hourly_cents end into price
      from pixel_arena.zones z where z.id=target.zone_id for share;
    if p_expected <> price then raise exception 'price_changed' using errcode = '22023'; end if;
    insert into pixel_arena.bookings (request_id, station_id, guest_name, guest_phone, occupied, duration, total_cents)
      values (p_request, target.id, normalized_name, normalized_phone, slot, p_duration, price) returning * into row_data;
  end if;
  return jsonb_build_object('code', row_data.code, 'totalCents', row_data.total_cents);
end
$$;

create function pixel_arena.admin_snapshot(p_day date) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  day_start timestamptz := p_day::timestamp at time zone 'Asia/Baku';
  day_end timestamptz := (p_day + 1)::timestamp at time zone 'Asia/Baku';
  month_start timestamptz := date_trunc('month', p_day::timestamp) at time zone 'Asia/Baku';
  month_end timestamptz := (date_trunc('month', p_day::timestamp) + interval '1 month') at time zone 'Asia/Baku';
begin
  if not pixel_arena.is_owner() then raise exception 'forbidden' using errcode='42501'; end if;
  if p_day is null then raise exception 'invalid_day' using errcode='22023'; end if;
  return jsonb_build_object(
    'zones', (select jsonb_agg(to_jsonb(z) order by id) from pixel_arena.zones z),
    'stations', coalesce((select jsonb_agg(to_jsonb(s) order by code) from pixel_arena.stations s), '[]'::jsonb),
    'bookings', coalesce((
      select jsonb_agg(jsonb_build_object('id', b.id, 'code', b.code, 'station', s.code, 'name', b.guest_name,
        'phone', b.guest_phone, 'hour', to_char(lower(b.occupied) at time zone 'Asia/Baku', 'HH24:MI'),
        'duration', b.duration, 'totalCents', b.total_cents, 'status', b.status, 'payments',
        coalesce((select jsonb_agg(to_jsonb(p) order by p.id desc) from pixel_arena.payments p where p.booking_id=b.id), '[]'::jsonb))
        order by lower(b.occupied), s.code)
      from pixel_arena.bookings b join pixel_arena.stations s on s.id=b.station_id
      where lower(b.occupied)>=day_start and lower(b.occupied)<day_end
    ), '[]'::jsonb),
    'activeStations', (select count(*) from pixel_arena.stations where active),
    'bookedHours', coalesce((select sum(duration) from pixel_arena.bookings b where status <> 'cancelled'
      and lower(b.occupied)>=day_start and lower(b.occupied)<day_end), 0),
    'dailyRevenue', coalesce((select sum(amount_cents) from pixel_arena.payments where voided_at is null
      and received_at>=day_start and received_at<day_end), 0),
    'monthlyRevenue', coalesce((select sum(amount_cents) from pixel_arena.payments where voided_at is null
      and received_at>=month_start and received_at<month_end), 0)
  );
end
$$;

create function pixel_arena.admin_station(p_code text, p_zone text, p_active boolean) returns void
language plpgsql security definer set search_path = ''
as $$
declare target pixel_arena.stations%rowtype;
begin
  if not pixel_arena.is_owner() then raise exception 'forbidden' using errcode='42501'; end if;
  if p_code is null or p_code !~ '^[A-Z0-9-]{2,24}$' or p_zone is null or p_active is null then
    raise exception 'invalid_station' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('station:' || p_code, 0));
  select * into target from pixel_arena.stations where code=p_code for update;
  if found then
    if target.zone_id <> p_zone then raise exception 'zone_immutable' using errcode='22023'; end if;
    if target.active and not p_active and exists (
      select 1 from pixel_arena.bookings where station_id=target.id and status='confirmed' and upper(occupied)>now()
    ) then raise exception 'station_has_bookings' using errcode='22023'; end if;
    update pixel_arena.stations set active=p_active where id=target.id;
  else
    insert into pixel_arena.stations (zone_id, code, active) values (p_zone, p_code, p_active);
  end if;
end
$$;

create function pixel_arena.admin_rates(p_zone text, p_hourly integer, p_package integer) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not pixel_arena.is_owner() then raise exception 'forbidden' using errcode='42501'; end if;
  update pixel_arena.zones set hourly_cents=p_hourly, package_cents=p_package where id=p_zone;
  if not found then raise exception 'invalid_zone' using errcode='22023'; end if;
end
$$;

create function pixel_arena.admin_booking(p_id uuid, p_action text, p_method text default null) returns void
language plpgsql security definer set search_path = ''
as $$
declare target pixel_arena.bookings%rowtype;
begin
  if not pixel_arena.is_owner() then raise exception 'forbidden' using errcode='42501'; end if;
  select * into target from pixel_arena.bookings where id=p_id for update;
  if not found then raise exception 'invalid_booking' using errcode='22023'; end if;
  case p_action
    when 'cancel' then
      if exists (select 1 from pixel_arena.payments where booking_id=p_id and voided_at is null) then
        raise exception 'payment_active' using errcode='22023';
      end if;
      update pixel_arena.bookings set status='cancelled' where id=p_id and status='confirmed';
    when 'complete' then
      update pixel_arena.bookings set status='completed' where id=p_id and status='confirmed';
    when 'pay' then
      if target.status='cancelled' then raise exception 'booking_cancelled' using errcode='22023'; end if;
      insert into pixel_arena.payments (booking_id, amount_cents, method) values (p_id, target.total_cents, p_method)
        on conflict (booking_id) where voided_at is null do nothing;
    when 'void_payment' then
      update pixel_arena.payments set voided_at=now() where booking_id=p_id and voided_at is null;
    else
      raise exception 'invalid_action' using errcode='22023';
  end case;
end
$$;

create function public.pa_catalog() returns jsonb language sql stable set search_path = ''
as $$ select pixel_arena.catalog() $$;
create function public.pa_availability(p_day date, p_hour integer, p_duration integer, p_zone text)
returns jsonb language sql stable set search_path = ''
as $$ select pixel_arena.availability(p_day, p_hour, p_duration, p_zone) $$;
create function public.pa_book(p_request uuid, p_day date, p_hour integer, p_duration integer, p_station text,
  p_name text, p_phone text, p_expected integer)
returns jsonb language sql set search_path = ''
as $$ select pixel_arena.book(p_request, p_day, p_hour, p_duration, p_station, p_name, p_phone, p_expected) $$;
create function public.pa_is_owner() returns boolean language sql stable set search_path = ''
as $$ select pixel_arena.is_owner() $$;
create function public.pa_admin_snapshot(p_day date) returns jsonb language sql stable set search_path = ''
as $$ select pixel_arena.admin_snapshot(p_day) $$;
create function public.pa_admin_station(p_code text, p_zone text, p_active boolean) returns void
language sql set search_path = '' as $$ select pixel_arena.admin_station(p_code, p_zone, p_active) $$;
create function public.pa_admin_rates(p_zone text, p_hourly integer, p_package integer) returns void
language sql set search_path = '' as $$ select pixel_arena.admin_rates(p_zone, p_hourly, p_package) $$;
create function public.pa_admin_booking(p_id uuid, p_action text, p_method text default null) returns void
language sql set search_path = '' as $$ select pixel_arena.admin_booking(p_id, p_action, p_method) $$;

revoke all on all functions in schema pixel_arena from public, anon, authenticated;
revoke all on function public.pa_catalog(), public.pa_availability(date,integer,integer,text),
  public.pa_book(uuid,date,integer,integer,text,text,text,integer), public.pa_is_owner(), public.pa_admin_snapshot(date),
  public.pa_admin_station(text,text,boolean), public.pa_admin_rates(text,integer,integer), public.pa_admin_booking(uuid,text,text)
  from public, anon, authenticated;
grant execute on function pixel_arena.catalog(), pixel_arena.availability(date,integer,integer,text),
  pixel_arena.book(uuid,date,integer,integer,text,text,text,integer), public.pa_catalog(), public.pa_availability(date,integer,integer,text),
  public.pa_book(uuid,date,integer,integer,text,text,text,integer) to anon, authenticated;
grant execute on function pixel_arena.is_owner(), pixel_arena.admin_snapshot(date), pixel_arena.admin_station(text,text,boolean),
  pixel_arena.admin_rates(text,integer,integer), pixel_arena.admin_booking(uuid,text,text), public.pa_is_owner(), public.pa_admin_snapshot(date),
  public.pa_admin_station(text,text,boolean), public.pa_admin_rates(text,integer,integer), public.pa_admin_booking(uuid,text,text) to authenticated;

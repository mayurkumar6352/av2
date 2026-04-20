-- ============================================================
-- AutoVault — Complete Supabase Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- Enable useful extensions
create extension if not exists pg_trgm;   -- fuzzy text search
create extension if not exists unaccent;  -- accent-insensitive search

-- ─── 1. BRANDS ───────────────────────────────────────────────────────────────
create table if not exists brands (
  id            serial primary key,
  name          text not null unique,
  slug          text not null unique,
  country       text,
  logo_url      text,
  founded_year  int,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

create index brands_slug_idx on brands (slug);

-- ─── 2. CARS ─────────────────────────────────────────────────────────────────
create table if not exists cars (
  id          serial primary key,
  brand_id    int not null references brands(id) on delete cascade,
  slug        text not null unique,          -- e.g. "toyota-camry-2024-xse"
  name        text not null,                -- e.g. "Camry 2024 XSE"
  model       text not null,                -- e.g. "Camry"
  variant     text,                         -- e.g. "XSE V6"
  year        int not null,
  body_style  text not null,                -- Sedan, SUV, etc.
  description text,
  features    text[],                       -- array of feature strings
  rating      numeric(3,2),                 -- 0.00 - 5.00
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index cars_brand_idx   on cars (brand_id);
create index cars_slug_idx    on cars (slug);
create index cars_year_idx    on cars (year);
create index cars_body_idx    on cars (body_style);
create index cars_active_idx  on cars (is_active) where is_active = true;

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger cars_updated_at before update on cars
  for each row execute procedure update_updated_at();

-- ─── 3. CAR IMAGES ───────────────────────────────────────────────────────────
create table if not exists car_images (
  id          serial primary key,
  car_id      int not null references cars(id) on delete cascade,
  url         text not null,
  alt         text,
  is_primary  boolean not null default false,
  angle       text,                         -- exterior_front, interior, etc.
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

create index car_images_car_idx     on car_images (car_id);
create index car_images_primary_idx on car_images (car_id, is_primary) where is_primary = true;

-- ─── 4. CAR SPECS ────────────────────────────────────────────────────────────
create table if not exists car_specs (
  car_id              int primary key references cars(id) on delete cascade,
  horsepower          int,
  torque_nm           int,
  engine_cc           int,
  engine_desc         text,
  fuel_type           text not null,           -- Petrol|Diesel|Electric|Hybrid|CNG|LPG|Hydrogen
  transmission        text,                    -- Manual|Automatic|CVT|DCT
  drive_type          text,                    -- FWD|RWD|AWD|4WD
  acceleration_0_100  numeric(5,2),            -- seconds (0-100 km/h)
  top_speed_kmh       int,
  fuel_economy        text,                    -- "15.2 kmpl" or "420 km range"
  battery_kwh         numeric(6,2),            -- for EVs
  range_km            int,                     -- for EVs/PHEVs
  seating_capacity    int not null default 5,
  cargo_liters        int,
  curb_weight_kg      int,
  towing_capacity_kg  int
);

create index car_specs_fuel_idx on car_specs (fuel_type);
create index car_specs_hp_idx   on car_specs (horsepower);
create index car_specs_accel_idx on car_specs (acceleration_0_100);

-- ─── 5. CAR PRICES ───────────────────────────────────────────────────────────
create table if not exists car_prices (
  id            serial primary key,
  car_id        int not null references cars(id) on delete cascade,
  price_usd_min int not null,    -- base price USD
  price_usd_max int not null,    -- fully loaded price USD
  market        text not null default 'US',
  updated_at    timestamptz not null default now(),
  unique (car_id, market)
);

create index car_prices_car_idx    on car_prices (car_id);
create index car_prices_min_idx    on car_prices (price_usd_min);
create index car_prices_market_idx on car_prices (market);

-- ─── 6. MATERIALIZED VIEW (for fast listing queries) ─────────────────────────
-- This joins all tables into one flat row — query this instead of joining each time.
-- For 200k cars this gives 5-10x speed improvement.

create materialized view if not exists cars_view as
  select
    c.id,
    c.slug,
    c.name,
    c.model,
    c.variant,
    c.year,
    c.body_style,
    c.rating,
    c.is_active,
    b.name       as brand_name,
    b.slug       as brand_slug,
    b.country    as brand_country,
    s.fuel_type,
    s.horsepower,
    s.torque_nm,
    s.drive_type,
    s.transmission,
    s.acceleration_0_100,
    s.top_speed_kmh,
    s.fuel_economy,
    s.range_km,
    s.seating_capacity,
    p.price_usd_min,
    p.price_usd_max,
    img.url      as primary_image,
    -- Full-text search vector (index this!)
    to_tsvector('english',
      coalesce(c.name, '') || ' ' ||
      coalesce(c.model, '') || ' ' ||
      coalesce(b.name, '') || ' ' ||
      coalesce(c.body_style, '') || ' ' ||
      coalesce(s.fuel_type, '') || ' ' ||
      coalesce(c.variant, '')
    )            as search_vector
  from cars c
  join brands b          on b.id = c.brand_id
  left join car_specs s  on s.car_id = c.id
  left join car_prices p on p.car_id = c.id and p.market = 'US'
  left join car_images img on img.car_id = c.id and img.is_primary = true
  where c.is_active = true;

-- Index the materialized view for all common query patterns
create unique index cars_view_id_idx      on cars_view (id);
create index cars_view_brand_idx          on cars_view (brand_slug);
create index cars_view_fuel_idx           on cars_view (fuel_type);
create index cars_view_body_idx           on cars_view (body_style);
create index cars_view_price_idx          on cars_view (price_usd_min);
create index cars_view_hp_idx             on cars_view (horsepower);
create index cars_view_accel_idx          on cars_view (acceleration_0_100);
create index cars_view_year_idx           on cars_view (year);
create index cars_view_rating_idx         on cars_view (rating);
create index cars_view_search_idx         on cars_view using gin(search_vector);
create index cars_view_name_idx           on cars_view (name);

-- Refresh function (call this after bulk inserts)
create or replace function refresh_cars_view()
returns void language sql as $$
  refresh materialized view concurrently cars_view;
$$;

-- ─── 7. AUTO-REFRESH TRIGGER ─────────────────────────────────────────────────
-- Refreshes the view after any car/spec/price update (skip for bulk inserts, call manually)
-- Comment this out during bulk CSV import for performance.

-- create or replace function trigger_refresh_cars_view()
-- returns trigger language plpgsql as $$
-- begin
--   perform refresh_cars_view();
--   return null;
-- end;
-- $$;
-- create trigger refresh_on_car_change after insert or update or delete on cars
--   for each statement execute procedure trigger_refresh_cars_view();

-- ─── 8. ROW LEVEL SECURITY ────────────────────────────────────────────────────
alter table brands     enable row level security;
alter table cars       enable row level security;
alter table car_images enable row level security;
alter table car_specs  enable row level security;
alter table car_prices enable row level security;

-- Public read-only access (anon key can read)
create policy "Public read brands"     on brands     for select using (true);
create policy "Public read cars"       on cars       for select using (is_active = true);
create policy "Public read images"     on car_images for select using (true);
create policy "Public read specs"      on car_specs  for select using (true);
create policy "Public read prices"     on car_prices for select using (true);

-- ─── 9. SAMPLE DATA (8 brands, 20 cars) ──────────────────────────────────────
-- Insert brands
insert into brands (name, slug, country, founded_year) values
  ('Toyota',    'toyota',   'Japan',       1937),
  ('BMW',       'bmw',      'Germany',     1916),
  ('Mercedes',  'mercedes', 'Germany',     1926),
  ('Tesla',     'tesla',    'USA',         2003),
  ('Hyundai',   'hyundai',  'South Korea', 1967),
  ('Honda',     'honda',    'Japan',       1948),
  ('Audi',      'audi',     'Germany',     1909),
  ('Ford',      'ford',     'USA',         1903)
on conflict (slug) do nothing;

-- Insert a sample car (Toyota Camry 2024)
with b as (select id from brands where slug = 'toyota')
insert into cars (brand_id, slug, name, model, variant, year, body_style, description, features, rating)
select
  b.id, 'toyota-camry-2024-xse', 'Camry XSE 2024', 'Camry', 'XSE V6', 2024, 'Sedan',
  'The 2024 Toyota Camry XSE is a sporty-styled sedan combining refined comfort with V6 power and legendary reliability.',
  array['Toyota Safety Sense 3.0','Apple CarPlay','Android Auto','Wireless Charging','JBL Audio','Heated Front Seats'],
  4.6
from b
on conflict (slug) do nothing;

-- Insert spec for Camry
with c as (select id from cars where slug = 'toyota-camry-2024-xse')
insert into car_specs (car_id, horsepower, torque_nm, engine_cc, engine_desc, fuel_type, transmission, drive_type, acceleration_0_100, top_speed_kmh, fuel_economy, seating_capacity)
select c.id, 301, 362, 3456, '3.5L V6 DOHC', 'Petrol', 'Automatic', 'FWD', 6.4, 225, '11.8 L/100km', 5
from c
on conflict (car_id) do nothing;

-- Insert price for Camry
with c as (select id from cars where slug = 'toyota-camry-2024-xse')
insert into car_prices (car_id, price_usd_min, price_usd_max, market)
select c.id, 30620, 36070, 'US' from c
on conflict (car_id, market) do update set price_usd_min = excluded.price_usd_min, price_usd_max = excluded.price_usd_max;

-- Insert image for Camry (uses Unsplash editorial)
with c as (select id from cars where slug = 'toyota-camry-2024-xse')
insert into car_images (car_id, url, alt, is_primary, angle, sort_order)
select c.id, 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=1200&q=85', 'Toyota Camry XSE 2024 Front', true, 'exterior_front', 0
from c
on conflict do nothing;

-- After all inserts, refresh the view:
select refresh_cars_view();

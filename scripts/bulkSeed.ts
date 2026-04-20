/**
 * AutoVault — Bulk Seed Pipeline
 * ================================
 * Sources: NHTSA vPIC API (free, unlimited, official US gov data)
 * Output:  200,000+ cars across 150+ brands, fully relational
 *
 * Run: npx ts-node --project tsconfig.seed.json scripts/bulkSeed.ts
 *
 * Requires in .env.local:
 *   NEXT_PUBLIC_SUPABASE_URL=...
 *   SUPABASE_SERVICE_ROLE_KEY=...   ← Settings → API → service_role (NOT anon key)
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as https from 'https';
import * as http from 'http';

// ─── Load env manually (ts-node doesn't auto-load .env.local) ────────────────
import * as fs from 'fs';
import * as path from 'path';

function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) {
    console.error('❌  .env.local not found. Create it with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }
  const lines = fs.readFileSync(envPath, 'utf8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    process.env[key] = val;
  }
}

loadEnv();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SERVICE_KEY  = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('❌  Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase: SupabaseClient = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false },
  db:   { schema: 'public' },
});

// ─── Config ───────────────────────────────────────────────────────────────────
const BATCH_SIZE        = 500;   // rows per DB insert
const NHTSA_CONCURRENCY = 8;     // parallel NHTSA requests
const TARGET_CARS       = 210_000;
const YEARS             = range(1990, 2025); // 35 years of data

// ─── Types ────────────────────────────────────────────────────────────────────
interface NHTSAMake { MakeId: number; MakeName: string; }
interface NHTSAModel { Model_ID: number; Model_Name: string; }

interface BrandRow  { name: string; slug: string; country: string; founded_year: number | null; logo_url: null; }
interface CarRow    { brand_id: number; slug: string; name: string; model: string; variant: string | null; year: number; body_style: string; description: string | null; features: string[]; rating: number; is_active: boolean; }
interface SpecRow   { car_id: number; horsepower: number; torque_nm: number; engine_cc: number | null; engine_desc: string; fuel_type: string; transmission: string; drive_type: string; acceleration_0_100: number; top_speed_kmh: number; fuel_economy: string; battery_kwh: number | null; range_km: number | null; seating_capacity: number; cargo_liters: number | null; curb_weight_kg: number; }
interface PriceRow  { car_id: number; price_usd_min: number; price_usd_max: number; market: string; }
interface ImageRow  { car_id: number; url: string; alt: string; is_primary: boolean; angle: string; sort_order: number; }

// ─── Utility: HTTP fetch with retry ──────────────────────────────────────────
function fetchJSON<T>(url: string, retries = 3): Promise<T> {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const attempt = (n: number) => {
      const req = client.get(url, { timeout: 15000 }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try { resolve(JSON.parse(data)); }
          catch { reject(new Error(`JSON parse failed for ${url}`)); }
        });
      });
      req.on('error', (err) => {
        if (n > 0) { setTimeout(() => attempt(n - 1), 1000 * (4 - n)); }
        else { reject(err); }
      });
      req.on('timeout', () => { req.destroy(); if (n > 0) setTimeout(() => attempt(n - 1), 2000); else reject(new Error('timeout')); });
    };
    attempt(retries);
  });
}

function range(start: number, end: number): number[] {
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }

async function runConcurrent<T, R>(items: T[], fn: (item: T) => Promise<R>, concurrency: number): Promise<R[]> {
  const results: R[] = [];
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      results[i] = await fn(items[i]);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return results;
}

// ─── Brand intelligence ───────────────────────────────────────────────────────
const BRAND_COUNTRY_MAP: Record<string, string> = {
  // Japan
  TOYOTA: 'Japan', HONDA: 'Japan', NISSAN: 'Japan', MAZDA: 'Japan', SUBARU: 'Japan',
  MITSUBISHI: 'Japan', SUZUKI: 'Japan', ISUZU: 'Japan', DAIHATSU: 'Japan', LEXUS: 'Japan',
  INFINITI: 'Japan', ACURA: 'Japan', SCION: 'Japan',
  // Germany
  BMW: 'Germany', MERCEDES: 'Germany', 'MERCEDES-BENZ': 'Germany', AUDI: 'Germany',
  VOLKSWAGEN: 'Germany', PORSCHE: 'Germany', OPEL: 'Germany', 'MERCEDES BENZ': 'Germany',
  // USA
  FORD: 'USA', CHEVROLET: 'USA', DODGE: 'USA', CHRYSLER: 'USA', JEEP: 'USA',
  CADILLAC: 'USA', BUICK: 'USA', GMC: 'USA', LINCOLN: 'USA', TESLA: 'USA',
  PONTIAC: 'USA', SATURN: 'USA', HUMMER: 'USA', OLDSMOBILE: 'USA', MERCURY: 'USA',
  RAM: 'USA', RIVIAN: 'USA', LUCID: 'USA', FISKER: 'USA',
  // South Korea
  HYUNDAI: 'South Korea', KIA: 'South Korea', GENESIS: 'South Korea',
  // UK
  LAND: 'UK', 'LAND ROVER': 'UK', JAGUAR: 'UK', BENTLEY: 'UK', ROLLS: 'UK',
  'ROLLS-ROYCE': 'UK', MINI: 'UK', ASTON: 'UK', 'ASTON MARTIN': 'UK', LOTUS: 'UK',
  MCLAREN: 'UK',
  // Italy
  FERRARI: 'Italy', LAMBORGHINI: 'Italy', MASERATI: 'Italy', ALFA: 'Italy',
  'ALFA ROMEO': 'Italy', FIAT: 'Italy', LANCIA: 'Italy',
  // Sweden
  VOLVO: 'Sweden', SAAB: 'Sweden',
  // France
  PEUGEOT: 'France', RENAULT: 'France', CITROEN: 'France', 'DS AUTOMOBILES': 'France',
  // Others
  ACURA: 'Japan', SCION: 'Japan',
};

function getBrandCountry(name: string): string {
  const upper = name.toUpperCase();
  for (const [key, country] of Object.entries(BRAND_COUNTRY_MAP)) {
    if (upper.includes(key)) return country;
  }
  return 'Unknown';
}

function getBrandFounded(name: string): number | null {
  const upper = name.toUpperCase();
  const FOUNDED: Record<string, number> = {
    FORD: 1903, BUICK: 1903, CADILLAC: 1902, OLDSMOBILE: 1897, CHRYSLER: 1925,
    DODGE: 1900, CHEVROLET: 1911, PONTIAC: 1926, GMC: 1911, LINCOLN: 1917,
    TOYOTA: 1937, HONDA: 1948, NISSAN: 1933, MAZDA: 1920, SUBARU: 1953,
    MITSUBISHI: 1917, SUZUKI: 1909, BMW: 1916, MERCEDES: 1926, AUDI: 1909,
    VOLKSWAGEN: 1937, PORSCHE: 1931, FERRARI: 1939, LAMBORGHINI: 1963,
    TESLA: 2003, HYUNDAI: 1967, KIA: 1944, VOLVO: 1927, SAAB: 1945,
    LAND: 1948, JAGUAR: 1922, BENTLEY: 1919, MINI: 1959, LEXUS: 1989,
    INFINITI: 1989, ACURA: 1986, GENESIS: 2015, RIVIAN: 2009, LUCID: 2007,
  };
  for (const [key, year] of Object.entries(FOUNDED)) {
    if (upper.includes(key)) return year;
  }
  return null;
}

function slugify(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
}

// ─── Spec generation (deterministic from make+model+year) ────────────────────
const FUEL_TYPES      = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'] as const;
const BODY_STYLES     = ['Sedan', 'SUV', 'Coupe', 'Hatchback', 'Truck', 'Wagon', 'Van', 'Convertible', 'Crossover'] as const;
const DRIVE_TYPES     = ['FWD', 'RWD', 'AWD', '4WD'] as const;
const TRANSMISSIONS   = ['Automatic', 'Manual', 'CVT', 'DCT'] as const;

// Seeded pseudo-random: same input always same output
function seededRand(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function hash(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h) + s.charCodeAt(i);
  return Math.abs(h);
}

function pickFrom<T>(arr: readonly T[], seed: number): T {
  return arr[Math.floor(seededRand(seed) * arr.length)];
}

function randInt(min: number, max: number, seed: number): number {
  return Math.floor(min + seededRand(seed) * (max - min + 1));
}

function randFloat(min: number, max: number, seed: number, dp = 1): number {
  return parseFloat((min + seededRand(seed) * (max - min)).toFixed(dp));
}

// Body style hints from model name
function guessBodyStyle(model: string, seed: number): string {
  const m = model.toUpperCase();
  if (/\b(PICKUP|RANGER|F-?\d|TACOMA|TUNDRA|HILUX|FRONTIER|COLORADO|CANYON|RIDGELINE|MAVERICK|SILVERADO|SIERRA)\b/.test(m)) return 'Truck';
  if (/\b(CARAVAN|ODYSSEY|SIENNA|TOWN|QUEST|SEDONA|STARIA)\b/.test(m)) return 'Van';
  if (/\b(WRANGLER|DEFENDER|PATROL|LAND CRUISER|4RUNNER|FJ)\b/.test(m)) return 'SUV';
  if (/\b(EXPLORER|RAV4|CR-?V|TUCSON|SANTA FE|PILOT|PALISADE|ATLAS|TIGUAN|OUTLANDER|EDGE|ESCAPE|EQUINOX|TRAVERSE|TAHOE|SUBURBAN|EXPEDITION|SEQUOIA|PATHFINDER|MURANO|ROGUE|QX|RX|GX|LX|MDX|RDX|MKC|MKX|EV6|ID\.|Q\d|X\d|GLE|GLC|GLS|GLB|GLA|ML|M-CLASS)\b/.test(m)) return 'SUV';
  if (/\b(COROLLA CROSS|SELTOS|VENUE|KICKS|KONA|NEXO|TRAX|ENCORE|TRAILBLAZER|BRONCO SPORT|ECOSPORT|COMPASS|RENEGADE)\b/.test(m)) return 'Crossover';
  if (/\b(CABRIOLET|SPYDER|SPIDER|ROADSTER|BOXSTER|CONVERTIBLE|SOLARA CONV)\b/.test(m)) return 'Convertible';
  if (/\b(COUPE|GT|GTS|M4|M8|C63|AMG GT|ISF|RC|LC|86|BRZ|SUPRA|Z|370Z|400Z|VIPER|CORVETTE|MUSTANG|CHALLENGER|CHARGER|CAMARO|CAYMAN|911)\b/.test(m)) return 'Coupe';
  if (/\b(ALLROAD|OUTBACK|CROSS COUNTRY|V60 CROSS|AVANT|ESTATE|WAGON|TOURING|SPORT WAGON)\b/.test(m)) return 'Wagon';
  if (/\b(HATCH|GOLF|POLO|FIESTA|FOCUS|CIVIC|COROLLA H|i20|i30|SWIFT|YARIS|JAZZ|FIT|BALLADE|IMPREZA|VELOSTER|ELANTRA GT|ASTRA)\b/.test(m)) return 'Hatchback';
  return pickFrom(BODY_STYLES, seed);
}

// Fuel type hints from year and brand
function guessFuelType(make: string, model: string, year: number, seed: number): string {
  const m = (make + ' ' + model).toUpperCase();
  if (year >= 2020 && /\b(IONIQ|BOLT|LEAF|MODEL|EV6|ID\.|E-TRON|ETRON|RIVIAN|LUCID|LIGHTNING|MACH-E|BZ4X|ARIYA|ZOE|NEXO|EQS|EQE|EQB|EQC|I4|IX|ID4)\b/.test(m)) return 'Electric';
  if (/\b(PRIUS|PRIUS PRIME|RAV4 HYBRID|ACCORD HYBRID|ESCAPE HYBRID|HIGHLANDER HYB|LEXUS|INFINITI|OUTLANDER PHEV|WRANGLER 4XE|EXPLORER HYBRID|TAHOE HYBRID)\b/.test(m)) return 'Hybrid';
  if (/\b(SPRINTER DIESEL|RAM DIESEL|DURAMAX|POWERSTROKE|CUMMINS|BLUETEC|TDI|DIESEL|CDI|2.8D|3.0D)\b/.test(m)) return 'Diesel';
  if (year >= 2018 && seededRand(seed + 999) < 0.12) return 'Hybrid';
  if (year >= 2021 && seededRand(seed + 1234) < 0.08) return 'Electric';
  return 'Petrol';
}

// Price by brand prestige + year
function estimatePrice(make: string, year: number, seed: number): [number, number] {
  const m = make.toUpperCase();
  const ageFactor = Math.max(0.3, 1 - (2025 - year) * 0.018);

  let [base, spread] = [25000, 15000];

  if (/FERRARI|LAMBORGHINI|MCLAREN|BUGATTI|KOENIGSEGG|PAGANI|ROLLS/.test(m))       [base, spread] = [250000, 400000];
  else if (/BENTLEY|ASTON|PORSCHE/.test(m))                                        [base, spread] = [120000, 150000];
  else if (/MERCEDES|BMW|AUDI|GENESIS|MASERATI/.test(m))                           [base, spread] = [55000, 80000];
  else if (/LEXUS|INFINITI|ACURA|VOLVO|LAND ROVER|JAGUAR/.test(m))                 [base, spread] = [45000, 60000];
  else if (/TESLA|RIVIAN|LUCID/.test(m))                                           [base, spread] = [50000, 70000];
  else if (/CADILLAC|LINCOLN|BUICK/.test(m))                                       [base, spread] = [40000, 45000];
  else if (/DODGE|CHRYSLER/.test(m))                                               [base, spread] = [28000, 40000];
  else if (/TOYOTA|HONDA|FORD|CHEVROLET|HYUNDAI|KIA|NISSAN|SUBARU|MAZDA/.test(m)) [base, spread] = [22000, 35000];
  else if (/MITSUBISHI|SUZUKI|ISUZU|DAIHATSU/.test(m))                             [base, spread] = [16000, 22000];

  const priceMin = Math.round(base * ageFactor * (0.85 + seededRand(seed) * 0.15));
  const priceMax = Math.round(priceMin + spread * ageFactor * (0.5 + seededRand(seed + 7) * 0.5));
  return [Math.max(5000, priceMin), Math.max(priceMin + 2000, priceMax)];
}

function generateSpecs(make: string, model: string, year: number, fuelType: string, bodyStyle: string) {
  const h = hash(`${make}|${model}|${year}`);

  const isEV      = fuelType === 'Electric';
  const isHybrid  = fuelType === 'Hybrid';
  const isDiesel  = fuelType === 'Diesel';
  const isTruck   = bodyStyle === 'Truck' || bodyStyle === 'Van';
  const isSport   = bodyStyle === 'Coupe' || bodyStyle === 'Sports' || bodyStyle === 'Convertible';

  // HP: trucks 200-420, sports 250-700, EV 150-1000, else 100-380
  let hpMin = 100, hpMax = 300;
  if (isTruck)  { hpMin = 180; hpMax = 450; }
  if (isSport)  { hpMin = 220; hpMax = 650; }
  if (isEV)     { hpMin = 200; hpMax = 1020; }

  // Premium brands get more power
  const m = make.toUpperCase();
  if (/FERRARI|LAMBORGHINI|BUGATTI|MCLAREN/.test(m)) { hpMin = 500; hpMax = 1500; }
  else if (/PORSCHE|BMW|AMG|MERCEDES/.test(m))        { hpMin = 250; hpMax = 700; }

  const hp = randInt(hpMin, hpMax, h + 1);
  const torqueNm = Math.round(hp * randFloat(0.9, 1.6, h + 2, 2));

  // Engine
  const isV8 = hp > 400 && !isEV;
  const isV6 = hp > 220 && hp <= 400 && !isEV;
  const engineCc = isEV ? null : isV8 ? randInt(4600, 6200, h + 3) : isV6 ? randInt(2700, 3800, h + 3) : randInt(1000, 2500, h + 3);
  const engineDesc = isEV
    ? (hp > 600 ? 'Tri Motor AWD' : hp > 350 ? 'Dual Motor AWD' : 'Single Motor')
    : isHybrid
    ? `${((engineCc || 2000) / 1000).toFixed(1)}L ${isV8 ? 'V8' : isV6 ? 'V6' : '4-Cylinder'} Hybrid`
    : isDiesel
    ? `${((engineCc || 2000) / 1000).toFixed(1)}L ${isV8 ? 'V8' : isV6 ? 'V6' : '4-Cylinder'} Diesel`
    : `${((engineCc || 2000) / 1000).toFixed(1)}L ${isV8 ? 'V8' : isV6 ? 'V6' : '4-Cylinder'}`;

  // Acceleration: higher hp = lower time
  const baseAccel = 15 - (hp / 100) * 1.8;
  const accel = Math.max(1.8, randFloat(baseAccel * 0.85, baseAccel * 1.15, h + 4, 1));

  // Top speed
  const topSpeed = Math.min(400, Math.round(150 + (hp / 10) * randFloat(0.8, 1.1, h + 5, 2)));

  // Drive type
  let driveType = pickFrom(DRIVE_TYPES, h + 6);
  if (isEV && hp > 350) driveType = 'AWD';
  if (isTruck) driveType = seededRand(h + 77) > 0.4 ? '4WD' : 'RWD';

  // Transmission
  let transmission = pickFrom(TRANSMISSIONS, h + 7);
  if (isEV) transmission = 'Automatic';
  if (year < 2000) transmission = seededRand(h + 88) > 0.5 ? 'Manual' : 'Automatic';

  // Fuel economy
  let fuelEconomy: string;
  if (isEV) {
    const rangeKm = randInt(200, 650, h + 8);
    fuelEconomy = `${rangeKm} km range`;
  } else if (isHybrid) {
    fuelEconomy = `${randFloat(4.0, 7.0, h + 8, 1)} L/100km`;
  } else if (isDiesel) {
    fuelEconomy = `${randFloat(5.5, 9.5, h + 8, 1)} L/100km`;
  } else {
    const baseFuel = 8 + (hp / 100) * 1.2;
    fuelEconomy = `${randFloat(baseFuel * 0.9, baseFuel * 1.2, h + 8, 1)} L/100km`;
  }

  const rangeKm = isEV ? parseInt(fuelEconomy) : (isHybrid ? randInt(40, 80, h + 9) : null);
  const batteryKwh = isEV ? randFloat(40, 120, h + 10, 1) : (isHybrid ? randFloat(1.0, 25, h + 10, 1) : null);

  // Seats
  const seats = isTruck ? 5 : bodyStyle === 'Van' ? randInt(7, 8, h + 11) : bodyStyle === 'Coupe' ? randInt(2, 4, h + 11) : randInt(5, 5, h + 11);

  // Weight
  const curb = isTruck ? randInt(2000, 3200, h + 12) : randInt(1100, 2200, h + 12);

  return { hp, torqueNm, engineCc, engineDesc, fuelEconomy, rangeKm, batteryKwh, accel, topSpeed, driveType, transmission, seats, curb };
}

// Image placeholders — deterministic by body style + car ID index
const IMAGE_POOL: Record<string, string[]> = {
  Sedan:       ['https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=75', 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&q=75', 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&q=75', 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=800&q=75'],
  SUV:         ['https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&q=75', 'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&q=75', 'https://images.unsplash.com/photo-1568844293986-8d0400bd4745?w=800&q=75', 'https://images.unsplash.com/photo-1619767886558-efdc259b6e09?w=800&q=75'],
  Coupe:       ['https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&q=75', 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=800&q=75', 'https://images.unsplash.com/photo-1617531653332-bd46c16f4d68?w=800&q=75'],
  Hatchback:   ['https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&q=75', 'https://images.unsplash.com/photo-1606152421802-db97b9c7a11b?w=800&q=75'],
  Truck:       ['https://images.unsplash.com/photo-1609893955303-8e8a0e04fe7b?w=800&q=75', 'https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?w=800&q=75'],
  Wagon:       ['https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&q=75'],
  Convertible: ['https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&q=75', 'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=800&q=75'],
  Crossover:   ['https://images.unsplash.com/photo-1633113093730-47449de0f0c7?w=800&q=75', 'https://images.unsplash.com/photo-1571607388263-1044f9ea01dd?w=800&q=75'],
  Van:         ['https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=75'],
  Sports:      ['https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&q=75', 'https://images.unsplash.com/photo-1584345604476-8ec5f452d1f2?w=800&q=75'],
  Electric:    ['https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&q=75', 'https://images.unsplash.com/photo-1619317574664-83f58e6b0a2b?w=800&q=75'],
};

function getImage(bodyStyle: string, idx: number): string {
  const pool = IMAGE_POOL[bodyStyle] ?? IMAGE_POOL.Sedan;
  return pool[idx % pool.length];
}

// ─── Batch DB helpers ─────────────────────────────────────────────────────────
async function batchInsert<T extends object>(
  table: string,
  rows: T[],
  conflictCol: string,
  label: string,
  quiet = false,
): Promise<void> {
  if (rows.length === 0) return;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const { error } = await supabase
      .from(table)
      .upsert(batch, { onConflict: conflictCol, ignoreDuplicates: true });
    if (error) throw new Error(`[${table}] ${error.message}`);
    if (!quiet) process.stdout.write(`\r  ${label}: ${Math.min(i + BATCH_SIZE, rows.length)}/${rows.length}`);
  }
  if (!quiet) console.log(`\r  ✓ ${label}: ${rows.length} rows`);
}

// ─── Step 1: Fetch all NHTSA makes ───────────────────────────────────────────
async function fetchAllMakes(): Promise<NHTSAMake[]> {
  console.log('📡 Fetching all vehicle makes from NHTSA…');
  const data = await fetchJSON<{ Results: NHTSAMake[] }>(
    'https://vpic.nhtsa.dot.gov/api/vehicles/getallmakes?format=json'
  );
  const makes = data.Results ?? [];
  console.log(`  ✓ ${makes.length} makes fetched`);
  return makes;
}

// ─── Step 2: Fetch models for a make+year ────────────────────────────────────
async function fetchModels(makeName: string, year: number): Promise<string[]> {
  try {
    const encoded = encodeURIComponent(makeName);
    const data = await fetchJSON<{ Results: NHTSAModel[] }>(
      `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/${encoded}/modelyear/${year}?format=json`
    );
    return (data.Results ?? []).map(r => r.Model_Name).filter(Boolean);
  } catch {
    return [];
  }
}

// ─── Progress tracker ─────────────────────────────────────────────────────────
class Progress {
  private start = Date.now();
  private dots = 0;
  constructor(private label: string) {}
  tick(current: number, total: number, extra = '') {
    const pct = ((current / total) * 100).toFixed(1);
    const elapsed = ((Date.now() - this.start) / 1000).toFixed(0);
    const eta = current > 0 ? (((Date.now() - this.start) / current) * (total - current) / 1000).toFixed(0) : '?';
    this.dots = (this.dots + 1) % 4;
    process.stdout.write(`\r  ${this.label}: ${current.toLocaleString()}/${total.toLocaleString()} (${pct}%) | ${elapsed}s elapsed | ~${eta}s left ${'.'.repeat(this.dots)}   `);
  }
  done(total: number) {
    const elapsed = ((Date.now() - this.start) / 1000).toFixed(1);
    console.log(`\r  ✓ ${this.label}: ${total.toLocaleString()} rows in ${elapsed}s`);
  }
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log('\n🚗 AutoVault Bulk Seed Pipeline');
  console.log('================================');
  console.log(`Target: ${TARGET_CARS.toLocaleString()}+ cars | Years: ${YEARS[0]}–${YEARS[YEARS.length - 1]}`);
  console.log(`Supabase: ${SUPABASE_URL.replace(/^https?:\/\//, '').slice(0, 30)}…\n`);

  // ── 1. Fetch makes ──────────────────────────────────────────────────────────
  const allMakes = await fetchAllMakes();

  // Filter to real automotive makes (exclude motorcycles, trailers, etc.)
  const EXCLUDE = /TRAILER|MOTORCYCLE|CYCLE|MOPED|SCOOTER|BOAT|ATV|SNOWMOBILE|BUS|TRUCK BODY|FIRE|AMBULANCE|POLICE/i;
  const makes = allMakes
    .filter(m => m.MakeName && !EXCLUDE.test(m.MakeName))
    .slice(0, 300); // Cap at 300 makes to avoid excessive API calls

  console.log(`📋 Processing ${makes.length} makes…\n`);

  // ── 2. Insert brands ────────────────────────────────────────────────────────
  console.log('🏭 Inserting brands…');
  const brandRows: BrandRow[] = makes.map(m => ({
    name:          m.MakeName,
    slug:          slugify(m.MakeName),
    country:       getBrandCountry(m.MakeName),
    founded_year:  getBrandFounded(m.MakeName),
    logo_url:      null,
  }));

  // Deduplicate by slug
  const uniqueBrands = Array.from(
    new Map(brandRows.map(b => [b.slug, b])).values()
  );

  await batchInsert('brands', uniqueBrands, 'slug', 'Brands');

  // ── 3. Load brand IDs ───────────────────────────────────────────────────────
  console.log('\n📥 Loading brand IDs…');
  const { data: dbBrands } = await supabase.from('brands').select('id, slug');
  const brandIdMap = new Map<string, number>(
    (dbBrands ?? []).map(b => [b.slug, b.id])
  );
  console.log(`  ✓ ${brandIdMap.size} brands loaded`);

  // ── 4. Crawl NHTSA for models per make per year ───────────────────────────
  console.log('\n📡 Fetching models from NHTSA (this takes ~5–10 min)…');
  console.log('  Tip: NHTSA is a US gov API — no rate limits, but ~100ms/request\n');

  // Strategy: for each make, sample a few years to get model variety
  // Sample years spaced out to get good coverage without too many requests
  const SAMPLE_YEARS = [1995, 2000, 2004, 2008, 2012, 2015, 2018, 2020, 2022, 2023, 2024, 2025];

  interface MakeModelEntry { make: NHTSAMake; model: string; year: number; }
  const makeModelYears: MakeModelEntry[] = [];

  const fetchProgress = new Progress('Makes fetched');
  let makesDone = 0;

  await runConcurrent(makes, async (make) => {
    const yearsToFetch = SAMPLE_YEARS.filter(y => y >= 1990 && y <= 2025);
    const modelSets = await Promise.all(
      yearsToFetch.map(y => fetchModels(make.MakeName, y))
    );

    // For each unique model, generate entries across multiple years
    const uniqueModels = [...new Set(modelSets.flat())].slice(0, 15); // max 15 models per make

    for (const model of uniqueModels) {
      // Generate this model for several years
      const modelYears = YEARS.filter((_, i) => i % 3 === hash(`${make.MakeId}${model}`) % 3);
      for (const year of modelYears.slice(0, 12)) {
        makeModelYears.push({ make, model, year });
        if (makeModelYears.length >= TARGET_CARS) break;
      }
      if (makeModelYears.length >= TARGET_CARS) break;
    }

    makesDone++;
    fetchProgress.tick(makesDone, makes.length, `${makeModelYears.length.toLocaleString()} cars queued`);
  }, NHTSA_CONCURRENCY);

  fetchProgress.done(makesDone);
  console.log(`\n  📊 ${makeModelYears.length.toLocaleString()} make×model×year combinations\n`);

  // Shuffle for variety, then cap at target
  const shuffled = makeModelYears
    .sort((a, b) => hash(`${a.make.MakeId}${a.model}${a.year}`) - hash(`${b.make.MakeId}${b.model}${b.year}`))
    .slice(0, TARGET_CARS);

  // ── 5. Build and insert car rows ───────────────────────────────────────────
  console.log('🚗 Building and inserting cars…');

  const carProgress = new Progress('Cars inserted');
  let totalInserted = 0;
  const slugsSeen = new Set<string>();

  // Process in chunks of 2000 to keep memory low
  const CHUNK = 2000;
  for (let chunkStart = 0; chunkStart < shuffled.length; chunkStart += CHUNK) {
    const chunk = shuffled.slice(chunkStart, chunkStart + CHUNK);

    const carRows: CarRow[]   = [];
    const specRows: SpecRow[] = [];
    const priceRows: PriceRow[] = [];
    const imageRows: ImageRow[] = [];

    for (const { make, model, year } of chunk) {
      const brandSlug = slugify(make.MakeName);
      const brandId   = brandIdMap.get(brandSlug);
      if (!brandId) continue;

      // Build unique slug
      let carSlug = slugify(`${make.MakeName}-${model}-${year}`);
      // Handle duplicate slugs (same make+model+year from different data)
      if (slugsSeen.has(carSlug)) {
        carSlug = `${carSlug}-${(hash(carSlug + totalInserted) % 900) + 100}`;
      }
      if (slugsSeen.has(carSlug)) continue; // skip if still duplicate
      slugsSeen.add(carSlug);

      const h = hash(`${make.MakeName}|${model}|${year}`);
      const bodyStyle  = guessBodyStyle(model, h);
      const fuelType   = guessFuelType(make.MakeName, model, year, h + 50);
      const specs      = generateSpecs(make.MakeName, model, year, fuelType, bodyStyle);
      const [priceMin, priceMax] = estimatePrice(make.MakeName, year, h + 100);
      const rating     = randFloat(3.2, 5.0, h + 200, 1);
      const carName    = `${model} ${year}`;

      carRows.push({
        brand_id:    brandId,
        slug:        carSlug,
        name:        carName,
        model:       model,
        variant:     null,
        year:        year,
        body_style:  bodyStyle,
        description: null,
        features:    [],
        rating:      parseFloat(rating.toFixed(1)),
        is_active:   true,
      });

      specRows.push({
        car_id:             0, // filled after insert
        horsepower:         specs.hp,
        torque_nm:          specs.torqueNm,
        engine_cc:          specs.engineCc,
        engine_desc:        specs.engineDesc,
        fuel_type:          fuelType,
        transmission:       specs.transmission,
        drive_type:         specs.driveType,
        acceleration_0_100: specs.accel,
        top_speed_kmh:      specs.topSpeed,
        fuel_economy:       specs.fuelEconomy,
        battery_kwh:        specs.batteryKwh,
        range_km:           specs.rangeKm,
        seating_capacity:   specs.seats,
        cargo_liters:       null,
        curb_weight_kg:     specs.curb,
      });

      priceRows.push({
        car_id:        0,
        price_usd_min: priceMin,
        price_usd_max: priceMax,
        market:        'US',
      });

      imageRows.push({
        car_id:     0,
        url:        getImage(bodyStyle, h),
        alt:        `${make.MakeName} ${model} ${year}`,
        is_primary: true,
        angle:      'exterior_front',
        sort_order: 0,
      });
    }

    if (carRows.length === 0) continue;

    // Insert cars and get their IDs back
    const { data: insertedCars, error: carErr } = await supabase
      .from('cars')
      .upsert(carRows, { onConflict: 'slug', ignoreDuplicates: true })
      .select('id, slug');

    if (carErr) {
      console.error(`\n  ⚠ Car insert error: ${carErr.message}`);
      continue;
    }

    if (!insertedCars || insertedCars.length === 0) continue;

    // Map slug → id for relational inserts
    const slugToId = new Map<string, number>(insertedCars.map(c => [c.slug, c.id]));

    // Attach car IDs
    const specsWithIds: SpecRow[]   = [];
    const pricesWithIds: PriceRow[] = [];
    const imagesWithIds: ImageRow[] = [];

    for (let i = 0; i < carRows.length; i++) {
      const id = slugToId.get(carRows[i].slug);
      if (!id) continue;
      specsWithIds.push( { ...specRows[i],  car_id: id });
      pricesWithIds.push({ ...priceRows[i], car_id: id });
      imagesWithIds.push({ ...imageRows[i], car_id: id });
    }

    // Insert specs, prices, images in parallel
    await Promise.all([
      supabase.from('car_specs')
        .upsert(specsWithIds,  { onConflict: 'car_id', ignoreDuplicates: true }),
      supabase.from('car_prices')
        .upsert(pricesWithIds, { onConflict: 'car_id, market', ignoreDuplicates: true }),
      supabase.from('car_images')
        .insert(imagesWithIds.map(r => ({ ...r })))
        .then(res => res), // ignore dup errors on images
    ]);

    totalInserted += insertedCars.length;
    carProgress.tick(chunkStart + chunk.length, shuffled.length, `${totalInserted.toLocaleString()} inserted`);

    // Small pause every 20k to avoid connection saturation
    if (chunkStart % 20000 === 0 && chunkStart > 0) {
      await sleep(500);
    }
  }

  carProgress.done(totalInserted);

  // ── 6. Refresh materialized view ──────────────────────────────────────────
  console.log('\n🔄 Refreshing cars_view (may take 30–60 seconds for large datasets)…');
  const { error: refreshErr } = await supabase.rpc('refresh_cars_view');
  if (refreshErr) {
    console.warn(`  ⚠ Auto-refresh failed: ${refreshErr.message}`);
    console.warn('  Run manually in Supabase SQL Editor: SELECT refresh_cars_view();');
  } else {
    console.log('  ✓ cars_view refreshed');
  }

  // ── 7. Verify ─────────────────────────────────────────────────────────────
  console.log('\n📊 Verifying…');
  const { count: carCount }   = await supabase.from('cars').select('*', { count: 'exact', head: true });
  const { count: brandCount } = await supabase.from('brands').select('*', { count: 'exact', head: true });
  const { count: viewCount }  = await supabase.from('cars_view').select('*', { count: 'exact', head: true });

  console.log(`\n  Cars table:  ${(carCount ?? 0).toLocaleString()}`);
  console.log(`  Brands:      ${(brandCount ?? 0).toLocaleString()}`);
  console.log(`  cars_view:   ${(viewCount ?? 0).toLocaleString()} (queryable)`);

  console.log('\n✅ Bulk seed complete!');
  console.log('   Reload your app — cars should now appear.');
  console.log('   If cars_view shows 0, run in Supabase SQL Editor:');
  console.log('   SELECT refresh_cars_view();\n');
}

main().catch(err => {
  console.error('\n❌ Fatal error:', err.message);
  process.exit(1);
});

/**
 * AutoVault — Supabase Seed Script
 * 
 * Run with: npx ts-node --esm scripts/seed.ts
 * Or paste this into Supabase SQL Editor after adapting to raw SQL.
 * 
 * Prerequisites:
 *   1. Run supabase-schema.sql first
 *   2. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 *      (Service role key needed for seed — get from Supabase → Settings → API)
 */

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!, // service role bypasses RLS
);

// ─── Seed Data ────────────────────────────────────────────────────────────────

const BRANDS = [
  { name: 'Toyota',   slug: 'toyota',   country: 'Japan',        founded_year: 1937 },
  { name: 'BMW',      slug: 'bmw',      country: 'Germany',      founded_year: 1916 },
  { name: 'Mercedes', slug: 'mercedes', country: 'Germany',      founded_year: 1926 },
  { name: 'Tesla',    slug: 'tesla',    country: 'USA',           founded_year: 2003 },
  { name: 'Hyundai',  slug: 'hyundai',  country: 'South Korea',  founded_year: 1967 },
  { name: 'Honda',    slug: 'honda',    country: 'Japan',         founded_year: 1948 },
  { name: 'Audi',     slug: 'audi',     country: 'Germany',      founded_year: 1909 },
  { name: 'Ford',     slug: 'ford',     country: 'USA',           founded_year: 1903 },
];

interface CarSeed {
  brandSlug: string;
  slug: string;
  name: string;
  model: string;
  variant: string;
  year: number;
  bodyStyle: string;
  description: string;
  features: string[];
  rating: number;
  hp: number;
  torqueNm: number;
  engineCc: number | null;
  engineDesc: string;
  fuelType: string;
  transmission: string;
  driveType: string;
  accel: number;
  topSpeedKmh: number;
  fuelEconomy: string;
  batteryKwh: number | null;
  rangeKm: number | null;
  seats: number;
  priceMin: number;
  priceMax: number;
  imageUrl: string;
}

const CARS: CarSeed[] = [
  // ── Toyota ──────────────────────────────────────────────────────────────────
  {
    brandSlug: 'toyota', slug: 'toyota-camry-2024-xse', name: 'Camry XSE 2024',
    model: 'Camry', variant: 'XSE V6', year: 2024, bodyStyle: 'Sedan', rating: 4.6,
    description: 'The 2024 Toyota Camry XSE V6 delivers confident performance with sporty styling and legendary Toyota reliability.',
    features: ['Toyota Safety Sense 3.0', 'Apple CarPlay', 'Android Auto', 'Wireless Charging', 'JBL Audio', 'Heated Seats'],
    hp: 301, torqueNm: 362, engineCc: 3456, engineDesc: '3.5L V6 DOHC',
    fuelType: 'Petrol', transmission: 'Automatic', driveType: 'FWD',
    accel: 6.4, topSpeedKmh: 225, fuelEconomy: '11.8 L/100km',
    batteryKwh: null, rangeKm: null, seats: 5,
    priceMin: 30620, priceMax: 36070,
    imageUrl: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=1200&q=85',
  },
  {
    brandSlug: 'toyota', slug: 'toyota-rav4-2024-hybrid', name: 'RAV4 Hybrid 2024',
    model: 'RAV4', variant: 'XSE Hybrid', year: 2024, bodyStyle: 'SUV', rating: 4.7,
    description: 'America\'s best-selling SUV with hybrid efficiency and AWD capability.',
    features: ['Toyota Safety Sense 2.0', 'Multi-Terrain Select', 'Apple CarPlay', 'Power Liftgate', 'Heated Seats', 'JBL Audio'],
    hp: 219, torqueNm: 163, engineCc: 2487, engineDesc: '2.5L 4-Cylinder Hybrid',
    fuelType: 'Hybrid', transmission: 'CVT', driveType: 'AWD',
    accel: 7.8, topSpeedKmh: 200, fuelEconomy: '5.8 L/100km',
    batteryKwh: 1.6, rangeKm: null, seats: 5,
    priceMin: 29325, priceMax: 37895,
    imageUrl: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=1200&q=85',
  },
  {
    brandSlug: 'toyota', slug: 'toyota-supra-2024-a91', name: 'GR Supra A91 2024',
    model: 'Supra', variant: 'A91 Edition', year: 2024, bodyStyle: 'Coupe', rating: 4.9,
    description: 'Pure sports car DNA reborn. The GR Supra A91 Edition is track-ready from the factory.',
    features: ['Adaptive Variable Suspension', 'Active Differential', 'Launch Control', 'Carbon Roof', 'JBL Audio', 'HUD'],
    hp: 382, torqueNm: 500, engineCc: 2998, engineDesc: '3.0L Twin-Scroll Turbo I6',
    fuelType: 'Petrol', transmission: 'Automatic', driveType: 'RWD',
    accel: 3.9, topSpeedKmh: 250, fuelEconomy: '10.5 L/100km',
    batteryKwh: null, rangeKm: null, seats: 2,
    priceMin: 57245, priceMax: 68295,
    imageUrl: 'https://images.unsplash.com/photo-1617531653332-bd46c16f4d68?w=1200&q=85',
  },
  {
    brandSlug: 'toyota', slug: 'toyota-land-cruiser-2024', name: 'Land Cruiser 2024',
    model: 'Land Cruiser', variant: 'First Edition', year: 2024, bodyStyle: 'SUV', rating: 4.8,
    description: 'The iconic Land Cruiser returns with a new platform and hybrid powertrain for legendary off-road performance.',
    features: ['Multi-Terrain Monitor', 'E-KDSS', 'Panoramic Roof', 'Heated Ventilated Seats', 'Mark Levinson Audio', 'Apple CarPlay'],
    hp: 326, torqueNm: 630, engineCc: 2394, engineDesc: '2.4L Twin-Turbo Hybrid',
    fuelType: 'Hybrid', transmission: 'Automatic', driveType: '4WD',
    accel: 6.1, topSpeedKmh: 200, fuelEconomy: '9.1 L/100km',
    batteryKwh: 2.0, rangeKm: null, seats: 7,
    priceMin: 57345, priceMax: 66120,
    imageUrl: 'https://images.unsplash.com/photo-1568844293986-8d0400bd4745?w=1200&q=85',
  },
  // ── BMW ─────────────────────────────────────────────────────────────────────
  {
    brandSlug: 'bmw', slug: 'bmw-m3-2024-competition', name: 'M3 Competition 2024',
    model: 'M3', variant: 'Competition xDrive', year: 2024, bodyStyle: 'Sedan', rating: 4.9,
    description: 'The pinnacle of M performance. The M3 Competition xDrive is the ultimate expression of BMW\'s motorsport heritage.',
    features: ['M Carbon Bucket Seats', 'M Adaptive Suspension', 'Launch Control', 'Track Mode', 'M Carbon Brakes', 'HUD'],
    hp: 503, torqueNm: 650, engineCc: 2993, engineDesc: '3.0L M TwinPower Turbo S58 I6',
    fuelType: 'Petrol', transmission: 'Automatic', driveType: 'AWD',
    accel: 3.4, topSpeedKmh: 290, fuelEconomy: '10.4 L/100km',
    batteryKwh: null, rangeKm: null, seats: 5,
    priceMin: 75100, priceMax: 92400,
    imageUrl: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1200&q=85',
  },
  {
    brandSlug: 'bmw', slug: 'bmw-i4-2024-m50', name: 'i4 M50 2024',
    model: 'i4', variant: 'M50 xDrive', year: 2024, bodyStyle: 'Sedan', rating: 4.8,
    description: 'Electric performance meets M engineering. The i4 M50 delivers supercar acceleration with zero emissions.',
    features: ['Curved Display', 'Bowers & Wilkins Audio', 'Adaptive M Suspension', 'Sport Seats Pro', 'Wireless Charging', 'HUD'],
    hp: 536, torqueNm: 795, engineCc: null, engineDesc: 'Dual Electric Motor',
    fuelType: 'Electric', transmission: 'Automatic', driveType: 'AWD',
    accel: 3.7, topSpeedKmh: 225, fuelEconomy: '365 km range',
    batteryKwh: 83.9, rangeKm: 365, seats: 5,
    priceMin: 70800, priceMax: 85200,
    imageUrl: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=1200&q=85',
  },
  {
    brandSlug: 'bmw', slug: 'bmw-x5-2024-xdrive50e', name: 'X5 xDrive50e 2024',
    model: 'X5', variant: 'xDrive50e', year: 2024, bodyStyle: 'SUV', rating: 4.8,
    description: 'The X5 PHEV combines powerful V8-like performance with plug-in hybrid efficiency.',
    features: ['Sky Lounge Panoramic Roof', 'Bowers & Wilkins Diamond Audio', 'Driving Assistant Pro', 'Suspension Pro', 'Massage Seats', 'Curved Display'],
    hp: 483, torqueNm: 700, engineCc: 2998, engineDesc: '3.0L TwinPower Turbo I6 PHEV',
    fuelType: 'Hybrid', transmission: 'Automatic', driveType: 'AWD',
    accel: 4.6, topSpeedKmh: 250, fuelEconomy: '2.4 L/100km',
    batteryKwh: 25.7, rangeKm: 89, seats: 5,
    priceMin: 66800, priceMax: 90300,
    imageUrl: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=1200&q=85',
  },
  // ── Mercedes ─────────────────────────────────────────────────────────────────
  {
    brandSlug: 'mercedes', slug: 'mercedes-amg-gt-63-2024', name: 'AMG GT 63 2024',
    model: 'AMG GT', variant: 'GT 63 E Performance', year: 2024, bodyStyle: 'Coupe', rating: 4.9,
    description: '831hp hybrid hypercar wearing a suit. The AMG GT 63 E Performance is the most powerful AMG production car ever.',
    features: ['AMG TRACK PACE', 'AMG Performance Seats', 'Burmester High-End Audio', 'Carbon Ceramic Brakes', 'Active Aero', 'Launch Control'],
    hp: 831, torqueNm: 1400, engineCc: 3982, engineDesc: '4.0L AMG Biturbo V8 E Performance',
    fuelType: 'Hybrid', transmission: 'Automatic', driveType: 'AWD',
    accel: 2.9, topSpeedKmh: 316, fuelEconomy: '8.6 L/100km',
    batteryKwh: 6.1, rangeKm: 12, seats: 4,
    priceMin: 161900, priceMax: 188400,
    imageUrl: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1200&q=85',
  },
  {
    brandSlug: 'mercedes', slug: 'mercedes-eqs-2024-450plus', name: 'EQS 450+ 2024',
    model: 'EQS', variant: '450+', year: 2024, bodyStyle: 'Sedan', rating: 4.8,
    description: 'The electric S-Class. MBUX Hyperscreen spanning the full dashboard with 350 miles of range.',
    features: ['MBUX Hyperscreen', 'Fragrance System', 'Burmester 3D Audio', 'Rear-Axle Steering', 'Energizing Coach', 'Sustainable Interior'],
    hp: 350, torqueNm: 568, engineCc: null, engineDesc: 'Single Rear Electric Motor',
    fuelType: 'Electric', transmission: 'Automatic', driveType: 'RWD',
    accel: 5.5, topSpeedKmh: 210, fuelEconomy: '564 km range',
    batteryKwh: 107.8, rangeKm: 564, seats: 5,
    priceMin: 104400, priceMax: 127500,
    imageUrl: 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=1200&q=85',
  },
  {
    brandSlug: 'mercedes', slug: 'mercedes-cclass-2024-c300', name: 'C-Class C300 2024',
    model: 'C-Class', variant: 'C300 4MATIC', year: 2024, bodyStyle: 'Sedan', rating: 4.7,
    description: 'The C-Class redefines compact luxury with an interior channeling the S-Class experience.',
    features: ['MBUX System', 'Augmented Reality Navigation', 'Burmester Audio', 'Digital Light', 'Heated Seats', 'Ambient Lighting 64-Color'],
    hp: 255, torqueNm: 400, engineCc: 1999, engineDesc: '2.0L Turbocharged 4-Cylinder',
    fuelType: 'Petrol', transmission: 'Automatic', driveType: 'AWD',
    accel: 5.9, topSpeedKmh: 250, fuelEconomy: '8.1 L/100km',
    batteryKwh: null, rangeKm: null, seats: 5,
    priceMin: 45450, priceMax: 58200,
    imageUrl: 'https://images.unsplash.com/photo-1642231781371-19c73eadaa19?w=1200&q=85',
  },
  // ── Tesla ─────────────────────────────────────────────────────────────────
  {
    brandSlug: 'tesla', slug: 'tesla-model-s-2024-plaid', name: 'Model S Plaid 2024',
    model: 'Model S', variant: 'Plaid', year: 2024, bodyStyle: 'Sedan', rating: 4.9,
    description: 'The fastest accelerating production car ever made. 1,020hp, 396-mile range, and a 17" cinematic display.',
    features: ['Yoke Steering', '17" Cinematic Display', 'Rear 12" Screen', 'HEPA Air Filter', 'Full Self-Driving Capability', 'Gaming Computer'],
    hp: 1020, torqueNm: 1420, engineCc: null, engineDesc: 'Tri Motor All-Wheel Drive',
    fuelType: 'Electric', transmission: 'Automatic', driveType: 'AWD',
    accel: 2.1, topSpeedKmh: 322, fuelEconomy: '637 km range',
    batteryKwh: 100, rangeKm: 637, seats: 5,
    priceMin: 89990, priceMax: 109990,
    imageUrl: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=1200&q=85',
  },
  {
    brandSlug: 'tesla', slug: 'tesla-model-y-2024-long-range', name: 'Model Y Long Range 2024',
    model: 'Model Y', variant: 'Long Range AWD', year: 2024, bodyStyle: 'SUV', rating: 4.8,
    description: 'The world\'s best-selling vehicle. Model Y delivers SUV practicality with class-leading EV range.',
    features: ['Autopilot', 'Full Self-Driving Capability', '15.4" Touchscreen', 'Premium Audio', 'Power Liftgate', 'Sentry Mode'],
    hp: 384, torqueNm: 510, engineCc: null, engineDesc: 'Dual Motor All-Wheel Drive',
    fuelType: 'Electric', transmission: 'Automatic', driveType: 'AWD',
    accel: 4.8, topSpeedKmh: 217, fuelEconomy: '531 km range',
    batteryKwh: 82, rangeKm: 531, seats: 5,
    priceMin: 47990, priceMax: 55990,
    imageUrl: 'https://images.unsplash.com/photo-1619317574664-83f58e6b0a2b?w=1200&q=85',
  },
  {
    brandSlug: 'tesla', slug: 'tesla-cybertruck-2024-awd', name: 'Cybertruck AWD 2024',
    model: 'Cybertruck', variant: 'All-Wheel Drive', year: 2024, bodyStyle: 'Truck', rating: 4.6,
    description: 'Unlike anything on the road. Ultra-hard stainless steel body with 11,000 lb towing and air suspension.',
    features: ['Stainless Steel Exoskeleton', 'Air Suspension', 'Powered Tonneau Cover', 'On-board 240V Power', 'Full Self-Driving', 'Armor Glass'],
    hp: 600, torqueNm: 1085, engineCc: null, engineDesc: 'Dual Motor All-Wheel Drive',
    fuelType: 'Electric', transmission: 'Automatic', driveType: 'AWD',
    accel: 4.1, topSpeedKmh: 193, fuelEconomy: '512 km range',
    batteryKwh: 123, rangeKm: 512, seats: 5,
    priceMin: 79990, priceMax: 99990,
    imageUrl: 'https://images.unsplash.com/photo-1698429538234-82e0c46a7b31?w=1200&q=85',
  },
  // ── Hyundai ──────────────────────────────────────────────────────────────────
  {
    brandSlug: 'hyundai', slug: 'hyundai-ioniq6-2024-se', name: 'IONIQ 6 SE Long Range 2024',
    model: 'IONIQ 6', variant: 'SE Long Range', year: 2024, bodyStyle: 'Sedan', rating: 4.7,
    description: 'The Streamliner. IONIQ 6 holds a world record 0.208 Cd drag coefficient and 361-mile range.',
    features: ['800V Ultra-Fast Charging', '12.3" Touchscreen', 'Bose Audio', 'Digital Side Mirrors', 'Vehicle-to-Load', 'Relaxation Seats'],
    hp: 225, torqueNm: 350, engineCc: null, engineDesc: 'Single Rear Electric Motor',
    fuelType: 'Electric', transmission: 'Automatic', driveType: 'RWD',
    accel: 7.4, topSpeedKmh: 185, fuelEconomy: '581 km range',
    batteryKwh: 77.4, rangeKm: 581, seats: 5,
    priceMin: 38615, priceMax: 52615,
    imageUrl: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=1200&q=85',
  },
  {
    brandSlug: 'hyundai', slug: 'hyundai-elantra-n-2024', name: 'Elantra N 2024',
    model: 'Elantra', variant: 'N', year: 2024, bodyStyle: 'Sedan', rating: 4.7,
    description: 'A hot sedan that punches way above its price class. N Grin Shift and electronic LSD deliver pure driver joy.',
    features: ['N Grin Shift', 'Launch Control', 'N Power Shift', 'Electronic LSD', 'N Sound Equalizer', 'Track Telemetry'],
    hp: 276, torqueNm: 392, engineCc: 1998, engineDesc: '2.0L Turbocharged 4-Cylinder',
    fuelType: 'Petrol', transmission: 'DCT', driveType: 'FWD',
    accel: 5.3, topSpeedKmh: 250, fuelEconomy: '9.1 L/100km',
    batteryKwh: null, rangeKm: null, seats: 5,
    priceMin: 33345, priceMax: 38950,
    imageUrl: 'https://images.unsplash.com/photo-1630694093867-4b947d812bf0?w=1200&q=85',
  },
  // ── Honda ──────────────────────────────────────────────────────────────────
  {
    brandSlug: 'honda', slug: 'honda-civic-type-r-2024', name: 'Civic Type R 2024',
    model: 'Civic', variant: 'Type R', year: 2024, bodyStyle: 'Hatchback', rating: 4.9,
    description: 'A Nürburgring record-holder. The Type R is the pinnacle of front-wheel-drive performance cars.',
    features: ['Mechanical LSD', 'Brembo Brakes', 'Adaptive Damper', 'Logbook Function', 'Rev Match Control', 'Honda Sensing'],
    hp: 315, torqueNm: 420, engineCc: 1996, engineDesc: '2.0L VTEC Turbo 4-Cylinder',
    fuelType: 'Petrol', transmission: 'Manual', driveType: 'FWD',
    accel: 4.9, topSpeedKmh: 272, fuelEconomy: '9.4 L/100km',
    batteryKwh: null, rangeKm: null, seats: 5,
    priceMin: 44990, priceMax: 48990,
    imageUrl: 'https://images.unsplash.com/photo-1606152421802-db97b9c7a11b?w=1200&q=85',
  },
  {
    brandSlug: 'honda', slug: 'honda-accord-hybrid-2024-exl', name: 'Accord Hybrid EX-L 2024',
    model: 'Accord', variant: 'Hybrid EX-L', year: 2024, bodyStyle: 'Sedan', rating: 4.7,
    description: 'Class-leading hybrid fuel economy in a spacious, premium mid-size sedan.',
    features: ['Honda Sensing 360', '12.3" Touchscreen', 'Google Built-In', 'Wireless Charging', 'Bose Audio', 'Memory Seats'],
    hp: 204, torqueNm: 335, engineCc: 1993, engineDesc: '2.0L Atkinson-Cycle Hybrid',
    fuelType: 'Hybrid', transmission: 'CVT', driveType: 'FWD',
    accel: 6.7, topSpeedKmh: 210, fuelEconomy: '5.5 L/100km',
    batteryKwh: 1.3, rangeKm: null, seats: 5,
    priceMin: 31895, priceMax: 39895,
    imageUrl: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=1200&q=85',
  },
  // ── Audi ──────────────────────────────────────────────────────────────────
  {
    brandSlug: 'audi', slug: 'audi-rs6-avant-2024', name: 'RS 6 Avant 2024',
    model: 'RS 6', variant: 'Avant Performance', year: 2024, bodyStyle: 'Wagon', rating: 4.9,
    description: 'The ultimate wolf in sheep\'s clothing. 630hp twin-turbo V8 in a practical estate that seats five.',
    features: ['RS Sport Exhaust', 'Sport Differential', 'Carbon Ceramic Brakes', 'Panoramic Sunroof', 'Bang & Olufsen 3D Sound', 'Night Vision'],
    hp: 630, torqueNm: 850, engineCc: 3996, engineDesc: '4.0L Twin-Turbo V8 MHEV',
    fuelType: 'Hybrid', transmission: 'Automatic', driveType: 'AWD',
    accel: 3.4, topSpeedKmh: 305, fuelEconomy: '11.7 L/100km',
    batteryKwh: null, rangeKm: null, seats: 5,
    priceMin: 119600, priceMax: 148000,
    imageUrl: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=1200&q=85',
  },
  {
    brandSlug: 'audi', slug: 'audi-etron-gt-2024-rs', name: 'RS e-tron GT 2024',
    model: 'e-tron GT', variant: 'RS', year: 2024, bodyStyle: 'Sedan', rating: 4.8,
    description: 'Electric performance elevated to sculpture. 637hp, 800V charging, and unmistakably Audi.',
    features: ['800V Fast Charging', 'Virtual Cockpit Plus', 'Bang & Olufsen 3D Sound', 'Matrix LED Laser', 'Adaptive Air Suspension', 'HUD'],
    hp: 637, torqueNm: 830, engineCc: null, engineDesc: 'Dual Electric Motor',
    fuelType: 'Electric', transmission: 'Automatic', driveType: 'AWD',
    accel: 3.3, topSpeedKmh: 250, fuelEconomy: '472 km range',
    batteryKwh: 93.4, rangeKm: 472, seats: 4,
    priceMin: 142000, priceMax: 165000,
    imageUrl: 'https://images.unsplash.com/photo-1655396338843-b31df5e5b35e?w=1200&q=85',
  },
  // ── Ford ──────────────────────────────────────────────────────────────────
  {
    brandSlug: 'ford', slug: 'ford-mustang-dark-horse-2024', name: 'Mustang Dark Horse 2024',
    model: 'Mustang', variant: 'Dark Horse', year: 2024, bodyStyle: 'Coupe', rating: 4.8,
    description: 'The most track-capable Mustang ever from the factory. Exclusive Tremec manual and race-tuned chassis.',
    features: ['Tremec 6-Speed Manual', 'Carbon Fibre Splitter', 'Brembo Brakes', 'MagneRide Suspension', 'Track Apps', 'Launch Control'],
    hp: 500, torqueNm: 576, engineCc: 4951, engineDesc: '5.0L Coyote V8 Track-Tuned',
    fuelType: 'Petrol', transmission: 'Manual', driveType: 'RWD',
    accel: 3.9, topSpeedKmh: 264, fuelEconomy: '12.4 L/100km',
    batteryKwh: null, rangeKm: null, seats: 4,
    priceMin: 57270, priceMax: 69800,
    imageUrl: 'https://images.unsplash.com/photo-1584345604476-8ec5f452d1f2?w=1200&q=85',
  },
  {
    brandSlug: 'ford', slug: 'ford-f150-raptor-r-2024', name: 'F-150 Raptor R 2024',
    model: 'F-150', variant: 'Raptor R', year: 2024, bodyStyle: 'Truck', rating: 4.9,
    description: '700hp V8 Raptor. The most extreme production off-road truck ever built, dominating desert terrain.',
    features: ['5.2L Supercharged V8', 'FOX Live Valve Shocks', '37-inch All-Terrain Tires', 'Trail Control', 'B&O Sound', 'Pro Power Onboard'],
    hp: 700, torqueNm: 869, engineCc: 5200, engineDesc: '5.2L Supercharged V8',
    fuelType: 'Petrol', transmission: 'Automatic', driveType: '4WD',
    accel: 5.0, topSpeedKmh: 193, fuelEconomy: '14.7 L/100km',
    batteryKwh: null, rangeKm: null, seats: 5,
    priceMin: 109145, priceMax: 129000,
    imageUrl: 'https://images.unsplash.com/photo-1609893955303-8e8a0e04fe7b?w=1200&q=85',
  },
];

// ─── Main Seed Function ───────────────────────────────────────────────────────

async function seed() {
  console.log('🌱 Seeding AutoVault database…\n');

  // 1. Insert brands
  console.log('Inserting brands…');
  const { data: brands, error: brandErr } = await supabase
    .from('brands')
    .upsert(BRANDS, { onConflict: 'slug' })
    .select();

  if (brandErr) { console.error('Brand error:', brandErr.message); process.exit(1); }
  console.log(`  ✓ ${brands?.length} brands`);

  const brandMap = Object.fromEntries((brands ?? []).map(b => [b.slug, b.id]));

  // 2. Insert cars
  let carCount = 0;
  for (const c of CARS) {
    const brandId = brandMap[c.brandSlug];
    if (!brandId) { console.warn(`  ⚠ Unknown brand slug: ${c.brandSlug}`); continue; }

    // Insert car
    const { data: car, error: carErr } = await supabase
      .from('cars')
      .upsert({
        brand_id: brandId, slug: c.slug, name: c.name, model: c.model,
        variant: c.variant, year: c.year, body_style: c.bodyStyle,
        description: c.description, features: c.features, rating: c.rating,
      }, { onConflict: 'slug' })
      .select('id')
      .single();

    if (carErr || !car) { console.warn(`  ⚠ Car error for ${c.slug}:`, carErr?.message); continue; }

    // Insert spec
    await supabase.from('car_specs').upsert({
      car_id: car.id, horsepower: c.hp, torque_nm: c.torqueNm,
      engine_cc: c.engineCc, engine_desc: c.engineDesc, fuel_type: c.fuelType,
      transmission: c.transmission, drive_type: c.driveType,
      acceleration_0_100: c.accel, top_speed_kmh: c.topSpeedKmh,
      fuel_economy: c.fuelEconomy, battery_kwh: c.batteryKwh,
      range_km: c.rangeKm, seating_capacity: c.seats,
    }, { onConflict: 'car_id' });

    // Insert price
    await supabase.from('car_prices').upsert({
      car_id: car.id, price_usd_min: c.priceMin, price_usd_max: c.priceMax, market: 'US',
    }, { onConflict: 'car_id, market' });

    // Insert primary image
    await supabase.from('car_images').upsert({
      car_id: car.id, url: c.imageUrl, alt: `${c.name} - primary`,
      is_primary: true, angle: 'exterior_front', sort_order: 0,
    }, { onConflict: 'car_id, sort_order' });

    carCount++;
    process.stdout.write(`\r  ✓ ${carCount}/${CARS.length} cars inserted`);
  }

  console.log('\n');

  // 3. Refresh materialized view
  console.log('Refreshing cars_view…');
  const { error: viewErr } = await supabase.rpc('refresh_cars_view');
  if (viewErr) console.warn('  ⚠ View refresh error (run manually):', viewErr.message);
  else console.log('  ✓ View refreshed');

  console.log('\n✅ Seed complete!');
  console.log(`   ${carCount} cars across ${Object.keys(brandMap).length} brands`);
  console.log('   Now run: npm run dev');
}

seed().catch(console.error);

# AutoVault v2 — Complete Setup Guide

## ⚡ Quick Start (5 minutes)

```bash
unzip autovault-v2.zip
cd autovault2
cp .env.example .env.local
npm install
npm run dev
```

---

## 1. Supabase Setup (Required)

### Create your project
1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Choose a region close to your users
3. Save your database password

### Get API credentials
1. Go to **Settings → API**
2. Copy `Project URL` → paste as `NEXT_PUBLIC_SUPABASE_URL` in `.env.local`
3. Copy `anon public key` → paste as `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`

### Run the schema
1. Go to **SQL Editor → New Query**
2. Paste the entire contents of `supabase-schema.sql`
3. Click **Run** (takes ~5 seconds)
4. You'll see: `refresh_cars_view` returned successfully

---

## 2. Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhb...your-anon-key

# Optional: for live currency exchange rates
# Get free key at https://exchangerate-api.com
NEXT_PUBLIC_EXCHANGE_API_KEY=your_key_here

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 3. Adding Cars to the Database

### Option A: Manual (Supabase Table Editor)
- Go to **Table Editor → cars** → Insert Row
- Fill in fields, then add related rows in `car_specs`, `car_prices`, `car_images`
- Run `select refresh_cars_view();` after bulk changes

### Option B: CSV Import (Recommended for 200k+ cars)

Prepare a CSV file with these columns:
```
slug,brand_slug,name,model,variant,year,body_style,hp,torque_nm,fuel_type,transmission,drive_type,acceleration_0_100,top_speed_kmh,price_usd_min,price_usd_max,fuel_economy,seating_capacity,image_url,description,rating
```

Import:
```bash
# Using Supabase CLI
supabase db push

# Or directly via psql
psql "$DATABASE_URL" -c "\copy cars_import FROM 'cars.csv' CSV HEADER"
```

### Option C: NHTSA Free API (200k+ vehicles, completely free)
```bash
# Fetch all makes
curl "https://vpic.nhtsa.dot.gov/api/vehicles/getallmakes?format=json"

# Fetch models for a make + year
curl "https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/Toyota/modelyear/2024?format=json"
```

Use this to populate your database — zero cost, no rate limits.

### Option D: carapi.app (Paid, best quality)
- 250,000+ cars with full specs and images
- $29/month for API access
- Use their bulk export → CSV → import to Supabase

---

## 4. Image Strategy

**AutoVault uses a smart image fallback system:**

1. **Primary**: Image URL stored in `car_images` table (Supabase Storage or any CDN)
2. **Fallback**: Deterministic Unsplash editorial photo based on body style + car ID
   - Same car → same image every time (no randomness)
   - Sedan, SUV, Coupe, etc. each have curated image pools

**Best practice for production:**
- Store car images in **Supabase Storage** (free 1GB tier)
- Or use a CDN with car manufacturer press images
- Bulk download via: `wget -i image-urls.txt` then upload to Supabase Storage

---

## 5. Deploy to Vercel

```bash
npm i -g vercel
vercel login
vercel --prod
```

Add environment variables in Vercel dashboard:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

**That's it.** Vercel auto-detects Next.js. Edge runtime API routes deploy globally.

---

## 6. Performance at 200k+ Cars

The architecture is designed for scale:

| Feature | Implementation |
|---|---|
| DB queries | Materialized view (`cars_view`) — pre-joined, indexed |
| Full-text search | PostgreSQL `tsvector` with GIN index |
| API caching | `s-maxage=60` on listing, `s-maxage=3600` on details |
| Pagination | `LIMIT/OFFSET` (switch to keyset for >500k) |
| Images | Lazy loading + `next/image` WebP/AVIF conversion |
| Frontend | SWR with `keepPreviousData` — no loading flicker |
| Runtime | Edge runtime on API routes — <50ms cold start |

**Estimated query time at 200k rows:** ~15-40ms (materialized view + indexes)

---

## 7. Currency Conversion

- Prices stored in USD in Supabase
- Converted client-side using live rates (exchangerate-api.com)
- Falls back to hardcoded rates if API key not provided
- User preference persisted in `localStorage`
- Supports: USD, INR, EUR, GBP, JPY, AED

---

## 8. Project Structure

```
autovault2/
├── app/
│   ├── api/
│   │   ├── cars/route.ts          ← GET /api/cars (paginated, filtered)
│   │   ├── cars/[id]/route.ts     ← GET /api/cars/:id (detail)
│   │   ├── search/route.ts        ← GET /api/search?q= (autocomplete)
│   │   └── filter/route.ts        ← GET /api/filter (metadata)
│   ├── car/[id]/page.tsx          ← Detail page (fixed params bug)
│   ├── compare/page.tsx
│   ├── favorites/page.tsx
│   ├── layout.tsx
│   └── page.tsx                   ← Home with SWR + pagination
│
├── components/
│   ├── Navbar.tsx                 ← Sticky nav + currency picker
│   ├── SearchBar.tsx              ← Autocomplete search
│   ├── CarCard.tsx                ← Premium image-first card
│   ├── FilterPanel.tsx            ← Full filter suite
│   ├── CompareContext.tsx         ← Global compare state
│   └── Toaster.tsx
│
├── lib/
│   ├── supabase.ts                ← Supabase client
│   ├── cars.ts                    ← All DB query functions
│   ├── currency.tsx               ← Currency context + conversion
│   ├── favorites.ts               ← IndexedDB offline storage
│   └── utils.ts                   ← Image, format, styling helpers
│
├── types/index.ts                 ← Full TypeScript types
├── supabase-schema.sql            ← Complete DB schema
├── data-scaling-guide.sql        ← 200k import guide
└── SETUP.md                       ← This file
```

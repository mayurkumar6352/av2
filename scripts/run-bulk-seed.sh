#!/usr/bin/env bash
# ============================================================
# AutoVault — One-command bulk seed runner
# Usage: bash scripts/run-bulk-seed.sh
# ============================================================

set -e

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║       AutoVault Bulk Seed Pipeline           ║"
echo "║       200,000+ cars from NHTSA API           ║"
echo "╚══════════════════════════════════════════════╝"
echo ""

# ── Check .env.local ──────────────────────────────────────────
if [ ! -f ".env.local" ]; then
  echo "❌  .env.local not found"
  echo ""
  echo "Create it with:"
  echo "  NEXT_PUBLIC_SUPABASE_URL=https://your-ref.supabase.co"
  echo "  SUPABASE_SERVICE_ROLE_KEY=eyJ...  (from Supabase → Settings → API → service_role)"
  exit 1
fi

if ! grep -q "SUPABASE_SERVICE_ROLE_KEY" .env.local; then
  echo "❌  SUPABASE_SERVICE_ROLE_KEY missing from .env.local"
  echo ""
  echo "Add it:"
  echo "  SUPABASE_SERVICE_ROLE_KEY=eyJ...your-service-role-key..."
  echo ""
  echo "Get it from: Supabase Dashboard → Settings → API → service_role secret"
  exit 1
fi

echo "✓ .env.local found"

# ── Check / install ts-node ───────────────────────────────────
if ! npx ts-node --version > /dev/null 2>&1; then
  echo "Installing ts-node..."
  npm install --save-dev ts-node @types/node
fi

echo "✓ ts-node ready"
echo ""
echo "⏱  Starting bulk seed (estimated time: 10–20 minutes)"
echo "   Fetching from NHTSA API → Transforming → Inserting to Supabase"
echo "   Do not close this terminal."
echo ""

# ── Run the seed ───────────────────────────────────────────────
NODE_OPTIONS="--max-old-space-size=2048" \
  npx ts-node \
    --project tsconfig.seed.json \
    --transpile-only \
    scripts/bulkSeed.ts

echo ""
echo "🎉 Done! Refresh your AutoVault app."

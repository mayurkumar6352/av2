import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables.\n' +
    'Copy .env.example → .env.local and fill in your Supabase project credentials.\n' +
    'Get them from: https://supabase.com/dashboard → your project → Settings → API'
  );
}

// Browser/edge client — used in components and API routes
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
  global: {
    headers: { 'x-application-name': 'autovault' },
  },
});

// Re-export for convenience
export { createClient };

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// Expo injects EXPO_PUBLIC_* variables into process.env at build time.
// This declaration keeps the file type-checking without a generated
// expo-env.d.ts (which is gitignored, so a fresh checkout or CI would
// not have it).
declare const process: { env: Record<string, string | undefined> };

export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

// True only once the owner has created the Supabase project (see
// SETUP.md) and put its URL and anon key in .env. Until then every auth
// call fails fast with a plain message instead of a network error.
export const isSupabaseConfigured =
  SUPABASE_URL.length > 0 &&
  SUPABASE_ANON_KEY.length > 0 &&
  !SUPABASE_URL.includes('placeholder') &&
  !SUPABASE_URL.includes('your-project-ref') &&
  !SUPABASE_ANON_KEY.includes('your-anon-key');

export const supabase: SupabaseClient = createClient(
  isSupabaseConfigured ? SUPABASE_URL : 'https://placeholder.supabase.co',
  isSupabaseConfigured ? SUPABASE_ANON_KEY : 'placeholder-anon-key',
  {
    auth: {
      // On native the session is stored in AsyncStorage so sign-in
      // survives restarts; on web Supabase uses localStorage by default.
      storage: Platform.OS === 'web' ? undefined : AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: Platform.OS === 'web',
      // The native callback handler (src/lib/auth-links.ts) consumes
      // implicit-flow fragment tokens only; it has no ?code= handling.
      // Pin the flow so a future supabase-js default change cannot
      // silently break native sign-in (see issue #18).
      flowType: 'implicit',
    },
  },
);

# Supabase migrations

Database migrations for Cook & Eat. Phase 1 has one migration: `0001_create_profiles.sql`.

## What it creates

- `public.profiles` — one row per account (`id`, `email`, `created_at`, `updated_at`).
- Row-level security — a person can read and update only their own profile.
- A trigger that creates the profile row automatically when an account is created.
- A trigger that keeps `updated_at` current on edits.

## How to apply

Once the Supabase project exists (see `SETUP.md`):

1. Open the Supabase dashboard → SQL Editor.
2. Paste the contents of `supabase/migrations/0001_create_profiles.sql` and run it.
3. Check the `profiles` table appears under Table Editor, and that RLS is enabled on it.

Or, with the Supabase CLI: `supabase link --project-ref <ref>` then `supabase db push`.

## Rollback

If this migration ever needs reversing, drop the trigger, then the functions, then the table, in that order. No real user data exists yet in Phase 1.

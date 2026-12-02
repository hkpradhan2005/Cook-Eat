# Supabase migrations

Apply in order: `0001_create_profiles.sql`, then `0002_harden_profiles.sql`. Existing deployments with 0001 already applied need only 0002; do not replay 0001 against existing policies.

0001 creates profiles and triggers. 0002 permits identities without email, pins privileged function search paths, synchronises Auth email changes and restricts clients to reading their own profile. No client-editable profile fields exist yet. Anonymous clients have no profile table privileges; an authenticated account sees only its own row via RLS.

Use the dashboard SQL Editor or the configured Supabase CLI migration process. This review did not apply migrations to the live project.

`npm test` executes both SQL files against embedded PostgreSQL (PGlite), with Auth users and JWT claim functions simulated. Tests check email-less signup, per-user isolation, denied anonymous access, denied client writes, email synchronisation and deletion cascade. This is local database evidence, not a live Supabase policy test.

Prefer a forward correction for a failed migration. Never drop profiles or Auth records as a routine rollback. Back up and rehearse restoration with an approved dataset before relying on a recovery procedure.

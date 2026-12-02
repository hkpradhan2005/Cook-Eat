import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, expect, it } from 'vitest';
let db: PGlite;
const a = '00000000-0000-4000-8000-000000000001';
const b = '00000000-0000-4000-8000-000000000002';
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema public, auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;`);
  for (const name of ['0001_create_profiles.sql', '0002_harden_profiles.sql']) {
    await db.exec(readFileSync(new URL('../supabase/migrations/' + name, import.meta.url), 'utf8'));
  }
  await db.exec(`insert into auth.users values ('${a}', 'a@example.com'), ('${b}', null);`);
});
afterAll(async () => { await db?.close(); });
it('creates profiles for both email and email-less identities', async () => {
  const { rows } = await db.query('select email from public.profiles order by id');
  expect(rows).toEqual([{ email: 'a@example.com' }, { email: null }]);
});
it('an authenticated account can read only its own profile', async () => {
  await db.exec(`set role authenticated; set request.jwt.claim.sub = '${a}';`);
  try { expect((await db.query('select id from public.profiles')).rows).toEqual([{ id: a }]); }
  finally { await db.exec('reset role;'); }
});
it('anonymous callers cannot read profiles', async () => {
  await db.exec('set role anon;');
  try { await expect(db.query('select * from public.profiles')).rejects.toThrow(/permission denied/); }
  finally { await db.exec('reset role;'); }
});
it('clients cannot spoof their profile email or insert/delete a profile', async () => {
  await db.exec(`set role authenticated; set request.jwt.claim.sub = '${a}';`);
  try {
    await expect(db.query("update public.profiles set email='spoof@example.com'")).rejects.toThrow(/permission denied/);
    await expect(db.query(`delete from public.profiles where id='${a}'`)).rejects.toThrow(/permission denied/);
    await expect(db.query(`insert into public.profiles (id) values ('${b}')`)).rejects.toThrow(/permission denied/);
  } finally { await db.exec('reset role;'); }
});
it('keeps profile email in sync with Auth and cascades account removal', async () => {
  await db.exec(`update auth.users set email='new@example.com' where id='${a}';`);
  expect((await db.query(`select email from public.profiles where id='${a}'`)).rows).toEqual([{ email: 'new@example.com' }]);
  await db.exec(`delete from auth.users where id='${b}';`);
  expect((await db.query(`select * from public.profiles where id='${b}'`)).rows).toEqual([]);
});

# Cook & Eat — Phase 1 setup checklist

Phase 1 (app 2.x) is the basic app with sign-in only: sign up, login, forgot username and forgot password
(email, Google and Facebook). The code in this repo is ready. The steps below are the ones only the owner can
do, because each one needs his own accounts. Nothing here costs money — every service is on its free tier.

## 0. On this machine

- Node 22 and npm (already used for the build).
- GitHub access to this repo (already held).

## 1. Create the Supabase project (free tier) — DONE 2 December 2026

Project `cook-eat` is created and live: free tier, Sydney region (ap-southeast-2), project
reference `qvbuiyedhccszmpmbglc`, status Healthy. The profiles migration is applied (table
exists, row-level security on, triggers in place). The Project URL and `anon` key are already
in this repo's `.env` (gitignored — never commit it). The database password is stored securely
in `~/.config/cook-eat/secrets.env` (mode 600), not in the repo. Redirect URLs `cookeat://**`
and `http://localhost:8081` are added in Authentication → URL Configuration. Nothing left to do
in this step.

Free-tier limits, checked December 2026 (confirm at setup — limits change): $0; 2 active projects;
500 MB database per project; 1 GB file storage; 5 GB egress a month; 50,000 monthly active users;
500,000 Edge Function invocations a month. Free projects auto-pause after 7 days without activity —
open the dashboard to resume one.

## 2. Google sign-in — DONE 2 December 2026

Google Cloud project `Cook and Eat` (ID `cook-and-eat-516511`; Google project names cannot
contain "&", so the OAuth app name is `Cook & Eat`). Consent screen: External, Testing, app
name `Cook & Eat`, support and developer contact `hkpradhan2005@gmail.com` (Google only allows
the owner's own email or a group he manages — `support.cook.eat@gmail.com` cannot be used
here). Test user: `hkpradhan2005@gmail.com`. No privacy policy URL was required. The OAuth
client (Web application, `Cook & Eat web client`) is created; its client ID and secret are
stored in `~/.config/cook-eat/secrets.env` (mode 600), not in the repo. Google is enabled in
Supabase (Authentication → Providers → Google) and the Supabase callback URL
`https://qvbuiyedhccszmpmbglc.supabase.co/auth/v1/callback` is saved as an authorised
redirect URI. Verified live: the Supabase authorize endpoint redirects to Google with the
right client ID and callback. No billing or paid service enabled.

## 3. Facebook Login — ON HOLD (owner decision, 2 December 2026)

Do not set this up now. Hemanta put Facebook Login on hold on 2 December 2026. Phase 1
proceeds with email and Google sign-in only; the Facebook part of FR-11 stays deferred until
he reopens it. When he does, the steps are: create a Meta developer app, add Facebook Login,
publish the privacy policy from `docs/PRIVACY.md` at a public URL (Facebook Login needs one),
enable Facebook in Supabase Auth, and add the Supabase callback URL to the app.

1. Go to Meta for Developers (https://developers.facebook.com) and create an app (Consumer type).
2. Add the Facebook Login product.
3. Copy the App ID and App Secret into Supabase → Authentication → Providers → Facebook, and enable it.
4. A privacy policy URL is needed for Facebook Login — see step 6.

## 4. Email delivery for verification and password reset

Supabase's default sender is for non-production testing only. Phase 1 uses a free custom SMTP provider;
Resend's free tier is the proposed default (exact free allowance to confirm at setup).

1. Create a free Resend account (https://resend.com).
2. Verify a sender — `support.cook.eat@gmail.com` — in Resend, and create an API key.
3. In Supabase, go to Authentication → SMTP Settings, turn on Custom SMTP, and enter:
   - Host: `smtp.resend.com`, port `465`, username `resend`, password: the Resend API key.
   - Sender email: `support.cook.eat@gmail.com`, sender name: `Cook & Eat`.
4. Send a test verification email to an address that is not on the project team and confirm it arrives.
   This is part of the Phase 1 exit criterion.

## 5. Expo account (free tier)

Create an account at https://expo.dev. It is needed for EAS Build and the `eas` CLI later; it is not needed
to run the app locally. Free-tier limits, checked December 2026 (confirm at setup): $0; 15 Android and
15 iOS builds a month; low-priority queue (waits of 90+ minutes at peak); 45-minute build timeout;
60 CI/CD Workflow minutes; updates to 1,000 monthly active users; 25 projects. The free plan cannot
incur overage charges.

## 6. Publish the privacy policy

Facebook Login and the store listings need a public privacy policy URL. A draft is in
`docs/PRIVACY.md` — it needs the owner's approval and a public home (for example the repo's GitHub
Pages site, or the web hosting chosen for the web client — Cloudflare Pages is the proposed host).
Do this before enabling Facebook Login or submitting to a store.

## 7. Run it locally

```
npm install
cp .env.example .env   # then fill in the real Supabase values
npx expo start
```

- Press `w` for the web version, or scan the QR code with Expo Go on an Android phone.
- The app works without `.env` values, but sign-in shows "not set up yet" until they are filled in.

## 8. Check the Phase 1 exit criterion

- The app launches on Android.
- A person can sign up, confirm their email, log in, and recover access (forgot username and forgot
  password).
- Verification and password-reset emails reach a non-team test address within the free allowance.
- Two accounts are isolated from each other (one cannot read the other's data).
- Google and Facebook sign-in each work once their providers are enabled.

## Free-tier limits — summary

| Service | Free tier (checked December 2026 — confirm at setup) |
| --- | --- |
| Supabase | $0; 2 projects; 500 MB database per project; 1 GB file storage; 5 GB egress/month; 50,000 monthly active users; 500,000 Edge Function invocations/month; auto-pause after 7 days idle |
| Expo / EAS Build | $0; 15 Android + 15 iOS builds/month; low-priority queue; 45-minute build timeout; 60 CI/CD minutes; updates to 1,000 monthly active users; 25 projects; no overage charges |
| GitHub | This repo is public, so GitHub Actions is free for it |
| Resend | Free tier proposed for SMTP; exact allowance to confirm at setup |

If any limit is approached, stay within it or defer the work — never upgrade silently. The only money in
the plan is the store publishing charges (Apple Developer Program about US$99 a year, Google Play developer
registration about US$25 one-time, both approximate USD), which apply at publication only.

## CI

`.github/workflows/ci.yml` runs `npm ci`, `npm run typecheck` and `npm run export:web` on every push and
pull request to `main`. It is prepared in this repo; it is added to GitHub through the website because the
connector used for pushes cannot push workflow files.

> This is a Markdown rendering of the design document `Cook_Eat_Requirements_and_Implementation_Plan_v2.3.docx` (v2.3, 2 December 2026). The Word document is the canonical copy; this rendering exists so the design is readable on GitHub.

**Cook & Eat**

*Requirements & proposed implementation plan — rewritten into the design-document structure.*

| **Item** | **Detail** |
| --- | --- |
| Version | v2.4 — 3 December 2026. See Version history below for what changed in each version |
| Purpose | Plan Cook & Eat: help individuals and families decide what to cook using their recipes, food preferences and available pantry stock. A capped spin wheel creates a shortlist, and the selected recipe guides cooking and stock updates. |
| Product owner | Hemanta Pradhan |
| Repository | github.com/hkpradhan2005/Cook-Eat |
| Support contact | support.cook.eat@gmail.com — the public support contact for Cook & Eat (created 2 December 2026) |
| Status | Phase 1 built, independently reviewed and merged (PR #16 and PR #23; main head fac5a1f84, see Section 4.1); Supabase live with both migrations applied, Google sign-in live, Facebook Login on hold. Email sign-in verified end to end 3 December 2026; the full Google device sign-in and the full recovery flow are still to verify. Phase 1 is the basic app and sign-in only, app version 2.x; Phase 2 — My Pantry, app version 3.x; later phases to be decided by the owner after Phase 2. |
| Cost | Free, except Android/iOS developer store publishing charges. Every service runs on its free tier only (Supabase, Expo, GitHub, EAS Build), with no paid plan enabled at any phase. If usage approaches a free-tier limit, the plan is to stay within the limits or defer the work, never to upgrade silently. The only money in the plan is the store publishing charges: Apple Developer Program about US$99 per year and Google Play developer registration about US$25 one-time (both approximate, USD). |
| Hosting proposed | Supabase free tier (PostgreSQL, authentication and private object storage) with a React Native + Expo client; web client on Cloudflare Pages free tier (proposed) — free-tier limits to confirm at setup |

# Version history

This section records what changed between versions, so a reader who has seen an earlier version can find the differences without comparing documents line by line. The current version is v2.4. Versions are listed in chronological order, oldest first.

| **Version** | **Date** | **Changes** |
| --- | --- | --- |
| v1.0 | 2 December 2026 | Original PDF (requirements and implementation plan, planning baseline, implementation not started) |
| v2.0 | 2 December 2026 | Rewritten into the design-document structure (problem, requirements, solution, implementation, testing, rollback, deployment, risks/limits/cost); free-only constraint applied throughout (free tiers only; store publishing charges the only cost); FR-11 (Facebook & Google login) and AT-07 added at the owner’s request during the rewrite; no existing requirement changed, no existing acceptance test changed. |
| v2.1 | 2 December 2026 | Owner’s phase plan recorded: Phase 1 is the basic app with sign-in only (app version 2.x); Phase 2 adds My Pantry (app version 3.x); later phases are decided by the owner after Phase 2. The seven-phase schedule from v1.0/v2.0 is retired as the plan and its remaining scope survives only as candidate features. FR-12 (account recovery: forgot username, forgot password) added; support contact support.cook.eat@gmail.com recorded. No existing requirement changed, no existing acceptance test changed. |
| v2.2 | 2 December 2026 | All ten v2.1 review issues fixed (#1–#10): Phase 2 limited to pantry management, recipe matching deferred to the later phases (#1); phase-specific acceptance gates in Section 5.2, so a Phase 1 pilot no longer needs the later acceptance tests or a complete cooking journey (#2); free email delivery specified, Resend free tier proposed as the default SMTP provider (#3); account recovery flow defined, with AT-08 and T13 (#4); rollback rewritten with tested limits instead of unconditional guarantees (#5); Phase 1 identity-linking policy proposed (#6); Supabase vs Cloudflare decision record added and Cloudflare Pages named as proposed web hosting (#7); account deletion added as FR-13 with AT-09 and T14 (#8); iOS login gate added for App Store Review Guideline 4.8 (#9); photo/PDF upload scope change recorded — upload is a source reference for manual entry and automatic OCR/AI extraction is deferred scope, correcting the v2.0/v2.1 'no existing requirement changed' claim for FR-02's effective scope (#10). No existing requirement changed except as stated here, no existing acceptance test changed except the AT-02 clarification and the T2/AT-07 linking correction. Note: AT-03 and T6 move to the later phases with recipe matching (see #1). |
| v2.3 | 2 December 2026 | Requirements Traceability Matrix added (new Section 5.3). Status updated: Supabase live, Google sign-in live, Facebook Login on hold, Phase 1 code built and verified locally and pushed to the repository at commit c9602725f7e8e10c16da913146321d87aefee2a0 (23 files; the 6 PNG assets and .github/workflows/ci.yml were not in that push), live auth test partial (see Section 5.3). No requirement wording changed. |
| v2.4 | 3 December 2026 | Status update only; no requirement wording changed. PR #16 (Phase 1 authentication fixes and regression coverage, issues #17–#22) and PR #23 (Vitest hook timeout 30 seconds) merged; main head is now fac5a1f84; the 6 PNG assets and .github/workflows/ci.yml are in the repository; local suite 40/40 on the merged tree with CI green on both merge heads. Migration 0002 applied to the live Supabase project and verified 3 December 2026. Email sign-in verified end to end (T1): the 2 December otp_expired failures were a testing-method error, not a Supabase fault — the confirmation link works. Resend free-tier allowance confirmed (3,000 emails/month, 100/day, 3 domains, no card); setup still needs an owned, DNS-verified domain. Issue #14 closed; issue #13 still open pending the Google-signup live verification. Cold-run test flake noted (see Section 4.1). |

# Executive summary

Cook & Eat answers one everyday question: what should we cook tonight, with what we already have? Each person keeps their own recipes and pantry stock, and a family group can share both. When it is time to decide, a spin wheel draws from the dishes that match the group’s preferences and pantry, capped at a small number of spins, and the chosen recipe walks the cook through it and updates the stock afterwards.

Phase 1 builds the basic app with sign-in only — sign up, login, forgot username and forgot password — as app version 2.x, on Android first with a shared foundation for iPhone/iPad and a responsive web version. Phase 2 adds My Pantry as app version 3.x. Later features (recipes, the wheel, cooking, family sharing, imports and release) are candidates only, decided by the owner after Phase 2. Phase 1 is now built: the code is written, independently reviewed, verified locally and merged (see Section 4.1), the Supabase project is live with both migrations applied and Google sign-in is live; Facebook Login is on hold. Email sign-in is verified end to end; the full Google device sign-in and the full recovery flow are still to verify (see Section 5.3). In v2.2 the plan added phase-specific acceptance gates, a free email-delivery solution, a defined account-recovery flow, tested rollback limits, an account-deletion requirement and an iOS login gate (see Version history). In v2.3 a Requirements Traceability Matrix (Section 5.3) traces every requirement and acceptance test to its implementation and verification status. In v2.4 the status is updated for the merged PR #16 and PR #23 work, the applied migration 0002, the corrected email-confirmation result and the confirmed Resend allowance (see Version history).

The whole plan is free except the Android/iOS developer store publishing charges. Every service runs on its free tier only — Supabase, Expo, GitHub and EAS Build — with no paid plan enabled at any phase. The only money in the plan is the store publishing charges: Apple Developer Program about US$99 per year and Google Play developer registration about US$25 one-time (both approximate, USD). If usage approaches a free-tier limit, the plan is to stay within the limits or defer the work, never to upgrade silently.

| **Confirmed so far:** Android is the primary platform, Phase 1 is the basic app with sign-in only (app 2.x), Phase 2 adds My Pantry (app 3.x), later phases are decided by the owner after Phase 2, sign-in covers email, Google and Facebook (FR-11), account deletion is required for the first public release (FR-13), and the whole plan is free except the store publishing charges. The technology direction — React Native + Expo + TypeScript with a Supabase backend — is proposed, not confirmed. |
| --- |

# 1. Problem

## Deciding what to cook is guesswork

For most households the nightly decision — what to cook — is made from memory, habit or whatever is noticed first in the kitchen. There is no shared view of what the household can actually make with the food it already has, so the same few dishes get repeated and food already bought goes unused.

## Recipes and pantry stock live in different places

Recipes sit in web bookmarks, photos, notebooks or memory, while pantry stock is a mental note or a shopping list. Nothing connects the two, so nobody can see at a glance which recipes are fully covered, which are short one or two items, and which cannot be made at all. Families have the same problem across members: one person’s recipes and another person’s shopping are not visible to each other.

## What is missing today

- **No shared recipe and pantry view.** There is no single place where a household’s recipes and its available stock sit side by side and can be checked against each other.
- **No fair way to choose.** Choosing what to cook falls to whoever speaks first or feels like deciding. There is no shortlist the household can accept together.
- **No record of cooking and stock use.** Once a dish is cooked, nothing records which ingredients were used or what is left, so the pantry picture is out of date until someone checks it by hand.
- **No free, private option that fits.** The plan must run entirely on free tiers, with personal and family data kept private, and the only money spent is the store publishing charges.

# 2. Requirements

How to read the statuses in this document: Confirmed means explicitly agreed. Proposed means an implementation recommendation that remains open to change. This document records requirements; it does not imply that an app, backend or deployment already exists.

## 2.1 Functional requirements

| **ID** | **Requirement** | **Status** |
| --- | --- | --- |
| FR-01 | Individuals have their own account and can create a family group, invite members and remove members. | Confirmed |
| FR-02 | Maintain recipes with ingredients, quantities, servings and instructions. Entry methods: manual, recipe webpage link, photo/document upload. | Confirmed |
| FR-03 | Maintain a pantry/grocery register and update available stock. Match recipe requirements against that stock. | Confirmed |
| FR-04 | Customise wheel choices using individual/group preferences and pantry availability. Include dishes with missing ingredients and clearly identify shortages. | Confirmed |
| FR-05 | Limit each decision session to configurable X spins. Allow early acceptance; at the cap, choose from dishes already drawn. | Confirmed |
| FR-06 | Display the recipe corresponding to a drawn/selected dish. | Confirmed |
| FR-07 | On marking a dish Cooked, review ingredient usage before confirming automatic pantry deductions. | Confirmed |
| FR-08 | Use separate personal and shared group pantry contexts. Show the active context prominently. | Proposed |
| FR-09 | Review extracted recipe information before saving; retain source URL/file reference and editable fields. | Proposed |
| FR-10 | Provide stock change history, cooking records and a correction/reversal action. | Proposed |
| FR-11 | Sign in with a Google account or a Facebook account, as well as with email. | Confirmed |
| FR-12 | Account recovery: a person who forgot their password can reset it, and a person who forgot their username can recover it. | Confirmed |
| FR-13 | Account deletion: a person can delete their own account. Deletion covers reauthentication, login and session revocation, deletion of private data and files, removal of linked identities, handling of retained shared contributions, and group-owner transfer or deletion rules. Deletion is distinct from leaving or being removed from a group. | Confirmed |

Scope note for FR-02 (v2.2): in v1, photo/document upload means attachment as a source reference for manual entry; automatic OCR/AI extraction is deferred scope. This corrects the v2.0/v2.1 version-history claim of 'no existing requirement changed' for FR-02's effective scope — the wording of FR-02 is unchanged, but what upload does in v1 has narrowed since v1.0, which included OCR extraction.

Proposed note for FR-11 (Phase 1 linking policy, proposed — the owner has not decided it): each provider sign-in is keyed by its provider subject identifier. Signing in with a different provider creates a separate account unless the user explicitly links it: a signed-in user links another provider from settings, and the link is verified before it takes effect. Different emails across providers mean separate accounts unless explicitly linked. A provider that returns no usable email keys the account by provider subject identifier, and the user is asked for a contact email. Accounts are never merged solely on an unverified email match.

Proposed note for FR-12: the username is the sign-in email by default unless a separate username is introduced.

Basis for FR-13: App Store Review Guideline 5.1.1 requires apps that support account creation to also offer account deletion; deletion is therefore a release requirement, not an optional extra [5].

## 2.2 Non-functional requirements

- **Cost — free only:** no paid plan is required. Every service runs on its free tier (Supabase, Expo, GitHub, EAS Build). Free-tier limits must be checked against the provider’s current terms at setup, not assumed from this document; where an exact limit is not verified, this document says so rather than stating a number.
- **Privacy and security:** personal and group data stays private even though the code repository is public. Store no passwords, service keys, real family data or uploaded recipe files in Git. Ownership and membership are enforced on the server, and removal and cross-group access are tested (see AT-01).
- **Performance:** the app must stay responsive on a mid-range Android phone: recipe and pantry lists load without a long wait, and the wheel draws without a delay the user can feel. Exact targets are set during Phase 1 (Proposed).
- **Accessibility:** readable labels, a text alternative to the wheel, reduced motion and touch-friendly layouts, so the core journey works without the animation (see AT-06).
- **Reliability and offline:** the first release is online-first: clear retry and offline states, and local form drafts preserved. Queueing offline stock changes is deferred to avoid shared-inventory conflicts.
- **Data minimisation:** store only what the app needs — accounts, recipes, pantry stock, decisions and cooking records (see Section 3.3). No advertising or cross-service tracking is involved.

## 2.3 Constraints and out of scope

- Free only, except store publishing charges: every service used must be on its free tier only (Supabase, Expo, GitHub, EAS Build), with no paid plan enabled at any phase. If usage approaches a free-tier limit, the plan is to stay within the limits or defer the work, never to upgrade silently. The only money in the plan is the store publishing charges (see Section 8).
- No paid AI or OCR extraction provider is enabled. Recipe imports in v1 use manual entry plus free structured-data parsing from webpages (schema.org/Recipe data where present). OCR/AI structuring stays off until a free option is chosen.
- Transactional email uses a free custom SMTP provider (Resend free tier proposed as the default — confirmed 3 December 2026: 3,000 transactional emails/month, 100/day, 3 verified domains, no credit card; setup still needs an owned, DNS-verified domain); the Supabase default sender is for non-production testing only and is not used for real verification or reset mail. The support Gmail address alone does not configure transactional email.
- Barcode and receipt scanning, expiry alerts, shopping integrations and offline stock synchronisation are later enhancements, not part of v1.
- No public recipe feed: recipes are private to the individual or group (see open decision 4 in Section 4.9).
- Arbitrary video extraction is outside v1.
- In-app voting and simultaneous group control are later options; a group session starts with one nominated person operating it and recording the family choice.

## 2.4 Success criteria

- Sign-in with email, Google and Facebook works on Android first, alongside email sign-in, and a signed-in user cannot read another user’s or group’s data (AT-01, AT-07).
- A recipe entered manually, from a supported webpage or from a photo/PDF upload (entered manually from the uploaded file, which is kept as a source reference) produces an editable recipe, and a failed extraction never invents quantities (AT-02).
- For 300 g required and 200 g available, the app shows 100 g short; compatible units convert and unsupported conversions are flagged (AT-03).
- With X=3, a decision session permits at most three draws, including across refresh or retry; early acceptance works and the final choice is limited to dishes actually drawn (AT-04).
- Only confirmed, reviewed usage deducts stock; a repeated submission deducts once and a concurrent stock change is handled without negative balances (AT-05).
- The core journey works on Android, responsive web and an iOS test build, with labels, reduced motion and a text shortlist usable throughout (AT-06).
- Running cost after setup is $0 on the free tiers, except the store publishing charges, confirmed against the live free-tier limits at setup.
- Verification and password-reset emails reach a non-team test address within the free allowance (Phase 1 exit criterion).
- Account recovery works for each account type: email accounts reset by emailed link, Google/Facebook-only users are directed to their provider, and no recovery step reveals whether an account exists (AT-08).
- Account deletion works as specified in FR-13 and is distinct from leaving or being removed from a group (AT-09, gates the first public release).

# 3. Solution

## 3.1 How it works, step by step

1. **Sign in.** The person signs in with email, Google or Facebook (FR-11) and lands in their personal context, or switches to a family group they belong to. The active context — personal or group — is shown prominently (FR-08).
2. **Keep recipes.** Recipes are entered manually, from a recipe webpage link, or from a photo/document upload (FR-02). Extracted information is reviewed before saving, with the source URL or file reference kept and every field editable (FR-09).
3. **Keep the pantry.** The pantry/grocery register holds available stock, updated by hand and by cooking deductions (FR-03). Personal and group pantries are separate contexts.
4. **Set preferences.** Allowed and excluded dishes, dietary choices and ingredient exclusions shape which dishes the wheel can draw (FR-04). Group-level rules apply in group mode.
5. **Spin the wheel.** A decision session draws dishes without replacement, up to X spins (default 3, proposed), with early acceptance at any point; at the cap the choice comes from the dishes already drawn (FR-05).
6. **See the recipe.** The drawn or selected dish opens its recipe with ingredients, quantities, servings and instructions (FR-06).
7. **Cook and update stock.** Marking a dish Cooked opens a review of ingredient usage; confirming it creates one cooking record and one automatic pantry deduction (FR-07). Spinning or choosing alone never changes stock.
8. **Check history and correct mistakes.** Stock change history and cooking records are visible, with a correction/reversal action (FR-10).

### Pantry-aware recipe matching

Ingredients for the requested servings are compared against the active pantry. Each item shows as Available, Insufficient or Missing, with the quantity short where units can be compared. Example: 300 g rice required and 200 g available means 100 g short. Proposed: use canonical ingredient names with editable aliases; normalise compatible units (kg/g, L/mL). Do not convert pieces to grams or volume to mass without an ingredient-specific conversion. Unknown quantities remain Unknown and require review; they must not be treated as fully available.

### Wheel session rules

Confirmed: up to X spins, early acceptance, then selection from drawn dishes. Proposed: X is a positive integer, default 3. Freeze X and eligible dish IDs when the session starts. Draw without replacement, with equal chance per eligible dish initially; ranking by pantry coverage helps browsing but does not silently change draw odds. If fewer unique dishes exist than X, stop after all have been drawn. If none are eligible, explain the filters and offer to change preferences or add recipes. Record every draw and the remaining count. Reopening the same session does not reset the allowance. New sessions are allowed; the limit is per decision session, not a daily quota.

### Preferences and consensus

Proposed: preferences include allowed/excluded dishes, dietary choices and ingredient exclusions. Group-level rules apply in group mode; member contributions and conflict handling remain an open decision (see Section 4.9). Start with one nominated person operating a group session and recording the family choice. In-app voting and simultaneous group control are later options.

### Cooking and stock deduction

Selected recipe + servings, then reviewed usage, then explicit confirmation, then one cooking record and one atomic stock deduction. Spinning or choosing a dish alone never changes stock. Missing items must be purchased or added, substituted or explicitly marked unused before completion; do not silently create negative stock. Proposed: enforce an idempotency key to prevent duplicate deductions on retries. Recheck quantities and group access at confirmation. If another member changed stock, show the conflict and request a fresh review. Save a recipe snapshot and the actual quantities used; corrections create compensating stock movements.

### Proposed screens

Sign in and profile; personal/group switcher; home; recipe library; recipe editor/import review; pantry register; wheel setup and spin; drawn-dish shortlist; recipe details; cooking confirmation; group members and settings.

### Proposed group access

Owner manages membership, group preferences and spin settings. Members can add/edit shared recipes and stock, spin and record cooking. Members can leave; removal revokes access while preserving their individual account. These editing permissions are not yet confirmed.

### Account recovery (FR-12)

Email accounts: a password reset is requested by email; the reset link is emailed through the free SMTP solution in Section 3.2, expires, is single-use, and reset requests are rate-limited. The recovery screen gives the same response whether or not an account exists, so it never reveals whether an address is registered. Google/Facebook-only users have no app password: the app directs them to Google/Facebook account recovery and does not offer them a password reset. Forgotten sign-in email: because the username is the sign-in email by default, the user is guided to try their likely email addresses (with the same no-leak response) and to use Google or Facebook sign-in if they signed up that way; no alternate identification process is invented.

## 3.2 Components

| **Component** | **Job** | **Proposed choice** |
| --- | --- | --- |
| Client | App screens, navigation, wheel, pantry and recipe editing, shared across Android, iOS and web | React Native + Expo + TypeScript, with Expo Router. Shared business logic and most screens across platforms; platform-specific file/camera handling where needed [1] |
| Backend and auth | PostgreSQL data, authentication with email, Google and Facebook, and private object storage | Supabase free tier: PostgreSQL, authentication and private object storage. Google and Facebook are OAuth providers in Supabase Auth; the Google Cloud OAuth client and the Meta developer app for Facebook Login are both free to set up, so no paid service is introduced [2, 3] |
| Email delivery | Verification and password-reset mail | Supabase Auth with a free custom SMTP provider — Resend free tier proposed as the default (confirmed 3 December 2026: 3,000 transactional emails/month, 100/day, 3 verified domains, no credit card; setup still needs an owned, DNS-verified domain). The Supabase default sender is for non-production testing only and is not used for real verification or reset mail. The support Gmail address alone does not configure transactional email. The sender address is verified; the SMTP credential is stored as a secret and never in Git [4] |
| Critical operations | Spin counters, final selection and cooking deductions that must be correct under retries and concurrent use | Server-side transactions. Never trust client-supplied ownership or remaining-spin values. |
| Imports | Turn a webpage link or an uploaded file into an editable recipe for review | Server-side URL retrieval and free structured-data parsing (schema.org/Recipe data where present). Photo/PDF uploads are stored as a source reference for manual entry. OCR and AI structuring are off in v1 — no paid provider is enabled — and stay off until a free option is chosen. All imports require user review. |
| Delivery | Source, database changes, builds and releases | GitHub source, migrations and CI on the free tier. Separate development and production environments on the free tier (free-tier limit to confirm at setup). Android testing first, responsive web pilot, then iOS validation. EAS Build on its free tier for app builds (free-tier limit to confirm at setup). The Expo web client is hosted on Cloudflare Pages free tier (proposed), with separate development and production deployments. |

## 3.3 What is recorded

| **Record group** | **Records** |
| --- | --- |
| Identity | profiles, groups, memberships, expiring/revocable invitations |
| Recipes | recipes, recipe ingredients, steps, source assets and import jobs |
| Stock | ingredients, units, pantries, pantry items and stock movements |
| Decisions | preferences, spin sessions, candidates, draws and final selection |
| Cooking | cooking events, reviewed consumption lines and recipe snapshots |

Personal and group data stays private even though the code repository is public. No passwords, service keys, real family data or uploaded recipe files are stored in Git. Upload types and sizes are restricted, file access is private, and import fetching blocks unsafe URL destinations and redirects.

## 3.4 Why this design, and what was rejected

Version 1.0 proposed a stack without recording evaluated alternatives. In v2.2 a decision record comparing Supabase and Cloudflare was added below; the final choice remains proposed, not decided. This section states why the proposed stack fits the requirements and the free-only constraint, and what that constraint rules out. All of it is proposed, not decided.

| **Option** | **Status** | **Reason** |
| --- | --- | --- |
| React Native + Expo + TypeScript client | Proposed | One shared codebase for Android, iOS and web matches the delivery priority (Android first, shared foundation for the other platforms) and keeps the project to one client codebase on free tooling. |
| Supabase backend (PostgreSQL, Auth, storage) | Proposed | One free tier covers the database, email/Google/Facebook sign-in and private file storage, with row-level access rules for each user and group [2, 3]. |
| Server-side transactions for spins and deductions | Proposed | Spin caps and stock deductions must stay correct across refresh, retry and concurrent use; the client cannot be trusted with ownership or remaining-spin values. |
| Paid backend or paid extraction provider | Ruled out by the free-only constraint | Any service that needs a paid plan is excluded at every phase. Recipe imports in v1 use manual entry plus free structured-data parsing; OCR/AI structuring stays off until a free option is chosen. |
| Native-only build (separate Android and iOS codebases) | Ruled out by the delivery priorities | Two native codebases would double the build and maintenance work and do not fit a free, single-codebase plan. |

### Backend and hosting decision record (Proposed)

Added in v2.2. The choice between Supabase and Cloudflare Workers with D1 and R2 was compared on the points below. The final choice stays proposed, not decided. Exact free allowances are to confirm at setup; no provider's numbers are stated here as verified fact.

| **Point** | **Supabase (proposed)** | **Cloudflare Workers + D1 + R2 (evaluated alternative)** |
| --- | --- | --- |
| Authentication | Built-in Auth with email, Google and Facebook OAuth, plus row-level security on the database. | No built-in authentication; identity would need a separate approach on the free tier (for example Cloudflare Access or a third-party provider). |
| Email | Auth mail through a free custom SMTP provider (see Section 3.2); the default sender is for non-production testing only. | No built-in verification mail; Workers can call an email API on its free tier, or use the same free SMTP provider. |
| Private uploads | Private object storage with access control [3]. | R2 private buckets with signed URLs (free tier to confirm at setup). |
| Server permissions and transactions | PostgreSQL with row-level security and server-side transactions for spins and deductions. | D1 (SQLite) with Workers; transactions are available, but the data model and access rules would need to be built in the Worker. |
| Free limits | One free tier for database, auth and storage; exact allowance to confirm at setup. | Separate free tiers for Workers, D1, R2 and Pages; exact allowances to confirm at setup. |
| Operational effort | One managed service for database, auth and storage. | Workers, D1, R2 and Pages to wire together; more moving parts. |
| Failure behaviour | A free-tier limit or outage affects database, auth and storage together. | Separate services, so a D1 or R2 problem is contained to that service; the Worker is the single point that must handle each failure. |

Proposed, not decided: Supabase stays the proposed backend because one managed free tier covers the database, authentication and private file storage with the least wiring. Cloudflare remains a viable alternative if Supabase's free limits do not fit at setup. Web hosting is proposed as the Expo web client on Cloudflare Pages free tier, with separate development and production deployments.

# 4. Implementation

The plan follows the owner’s phase plan (2 December 2026): Phase 1 is the basic app with sign-in only (app version 2.x); Phase 2 adds My Pantry (app version 3.x); later phases are decided by the owner after Phase 2. The seven-phase schedule from v1.0/v2.0 is retired as the plan; its remaining scope survives only as the candidate features in Section 4.3. No dates are committed. Android leads; web and iOS compatibility are checked throughout. Proposed repository layout: app/ for routes; src/features/ for recipes, pantry, groups and wheel; src/domain/ for matching and units; supabase/migrations/ for schema; tests/ for critical flows; docs/ for versioned plans and PDF documents.

## 4.1 Phase 1 — Basic app and sign-in (app 2.x)

Status 3 December 2026: Phase 1 is built, independently reviewed and merged. The code is on main at commit fac5a1f84 (merge commit for PR #23; PR #16 merged as 84836b1e1). PR #16 fixed the Phase 1 authentication and recovery issues found in independent review (issues #17–#22: sign-up account-enumeration leak, unpinned OAuth flow type, untested native-auth wiring, missing browser/callback-throw coverage, stale cached callback URLs, stale Facebook references) and added regression coverage; the local suite on the merged tree is 40/40 (4 files) with typecheck clean and web export OK, and CI is green on both merge heads (runs 46954998465 and 46977382293). Mutation checks passed for #17–#21. The 6 PNG assets and .github/workflows/ci.yml are in the repository (commits 05cdb70 and 275692e). The Supabase project (cook-eat, free tier, Sydney ap-southeast-2, ref qvbuiyedhccszmpmbglc) is live with both profiles migrations applied — migration 0002 was applied through the dashboard SQL editor and verified 3 December 2026 (email column allows empty values; only the read policy remains), and the live signup also closed review finding M3 (the profile trigger fired with the REVOKE EXECUTE lines in place) — and Google sign-in is live (Google Cloud project cook-and-eat-516511, enabled in Supabase). Facebook Login is deferred: on hold by owner decision 2 December 2026, not set up; Phase 1 proceeds with email and Google only. Email sign-in is verified end to end 3 December 2026 (see Section 5.3); the full Google device sign-in and the full recovery flow are still to verify. Cold-run note: the merged suite is not deterministically green on a cold run — a first cold run failed 2 of 40 tests (both in the new native-auth integration test), then passed on retry, and that failure did not reproduce in 9 further runs; the reproduced fault was the profiles-test database startup exceeding Vitest’s 10-second default hook timeout, fixed in PR #23 by setting hookTimeout to 30 seconds. Watch the next cold runs before the pilot.


1. Create the Expo/TypeScript project with Expo Router navigation, environment configuration, and CI on GitHub (free tier).
2. Create the Supabase project on the free tier and the first database migrations for profiles, with row-level access rules.
3. Set up sign-in — sign up, login, forgot username and forgot password (FR-11, FR-12): email, Google and Facebook, using Supabase Auth with a Google Cloud OAuth client and a Meta developer app for Facebook Login — both free to set up (see Section 6.1).
4. Set up transactional email for verification and password reset (see Section 3.2): Supabase Auth with a free custom SMTP provider, Resend free tier proposed as the default (confirmed 3 December 2026: 3,000 transactional emails/month, 100/day, 3 verified domains, no credit card; setup still needs an owned, DNS-verified domain). The Supabase default sender is for non-production testing only. The sender address is verified, the SMTP credential is stored as a secret and never in Git, and delivery failures and limit behaviour are recorded (see Section 8).
5. Confirm the free-tier limits for Supabase, Expo/EAS Build and GitHub at setup, and record them; no paid plan is enabled.
6. No other user-facing functionality is in Phase 1.
7. Exit criterion: the app launches on Android; a person can sign up, log in, and recover access (forgot username and forgot password); verification and password-reset emails reach a non-team test address within the free allowance; two accounts are isolated from each other.

## 4.2 Phase 2 — My Pantry (app 3.x)

The pantry/grocery register (FR-03, pantry part only): add, edit and remove pantry items and update stock by hand, with ingredient and unit normalisation for the register itself. Recipe matching — comparing recipe requirements against stock, including shortage calculations at chosen servings — is NOT in Phase 2: it needs recipes, and recipe management is a later phase that has not been decided yet (see Section 4.3). Exit criterion: demonstrate an editable pantry whose stock values are exact after add, edit, remove and hand updates.

## 4.3 Later phases — to be decided

The remaining scope from v1.0/v2.0 is candidate features only, explicitly not scheduled. The owner will decide after Phase 2 which, if any, come next and in what order:

- Recipes: maintain recipes with ingredients, quantities, servings and instructions; entry by manual entry, recipe webpage link, or photo/document upload (FR-02).
- Recipe matching: comparing recipe requirements against pantry stock, including shortage calculations at chosen servings (FR-03 matching part, AT-03) — deferred until recipes exist.
- Decision wheel: preference filters, capped spins, shortlist and recipe view (FR-04, FR-05, FR-06).
- Cooking ledger: reviewed usage, atomic stock deductions, history, conflict handling and reversal (FR-07, FR-10).
- Family sharing: groups, invite/join/remove flows, access rules and shared stock/recipes (FR-01, FR-08).
- Recipe imports: webpage extraction through free structured-data parsing, photo/PDF upload as a source reference for manual entry, and the review editor (FR-09). No paid OCR or AI provider is enabled; OCR/AI structuring stays off until a free option is chosen.
- Pilot and release: Android device testing, web browser checks and iOS build/device validation, privacy/support materials, and publishing through the store accounts.

## 4.8 Decisions confirmed

The decisions below are confirmed. Anything not listed here — including the technology direction — remains proposed.

| **Decision** | **Confirmed setting** |
| --- | --- |
| Primary platform | Android first, with a shared foundation for iPhone/iPad and a responsive web version |
| Delivery order | Working personal cooking journey first, then shared family use, imports and platform release validation |
| Sign-in methods | Email, Google and Facebook (FR-11) |
| Wheel session | Up to X spins per decision session, early acceptance allowed, final choice from dishes already drawn (FR-05) |
| Cooking and stock | Reviewed ingredient usage before confirming automatic pantry deductions (FR-07); spinning or choosing alone never changes stock |
| Cost | Free, except Android/iOS developer store publishing charges (see Section 8) |
| Phase plan and app versions | Phase 1 is the basic app with sign-in only (app 2.x); Phase 2 adds My Pantry (app 3.x); later phases are decided by the owner after Phase 2 |
| Facebook Login | On hold — owner decision 2 December 2026. Not set up; Phase 1 proceeds with email and Google sign-in only (FR-11) |
| Google OAuth support email | hkpradhan2005@gmail.com — Google only allows the account owner’s email or a Google Group they manage as the OAuth support email, so support.cook.eat@gmail.com cannot be used there |

## 4.9 Open decisions

Proposed defaults until confirmed:

1. Shared editing: all members edit recipes/stock; owner controls membership/settings.
2. Group preferences: owner-maintained group rules initially; member voting later.
3. Spin settings: default X=3, no repeat dishes within one session.
4. Recipe visibility: private to the individual or group; no public recipe feed.
5. Imports: recipe webpages, images and PDF first; other document types assessed later. Arbitrary video extraction is outside v1.
6. Inventory: manual stock entry first; barcode/receipt scanning, expiry alerts, shopping integrations and offline synchronisation are later enhancements.
7. Username: the username is the sign-in email by default (proposed); a separate chosen username is not confirmed.

Also open: the account-linking policy itself (see the FR-11 note in Section 2.1) is proposed, not yet confirmed.

# 5. Testing

All testing uses the owner’s own test accounts first. No real family data is used as test data. The detailed test cases T1–T14 below are proposed as test detail for the acceptance tests; the acceptance tests AT-01–AT-09 are the pass/fail bar.

Phase mapping (v2.2): Phase 1 is gated by AT-07 (social login) and AT-08 (account recovery); T1–T3 support sign-in and isolation, and T13 supports account recovery — T1–T3 do NOT cover recovery. Phase 2 is gated by the pantry register only (T5); AT-03 (pantry match) and T6 wait for the later phases, when recipes exist and matching can be tested. The remaining acceptance tests (AT-01, AT-02, AT-04, AT-05, AT-06) gate the later phases when they are decided. AT-09 (account deletion) gates the first public release, not the Phase 1 internal build. Section 5.3 traces every requirement (FR-01–FR-13) and every acceptance test (AT-01–AT-09) to its implementation and verification status as of 3 December 2026.

## 5.1 Test cases

| **ID** | **Test** | **Expected result** |
| --- | --- | --- |
| T1 | Sign in with email, create an account, sign out and sign back in | Account is created once; sign-in works on Android first; the personal context loads |
| T2 | Sign in with Google, then with Facebook, as separate registrations; then link Facebook to the Google account from settings | Each provider sign-in creates its own account keyed by its provider subject identifier; after an explicit verified link, both sign-ins reach the same account; sign-in works on Android first. Linking cannot take over another account |
| T3 | Signed in as one user, try to read another user’s data and another group’s data through the app and the API | Access is denied; no other user’s or group’s recipes, pantry or decisions are visible |
| T4 | Enter a recipe manually with ingredients, quantities, servings and instructions; edit it after saving | Recipe saves and edits cleanly; all fields are kept |
| T5 | Add, edit and remove pantry items; update stock by hand | Pantry register reflects every change; stock values are exact |
| T6 | Check pantry matching: 300 g required / 200 g available; kg/g and L/mL conversions; pieces vs grams; unknown quantities | Shows 100 g short; compatible units convert; unsupported conversions are flagged; unknown quantities stay Unknown and require review |
| T7 | Run a wheel session with X=3, including a refresh and a retry mid-session; accept early on one run | At most three draws in the session; early acceptance works; final choice is limited to dishes actually drawn |
| T8 | Wheel edge cases: fewer unique dishes than X; no eligible dishes; reopen the same session | Stops after all dishes are drawn; explains the filters and offers to change preferences or add recipes; reopening does not reset the allowance |
| T9 | Mark a dish Cooked; review usage; confirm; submit the same confirmation twice; change stock from a second account before confirming | Only confirmed reviewed usage deducts stock; the repeated submission deducts once; the concurrent change shows a conflict and requests a fresh review; no negative balances |
| T10 | Owner creates a group, invites a member, member joins and edits shared recipes and stock; owner removes the member | Two members share stock; removal denies the removed member immediately through the server; the removed person’s own account survives |
| T11 | Import from a webpage with schema.org/Recipe data; from a page without structured data; upload a photo/PDF and enter the recipe manually from it | Structured page produces an editable recipe for review; the unstructured page fails without inventing quantities; the upload produces an editable recipe with the file kept as source reference |
| T12 | Run the core journey on Android, responsive web and an iOS test build; use the text shortlist instead of the wheel; enable reduced motion; on iOS, test the login options against App Store Review Guideline 4.8 and the Sign in with Apple decision | Core journey works on all three; text alternative, reduced motion, labels and touch layouts remain usable; iOS login options are tested against Guideline 4.8 |
| T13 | Account recovery: reset the password for an email account; request a reset for an unknown address; use an expired link; reuse a link; send many reset requests quickly; follow a reset link on Android and on web; try password recovery for a Google-only and a Facebook-only account | The email account resets and the new password signs in; the unknown address gets the same response as a known one, with no account existence revealed; expired and reused links are rejected; rapid requests are rate-limited; Android and web redirects land back in the app and site correctly; Google-only and Facebook-only accounts are directed to Google/Facebook recovery, with no app password reset offered |
| T14 | Delete an account: reauthenticate, confirm deletion, then try to sign in again and to read the deleted user's data through the API; check shared group contributions and group ownership | Sign-in fails after deletion and the deleted user's private data and files are gone; sessions are revoked; linked identities are removed; shared contributions the group still needs are retained as the rules state, and a deleted group owner either transfers ownership or the group is deleted as the rules state |

### Acceptance tests

| **Test** | **Expected result** |
| --- | --- |
| AT-01 / Membership | Owner creates/invites/removes; removed member cannot read or update group data using the API. Personal account survives. |
| AT-02 / Recipe entry | Manual entry, supported URL and photo/PDF import produce an editable recipe. For photo/PDF import, the upload is a source reference and the recipe is entered manually from it; automatic extraction is deferred scope. Failed extraction does not create invented quantities. |
| AT-03 / Pantry match | For 300 g required / 200 g available, show 100 g short. Compatible units convert; unsupported conversions are flagged. |
| AT-04 / Spins | X=3 permits at most three draws, including across refresh/retry. Early acceptance works; final choice is limited to actual draws. |
| AT-05 / Cooking | Only confirmed reviewed usage deducts stock. Repeated submission deducts once; concurrent stock change is handled without negative balances. |
| AT-06 / Platforms | Core journey works on Android, responsive web and an iOS test build. Labels, reduced motion and text shortlist remain usable. |
| AT-07 / Social login | Sign in with Google and with Facebook: each provider registration is independent, keyed by its provider subject identifier; after an explicit verified link, both reach the same individual account, and linking cannot take over another account. A signed-in user cannot read another user’s or group’s data. |
| AT-08 / Account recovery | One flow per account type: email accounts reset by emailed link (expiry, single-use, rate-limited, no account-existence leak); Google-only and Facebook-only users are directed to Google/Facebook recovery; a forgotten sign-in email is handled by trying likely addresses and by Google/Facebook sign-in. |
| AT-09 / Account deletion | Account deletion works as specified in FR-13: reauthentication, session revocation, private data and files deleted, linked identities removed, shared contributions and group ownership handled by the rules. Deletion is distinct from leaving or being removed from a group. |

## 5.2 Acceptance criteria

| **Phase gate** | **Acceptance tests** | **Supporting tests** |
| --- | --- | --- |
| Phase 1 pilot (internal, app 2.x) | AT-07, AT-08 | T1–T3, T13 |
| Phase 2 pilot (internal, app 3.x) | No additional acceptance test; T5 is the gate for the pantry register | T5 |
| Later phases, when decided | AT-01, AT-02, AT-03, AT-04, AT-05, AT-06, each gating the phase that builds its feature | T4, T6, T7–T12 as applicable |
| First public release | AT-09, in addition to all earlier gates | T14 |

- Each acceptance test must pass exactly as described. A failure in a phase's gate stops that phase's pilot until it is fixed and retested.
- Supporting tests are fixed and retested before the pilot of the phase they support.
- No test uses real family data; testing uses the owner’s own test accounts.
- The owner sees a sample run of the current phase's features and approves it before that phase's pilot.

## 5.3 Requirements Traceability Matrix

This matrix traces every functional requirement (FR-01–FR-13) and every acceptance test (AT-01–AT-09) to the phase that builds it, its implementation status, the tests that cover it, and the verification evidence as of 3 December 2026. Statuses are stated exactly as evidenced: nothing is recorded as done unless the evidence below supports it. "Not started" means no code or setup exists for that requirement yet.

Local verification evidence, 2 December 2026 (Phase 1 code, commit c9602725f7e8e10c16da913146321d87aefee2a0): npx tsc --noEmit passes with zero errors; npx expo export --platform web succeeds with the live Supabase configuration in .env; the Supabase Auth health endpoint returns 200 (GoTrue v2.199.0); the profiles endpoint returns 200 with an empty array, so row-level security is active and an anonymous caller sees nothing; the Google authorize endpoint returns a live 302 redirect to accounts.google.com with the correct client ID and the Supabase callback URL.

Local verification evidence, 3 December 2026 (merged code, main head fac5a1f84): npm ci succeeds; npm run check passes on the merged tree — 40/40 tests (4 files), typecheck clean, web export OK; CI is green on both merge heads (runs 46954998465 and 46977382293); mutation checks passed for issues #17–#21. Migration 0002 was applied to the live Supabase project through the dashboard SQL editor and verified (profiles.email allows empty values; only the read policy remains). Email sign-in verified end to end with a fresh test signup (jjce-243115@euploading.com): the confirmation email arrived, the confirmation link works (the email is confirmed by opening the link), sign-in works, and the profile row was created by the trigger at signup time. The 2 December otp_expired failures were a testing-method error — calling POST /auth/v1/verify with the 56-character link hash as `token` is the wrong shape and the endpoint reports otp_expired for it; the real user flow (opening the link) works. Row-level-security probes on the live project: an authenticated read returns only the caller’s own profile row; a client UPDATE and a client INSERT are both denied (403); an anonymous read is denied (401). Cold-run note: the merged suite is not deterministically green on a cold run — see Section 4.1.

| **Requirement** | **Phase** | **Implementation status** | **Test(s)** | **Verification evidence / status** |
| --- | --- | --- | --- | --- |
| FR-01 | Phase 1 (partly) | Implemented in code — individual account and profile creation; groups, invites and removal are later phases | Both profiles migrations applied; migration 0002 applied to the live project and verified 3 December 2026 (email column allows empty values; only the read policy remains). Live sign-up test verified end to end 3 December 2026 with a fresh test signup: the confirmation email arrived, the confirmation link works (opening the link confirms the email), sign-in works, and the profile row was created by the trigger at signup time. Correction: the 2 December 403 otp_expired failures were a testing-method error (POST /auth/v1/verify with the 56-character link hash as `token` is the wrong shape); the real user flow works. T2 is partly verified — email sign-in is verified; sign-in on an Android device is still pending the owner’s on-phone test. Issue #13 stays open until the Google-signup (email-less) live verification is done with the owner’s Google account. |
| FR-02 | Later phase (Recipes candidate) | Not started | T4, T11, AT-02 | No code or setup exists yet. |
| FR-03 | Phase 2 (pantry part); matching in a later phase | Not started | T5, T6, AT-03 | No code or setup exists yet. Phase 2 covers the pantry register only; recipe matching is deferred until recipes exist. |
| FR-04 | Later phase (decision wheel) | Not started | T7, T8, AT-04 | No code or setup exists yet. |
| FR-05 | Later phase (decision wheel) | Not started | T7, T8, AT-04 | No code or setup exists yet. |
| FR-06 | Later phase (decision wheel) | Not started | T7, AT-04 | No code or setup exists yet. |
| FR-07 | Later phase (cooking ledger) | Not started | T9, AT-05 | No code or setup exists yet. |
| FR-08 | Later phase (family sharing) | Not started (Proposed) | T10, AT-01 | No code or setup exists yet. |
| FR-09 | Later phase (imports) | Not started (Proposed) | T11, AT-02 | No code or setup exists yet. |
| FR-10 | Later phase (cooking ledger) | Not started (Proposed) | T9, AT-05 | No code or setup exists yet. |
| FR-11 | Phase 1 | Implemented in code — email sign-in implemented; Google sign-in implemented and live; Facebook Login deferred / on hold by owner decision 2 December 2026, not set up (issue #14 closed 3 December 2026, verified in the merged code) | T2, AT-07 | Google authorize endpoint returns a live 302 to accounts.google.com with the correct client ID and Supabase callback; Google is enabled in Supabase. Full Google sign-in on a real device is pending the owner’s on-phone test. |
| FR-12 | Phase 1 | Implemented in code — forgot-password and forgot-username routes with no-leak recovery | T13, AT-08 | Live evidence partial: the password-reset email arrived in the test inbox, but the full reset flow (follow the link, set a new password, sign in) is NOT yet verified — live T13 validation still pending. |
| FR-13 | First public release (not Phase 1) | Not started — Confirmed requirement that gates the first public release, not the Phase 1 internal build | T14, AT-09 | No code or setup exists yet. |
| AT-01 | Later phase | Not started | T3, T10 | No code or setup exists yet. |
| AT-02 | Later phase | Not started | T4, T11 | No code or setup exists yet. |
| AT-03 | Later phase (with recipe matching) | Not started | T6 | No code or setup exists yet. AT-03 and T6 moved to the later phases with recipe matching (v2.2 reconciliation); the Phase 2 pilot is gated by T5 only. |
| AT-04 | Later phase | Not started | T7, T8 | No code or setup exists yet. |
| AT-05 | Later phase | Not started | T9 | No code or setup exists yet. |
| AT-06 | Later phase | Not started | T12 | No code or setup exists yet. |
| AT-07 | Phase 1 gate | Partly verified | T1, T2, T3 | Email sign-in verified end to end 3 December 2026 with a fresh test signup (T1): the confirmation email arrived, the confirmation link works, sign-in works, and the profile row was created by the trigger. Correction: the 2 December 403 otp_expired failures were a testing-method error (POST /auth/v1/verify with the 56-character link hash as `token` is the wrong shape). T2 is partly verified — email sign-in is verified; sign-in on an Android device is still pending the owner’s on-phone test. Google verified at the authorize-redirect level (live 302 to Google with the correct client ID and callback); full Google sign-in on a real device is pending the owner’s on-phone test. Facebook part deferred. |
| AT-08 | Phase 1 gate | Partly verified | T13 | Password-reset email delivery verified (reset email arrived in the test inbox); the full recovery flow is pending live T13 validation. |
| AT-09 | First public release (not Phase 1) | Not started | T14 | No code or setup exists yet. Gates the first public release, not the Phase 1 internal build. |

# 6. Deployment

## 6.1 Prerequisites

- The owner’s approval of this document, including the decisions in Section 4.8.
- Free-tier accounts only: a Supabase project (free tier), an Expo/EAS account (free tier) and the GitHub repository — no paid plan is enabled. Free-tier limits are confirmed at setup and recorded.
- Supabase — done 2 December 2026, migration 0002 applied and verified 3 December 2026: project cook-eat, free tier, Sydney (ap-southeast-2), ref qvbuiyedhccszmpmbglc, both profiles migrations applied, redirect URLs cookeat://** and http://localhost:8081 added. Dashboard sign-in is via GitHub OAuth (hkpradhan2005); there is no Google sign-in button on the Supabase sign-in page and the account has no password sign-in.
- Google sign-in — done 2 December 2026: Google Cloud project cook-and-eat-516511, OAuth consent screen External/Testing, app name Cook & Eat, OAuth client "Cook & Eat web client" created, Google enabled in Supabase with the Supabase callback URL as an authorised redirect URI.
- Facebook Login — on hold by owner decision 2 December 2026: the Meta developer app is not set up; Phase 1 proceeds with email and Google only.
- Transactional email for verification and password reset: a free custom SMTP provider for Supabase Auth — Resend free tier proposed as the default (confirmed 3 December 2026: 3,000 transactional emails/month, 100/day, 3 verified domains, no credit card). Not set up yet — setup needs an owned, DNS-verified domain; the owner has not chosen a domain yet (Gmail cannot be the sender). The Supabase default sender is for non-production testing only. The support Gmail address alone does not configure transactional email.
- Expo account (free tier) — not created yet.
- Privacy policy — a draft exists in docs/PRIVACY.md; it is not published at a public URL yet. Facebook Login and the store listings need a published privacy policy URL.
- Web hosting: Cloudflare Pages free tier (proposed) for the Expo web client, with separate development and production deployments.
- Support contact: support.cook.eat@gmail.com (created 2 December 2026) — the public support contact used on the store listings (Google Play listings require a support email address) and in the privacy/support materials.
- Test devices (Android first) and store accounts for public mobile distribution, only when publishing: Apple Developer Program and Google Play developer registration (see Section 8 for the charges).
- Repository write access for the build (already held).

## 6.2 Rollout steps

1. **Stage 1 — Phase 1 (basic app and sign-in, app 2.x).** Build and test internally on Android first, then web. Confirm sign-up, login, forgot username and forgot password (email, Google and Facebook) and account isolation, confirm verification and password-reset emails reach a non-team test address within the free allowance, confirm free-tier usage is inside the limits, and confirm no paid service has been enabled.
2. **Stage 2 — Phase 2 (My Pantry, app 3.x).** Pantry register and stock updates only (T5). Recipe matching is deferred to the later phases, when recipes exist. Confirm the same free-tier checks as Stage 1.
3. **Stage 3 — Later phases, when decided.** The owner decides after Phase 2. Pilot and release then follow the same staged pattern: Android device testing, web browser checks and iOS build/device validation, pilot feedback, privacy/support materials, and publishing through the store accounts. Store publishing charges apply at publication only. Before the iOS release, assess App Store Review Guideline 4.8 (login services) and its exceptions, evaluate Sign in with Apple as the privacy-preserving login option, and document the decision and the iOS login tests. Sign in with Apple is free (included in the Apple Developer Program already counted in Section 8). The decision itself stays open.

At each stage: record the stage outcome before moving on.

## 6.3 After go-live

- User support goes to support.cook.eat@gmail.com; answer support mail promptly and keep the support contact current on the store listings.
- Check free-tier usage regularly; if usage approaches a limit, stay within the limits or defer the work — never upgrade silently.
- Keep the store listings, privacy policy and support materials up to date.
- Handle data and account requests from users promptly; removal from a group must work as tested in AT-01, and account deletion must work as tested in AT-09.
- Re-check free-tier limits and the app’s error rate if usage grows well beyond the pilot.

# 7. Rollback

This section is Proposed — v1.0 had no equivalent. It covers rolling back an app release and a database migration. It states tested limits, not guarantees: a rollback restores the app and the data as of the restore point, and data written after that point may be lost.

## 7.1 When to roll back

- A release crashes on launch, breaks sign-in or account recovery, or breaks the current phase’s features for a significant share of users.
- A database migration corrupts data, loses data, or leaves the app unable to start.
- A cooking deduction is found to deduct the wrong quantities or to deduct twice.
- A store release is rejected and the previous version must stay live.
- Usage hits a free-tier limit unexpectedly and the service is interrupted.
- The owner asks to stop a release, for any reason. No justification is needed.

## 7.2 Rollback steps

1. **Stop the rollout.** Halt a staged store rollout, or pull the release where the store allows it, so no more users receive the faulty version.
2. **Ship a corrected higher-version binary.** App stores cannot reinstate an older version number: publish a corrected build with a HIGHER version number (EAS build on the free tier) and confirm it installs and launches on Android first. An Expo OTA rollback is possible only if OTA updates are configured.
3. **Roll back the database migration — only where safe.** Apply a down migration only where the migration is safely reversible. Destructive migrations (for example dropping a column or deleting data) get a forward fix, not a down migration. If the data cannot be recovered by a migration, restore from backup; the backup method and retention available on the free tier are to be confirmed at setup (free-tier limit to confirm at setup).
4. **Restore and verify.** Restore the backup to a representative dataset and a compatible app build, and rehearse this restore before relying on it. Verify sign-in (email, Google and Facebook) and the current phase's features against known values — in Phase 1, sign-up, login and account recovery; in Phase 2, pantry stock against a known value. Record the measured recovery limits: how much data was restored and what was not.
5. **State the data-loss limit.** Data written after the backup point may be lost. Tell affected users what was restored and what was not; do not claim no data was lost unless the verification proves it.
6. **Tell affected users.** If any shared group data was affected, tell the group owner what happened and what was restored.

No unconditional no-data-loss assurance: a rollback restores the previous app and the data as of the backup point. Anything written after that point may be lost, and the restore rehearsal is what shows how much.

## 7.3 Returning after a rollback

The rolled-back version stays live until the owner asks to try again. Before any retry, the fault that caused the rollback is identified, the restore rehearsal is repeated, the relevant tests from Section 5.1 are rerun, and the owner approves the restart.

# 8. Risks, limits and cost

| **Risk or limit** | **What it means in practice** |
| --- | --- |
| Free-tier limits | Supabase, Expo/EAS Build and GitHub all run on free tiers with limits that are not stated in this document. Limits are confirmed at setup and rechecked if usage grows — the Resend allowance is confirmed (3,000 emails/month, 100/day, 3 domains); the other providers’ limits are still to confirm at setup. If a limit is approached, the plan is to stay within it or defer the work — never to upgrade silently. |
| Store publishing charges | The only money in the plan: Apple Developer Program about US$99 per year and Google Play developer registration about US$25 one-time (both approximate, USD). Charges apply when publishing, not during development. |
| Email delivery | Verification and password-reset mail depends on the free SMTP provider's allowance and deliverability. The sender is verified, the credential is stored as a secret and never in Git, delivery failures are surfaced to the user, and if the free allowance is exhausted the app must say so instead of silently dropping mail. The allowance is confirmed (3,000 transactional emails/month, 100/day, 3 verified domains, no credit card); setup still needs an owned, DNS-verified domain. |
| Phasing | Phase 1 is the basic app with sign-in only (app 2.x); Phase 2 adds My Pantry (app 3.x); later phases are decided by the owner after Phase 2. No dates are committed. |
| No OCR/AI extraction in v1 | Webpage import works only where schema.org/Recipe data is present; other pages need manual entry. Photo/PDF uploads are a source reference for manual entry, not automatic extraction, until a free option is chosen. |
| Unit conversion limits | Pieces are not converted to grams, and volume is not converted to mass, without an ingredient-specific conversion. Unknown quantities stay Unknown and require review. |
| Group conflicts | Two members can change the same stock; confirmation rechecks quantities and access, and shows a conflict for a fresh review instead of silently overwriting. |
| Privacy | Personal and group data is private though the repository is public. No passwords, service keys, real family data or uploaded recipe files go into Git. |
| Migration and rollback risk | A bad migration can corrupt shared data. Down migrations exist only where a migration is safely reversible; destructive changes get a forward fix. The free-tier backup method and retention must be confirmed at setup, a restore rehearsal is required, and data written after the backup point may be lost (see Section 7.2). |
| Store review | Apple and Google review can delay a release. A privacy policy URL is needed for Facebook Login and for the store listings. Apple Guideline 4.8 (login services) must be assessed before the iOS release (see Section 6.2). |
| Account deletion | Account deletion (FR-13, AT-09) gates the first public release. Deletion is distinct from leaving or being removed from a group. |
| Platform differences | Android leads; iOS and web are checked throughout, but device-specific issues can still appear late and move release timing. |

Cost: the design is intended to run at $0 on the free tiers — Supabase, Expo, GitHub and EAS Build — at pilot volumes. The exact free allowances must be confirmed on each provider’s current pricing and limits pages during setup, and this document does not promise a specific allowance, except the Resend allowance, confirmed 3 December 2026 (3,000 transactional emails/month, 100/day, 3 verified domains, no credit card). The only other cost is the store publishing charges: Apple Developer Program about US$99 per year and Google Play developer registration about US$25 one-time (both approximate, USD). No subscription is started by this plan.

# Next step

Phase 1 is built, independently reviewed and merged (main head fac5a1f84): the code is written, verified locally (40/40 tests) and in CI, the Supabase project is live with both migrations applied, Google sign-in is live, and email sign-in is verified end to end. The next actions are: run the on-phone Android test (full Google sign-in on a real device, issue #11), set up free transactional email for verification and password reset (Resend free tier — the owner needs to choose an owned, DNS-verified domain, issue #3), create the Expo account, run the live account-recovery validation (T13, issue #12), decide and implement the provider-only recovery enforcement (issue #15) and the identity-linking policy (issue #6), rehearse a restore with an approved dataset (issue #5), and verify Google sign-up live with the owner’s Google account (issue #13). Watch the cold-run test flake on the next cold runs before the pilot (see Section 4.1). Facebook Login stays on hold unless the owner reopens it. The app version during Phase 1 is 2.x. Phase 2 (My Pantry, app 3.x) follows once Phase 1’s exit criterion is met; later phases are decided by the owner after Phase 2.

# References

[1] Expo documentation: https://docs.expo.dev/ (Android, iOS and web). [2] Supabase row-level security: https://supabase.com/docs/guides/database/postgres/row-level-security [3] Supabase storage access control: https://supabase.com/docs/guides/storage/security/access-control [4] Supabase Auth custom SMTP: https://supabase.com/docs/guides/auth/auth-smtp [5] App Store Review Guidelines (login services 4.8; account deletion 5.1.1): https://developer.apple.com/app-store/review/guidelines/ Reviewed 2 December 2026. Technology choices remain proposals, not confirmed product requirements.

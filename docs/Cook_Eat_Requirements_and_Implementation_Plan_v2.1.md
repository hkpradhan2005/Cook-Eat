> This is a Markdown rendering of the design document `Cook_Eat_Requirements_and_Implementation_Plan_v2.1.docx` (v2.1, 2 December 2026). The Word document is the canonical copy; this rendering exists so the design is readable on GitHub.

**Cook & Eat**

*Requirements & proposed implementation plan — rewritten into the design-document structure.*

| **Item** | **Detail** |
| --- | --- |
| Version | v2.1 — 2 December 2026. See Version history below for what changed in each version |
| Purpose | Plan Cook & Eat: help individuals and families decide what to cook using their recipes, food preferences and available pantry stock. A capped spin wheel creates a shortlist, and the selected recipe guides cooking and stock updates. |
| Product owner | Hemanta Pradhan |
| Repository | github.com/hkpradhan2005/Cook-Eat |
| Support contact | support.cook.eat@gmail.com — the public support contact for Cook & Eat (created 2 December 2026) |
| Status | Phase 1 planning — basic app and sign-in only, app version 2.x; Phase 2 — My Pantry, app version 3.x; later phases to be decided by the owner after Phase 2. |
| Cost | Free, except Android/iOS developer store publishing charges. Every service runs on its free tier only (Supabase, Expo, GitHub, EAS Build), with no paid plan enabled at any phase. If usage approaches a free-tier limit, the plan is to stay within the limits or defer the work, never to upgrade silently. The only money in the plan is the store publishing charges: Apple Developer Program about US$99 per year and Google Play developer registration about US$25 one-time (both approximate, USD). |
| Hosting proposed | Supabase free tier (PostgreSQL, authentication and private object storage) with a React Native + Expo client — free-tier limits to confirm at setup |

# Version history

This section records what changed between versions, so a reader who has seen an earlier version can find the differences without comparing documents line by line. The current version is v2.1. Versions are listed in chronological order, oldest first.

| **Version** | **Date** | **Changes** |
| --- | --- | --- |
| v1.0 | 2 December 2026 | Original PDF (requirements and implementation plan, planning baseline, implementation not started) |
| v2.0 | 2 December 2026 | Rewritten into the design-document structure (problem, requirements, solution, implementation, testing, rollback, deployment, risks/limits/cost); free-only constraint applied throughout (free tiers only; store publishing charges the only cost); FR-11 (Facebook & Google login) and AT-07 added at the owner’s request during the rewrite; no existing requirement changed, no existing acceptance test changed. |
| v2.1 | 2 December 2026 | Owner’s phase plan recorded: Phase 1 is the basic app with sign-in only (app version 2.x); Phase 2 adds My Pantry (app version 3.x); later phases are decided by the owner after Phase 2. The seven-phase schedule from v1.0/v2.0 is retired as the plan and its remaining scope survives only as candidate features. FR-12 (account recovery: forgot username, forgot password) added; support contact support.cook.eat@gmail.com recorded. No existing requirement changed, no existing acceptance test changed. |

# Executive summary

Cook & Eat answers one everyday question: what should we cook tonight, with what we already have? Each person keeps their own recipes and pantry stock, and a family group can share both. When it is time to decide, a spin wheel draws from the dishes that match the group’s preferences and pantry, capped at a small number of spins, and the chosen recipe walks the cook through it and updates the stock afterwards.

Phase 1 builds the basic app with sign-in only — sign up, login, forgot username and forgot password — as app version 2.x, on Android first with a shared foundation for iPhone/iPad and a responsive web version. Phase 2 adds My Pantry as app version 3.x. Later features (recipes, the wheel, cooking, family sharing, imports and release) are candidates only, decided by the owner after Phase 2. Nothing is built yet: this document is the planning baseline, and Phase 1 has not begun.

The whole plan is free except the Android/iOS developer store publishing charges. Every service runs on its free tier only — Supabase, Expo, GitHub and EAS Build — with no paid plan enabled at any phase. The only money in the plan is the store publishing charges: Apple Developer Program about US$99 per year and Google Play developer registration about US$25 one-time (both approximate, USD). If usage approaches a free-tier limit, the plan is to stay within the limits or defer the work, never to upgrade silently.

| **Confirmed so far:** Android is the primary platform, Phase 1 is the basic app with sign-in only (app 2.x), Phase 2 adds My Pantry (app 3.x), later phases are decided by the owner after Phase 2, sign-in covers email, Google and Facebook (FR-11), and the whole plan is free except the store publishing charges. The technology direction — React Native + Expo + TypeScript with a Supabase backend — is proposed, not confirmed. |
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

Proposed note for FR-11: one person has one account even if they sign in more than one way. Account linking across Google, Facebook and email is proposed, not yet confirmed.

Proposed note for FR-12: the username is the sign-in email by default unless a separate username is introduced.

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
- Barcode and receipt scanning, expiry alerts, shopping integrations and offline stock synchronisation are later enhancements, not part of v1.
- No public recipe feed: recipes are private to the individual or group (see open decision 4 in Section 4.9).
- Arbitrary video extraction is outside v1.
- In-app voting and simultaneous group control are later options; a group session starts with one nominated person operating it and recording the family choice.

## 2.4 Success criteria

- Sign-in with email, Google and Facebook works on Android first, alongside email sign-in, and a signed-in user cannot read another user’s or group’s data (AT-01, AT-07).
- A recipe entered manually, from a supported webpage or from a photo/PDF upload produces an editable recipe, and a failed extraction never invents quantities (AT-02).
- For 300 g required and 200 g available, the app shows 100 g short; compatible units convert and unsupported conversions are flagged (AT-03).
- With X=3, a decision session permits at most three draws, including across refresh or retry; early acceptance works and the final choice is limited to dishes actually drawn (AT-04).
- Only confirmed, reviewed usage deducts stock; a repeated submission deducts once and a concurrent stock change is handled without negative balances (AT-05).
- The core journey works on Android, responsive web and an iOS test build, with labels, reduced motion and a text shortlist usable throughout (AT-06).
- Running cost after setup is $0 on the free tiers, except the store publishing charges, confirmed against the live free-tier limits at setup.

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

## 3.2 Components

| **Component** | **Job** | **Proposed choice** |
| --- | --- | --- |
| Client | App screens, navigation, wheel, pantry and recipe editing, shared across Android, iOS and web | React Native + Expo + TypeScript, with Expo Router. Shared business logic and most screens across platforms; platform-specific file/camera handling where needed [1] |
| Backend and auth | PostgreSQL data, authentication with email, Google and Facebook, and private object storage | Supabase free tier: PostgreSQL, authentication and private object storage. Google and Facebook are OAuth providers in Supabase Auth; the Google Cloud OAuth client and the Meta developer app for Facebook Login are both free to set up, so no paid service is introduced [2, 3] |
| Critical operations | Spin counters, final selection and cooking deductions that must be correct under retries and concurrent use | Server-side transactions. Never trust client-supplied ownership or remaining-spin values. |
| Imports | Turn a webpage link or an uploaded file into an editable recipe for review | Server-side URL retrieval and free structured-data parsing (schema.org/Recipe data where present). Photo/PDF uploads are stored as a source reference for manual entry. OCR and AI structuring are off in v1 — no paid provider is enabled — and stay off until a free option is chosen. All imports require user review. |
| Delivery | Source, database changes, builds and releases | GitHub source, migrations and CI on the free tier. Separate development and production environments on the free tier (free-tier limit to confirm at setup). Android testing first, responsive web pilot, then iOS validation. EAS Build on its free tier for app builds (free-tier limit to confirm at setup). |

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

Version 1.0 proposes a stack without recording evaluated alternatives, so this section does not present a completed evaluation. It states why the proposed stack fits the requirements and the free-only constraint, and what that constraint rules out. All of it is proposed, not decided.

| **Option** | **Status** | **Reason** |
| --- | --- | --- |
| React Native + Expo + TypeScript client | Proposed | One shared codebase for Android, iOS and web matches the delivery priority (Android first, shared foundation for the other platforms) and keeps the project to one client codebase on free tooling. |
| Supabase backend (PostgreSQL, Auth, storage) | Proposed | One free tier covers the database, email/Google/Facebook sign-in and private file storage, with row-level access rules for each user and group [2, 3]. |
| Server-side transactions for spins and deductions | Proposed | Spin caps and stock deductions must stay correct across refresh, retry and concurrent use; the client cannot be trusted with ownership or remaining-spin values. |
| Paid backend or paid extraction provider | Ruled out by the free-only constraint | Any service that needs a paid plan is excluded at every phase. Recipe imports in v1 use manual entry plus free structured-data parsing; OCR/AI structuring stays off until a free option is chosen. |
| Native-only build (separate Android and iOS codebases) | Ruled out by the delivery priorities | Two native codebases would double the build and maintenance work and do not fit a free, single-codebase plan. |

# 4. Implementation

The plan follows the owner’s phase plan (2 December 2026): Phase 1 is the basic app with sign-in only (app version 2.x); Phase 2 adds My Pantry (app version 3.x); later phases are decided by the owner after Phase 2. The seven-phase schedule from v1.0/v2.0 is retired as the plan; its remaining scope survives only as the candidate features in Section 4.3. No dates are committed. Android leads; web and iOS compatibility are checked throughout. Proposed repository layout: app/ for routes; src/features/ for recipes, pantry, groups and wheel; src/domain/ for matching and units; supabase/migrations/ for schema; tests/ for critical flows; docs/ for versioned plans and PDF documents.

## 4.1 Phase 1 — Basic app and sign-in (app 2.x)

1. Create the Expo/TypeScript project with Expo Router navigation, environment configuration, and CI on GitHub (free tier).
2. Create the Supabase project on the free tier and the first database migrations for profiles, with row-level access rules.
3. Set up sign-in — sign up, login, forgot username and forgot password (FR-11, FR-12): email, Google and Facebook, using Supabase Auth with a Google Cloud OAuth client and a Meta developer app for Facebook Login — both free to set up (see Section 6.1).
4. Confirm the free-tier limits for Supabase, Expo/EAS Build and GitHub at setup, and record them; no paid plan is enabled.
5. No other user-facing functionality is in Phase 1.
6. Exit criterion: the app launches on Android; a person can sign up, log in, and recover access (forgot username and forgot password); two accounts are isolated from each other.

## 4.2 Phase 2 — My Pantry (app 3.x)

The pantry/grocery register (FR-03): add, edit and remove pantry items, update stock by hand, and match recipe requirements against stock, including ingredient/unit normalisation and shortage calculations, drawn from the v2.0 Phase 2 personal-core pantry material. Exit criterion: demonstrate an editable pantry with accurate stock coverage at chosen servings.

## 4.3 Later phases — to be decided

The remaining scope from v1.0/v2.0 is candidate features only, explicitly not scheduled. The owner will decide after Phase 2 which, if any, come next and in what order:

- Recipes: maintain recipes with ingredients, quantities, servings and instructions; entry by manual entry, recipe webpage link, or photo/document upload (FR-02).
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

## 4.9 Open decisions

Proposed defaults until confirmed:

1. Shared editing: all members edit recipes/stock; owner controls membership/settings.
2. Group preferences: owner-maintained group rules initially; member voting later.
3. Spin settings: default X=3, no repeat dishes within one session.
4. Recipe visibility: private to the individual or group; no public recipe feed.
5. Imports: recipe webpages, images and PDF first; other document types assessed later. Arbitrary video extraction is outside v1.
6. Inventory: manual stock entry first; barcode/receipt scanning, expiry alerts, shopping integrations and offline synchronisation are later enhancements.
7. Username: the username is the sign-in email by default (proposed); a separate chosen username is not confirmed.

Also open: account linking across Google, Facebook and email (one person, one account) is proposed, not yet confirmed (see the FR-11 note in Section 2.1).

# 5. Testing

All testing uses the owner’s own test accounts first. No real family data is used as test data. The detailed test cases T1–T12 below are proposed as test detail for the acceptance tests; the acceptance tests AT-01–AT-07 are the pass/fail bar.

Phase mapping (v2.1): Phase 1 is gated by the account and sign-in tests — AT-07 (social login), plus account recovery per FR-12 (sign up, login, forgot username, forgot password; T1, T2 and T3 support them). Phase 2 is gated by AT-03 (pantry match; T5 and T6 support it). The remaining acceptance tests (AT-01, AT-02, AT-04, AT-05, AT-06) gate the later phases when they are decided.

## 5.1 Test cases

| **ID** | **Test** | **Expected result** |
| --- | --- | --- |
| T1 | Sign in with email, create an account, sign out and sign back in | Account is created once; sign-in works on Android first; the personal context loads |
| T2 | Sign in with Google, then with Facebook | Each sign-in reaches the owner’s individual account; sign-in works on Android first |
| T3 | Signed in as one user, try to read another user’s data and another group’s data through the app and the API | Access is denied; no other user’s or group’s recipes, pantry or decisions are visible |
| T4 | Enter a recipe manually with ingredients, quantities, servings and instructions; edit it after saving | Recipe saves and edits cleanly; all fields are kept |
| T5 | Add, edit and remove pantry items; update stock by hand | Pantry register reflects every change; stock values are exact |
| T6 | Check pantry matching: 300 g required / 200 g available; kg/g and L/mL conversions; pieces vs grams; unknown quantities | Shows 100 g short; compatible units convert; unsupported conversions are flagged; unknown quantities stay Unknown and require review |
| T7 | Run a wheel session with X=3, including a refresh and a retry mid-session; accept early on one run | At most three draws in the session; early acceptance works; final choice is limited to dishes actually drawn |
| T8 | Wheel edge cases: fewer unique dishes than X; no eligible dishes; reopen the same session | Stops after all dishes are drawn; explains the filters and offers to change preferences or add recipes; reopening does not reset the allowance |
| T9 | Mark a dish Cooked; review usage; confirm; submit the same confirmation twice; change stock from a second account before confirming | Only confirmed reviewed usage deducts stock; the repeated submission deducts once; the concurrent change shows a conflict and requests a fresh review; no negative balances |
| T10 | Owner creates a group, invites a member, member joins and edits shared recipes and stock; owner removes the member | Two members share stock; removal denies the removed member immediately through the server; the removed person’s own account survives |
| T11 | Import from a webpage with schema.org/Recipe data; from a page without structured data; upload a photo/PDF and enter the recipe manually from it | Structured page produces an editable recipe for review; the unstructured page fails without inventing quantities; the upload produces an editable recipe with the file kept as source reference |
| T12 | Run the core journey on Android, responsive web and an iOS test build; use the text shortlist instead of the wheel; enable reduced motion | Core journey works on all three; text alternative, reduced motion, labels and touch layouts remain usable |

### Acceptance tests

| **Test** | **Expected result** |
| --- | --- |
| AT-01 / Membership | Owner creates/invites/removes; removed member cannot read or update group data using the API. Personal account survives. |
| AT-02 / Recipe entry | Manual entry, supported URL and photo/PDF import produce an editable recipe. Failed extraction does not create invented quantities. |
| AT-03 / Pantry match | For 300 g required / 200 g available, show 100 g short. Compatible units convert; unsupported conversions are flagged. |
| AT-04 / Spins | X=3 permits at most three draws, including across refresh/retry. Early acceptance works; final choice is limited to actual draws. |
| AT-05 / Cooking | Only confirmed reviewed usage deducts stock. Repeated submission deducts once; concurrent stock change is handled without negative balances. |
| AT-06 / Platforms | Core journey works on Android, responsive web and an iOS test build. Labels, reduced motion and text shortlist remain usable. |
| AT-07 / Social login | Sign in with Google and with Facebook, each creates/uses the owner’s individual account, and a signed-in user cannot read another user’s or group’s data. |

## 5.2 Acceptance criteria

- AT-01, AT-02, AT-03, AT-04, AT-05, AT-06 and AT-07 must pass exactly as described. Any failure stops the pilot until it is fixed and retested.
- T1–T12 are supporting test detail for the acceptance tests; a failure in any of them is fixed and retested before the pilot.
- No test uses real family data; testing uses the owner’s own test accounts.
- The owner sees a sample run of the personal cooking journey and approves it before any pilot.

# 6. Deployment

## 6.1 Prerequisites

- The owner’s approval of this document, including the decisions in Section 4.8.
- Free-tier accounts only: a Supabase project (free tier), an Expo/EAS account (free tier) and the GitHub repository — no paid plan is enabled. Free-tier limits are confirmed at setup and recorded.
- A Google Cloud OAuth client for Google sign-in (free to set up; the OAuth consent screen must be configured).
- A Meta developer app for Facebook Login (free to set up; Facebook Login needs a privacy policy URL for the app).
- Support contact: support.cook.eat@gmail.com (created 2 December 2026) — the public support contact used on the store listings (Google Play listings require a support email address) and in the privacy/support materials.
- Test devices (Android first) and store accounts for public mobile distribution, only when publishing: Apple Developer Program and Google Play developer registration (see Section 8 for the charges).
- Repository write access for the build (already held).

## 6.2 Rollout steps

1. **Stage 1 — Phase 1 (basic app and sign-in, app 2.x).** Build and test internally on Android first, then web. Confirm sign-up, login, forgot username and forgot password (email, Google and Facebook) and account isolation, confirm free-tier usage is inside the limits, and confirm no paid service has been enabled.
2. **Stage 2 — Phase 2 (My Pantry, app 3.x).** Pantry register, stock updates and matching recipe requirements against stock. Confirm the same free-tier checks as Stage 1.
3. **Stage 3 — Later phases, when decided.** The owner decides after Phase 2. Pilot and release then follow the same staged pattern: Android device testing, web browser checks and iOS build/device validation, pilot feedback, privacy/support materials, and publishing through the store accounts. Store publishing charges apply at publication only.

At each stage: record the stage outcome before moving on.

## 6.3 After go-live

- User support goes to support.cook.eat@gmail.com; answer support mail promptly and keep the support contact current on the store listings.
- Check free-tier usage regularly; if usage approaches a limit, stay within the limits or defer the work — never upgrade silently.
- Keep the store listings, privacy policy and support materials up to date.
- Handle data and account requests from users promptly; removal from a group and account deletion must work as tested in AT-01.
- Re-check free-tier limits and the app’s error rate if usage grows well beyond the pilot.

# 7. Rollback

This section is new in v2.0 and is Proposed — v1.0 had no equivalent. It covers rolling back an app release and a database migration.

## 7.1 When to roll back

- A release crashes on launch, breaks sign-in or account recovery, or breaks the current phase’s features for a significant share of users.
- A database migration corrupts data, loses data, or leaves the app unable to start.
- A cooking deduction is found to deduct the wrong quantities or to deduct twice.
- A store release is rejected and the previous version must stay live.
- Usage hits a free-tier limit unexpectedly and the service is interrupted.
- The owner asks to stop a release, for any reason. No justification is needed.

## 7.2 Rollback steps

1. **Stop the rollout.** Halt a staged store rollout, or pull the release where the store allows it, so no more users receive the faulty version.
2. **Restore the previous app version.** Re-publish the last known-good build (EAS build on the free tier) or reinstate the previous store version, and confirm it installs and launches on Android first.
3. **Roll back the database migration.** Every migration is written with a down migration that reverses it. Apply the down migration for the faulty change only. If a migration cannot be reversed, restore the database from backup; the backup method and retention available on the free tier are to be confirmed at setup (free-tier limit to confirm at setup).
4. **Verify.** Sign in (email, Google and Facebook) and check the current phase’s features against known values — in Phase 1, sign-up, login and account recovery; in Phase 2, pantry stock against a known value. Confirm no data was lost and no record was duplicated.
5. **Tell affected users.** If any shared group data was affected, tell the group owner what happened and what was restored.

Reassurance: rollback never requires recalling a cooked meal or re-entering recipes. The steps above restore the previous app and data; they do not delete user content.

## 7.3 Returning after a rollback

The rolled-back version stays live until the owner asks to try again. Before any retry, the fault that caused the rollback is identified, the relevant tests from Section 5.1 are rerun, and the owner approves the restart.

# 8. Risks, limits and cost

| **Risk or limit** | **What it means in practice** |
| --- | --- |
| Free-tier limits | Supabase, Expo/EAS Build and GitHub all run on free tiers with limits that are not stated in this document. Limits are confirmed at setup (free-tier limit to confirm at setup) and rechecked if usage grows. If a limit is approached, the plan is to stay within it or defer the work — never to upgrade silently. |
| Store publishing charges | The only money in the plan: Apple Developer Program about US$99 per year and Google Play developer registration about US$25 one-time (both approximate, USD). Charges apply when publishing, not during development. |
| Phasing | Phase 1 is the basic app with sign-in only (app 2.x); Phase 2 adds My Pantry (app 3.x); later phases are decided by the owner after Phase 2. No dates are committed. |
| No OCR/AI extraction in v1 | Webpage import works only where schema.org/Recipe data is present; other pages need manual entry. Photo/PDF uploads are a source reference for manual entry, not automatic extraction, until a free option is chosen. |
| Unit conversion limits | Pieces are not converted to grams, and volume is not converted to mass, without an ingredient-specific conversion. Unknown quantities stay Unknown and require review. |
| Group conflicts | Two members can change the same stock; confirmation rechecks quantities and access, and shows a conflict for a fresh review instead of silently overwriting. |
| Privacy | Personal and group data is private though the repository is public. No passwords, service keys, real family data or uploaded recipe files go into Git. |
| Migration and rollback risk | A bad migration can corrupt shared data. Every migration needs a down migration, and the free-tier backup method must be confirmed at setup (see Section 7.2). |
| Store review | Apple and Google review can delay a release. A privacy policy URL is needed for Facebook Login and for the store listings. |
| Platform differences | Android leads; iOS and web are checked throughout, but device-specific issues can still appear late and move release timing. |

Cost: the design is intended to run at $0 on the free tiers — Supabase, Expo, GitHub and EAS Build — at pilot volumes. The exact free allowances must be confirmed on each provider’s current pricing and limits pages during setup, and this document does not promise a specific allowance. The only other cost is the store publishing charges: Apple Developer Program about US$99 per year and Google Play developer registration about US$25 one-time (both approximate, USD). No subscription is started by this plan.

# Next step

Phase 1 has not begun. The next action is the Phase 1 build: create the Expo/TypeScript project, the Supabase free project, GitHub CI and sign-in — sign up, login, forgot username and forgot password (email, Google and Facebook) — and confirm the free-tier limits at setup. The app version during Phase 1 is 2.x. No code has been written and no backend account has been created. Phase 2 (My Pantry, app 3.x) follows once Phase 1’s exit criterion is met; later phases are decided by the owner after Phase 2.

# References

[1] Expo documentation: https://docs.expo.dev/ (Android, iOS and web). [2] Supabase row-level security: https://supabase.com/docs/guides/database/postgres/row-level-security [3] Supabase storage access control: https://supabase.com/docs/guides/storage/security/access-control Reviewed 2 December 2026. Technology choices remain proposals, not confirmed product requirements.

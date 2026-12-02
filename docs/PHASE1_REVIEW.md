# Phase 1 implementation review and verification

Date: 2 December 2026. Reviewed baseline: `275692e` on `main` and the v2.3 requirements Markdown. This addendum records code-review findings and current evidence; the v2.3 PDF/Markdown remain historical design snapshots. It does not certify the Phase 1 pilot.

## Result

Code corrections and reproducible local tests are published on the `review/phase1-fixes` branch for review; they are not merged into main. An earlier branch-creation attempt returned HTTP 403. Reconnecting as the repository owner resolved access; the patch remains a historical fallback. Phase 1 is **not yet accepted end to end**. No live project settings, SQL migrations, SMTP settings, OAuth credentials or paid plans were changed during this review. Existing setup claims in v2.3 are historical reports, not new independent verification.

## Publication and CI evidence

- Fixes published in commit `8a0327bd3c4ac7bc15067096861077a5479d9f30`.
- [PR #16: Phase 1 authentication fixes](https://github.com/hkpradhan2005/Cook-Eat/pull/16) is open against `main`; no merge or deployment is claimed.
- [GitHub CI run 46882729445](https://github.com/hkpradhan2005/Cook-Eat/actions/runs/46882729445) completed successfully for that commit. It ran the regression tests, TypeScript checks and web export through `npm run check`.
- Issues #11–#14 link to the PR and remain open until the applicable merge/deployment verification. Document issues #1, #2, #4, #7 and #10 were closed after verification against v2.3. Issues #3, #5, #6, #8, #9 and #15 remain tracked.
- These results verify code checks only. Live email, provider login, migration application, recovery-policy enforcement and device acceptance are still pending.

## Findings and corrections

| Issue | Finding | Correction / disposition |
| --- | --- | --- |
| #11 | Native OAuth returns a URL but never opens a browser | Added Expo system auth browser, callback session completion, cancellation handling and native/web tests. Android device login remains a gate. |
| #12 | Recovery survives sign-out; thrown auth failures leave controls busy | Clear recovery on session loss, protect session restoration against newer events, return safe errors for thrown SDK failures and display sign-out failures. Allow the reset route to explain invalid links. |
| #13 | Email-less signup fails; profile email is independently editable and stale | New forward migration `0002_harden_profiles.sql`; nullable email, pinned definer search paths, Auth email synchronisation, read-only client grants and tested RLS. Migration is NOT applied to the live project. |
| #14 | Facebook is shown despite being on hold | Facebook button removed and helper blocked; the unsupported same-account promise is removed. Facebook remains deferred. |
| #15 | Provider-only recovery restriction is not enforced by the public reset endpoint | Open integration/design blocker. Provider guidance is not enforcement; do not add a public provider/account lookup. |
| #3 | Verification/reset delivery is not proven and SETUP incorrectly proposes a Gmail sender on Resend | Instructions corrected to require an owned, DNS-verified domain. No free sender has been validated. Remains open. |
| #6 | Independent-provider policy conflicts with Supabase automatic verified-email linking | Documented limitation, no silent account-policy change. No settings linking UI exists. Owner decision and end-to-end identity tests remain open. |
| #5 | Backup restoration evidence is missing | Local SQL regression tests are not a backup restore rehearsal; retention, identity/file recovery and measured recovery limits remain open. |

Native callback URLs are matched to configured destinations before consuming tokens. Duplicate successful callbacks are consumed once; failed callbacks can be retried. Existing implicit token flow is retained for compatibility with issued email links; web URL processing remains managed by Supabase. No callback URLs or tokens are logged. Native token refresh follows app foreground/background lifecycle.

The public privacy draft now accurately states that account deletion is planned, not implemented, and that service providers process data. It remains a draft and is not published.

## Verification performed

| Check | Result / limit |
| --- | --- |
| Clean dependency installation (`npm ci --ignore-scripts`) | Passed; checked lockfile reproducibility |
| `npm test` | 30 tests across auth helpers, callbacks/recovery and embedded PostgreSQL migrations |
| `npm run typecheck` | Passed |
| `npm run export:web` | Passed with configuration absent; no live credentials were used |
| `npx expo install --check` | Dependencies match the installed Expo SDK |
| `git diff --check` | Passed |
| Browser interaction smoke test | Not run: Playwright browser download returned HTTP 403, and system Chromium lacks its executable |
| Android/iOS build and device test | Not run: no device/build service attached |
| Live registration, Google callback, reset expiry/single-use and SMTP delivery | Not run: no project admin credentials or test inbox provided to this review |
| Live RLS and applying 0002 | Not run; local SQL evidence only |

The database tests execute the actual migration files against PGlite (embedded PostgreSQL). They create simulated Auth users/roles and JWT claim functions, then verify per-user reads, denied anonymous reads/writes, email-less signup, Auth email sync and deletion cascade. They do not simulate the complete hosted Auth service, JWT validation, email or OAuth provider.

The native/web auth tests mock SDK/browser responses. They prove control flow and error handling, not that Google credentials or live redirect allowlists are correct.

## Existing document issues

- #1 and #2: v2.3 limits Phase 2 to pantry CRUD and maps the gate to T5; recipe matching is deferred. Document corrections verified.
- #4: v2.3 defines FR-12, AT-08 and T13. Recovery requirements/test definitions corrected; implementation enforcement is tracked separately by #15 and live delivery by #3.
- #7: v2.3 contains the Supabase/Cloudflare comparison and proposed Cloudflare Pages hosting. Document correction verified; hosting is not deployed by this review.
- #10: v2.3 records the reduced photo/PDF import scope and clarifies manual transcription in AT-02.
- #8 and #9: deletion and iOS login-service gates are recorded but remain pending first public release. Group ownership/deletion rules and relevant release tests still need completing.

## Required before Phase 1 acceptance

1. Apply 0002 to the intended project and verify with two authorised test accounts plus anonymous requests; never use a service-role client for isolation tests.
2. Validate Google login on an installed/development Android build and web, including cancellation and restart. Expo Go is not the custom-scheme acceptance environment.
3. Set exact profile/reset redirect URLs for each environment, then verify complete registration and recovery from received mail. Test expired and reused links, unknown addresses, rate limits and failure states. Do not claim that a 302 to Google proves a completed login.
4. Resolve #3, #6 and #15. Do not change the identity policy or activate paid services silently.
5. Rehearse restore recovery for the applicable dataset (#5), and obtain the owner's current-phase demonstration acceptance before pilot.

## References

- Supabase Expo social sign-in: https://supabase.com/docs/guides/auth/quickstarts/with-expo-react-native-social-sign-in
- Supabase identity linking: https://supabase.com/docs/guides/auth/auth-identity-linking
- Supabase SMTP: https://supabase.com/docs/guides/auth/auth-smtp
- Resend verified domains: https://resend.com/docs/dashboard/domains/introduction

## Applying this review

Review the `review/phase1-fixes` branch against `main`. The baseline is `275692ed0e95ad4175d9232f96694dd3965e4ea9`. Run `npm ci` and `npm run check` after checkout. The branch includes the CI change to run `npm run check` as well as the tests and documentation. Do not treat merging code as proof that migration 0002 was applied or live authentication gates passed.

# Cook & Eat

Cook & Eat helps individuals and families plan meals, upload recipes, track pantry stock and spin a wheel to decide what to cook.

See [docs/Cook_Eat_Requirements_and_Implementation_Plan_v2.4.md](docs/Cook_Eat_Requirements_and_Implementation_Plan_v2.4.md) (or the [PDF](docs/Cook_Eat_Requirements_and_Implementation_Plan_v2.4.pdf)) for the current requirements and implementation plan. Earlier versions are in docs/ as well.

## Implementation review

See [Phase 1 review and verification](docs/PHASE1_REVIEW.md) for current corrections, test evidence and integration blockers. The design PDFs are historical snapshots; a passing build does not mean the pilot gates have passed.

Run `npm ci`, then `npm run check` for regression tests, TypeScript checks and the web export. See [SETUP.md](SETUP.md) for environment configuration, redirect allowlists and remaining live-service setup. Apply migrations in order as described in [supabase/README.md](supabase/README.md).

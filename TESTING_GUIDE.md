# Testing guide

## Test layers

- Backend: Vitest and Supertest exercise environment parsing, response
  envelopes, health routes, request IDs, and logging safeguards.
- Frontend: Vitest, React Testing Library, and user-event cover startup,
  shared UI rendering, and light/dark theme behavior.
- Browser: Playwright verifies startup, theme behavior, and automated
  accessibility checks in Chromium. Screenshots and traces are retained on
  failure under `frontend/test-results/`.
- Production build: `pnpm build` checks that TanStack debugging tools are
  absent from generated production JavaScript.
- Persona boundaries: `pnpm boundaries` and a Vitest test enforce the rule
  that frontend personas do not import one another.

## Commands

Run `pnpm test` for both unit/infrastructure suites, `pnpm test:watch` while
developing, `pnpm test:coverage` for coverage, and `pnpm test:e2e` for the
browser smoke test. Use `pnpm test:e2e:ui` for Playwright's interactive runner.
The first browser run may need `pnpm exec playwright install chromium`.

Database-backed integration tests must use `TEST_DATABASE_URL`, which points
to `travel_agency_test`, never the development database. Run
`pnpm --filter @travel-agency/backend test:integration` to verify its
connectivity. The test database is created on initial PostgreSQL volume setup.
On an existing volume, create it explicitly before use; no command resets it or
applies migrations automatically. Current Slice 0 API tests use an injected
database stub and do not require a running database.

Do not treat skipped tests, unavailable services, or unexecuted browser tests
as passes. Future slices must add tenant isolation, authentication,
authorization, and business-logic coverage.

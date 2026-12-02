# Development standards

## Workspace and runtime

- Keep the approved `backend/` Express JavaScript and `frontend/` React
  TypeScript/Vite separation; use pnpm workspaces.
- Target Node.js 20.19+ or 22.12+ (and compatible newer LTS releases); keep
  dependencies locked in `pnpm-lock.yaml`.
- Preserve the reference template's Tailwind CSS v4 generation. Do not modify
  `shadcn-admin-main`.
- Use explicit ESM imports and `.js` extensions in backend source.

## Slice 0 infrastructure directories

These supporting directories supplement the approved persona-based layout;
they contain infrastructure only, not future business features.

| Directory                                                             | Purpose                                                                                      |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `backend/prisma/`                                                     | Prisma CLI configuration and the intentionally model-free Slice 0 schema.                    |
| `backend/src/config/`, `errors/`, `http/`, `logging/`, `middlewares/` | Shared backend runtime configuration, API errors/responses, logging, and request middleware. |
| `backend/src/modules/health/`                                         | Liveness and database-readiness endpoints only.                                              |
| `backend/src/openapi/`                                                | Development-only OpenAPI specification for the health endpoints.                             |
| `backend/tests/`                                                      | Backend infrastructure and database integration tests.                                       |
| `frontend/src/shared/`                                                | Shared app shell, theme, API client, router, query setup, and reusable UI states.            |
| `frontend/src/test/`                                                  | Frontend test setup and shared test configuration.                                           |
| `frontend/e2e/`                                                       | Playwright browser smoke and accessibility tests.                                            |
| `docker/postgres/`                                                    | One-time SQL initialization for the separate test database.                                  |
| `scripts/`                                                            | Persona-boundary, production-bundle, and Git-hook checks.                                    |
| `.vscode/`                                                            | Recommended editor settings, extensions, tasks, and launch configurations.                   |
| `.husky/`                                                             | Lightweight Git hooks; inactive until an owning Git repository exists.                       |
| `test-results/`, `frontend/test-results/`                             | Generated Playwright output; not application source.                                         |
| `frontend/dist/`, `frontend/coverage/`                                | Generated production build and coverage output; not application source.                      |

The `platform/`, `agency/`, and `customer/` feature directories are intentionally
not scaffolded during Slice 0. Shared code lives only in `frontend/src/shared/`.

## Backend

- Keep Express controllers thin and business/database logic in service
  functions. Prisma queries belong in services only.
- Tenant-scoped services take `agencyId` as their first argument and explicitly
  scope reads and writes.
- Validate environment and request input with Zod before business logic.
- Use `AppError`, centralized error codes, and the shared response envelope.
  Do not return stack traces or arbitrary exception messages to clients.
- Include a UUID request ID in every response header and error envelope.
- Log structured metadata only. Never log request bodies, credentials, JWTs,
  authorization/cookie headers, private document URLs, or customer data.
- Add concise JSDoc to important service functions that establish domain or
  security behavior.
- Keep health checks and infrastructure routes separate from future business
  modules.

## Frontend

- Keep strict TypeScript enabled and validate browser environment values.
- Keep `platform/`, `agency/`, and `customer/` as sibling personas. A persona
  may import from `shared/` but never another persona.
- Keep API paths, query keys, Axios error normalization, and cross-cutting UI
  states in `shared/`. Do not add a state-management library without an
  approved need.
- Keep query/router debugging panels behind development-only checks.
- Use accessible names, semantic landmarks, visible focus states, and
  light/dark theme tokens. Preserve the Sunshine Yellow accent.
- Keep business logic out of presentation components.

## Data and privacy

- PostgreSQL is the only application database. Keep automated integration
  checks on `travel_agency_test`, separate from `travel_agency_dev`.
- Do not add business models or migrations during Slice 0.
- Never reset databases automatically. Stop the local database with
  `pnpm db:down`; this retains its volume.
- Keep real credentials out of source control. `.env.example` contains local
  development placeholders only.

## Quality and Git

- Use ESLint, Prettier, TypeScript checks, Vitest, Supertest, React Testing
  Library, Playwright, and the persona-boundary check through documented
  commands.
- `pnpm check` is the explicit full local quality gate. Keep Git hooks
  lightweight and limited to changed files.
- This workspace is not currently initialized as a Git repository. Husky does
  not activate hooks until `.git` exists; do not initialize a nested
  repository. After the owning repository is initialized, `pnpm install`
  activates the configured hooks.
- Do not commit or push without authorization.

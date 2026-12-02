# Build and local development guide

## Prerequisites and setup

- Node.js 20.19+ or 22.12+.
- Corepack with pnpm 12.23.0.
- Docker Desktop with its Linux container engine running.
- VS Code extensions may be installed manually from the workspace
  recommendations; the project does not install editor extensions.

```powershell
Copy-Item .env.example .env
corepack pnpm install
pnpm db:up
pnpm dev
```

On macOS/Linux, use `cp .env.example .env` instead of `Copy-Item`. Review local
placeholders before starting services. The same `.env` supplies the API and
Docker Compose values; do not commit it.

Compose publishes PostgreSQL on `127.0.0.1:5434` only; the container listens
internally on port `5432`. Keep both `DATABASE_URL` and `TEST_DATABASE_URL` on
host port `5434`. The development and test databases remain separate.

## Development and database commands

| Command                  | Purpose                                               |
| ------------------------ | ----------------------------------------------------- |
| `pnpm dev`               | Start backend and frontend in watch/development mode  |
| `pnpm dev:backend`       | Start the API with Node watch mode                    |
| `pnpm dev:frontend`      | Start Vite                                            |
| `pnpm dev:debug`         | Start both applications with development debugging    |
| `pnpm dev:debug:backend` | Start backend with Node inspector on `127.0.0.1:9229` |
| `pnpm db:up`             | Start local PostgreSQL                                |
| `pnpm db:down`           | Stop PostgreSQL without removing its data volume      |
| `pnpm db:studio`         | Open Prisma Studio                                    |
| `pnpm db:validate`       | Validate the empty Slice 0 Prisma schema              |

Prisma Studio reads `DATABASE_URL` and is a development tool. Do not use it to
reset or modify production data. Slice 0 creates no business models or
migrations.

## Quality commands

| Command                              | Purpose                                                 |
| ------------------------------------ | ------------------------------------------------------- |
| `pnpm lint` / `pnpm lint:fix`        | Check / autofix ESLint findings                         |
| `pnpm format` / `pnpm format:check`  | Format / verify formatting                              |
| `pnpm typecheck`                     | Check frontend TypeScript and backend JavaScript syntax |
| `pnpm test` / `pnpm test:watch`      | Run / watch unit and infrastructure tests               |
| `pnpm test:coverage`                 | Run suites with coverage                                |
| `pnpm test:e2e` / `pnpm test:e2e:ui` | Run / interactively debug Playwright                    |
| `pnpm boundaries`                    | Check persona import boundaries                         |
| `pnpm build`                         | Build frontend and generate the Prisma client           |
| `pnpm check`                         | Run the explicit complete local quality gate            |

## Debugging and API reference

Run `pnpm dev:debug:backend` and attach VS Code to the configured Node
debugger, or select **Backend: watch + inspect** from Run and Debug. Local API
docs are at `http://localhost:3000/api-docs`; liveness and readiness endpoints
are `/api/health` and `/api/health/ready`. See `DEBUGGING_GUIDE.md` for
request-ID correlation and safe logging details.

## Not yet available

Authentication, tenant provisioning, business APIs, migrations, deployment,
production monitoring, CI pipeline, and production database commands belong to
later authorized slices. Do not add placeholder commands for them.

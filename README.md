<<<<<<< HEAD
# Travel Agency SaaS

Private-pilot monorepo for the approved travel agency platform. This workspace
currently contains only the Slice 0 developer foundation; no business feature
slice has been started.

## Get started

Requirements: Node.js 20.19+ or 22.12+, pnpm 12.23.0, and Docker Desktop with
the Linux container engine running.

```powershell
Copy-Item .env.example .env
corepack pnpm install
pnpm db:up
pnpm dev
```

The backend listens on `http://localhost:3000`; the frontend listens on
`http://localhost:5173`. PostgreSQL stores development data in a persistent
Docker volume. `pnpm db:down` stops the container without deleting that data.

## Documentation

- [Project decisions](./PROJECT_DECISIONS.md) — locked product, architecture,
  and approved tooling decisions.
- [Development order](./DEVELOPMENT_ORDER.md) — slice boundaries, acceptance
  gates, and required handover.
- [Build guide](./BUILD_GUIDE.md) — setup, commands, database, and debugging.
- [Development standards](./DEVELOPMENT_STANDARDS.md) — coding and security
  conventions.
- [Debugging guide](./DEBUGGING_GUIDE.md) — logs, request IDs, errors, and VS
  Code.
- [Testing guide](./TESTING_GUIDE.md) — unit, integration, browser, and
  accessibility checks.
- [Agent instructions](./AGENTS.md) — required guidance for coding agents.
- [Agent handover](./AGENT_HANDOVER.md) — current Slice 0 implementation and
  verification record.

## Slice boundary

Only Slice 0 infrastructure is in scope. Authentication, tenant provisioning,
bookings, payments, and other business APIs remain deferred to their approved
slices. The separate `shadcn-admin-main` reference template is not part of this
workspace and must remain unchanged.
=======
# travel-agency-saas
>>>>>>> origin/master

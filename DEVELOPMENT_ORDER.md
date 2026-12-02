# Travel Agency SaaS — Development Order

**Project:** Jai Kishan | **Delivery:** Wave One — private pilot

**Authority:** `PROJECT_DECISIONS.md` and the approved project architecture. This document operationalizes the locked Slice 0–6 sequence; it does not replace or amend business decisions.

## 1. Mandatory instructions for every development agent

1. Read `PROJECT_DECISIONS.md` and this file in full before modifying code. Inspect the repository, existing migrations, package scripts, tests and current progress. Do not assume a file in the approved folder tree already exists.
2. Identify the earliest incomplete slice. Work only on the explicitly authorized slice or feature within it. Never skip a slice, implement future features, or mark work complete without evidence.
3. Follow backend-first vertical delivery: schema delta → migration → validation/service/controller/routes → backend tests → frontend API hooks/UI → browser verification → documentation/handover.
4. Reuse existing files and conventions. Create missing files only when required by the active slice. Do not scaffold all future modules, generate the entire schema, replace working code, or introduce a new folder architecture.
5. Keep locked decisions unchanged. If a requirement conflicts with them, report the conflict and stop the affected work. Do not silently choose a new business rule.
6. Run relevant checks and record actual results. Missing credentials, unavailable services, unexecuted tests and unresolved decisions are blockers, not passes.
7. End each implementation response with the handover in section 7. Stop at the slice boundary and wait for explicit authorization before beginning the next slice. Do not commit or push unless authorized; provide the planned commit message.

## 2. Architecture guardrails

- Monorepo: `backend/` (Express JavaScript), `frontend/` (React TypeScript/Vite), optional root `shared/` for cross-app TypeScript types only; pnpm workspaces and local Docker PostgreSQL.
- Backend: Node.js 20/22 as approved, Prisma/PostgreSQL 15+, Zod, bcrypt cost >=12, JWT, Helmet, allowlisted CORS and auth rate limiting. Pin compatible dependency versions in the lockfile.
- Frontend: TanStack Router, TanStack Query, Axios through API hooks/shared client. Persona folders `platform/`, `agency/`, `customer/` may share code through `frontend/src/shared/` but must not import from each other. Enforce with ESLint; each persona exposes its router/providers through its own `index.ts`.
- Backend feature pattern: `<feature>.routes.js`, `<feature>.controller.js`, `<feature>.service.js`, `<feature>.validation.js` where applicable. Route middleware validates input before controller invocation. Prisma queries live in services; controllers stay thin. Use shared API response and error conventions.
- Tenant-owned records carry `agencyId`; every tenant-scoped service takes `agencyId` first and explicitly scopes database operations, including nested relations and writes. Never trust an arbitrary request body tenant ID.
- Separate PlatformUser, AgencyUser and Customer identities; separate login endpoints, JWT secrets and audiences. Agency protected routes use `agencyAuth` + `requireTenant`; platform routes use `platformAuth`; customer protected routes use `customerAuth` and verified tenant context. Public/auth entry routes are explicit exceptions.
- Customer email uniqueness is `(email, agencyId)`. Agency subdomain resolves branding/catalog; no marketplace or cross-agency discovery.
- Razorpay Direct uses agency-specific keys; no exposure of secret keys to browsers/logs. Payment provider abstraction supports future Route integration without implementing it now.
- R2 via S3-compatible SDK, presigned PUT after validating type/size. Public package images/logos; private documents only via authorized, expiring signed URLs. Quotation sharing must not expose sensitive PDFs through unrestricted public storage.
- Never log secrets/PII or return production stack traces. Validate POST/PUT/PATCH bodies; verify webhook signatures before processing.
- Developer foundation: pnpm workspaces; strict TypeScript; ESLint, Prettier, Husky/lint-staged and Commitlint; Pino/Pino HTTP; Zod validation; OpenAPI/Swagger UI in development only; Vitest/Supertest/React Testing Library/Playwright; local PostgreSQL via Docker Compose. See DEVELOPMENT_STANDARDS.md and TESTING_GUIDE.md.
- Git hooks must remain inactive until the owning repository is initialized. Never create a nested Git repository.

## 3. Execution map and progress register

Statuses reflect current repository evidence. The initial register was UNVERIFIED; update this table after inspecting the repository and after every slice.

| Slice | Scope                                | Depends on | Status           | Evidence / commit                                                                                                                                     |
| ----- | ------------------------------------ | ---------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | Infrastructure skeleton              | None       | READY FOR REVIEW | Implemented; development and test PostgreSQL databases verified on localhost port 5434; quality gate and browser smoke passed. See AGENT_HANDOVER.md. |
| 1     | Platform auth and agency creation    | 0          | UNVERIFIED       | —                                                                                                                                                     |
| 2     | Agency auth and invitations          | 1          | UNVERIFIED       | —                                                                                                                                                     |
| 3     | Customer scaffold and public catalog | 2          | UNVERIFIED       | —                                                                                                                                                     |
| 4     | Customer auth, booking and Razorpay  | 3          | UNVERIFIED       | —                                                                                                                                                     |
| 5     | Agency-side operational features     | 4          | UNVERIFIED       | —                                                                                                                                                     |
| 6     | Custom package requests              | 5          | UNVERIFIED       | —                                                                                                                                                     |

Allowed statuses: UNVERIFIED, NOT STARTED, IN PROGRESS, BLOCKED, READY FOR REVIEW, COMPLETE. COMPLETE requires the definition of done and recorded evidence; progression additionally requires user authorization.

## 4. Detailed slice-by-slice implementation

### Slice 0 — Infrastructure skeleton

**Goal:** Establish a runnable, validated development foundation without business features.

**Sequence**

- [x] 0.1 Inspect root workspace setup and create only the required monorepo files.
- [x] 0.2 Configure local PostgreSQL Compose setup, Prisma CLI, and separate development/test database configuration; add no business models or migrations.
- [x] 0.3 Implement `backend/src/config/env.js` with Zod and `config/db.js` with Prisma/PostgreSQL adapter.
- [x] 0.4 Implement `backend/src/app.js`, `server.js`, centralized error handling, security middleware, JSON handling, and health checks.
- [x] 0.5 Implement the frontend API client, query client, validated environment, and shared app bootstrap. Do not implement persona feature pages.
- [x] 0.6 Document environment variables, local startup, database, and workspace commands. Keep real secrets out of Git.
- [x] 0.7 Configure structured request-safe logging, request IDs, centralized errors, API envelopes, OpenAPI health docs, and graceful shutdown.
- [x] 0.8 Configure strict frontend TypeScript, Router/Query DevTools (development-only), error boundaries, theme, Axios errors, and persona import boundaries.
- [x] 0.9 Configure Prisma CLI, separate development/test databases, infrastructure tests, VS Code settings, code quality tools, and developer documentation.
- [x] 0.10 Run backend startup, health and readiness checks, frontend startup/build, lint, formatting, type checks, tests, and browser smoke checks; record actual results in `AGENT_HANDOVER.md`.

**Acceptance:** Clean local setup is reproducible; invalid required environment configuration fails clearly; health endpoints and development-only API docs work; frontend starts; database connectivity is verified; errors/logs are safe; tests and browser smoke pass; no business features exist as a result of this slice.

**Commit:** `chore: infrastructure skeleton`

### Slice 1 — Platform authentication and agency provisioning

**Goal:** Super Admin can log in and create/manage an agency.

**Sequence**

- [ ] 1.1 Add ONLY `PlatformUser`, `Agency`, `AgencyUser` and required enums to `backend/prisma/schema.prisma`. Create first business migration; implement `seed.js` to provision one super admin securely.
- [ ] 1.2 Implement `backend/src/modules/platform/auth/` and `middlewares/auth/platformAuth.js`; validate credentials, hash passwords, sign and verify platform JWT.
- [ ] 1.3 Implement `platform/agencies/`: create, list, detail and activate/suspend agency capabilities. Enforce slug uniqueness and input validation. Do not expose public agency registration.
- [ ] 1.4 Build `frontend/src/shared/components/auth/LoginForm.tsx`, platform router/providers, layout and `/platform/login` page.
- [ ] 1.5 Implement platform AgencyListPage, CreateAgencyPage and AgencyDetailPage using API hooks. Add basic platform dashboard within Wave One, using actual available agency data rather than fabricated metrics.
- [ ] 1.6 Test login, bad credentials, unauthorized requests, duplicate slug, creation, list/detail, and activation/suspension. Verify wrong audience tokens are rejected (fixtures if other identities are not yet implemented).

**Acceptance:** Super admin login → create agency → agency appears in list; protected endpoints reject unauthorized callers; database contains only approved models for this slice.

**Boundary:** Actual invitation token persistence and acceptance are Slice 2. Do not implement customer auth, packages or bookings.

**Commit:** `feat(platform): auth and agency provisioning`

### Slice 2 — Agency authentication and invite acceptance

**Goal:** A provisioned agency receives an invitation and its admin can securely enter the tenant workspace.

**Sequence**

- [ ] 2.1 Add `AgencyInvite` model and migration. Implement tenant-bound, expiring, single-use invitation handling; do not implement public agency signup.
- [ ] 2.2 Extend platform agency provisioning with invitation issuance and an email stub under `backend/src/modules/shared/email/`. Email provider remains TBD; do not claim actual delivery from a stub.
- [ ] 2.3 Implement `backend/src/modules/agency/auth/`, `agencyAuth.js`, `requireTenant.js`, `requireRole.js` and tenant resolution as needed; enforce agency status and role authorization.
- [ ] 2.4 Implement agency login and accept-invite pages, router/providers and `AgencyLayout.tsx`; reuse LoginForm.
- [ ] 2.5 Test expired/used/invalid invites, successful acceptance, login, suspended agency access, incorrect audience and cross-tenant access.

**Acceptance:** Create agency → issue invite → accept → log in as that agency's admin. Invite cannot be reused; unrelated tenants and persona tokens cannot access agency data.

**Boundary:** Staff management is completed within the agency operational slice unless explicitly authorized earlier. No catalog or booking implementation.

**Commit:** `feat(agency): auth and invite flow`

### Slice 3 — Customer scaffold and public catalog

**Goal:** Anonymous visitors see the correct agency's branded packages.

**Sequence**

- [ ] 3.1 Add `Customer`, `Package`, `PackageImage` models and migration. Customer identity is tenant-scoped; do not add login endpoints yet.
- [ ] 3.2 Implement public `backend/src/modules/customer/agencyContext/` and `catalog/`; resolve tenant from trusted request/subdomain context, return only publishable catalog fields.
- [ ] 3.3 Implement `shared/uploads/` with R2 client/helpers, presigned PUT validation and tenant-specific keys; authorization for upload issuance; public/private URL separation.
- [ ] 3.4 Implement customer router/providers, layout, branding context, PackageListPage and PackageDetailPage. Public access requires no login.
- [ ] 3.5 Seed test packages for two agencies to verify catalog before agency package management UI is delivered. Do not expose unrestricted write endpoints merely to populate test data.
- [ ] 3.6 Test `agencyA.localhost:5173` and `agencyB.localhost:5173` (or configured equivalent); unknown/inactive tenant, cross-tenant package ID, unpublished package and unauthorized upload scenarios.

**Acceptance:** Two tenants display distinct branding and packages; public pricing and details work; no cross-tenant leakage; R2 upload and URL authorization verified with configured test resources.

**Commit:** `feat(customer): public catalog and branding`

### Slice 4 — Customer auth, bookings and Razorpay

**Goal:** Customer can register/login, book a package, pay the full amount and see confirmed bookings.

**Sequence**

- [ ] 4.1 Implement tenant-scoped customer signup/login with `customerAuth.js`; validate email uniqueness within agency and distinct JWT audience.
- [ ] 4.2 Add `Booking`, `Passenger`, `Payment`, `PlatformCommission` models and migration. Support `amountPaid`/`amountDue` in schema while allowing only full payment in current UI/API. Establish explicit money precision and status transitions before implementing payment logic.
- [ ] 4.3 Implement booking creation and traveler validation in `customer/bookings/`; calculate authoritative price server-side; enforce ownership and tenant scope.
- [ ] 4.4 Implement `shared/razorpay/payment.provider.js`, `razorpay.client.js`, `razorpay.webhook.js` and customer payment module. Use DirectRazorpayProvider only; retrieve agency credentials securely. Create Razorpay order from server-calculated amount; return only checkout-safe fields.
- [ ] 4.5 Verify checkout response and webhook signatures; preserve raw webhook body where required; verify order/payment association, amount and payment state against trusted provider evidence. Handle retries and duplicate delivery idempotently; never confirm a booking from an unverified browser callback.
- [ ] 4.6 Implement `shared/commission/commission.service.js`: snapshot agency commission rate (1–3%), maintain one ledger record per booking and ensure duplicate events cannot duplicate commissions. Exact accrual/status timing requires explicit decision if not documented; no automatic collection.
- [ ] 4.7 Build customer signup/login, TravelerDetailsPage, CheckoutPage, MyBookingsPage and BookingDetailPage. Expose pending, failed and confirmed states without claiming success prematurely.
- [ ] 4.8 Connect booking confirmation email via approved provider if available; otherwise record external delivery blocker.
- [ ] 4.9 Test full test-mode flow, wrong audience, tenant/account mismatch, price tampering, failed payment, invalid webhook signature, duplicate and concurrent deliveries and exact-once commission ledger.

**Acceptance:** Browse → login → traveler details → Razorpay test payment → verified confirmed booking → My Bookings; one commission ledger row, no duplicate confirmation or cross-tenant access. Full payment only; agency receives funds directly under the approved model.

**Commit:** `feat(customer): booking and payment flow`

### Slice 5 — Agency-side operational spine

**Goal:** Agency staff manage daily travel operations within their own tenant. Deliver one feature end-to-end and verify it before moving to the next. The following sub-order preserves the approved CRM → itinerary → quotation → booking → payment → dashboard spine; staff and package management are included because Wave One explicitly requires them.

| Step | Backend module under `backend/src/modules/agency/` | Frontend feature under `frontend/src/agency/features/` | Deliverable and acceptance                                                                                                                                                                                                            |
| ---- | -------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5.1  | `staff/`                                           | `staff/`                                               | Admin manages permitted staff accounts/roles; staff cannot elevate privileges or act across tenants.                                                                                                                                  |
| 5.2  | `customers/`                                       | `customers/`                                           | Tenant-scoped CRM list/detail and supported customer updates; no cross-agency records.                                                                                                                                                |
| 5.3  | `packages/`                                        | `packages/`                                            | Create/edit packages, pricing, inclusions, images; publishable package appears only in correct catalog.                                                                                                                               |
| 5.4  | `itineraries/`                                     | `itineraries/`                                         | Add/edit/reorder day-wise itinerary; validate day sequence and tenant-owned relations.                                                                                                                                                |
| 5.5  | `quotations/`                                      | `quotations/`                                          | Build quotation from authorized customer/package/itinerary data; calculate totals server-side; generate PDF through `shared/pdf/quotation.pdf.js`, store in R2 and generate wa.me share link with appropriately protected PDF access. |
| 5.6  | `bookings/`                                        | `bookings/`                                            | View/manage permitted booking information; see self-service bookings; enforce allowed transitions.                                                                                                                                    |
| 5.7  | `payments/`                                        | `payments/`                                            | View verified payment state, amount paid/due and linked booking; do not create manual success overrides.                                                                                                                              |
| 5.8  | `dashboard/`                                       | `dashboard/`                                           | Real tenant-scoped counts and operational summaries from existing records; no fabricated analytics or deferred P&L.                                                                                                                   |

For each step:

- [ ] Inspect existing models and add only necessary schema deltas/migrations.
- [ ] Implement validation, permission checks, tenant-scoped service, controller and routes.
- [ ] Implement API hooks, pages/components and loading/error/empty states.
- [ ] Run unit/integration checks, cross-tenant negative tests, role tests and manual browser acceptance.
- [ ] Record evidence and stop at authorized feature boundary.

**Acceptance:** Staff can see a customer booking, build a day-wise itinerary, generate a quotation PDF and share it through a WhatsApp link; package management, CRM and dashboard operate with real tenant data. WhatsApp Business API is excluded.

**Commit per feature:** `feat(agency): <feature>` (e.g., `feat(agency): itineraries`).

### Slice 6 — Custom package request workflow

**Goal:** Authenticated customer submits a custom tour request; agency converts it into a quotation and customer pays using the established payment flow.

**Sequence**

- [ ] 6.1 Add `Enquiry` and necessary relations/migration. Define allowed enquiry/quotation lifecycle and linkages without inventing unapproved business rules.
- [ ] 6.2 Implement `customer/customRequests/` with login requirement and tenant ownership checks; create enquiry in the correct agency CRM.
- [ ] 6.3 Implement `agency/enquiries/` to list, review and manage permitted requests, build a quotation using Slice 5 services and associate it with the requesting customer.
- [ ] 6.4 Build customer CustomRequestPage and agency enquiry screens; expose authorized quotation and payment entry point. Reuse Slice 4 payment provider and booking logic rather than duplicating it.
- [ ] 6.5 Test anonymous request rejection, authenticated submission, agency visibility, quotation access, wrong-tenant/customer denial, verified payment and idempotent commission recording.

**Acceptance:** Customer submits request → correct agency sees enquiry → quotation generated → authorized customer pays → booking confirmed → commission recorded once. No duplicate payment engine or cross-agency discovery.

**Commit:** `feat: custom package request flow`

## 5. Deferred scope — DO NOT BUILD in Wave One

Subscriptions/plans/billing; premium listing; paid white-label deployment; automated commission collection and Razorpay Route; marketplace/cross-agency discovery; group booking/seat management; advance/partial payment UI; WhatsApp Business API; vendor management; GST invoicing; passport/visa UI; agent commissions; cancellation/refund workflow; P&L reports; notifications/reminders beyond confirmation email.

Hotel/cab/flight supplier booking integrations are not specified in the approved slice sequence; do not implement them without a scope decision. Itinerary text may describe travel arrangements without representing a live supplier booking.

## 6. Mandatory quality gate per slice

- [ ] All slice acceptance criteria satisfied with recorded evidence.
- [ ] Schema validates; required migration applies in development/test; no destructive reset of existing data without authorization.
- [ ] New and relevant regression tests pass, including wrong-role, wrong-audience and cross-tenant cases where applicable.
- [ ] Security checklist from PROJECT_DECISIONS.md applied; no secrets/PII in logs or repository.
- [ ] `.env.example` documents every new required variable; no actual credentials committed.
- [ ] Frontend type check/build and backend/frontend lint pass using repository scripts; if a script is missing, report it and establish the necessary check within authorized scope.
- [ ] Manual browser end-to-end acceptance performed; screenshots or reproducible observations recorded. Do not substitute curl alone.
- [ ] PROJECT_DECISIONS.md updated only for approved decision changes; DEVELOPMENT_ORDER.md progress updated.
- [ ] Conventional commit message prepared/used according to authorization; working tree changes reviewed for unrelated edits.
- [ ] No future-slice code or deferred features introduced.

**Pilot release gate (after Slice 6, not a new feature slice):** Run full regression across all three personas and at least two tenants, payment and PDF/R2 flows, environment setup, authorization and data isolation. Report outstanding defects and external-service dependencies. Do not deploy publicly or claim production readiness without approval.

## 7. Agent handover — required after every work session

Copy this template into the final implementation response and keep the progress register current. Evidence may be stored in a dedicated handover file if the user authorizes one.

```markdown
### Development handover

- Active slice / sub-step:
- Status (use progress register values):
- User-authorized scope:
- Completed work:
- Pending work within active slice:
- Files created (exact paths):
- Files modified (exact paths):
- Schema / migration changes:
- API endpoints / permissions added:
- Commands executed and actual results:
- Browser scenarios and actual results:
- Security / tenant isolation checks:
- Blockers / unverified items:
- Approved decisions changed (or None):
- Proposed commit message / actual commit hash if authorized:
- Next permitted step:
- Future slices untouched: Yes / No (explain)
- User approval required before progression: Yes
```

For a new agent session, first read PROJECT_DECISIONS.md, DEVELOPMENT_ORDER.md and the latest handover, then inspect actual repository state. Resolve discrepancies before implementation. Never restart completed work simply because conversation history is missing.

## 8. Decisions requiring verification before affected implementation

These are not changes to locked architecture. They are details not established in the supplied decisions:

- Email provider and invitation delivery configuration (Slice 2/4).
- Exact agency role permission matrix beyond minimum admin/staff roles (Slice 2/5).
- Money precision, rounding, commission accrual timing and booking/payment state definitions (Slice 4).
- Agency Razorpay credential storage and webhook routing configuration (Slice 4).
- Secure quotation PDF sharing lifetime and access policy (Slice 5).
- Quotation acceptance, validity, and custom-request lifecycle rules (Slice 6).

Raise each only when it blocks the active slice; do not reopen approved decisions or delay unrelated work. No repository, credentials, running application or test results were inspected when this roadmap was authored.

## 9. Starting instruction for the development agent

> Read PROJECT_DECISIONS.md and DEVELOPMENT_ORDER.md. Inspect the repository and identify the earliest incomplete slice with evidence. Report discrepancies and the exact files required. Implement only the slice I authorize, following its sequence and quality gate. Update the progress register and provide the handover. Do not start the next slice without my explicit approval.

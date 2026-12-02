# Travel Agency SaaS — Project Decisions & Scope

> A multi-tenant SaaS platform where the Super Admin (platform owner) sells
> the application to travel agencies. Each agency runs its own branded
> booking site. Customers book packages or request custom packages and pay
> via Razorpay.

---

## 1. Product Model

**Model B — Per-Agency White-Label (Shopify-for-travel model).**
Each agency gets its own branded site on a subdomain
(`<agency-slug>.yourdomain.com`). Customers see only that agency's
packages, branding, and contact. A marketplace (cross-agency catalog) is
explicitly **deferred** and not part of this build. The architecture keeps
a seam so a discovery layer could be added later without a rewrite.

### Three personas, three apps

| Persona                          | Who                       | Surface                                   |
| -------------------------------- | ------------------------- | ----------------------------------------- |
| **Platform Admin (Super Admin)** | Platform owner (us)       | `/platform/*`                             |
| **Agency Admin / Staff**         | Travel agency's own users | `/agency/*` on agency subdomain           |
| **Customer**                     | End traveler              | Public site + `/my/*` on agency subdomain |

---

## 2. Locked Decisions

| #   | Decision                | Choice                                                                                                        |
| --- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| 1   | Tenant model            | Per-agency white-label via subdomain                                                                          |
| 2   | Agency onboarding       | Super Admin creates agencies manually (invite-only email)                                                     |
| 3   | Customer accounts       | **Per-agency / tenant-scoped** (`Customer` has `agencyId`; unique on `(email, agencyId)`)                     |
| 4   | Public browsing         | Package browse + prices visible **without login**                                                             |
| 5   | Login required for      | Booking, payment, "My Bookings", custom-package requests                                                      |
| 6   | Custom package requests | Require signup + login first (tied to that agency only)                                                       |
| 7   | Payment                 | Razorpay — **full payment** for now; partial/advance deferred but schema supports it                          |
| 8   | Payment architecture    | **Option C Hybrid** — Direct Razorpay per agency now; Razorpay Route later. Commission ledger from day one.   |
| 9   | Super Admin commission  | **1–3% per booking**, tracked in ledger (automated split deferred until Route)                                |
| 10  | Billing / subscriptions | **Deferred** (future scope). No charging agencies yet.                                                        |
| 11  | WhatsApp sharing        | Generate PDF → staff clicks `wa.me` share link (no WhatsApp API)                                              |
| 12  | Bookings scope          | Individual + small family only. **Group bookings deferred.**                                                  |
| 13  | Login pages             | **Three separate pages** (`/platform/login`, `/agency/login`, `/login`), **one shared `LoginForm` component** |
| 14  | Storage                 | **Cloudflare R2**                                                                                             |
| 15  | Routing (frontend)      | **TanStack Router** (typed routes)                                                                            |
| 16  | Data fetching           | **TanStack Query**                                                                                            |
| 17  | Launch status           | **Not public launch** — private / pilot build                                                                 |

---

## 3. Tech Stack

| Layer             | Decision                                                                                 |
| ----------------- | ---------------------------------------------------------------------------------------- |
| Backend           | Express (JavaScript), Prisma (latest), PostgreSQL                                        |
| Frontend          | React + TypeScript, Vite                                                                 |
| Routing           | TanStack Router                                                                          |
| Data fetching     | TanStack Query                                                                           |
| Auth              | JWT with **separate audiences** (platform / agency / customer), bcrypt                   |
| Validation        | Zod (backend request validation + shared schemas)                                        |
| Payments          | Razorpay (Direct provider first; Route provider abstraction ready)                       |
| Storage           | Cloudflare R2 via `@aws-sdk/client-s3` (S3-compatible, `region: "auto"`)                 |
| Uploads           | Presigned PUT URLs (browser → R2 directly); backend validates size + MIME before signing |
| PDF               | Server-side generation (`pdfkit`), uploaded to R2                                        |
| WhatsApp          | `wa.me` share link with public PDF URL                                                   |
| Email             | Basic SMTP (invites, booking confirmations) — provider TBD                               |
| Tenant resolution | Subdomain-based                                                                          |

---

## 4. Non-Negotiable Architecture Rules

1. **Tenant isolation.** Every tenant-owned table has `agencyId`. Every
   agency-scoped service function takes `agencyId` as an explicit
   argument. No "implicit magic" scoping — explicit is auditable.
2. **Three separate auth identities.** `PlatformUser`, `AgencyUser`,
   `Customer` live in different tables, log in at different endpoints,
   and carry different JWT audiences. A token for one persona must never
   be accepted by another persona's routes.
3. **Three frontend apps as sibling folders** (`platform/`, `agency/`,
   `customer/`) that only import from `shared/`, never from each other.
   Enforced with ESLint `no-restricted-imports`. This keeps the future
   split (white-label deployment, separate domains) a mechanical
   change, not a rewrite.
4. **Module pattern (backend):** each feature is
   `routes → controller → service → validation`. Prisma queries live
   only in services.
5. **Public vs. private files in R2.**
   - `getPublicUrl(key)` — package images, agency logos.
   - `getPrivateSignedUrl(key, expiresIn)` — passports, visas,
     customer documents.
     Private files are **never** publicly accessible.
6. **Payment provider abstraction.** `payment.provider.js` exposes a
   common interface with two implementations:
   - `DirectRazorpayProvider` — agency's own Razorpay keys, full amount
     to agency, commission recorded in ledger.
   - `RouteRazorpayProvider` — platform Razorpay account, split transfer
     via Route, commission auto-collected.
     Start with Direct. Swap to Route when eligible.

---

## 5. Wave-One Scope (Build Now)

### Platform Admin

- Super Admin login
- Agencies list
- Create agency
- Invite agency admin (email invite with set-password link)
- Activate / suspend agency
- Basic platform dashboard

### Agency Admin

- Invite-accept + login
- Staff management (admin + staff roles minimum)
- Customers / CRM
- Packages (create/edit with pricing, inclusions, images)
- Day-wise itinerary builder
- Quotation generator (PDF + WhatsApp share)
- Bookings (view/manage, including customer-self-service bookings)
- Payment status view (Razorpay payments reflected)
- Agency dashboard

### Customer App

- Public: browse packages, view detail + price (no login)
- Signup / login (tenant-scoped)
- Book package → traveler/passenger details → pay via Razorpay
  (full payment) → confirmation + itinerary
- Custom package request (login required) → creates enquiry → agency
  quotes → customer pays → booking confirmed
- My Bookings + booking detail

### Cross-cutting (Wave One)

- Razorpay integration (order create, webhook verify) — Direct provider
- Commission ledger recording on every booking
- PDF generation + upload to R2 + public share URL
- Email: agency invites + booking confirmations
- Cloudflare R2 uploads (presigned PUT) + public/private URL helpers
- Subdomain tenant resolution (frontend + backend)

---

## 6. Deferred (Future Scope — Design For, Don't Build)

- Subscriptions, plans, billing
- Commission **collection automation** (Razorpay Route split)
- Premium listing
- Paid white-label deployments (custom domains, baked builds)
- Group bookings / seat management
- WhatsApp Business API (automated sending)
- Partial / advance payments (schema supports it; UI/flow deferred)
- Vendor / supplier management
- GST invoicing
- Passport / visa / document management UI (storage supports it; UI deferred)
- Agent commission module
- Cancellation / refund workflow
- Revenue & P&L reports
- Booking notifications & reminders (beyond confirmation email)
- Marketplace / cross-agency discovery

---

## 7. Folder Structure

Root is a monorepo: `backend/`, `frontend/`, optional `shared/`.

Backend is feature-modular:
`backend/src/modules/{platform, agency, customer, shared}/<feature>/{routes,controller,service,validation}`.

Frontend is app-segregated:
`frontend/src/{shared, platform, agency, customer}/`.
Each app exports only its `index.ts` barrel to the root `App.tsx`.

travel-agency-saas/
├── PROJECT_DECISIONS.md
├── package.json
├── pnpm-workspace.yaml
├── .gitignore
├── .env.example
├── README.md
│
├── backend/
│ ├── package.json
│ ├── .env
│ ├── prisma/
│ │ ├── schema.prisma
│ │ ├── migrations/
│ │ └── seed.js
│ ├── src/
│ │ ├── config/
│ │ │ ├── db.js
│ │ │ ├── env.js
│ │ │ └── constants.js
│ │ ├── middlewares/
│ │ │ ├── auth/
│ │ │ │ ├── platformAuth.js
│ │ │ │ ├── agencyAuth.js
│ │ │ │ └── customerAuth.js
│ │ │ ├── requireRole.js
│ │ │ ├── requireTenant.js
│ │ │ ├── validate.js
│ │ │ ├── tenantResolver.js
│ │ │ ├── errorHandler.js
│ │ │ └── rateLimiter.js
│ │ ├── modules/
│ │ │ ├── platform/
│ │ │ │ ├── auth/
│ │ │ │ │ ├── auth.routes.js
│ │ │ │ │ ├── auth.controller.js
│ │ │ │ │ ├── auth.service.js
│ │ │ │ │ └── auth.validation.js
│ │ │ │ ├── agencies/
│ │ │ │ │ ├── agency.routes.js
│ │ │ │ │ ├── agency.controller.js
│ │ │ │ │ ├── agency.service.js
│ │ │ │ │ └── agency.validation.js
│ │ │ │ └── dashboard/
│ │ │ │ ├── dashboard.routes.js
│ │ │ │ ├── dashboard.controller.js
│ │ │ │ └── dashboard.service.js
│ │ │ ├── agency/
│ │ │ │ ├── auth/
│ │ │ │ │ ├── auth.routes.js
│ │ │ │ │ ├── auth.controller.js
│ │ │ │ │ ├── auth.service.js
│ │ │ │ │ └── auth.validation.js
│ │ │ │ ├── staff/
│ │ │ │ │ ├── staff.routes.js
│ │ │ │ │ ├── staff.controller.js
│ │ │ │ │ ├── staff.service.js
│ │ │ │ │ └── staff.validation.js
│ │ │ │ ├── customers/
│ │ │ │ │ ├── customer.routes.js
│ │ │ │ │ ├── customer.controller.js
│ │ │ │ │ ├── customer.service.js
│ │ │ │ │ └── customer.validation.js
│ │ │ │ ├── packages/
│ │ │ │ │ ├── package.routes.js
│ │ │ │ │ ├── package.controller.js
│ │ │ │ │ ├── package.service.js
│ │ │ │ │ └── package.validation.js
│ │ │ │ ├── itineraries/
│ │ │ │ │ ├── itinerary.routes.js
│ │ │ │ │ ├── itinerary.controller.js
│ │ │ │ │ ├── itinerary.service.js
│ │ │ │ │ └── itinerary.validation.js
│ │ │ │ ├── quotations/
│ │ │ │ │ ├── quotation.routes.js
│ │ │ │ │ ├── quotation.controller.js
│ │ │ │ │ ├── quotation.service.js
│ │ │ │ │ └── quotation.validation.js
│ │ │ │ ├── bookings/
│ │ │ │ │ ├── booking.routes.js
│ │ │ │ │ ├── booking.controller.js
│ │ │ │ │ ├── booking.service.js
│ │ │ │ │ └── booking.validation.js
│ │ │ │ ├── payments/
│ │ │ │ │ ├── payment.routes.js
│ │ │ │ │ ├── payment.controller.js
│ │ │ │ │ ├── payment.service.js
│ │ │ │ │ └── payment.validation.js
│ │ │ │ ├── enquiries/
│ │ │ │ │ ├── enquiry.routes.js
│ │ │ │ │ ├── enquiry.controller.js
│ │ │ │ │ ├── enquiry.service.js
│ │ │ │ │ └── enquiry.validation.js
│ │ │ │ └── dashboard/
│ │ │ │ ├── dashboard.routes.js
│ │ │ │ ├── dashboard.controller.js
│ │ │ │ └── dashboard.service.js
│ │ │ ├── customer/
│ │ │ │ ├── auth/
│ │ │ │ │ ├── auth.routes.js
│ │ │ │ │ ├── auth.controller.js
│ │ │ │ │ ├── auth.service.js
│ │ │ │ │ └── auth.validation.js
│ │ │ │ ├── agencyContext/
│ │ │ │ │ ├── context.routes.js
│ │ │ │ │ ├── context.controller.js
│ │ │ │ │ └── context.service.js
│ │ │ │ ├── catalog/
│ │ │ │ │ ├── catalog.routes.js
│ │ │ │ │ ├── catalog.controller.js
│ │ │ │ │ └── catalog.service.js
│ │ │ │ ├── bookings/
│ │ │ │ │ ├── booking.routes.js
│ │ │ │ │ ├── booking.controller.js
│ │ │ │ │ ├── booking.service.js
│ │ │ │ │ └── booking.validation.js
│ │ │ │ ├── customRequests/
│ │ │ │ │ ├── request.routes.js
│ │ │ │ │ ├── request.controller.js
│ │ │ │ │ ├── request.service.js
│ │ │ │ │ └── request.validation.js
│ │ │ │ └── payments/
│ │ │ │ ├── payment.routes.js
│ │ │ │ ├── payment.controller.js
│ │ │ │ └── payment.service.js
│ │ │ └── shared/
│ │ │ ├── razorpay/
│ │ │ │ ├── razorpay.client.js
│ │ │ │ ├── razorpay.webhook.js
│ │ │ │ └── payment.provider.js
│ │ │ ├── pdf/
│ │ │ │ ├── quotation.pdf.js
│ │ │ │ └── invoice.pdf.js
│ │ │ ├── email/
│ │ │ │ ├── mailer.js
│ │ │ │ └── templates/
│ │ │ │ ├── agencyInvite.js
│ │ │ │ └── bookingConfirm.js
│ │ │ ├── uploads/
│ │ │ │ ├── upload.routes.js
│ │ │ │ ├── upload.controller.js
│ │ │ │ └── upload.service.js
│ │ │ └── commission/
│ │ │ └── commission.service.js
│ │ ├── utils/
│ │ │ ├── jwt.js
│ │ │ ├── password.js
│ │ │ ├── slug.js
│ │ │ ├── asyncHandler.js
│ │ │ └── apiResponse.js
│ │ ├── app.js
│ │ ├── routes.js
│ │ └── server.js
│ └── tests/
│
├── frontend/
│ ├── package.json
│ ├── vite.config.ts
│ ├── tsconfig.json
│ ├── index.html
│ ├── .env
│ └── src/
│ ├── main.tsx
│ ├── App.tsx
│ ├── shared/
│ │ ├── api/
│ │ │ ├── client.ts
│ │ │ └── endpoints.ts
│ │ ├── components/
│ │ │ ├── ui/
│ │ │ └── auth/
│ │ │ └── LoginForm.tsx
│ │ ├── hooks/
│ │ │ ├── useDebounce.ts
│ │ │ └── usePagination.ts
│ │ ├── lib/
│ │ │ ├── queryClient.ts
│ │ │ ├── formatters.ts
│ │ │ └── validators.ts
│ │ ├── types/
│ │ │ ├── agency.ts
│ │ │ ├── package.ts
│ │ │ ├── booking.ts
│ │ │ └── payment.ts
│ │ └── config/
│ │ └── env.ts
│ │
│ ├── platform/
│ │ ├── index.ts
│ │ ├── app/
│ │ │ ├── router.tsx
│ │ │ └── providers.tsx
│ │ ├── layouts/
│ │ │ └── PlatformLayout.tsx
│ │ └── features/
│ │ ├── auth/
│ │ │ ├── LoginPage.tsx
│ │ │ └── api/
│ │ ├── agencies/
│ │ │ ├── api/
│ │ │ ├── components/
│ │ │ └── pages/
│ │ │ ├── AgencyListPage.tsx
│ │ │ ├── CreateAgencyPage.tsx
│ │ │ └── AgencyDetailPage.tsx
│ │ └── dashboard/
│ │ ├── api/
│ │ └── pages/
│ │ └── PlatformDashboardPage.tsx
│ │
│ ├── agency/
│ │ ├── index.ts
│ │ ├── app/
│ │ │ ├── router.tsx
│ │ │ └── providers.tsx
│ │ ├── layouts/
│ │ │ └── AgencyLayout.tsx
│ │ └── features/
│ │ ├── auth/
│ │ │ ├── LoginPage.tsx
│ │ │ ├── AcceptInvitePage.tsx
│ │ │ └── api/
│ │ ├── dashboard/
│ │ │ ├── api/
│ │ │ └── pages/
│ │ ├── staff/
│ │ │ ├── api/
│ │ │ ├── components/
│ │ │ └── pages/
│ │ ├── customers/
│ │ │ ├── api/
│ │ │ ├── components/
│ │ │ └── pages/
│ │ ├── packages/
│ │ │ ├── api/
│ │ │ ├── components/
│ │ │ └── pages/
│ │ ├── itineraries/
│ │ │ ├── api/
│ │ │ ├── components/
│ │ │ └── pages/
│ │ ├── quotations/
│ │ │ ├── api/
│ │ │ ├── components/
│ │ │ └── pages/
│ │ ├── bookings/
│ │ │ ├── api/
│ │ │ ├── components/
│ │ │ └── pages/
│ │ ├── payments/
│ │ │ ├── api/
│ │ │ └── pages/
│ │ └── enquiries/
│ │ ├── api/
│ │ ├── components/
│ │ └── pages/
│ │
│ └── customer/
│ ├── index.ts
│ ├── app/
│ │ ├── router.tsx
│ │ └── providers.tsx
│ ├── layouts/
│ │ └── CustomerLayout.tsx
│ └── features/
│ ├── agencyContext/
│ │ ├── api/
│ │ └── components/
│ ├── auth/
│ │ ├── LoginPage.tsx
│ │ ├── SignupPage.tsx
│ │ └── api/
│ ├── catalog/
│ │ ├── api/
│ │ ├── components/
│ │ └── pages/
│ │ ├── PackageListPage.tsx
│ │ └── PackageDetailPage.tsx
│ ├── booking/
│ │ ├── api/
│ │ ├── components/
│ │ └── pages/
│ │ ├── TravelerDetailsPage.tsx
│ │ └── CheckoutPage.tsx
│ ├── customRequests/
│ │ ├── api/
│ │ ├── components/
│ │ └── pages/
│ │ └── CustomRequestPage.tsx
│ └── myBookings/
│ ├── api/
│ ├── components/
│ └── pages/
│ ├── MyBookingsPage.tsx
│ └── BookingDetailPage.tsx
│
└── shared/
└── types/
└── index.ts

---

## 8. Open Items (To Decide Before the Relevant Module)

| Item                                                        | Needed before             |
| ----------------------------------------------------------- | ------------------------- |
| Email provider (SMTP / Resend / Postmark)                   | Email module (Wave One)   |
| Customer auth method (email+password vs. OTP)               | Customer auth module      |
| R2 bucket CORS policy + allowed origins                     | Uploads module            |
| Razorpay Direct: per-agency key storage encryption approach | Payments module           |
| Custom domain mapping strategy (future white-label)         | Not now — noted for later |

---

## 9. Core Customer Flows

**Path A — Catalog booking:**
Browse (no login) → package detail → login/signup → traveler details
→ Razorpay (full payment) → booking confirmed → itinerary available.

**Path B — Custom package:**
Login/signup → submit custom request → enquiry created in agency CRM
→ agency builds itinerary + quotation → PDF + WhatsApp link shared
→ customer opens link, logs in, pays via Razorpay → booking confirmed.

Both paths converge on the same `Booking` + `Payment` + `Itinerary`
state. The data model is designed around this shared state, not around
the two paths.

---

## 10. Commission Model

- Super Admin commission: **1–3% per booking** (rate stored per agency,
  so early adopters can get 1%, later ones 3%).
- Wave One: commission is **calculated and recorded** in a
  `PlatformCommission` ledger on every booking.
- Future: when Razorpay Route eligibility is met, switch provider to
  `RouteRazorpayProvider` and commission is auto-split at payment time.
- The rest of the application is agnostic to which provider is active.

## 11. Slice 0 Developer Tooling

The approved development foundation uses pnpm workspaces and the existing
`backend/` Express JavaScript and `frontend/` React TypeScript/Vite structure.
Use stable dependency versions recorded in `pnpm-lock.yaml`; preserve the
reference template's Tailwind CSS v4 rather than downgrading it.

- Backend: Pino and Pino HTTP with Pino Pretty locally; UUID request
  correlation; Zod validation; centralized errors and response envelopes;
  OpenAPI 3/Swagger UI in development only; Node watch mode and graceful
  shutdown.
- Frontend: strict TypeScript, TanStack Query/Router development tools in
  development only, React and route error boundaries, shared Axios errors,
  ESLint persona import boundaries, and the Sunshine Yellow light/dark theme.
- Data: Prisma CLI with local Docker PostgreSQL; distinct
  `travel_agency_dev` and `travel_agency_test` databases. Never reset a
  database automatically. Slice 0 adds no business schema or migration.
- Quality: ESLint, Prettier, EditorConfig, Husky, lint-staged, Commitlint,
  Vitest, Supertest, React Testing Library, Playwright, and an explicit
  `pnpm check` quality gate. Git hooks stay inactive until the owning
  repository is initialized.
- Documentation and executable commands are maintained in `BUILD_GUIDE.md`,
  `DEVELOPMENT_STANDARDS.md`, `DEBUGGING_GUIDE.md`, `TESTING_GUIDE.md`, and
  `AGENTS.md`.

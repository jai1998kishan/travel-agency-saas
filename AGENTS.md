# Agent instructions

Before changing code, read `PROJECT_DECISIONS.md`,
`DEVELOPMENT_ORDER.md`, and the latest `AGENT_HANDOVER.md`, then inspect the
actual workspace. These are instructions for carrying out the approved
project—not authorization to advance a slice.

- Work only on the earliest incomplete slice explicitly authorized by the
  user. This session is limited to Slice 0.
- Keep the folder structure and three-persona import boundary. Do not modify
  the separate `shadcn-admin-main` reference.
- Do not add authentication, agency provisioning, bookings, payments, business
  models, business migrations, or placeholder business APIs.
- Follow `DEVELOPMENT_STANDARDS.md`; use existing helpers and update related
  documentation when behavior changes.
- Run the smallest relevant test during implementation and record exact
  commands and outcomes in `AGENT_HANDOVER.md`. Never claim an unexecuted check
  passed.
- Never reset a database. Keep integration tests isolated to the dedicated
  test database.
- Do not initialize a repository, commit, push, or install editor extensions
  without authorization.
- Stop at the authorized slice boundary and wait for review before advancing.

For debugging workflow, see `DEBUGGING_GUIDE.md`; for test commands and
coverage expectations, see `TESTING_GUIDE.md`.

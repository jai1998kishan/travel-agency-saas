# Debugging guide

## API startup and logs

Copy `.env.example` to `.env`, start PostgreSQL with `pnpm db:up`, and start the
API with `pnpm dev:backend`. Local development logs are human-readable Pino
Pretty output; production logs are structured JSON.

Every response carries `X-Request-ID`. The same UUID is present in the JSON
response envelope and request log. A valid UUID received in `X-Request-ID` is
propagated; other incoming values are replaced. Use the ID to correlate an
error without logging request content.

The request logger intentionally records only request ID, method, matched
route template (or `<unmatched>`), response status, and timing. Raw paths,
query strings, bodies, headers, credentials, private document URLs, and
customer information are not logged. Do not add them to future log calls.

## Health and API documentation

- `GET http://localhost:3000/api/health` checks API liveness.
- `GET http://localhost:3000/api/health/ready` checks PostgreSQL readiness.
- `http://localhost:3000/api-docs` is available only in development.

Errors use `{ success: false, error: { code, message }, requestId }`. Production
responses never include an internal stack trace. Use the request ID and
centralized error code when reporting a failure.

## VS Code debugging

Use the **Backend: watch + inspect** launch configuration or run
`pnpm dev:debug:backend`. The Node inspector binds to `127.0.0.1:9229`; Node
watch mode restarts the backend after source changes. The root
`pnpm dev:debug` command starts both development servers with debugging enabled.

Recommended editor extensions are listed in `.vscode/extensions.json`; they
are recommendations only and are not installed automatically.

## Database troubleshooting

`pnpm db:up` requires Docker Desktop's Linux engine. Check that the container
is healthy before starting the API. Readiness failures return HTTP 503 with
`DATABASE_UNAVAILABLE`; liveness remains available while PostgreSQL is down.
`pnpm db:down` stops, but does not remove, the database container or volume.

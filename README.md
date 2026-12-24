# Know the Bible API

Express, TypeScript and Prisma 7 with PostgreSQL. This first release owns accounts, sessions, nicknames and language preferences. Learning decks, progress, friends and guest migration remain outside this release. The API does not import demo users or XP.

## Run locally

Use Node 24, npm and a running PostgreSQL database. On a new checkout, create an empty database and run the following in PowerShell. Skip the copy if you already have a local .env.

```powershell
npm ci
Copy-Item .env.example .env
# Set DATABASE_URL in .env to your PostgreSQL connection URL.
npm run prisma:generate
npm run prisma:migrate:deploy
npm run dev
```

The example uses port 5000. Check the database connection with `GET /healthz`. For a compiled server, run `npm run build` then `npm start`. For web clients set CORS_ORIGINS to a comma-separated list of exact origins. Native clients can send requests directly. Use HTTPS outside local development.

## Logging

Set `LOG_LEVEL` to `trace`, `debug`, `http`, `info` (default), `warn`, `error`, `fatal` or `silent`. Each level includes more severe events. Use `http` to include successful requests. Client errors log at `warn` and server errors at `error`.

Each line is JSON. Errors and fatal events go to stderr and other levels go to stdout. Use the response's `X-Request-Id` to find related events by `requestId`. HTTP logs use the matched route template and omit raw URLs, headers and bodies. Email logs record the provider and outcome without recipient addresses or message content.

## Email configuration

Set `EMAIL_PROVIDER` and `EMAIL_FROM` in `.env`, then restart the API. Use a sender authorized by the selected provider. The example points to a local SMTP server that must be running to receive messages.

| Provider | Settings                                                                                                  |
| -------- | --------------------------------------------------------------------------------------------------------- |
| SMTP     | SMTP_HOST, SMTP_PORT, SMTP_SECURE, and both SMTP_USERNAME and SMTP_PASSWORD if authentication is required |
| BREVO    | BREVO_API_KEY                                                                                             |
| RESEND   | RESEND_API_KEY                                                                                            |

The aliases EMAIL_SERVICE and SMTP_FROM are accepted when the primary settings are absent. The API validates configuration at startup. Verification emails use the account locale. Codes expire in 15 minutes, allow five attempts and have a 60-second resend cooldown by default. See .env.example for the three EMAIL_VERIFICATION settings.

## Mobile authentication

All routes below use `/api/v1/auth`. Send JSON and use `Authorization: Bearer <access_token>` for the protected routes.

| Method | Path                        | Input                                        |
| ------ | --------------------------- | -------------------------------------------- |
| POST   | /register                   | email, password, nickname, optional locale   |
| POST   | /email-verification/confirm | email, code as a six-digit string            |
| POST   | /email-verification/resend  | email                                        |
| POST   | /login                      | email, password                              |
| POST   | /google                     | id_token, optional locale for new users      |
| GET    | /me                         | Bearer token                                 |
| PATCH  | /me                         | Bearer token and nickname or locale, or both |
| POST   | /refresh                    | refresh_token                                |
| POST   | /logout                     | Bearer token for the current session         |

Use a password of at least 10 characters and at most 72 UTF-8 bytes. Nicknames are trimmed and limited to 60 characters. Locale accepts `en` (default) or `pt-BR`.

1. POST /register creates a pending account and sends a code. A 201 response contains `data.email` and `data.verification_required`. No session is issued.
2. POST /email-verification/confirm with the email and code. A 200 response confirms the address. Codes are single-use. A replacement invalidates the previous code.
3. POST /login with the original credentials to obtain a session. A correct password on an unverified account triggers delivery if the cooldown has elapsed and returns 403 EMAIL_VERIFICATION_REQUIRED.
4. Use POST /email-verification/resend to request another code. If delivery fails, the account remains pending and the client can retry delivery after a 503 EMAIL_DELIVERY_FAILED response.

Successful responses include `success: true`, a human-readable `message` and optional `data`. Registration and first-time Google sign-in return 201. Returning sign-ins return 200. For successful sign-ins, read the profile from `data.user` and the session fields from `data.access_token`, `data.refresh_token`, `data.token_type`, `data.expires_in` and `data.refresh_expires_in`. Refresh returns the session fields under `data`. GET and PATCH /me return the profile under `data`. Logout returns 200 with `{"success":true,"message":"Session ended"}`.

Keep tokens in secure device storage. Access expires after 15 minutes. Refresh within 30 days to receive a new pair and both lifetimes in seconds. Serialize refresh requests and replace both stored tokens together. Rotation invalidates the old pair immediately. Logout revokes only the supplied session. Clear both tokens on logout.

### Google

Configure Google Sign-In in the frontend and set GOOGLE_CLIENT_ID in .env to the expected OAuth client ID. Restart the API after changes. Send the Google ID token as `{"id_token":"<ID token>"}`. No Google client secret is needed for this exchange.

The backend uses Google's library to verify the token and requires a verified email. Verified Google users receive a session without a separate verification email. Returning users are identified by Google's subject identifier. An existing email with a different sign-in identity returns 409 to prevent automatic account linking. Sign in with the original method. With no client IDs configured, Google returns 503 and password sign-in remains available.

Errors include a stable code and a message, for example `{"success":false,"code":"INVALID_SESSION","message":"Invalid or expired session"}`. Validation failures can include an `errors` array. Expect 400 for invalid input, 401 for rejected credentials or tokens, 409 for account conflicts and 429 for rate limits.

## Administrator access

All existing accounts and new registrations default to `USER`. Sign-in and profile responses include `role`. Registration, Google sign-in and profile edits reject client-supplied roles.

Use a bearer access token for both admin endpoints. The API checks the current database role on each request, so a role change takes effect on existing sessions.

| Method | Path | Result |
| --- | --- | --- |
| GET | /api/v1/admin/access | Returns the authenticated administrator's ID |
| PATCH | /api/v1/admin/users/:userId/role | Sets another user's role and returns their ID and role |

Send `{"role":"ADMIN"}` to promote or `{"role":"USER"}` to demote. Use the target account's UUID. Self-directed changes and non-admin requests return 403. Invalid sessions return 401. Invalid IDs and roles return 400, and a missing user returns 404.

On a fresh deployment, a trusted database operator must provision the first administrator using a verified account. There is no first-user exception or public bootstrap endpoint. All subsequent role changes go through the admin endpoint.

## Code formatting

Run `npm run format` to apply the rules in `.prettierrc.json` or `npm run format:check` to check without writing files. The full `npm run check` starts with the formatting check. See `.prettierignore` for exclusions.

## Verification

Run `npm run check` to generate Prisma Client, compile, type-check and run the HTTP integration tests. Tests use TEST_DATABASE_URL if provided, otherwise DATABASE_URL. Use a migrated development or test database only. Tests create randomly named accounts and remove them afterward. Delivery tests intercept the provider clients without sending email. Google tests use a local signing key in place of Google's public certificate service and exercise the real verifier without a network request.

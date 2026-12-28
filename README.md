# Karza Mukt Solution

The project runs as a full Next.js App Router application. API endpoints are implemented with Next Route Handlers, MongoDB uses cached Mongoose models, authentication uses signed HTTP-only cookies, and the UI includes a shadcn/ui component foundation.

## Local development

From the repository root, run `npm install` once on a fresh checkout, then `npm run dev`. Visit http://127.0.0.1:3000 or http://127.0.0.1:3000/login. The API listens on http://127.0.0.1:3000/api/health. Run `npm run build` for a production build.

For local development, use the single root process:

    npm run dev

Optional local settings are in `.env.local`. Keep credentials there only. The default MongoDB database is `karza_mern` on localhost.

For a fresh database, temporarily set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local`, run `npm run init-admin`, then remove both values. Existing admins are preserved. Set `CUSTOMER_LOGIN=true` to enable customer accounts, login (`/customer/login`), and registration (`/customer/register`). Configure `SMTP_URL`, `MAIL_FROM` and `CONTACT_RECEIVER` for email delivery and password recovery.

## Deploy

Build and run the single Next.js application:

    npm ci
    npm run build
    npm start

Configure these variables on the Next.js host.

- NODE_ENV=production, APP_URL set to the exact public HTTPS site origin, and a long random SESSION_SECRET.
- MONGO_URI including the database name. Keep this value private.
- PORT from the host if the platform requires a custom port.
- `SESSION_SECRET` signs the HTTP-only session cookie used by the Next.js route handlers.
- Mount persistent storage at `uploads/`. Back up this directory and MongoDB together.

Verify /api/health through the public domain, refresh /services, and check login and downloads.

## Tests

Run `npm test` at the root. This runs the Next.js production build.

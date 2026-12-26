# Karza Mukt Solution

The React client and Express API are independent Node 26 packages with separate lockfiles. The root package provides convenience commands.

## Local development

From the repository root, run `npm run setup` once on a fresh checkout, then `npm run dev`. Visit http://127.0.0.1:5173 or http://127.0.0.1:5173/login. The API listens on http://127.0.0.1:5000/api/health. Run `npm run build` after editing client/src and refresh the browser. Restart the root process after server changes.

To run separately, use two terminals after setup.

    cd server
    npm run dev

    cd client
    npm run dev

The client preview server forwards /api requests to API_TARGET. Optional local settings are in client/.env.example and server/.env.example. Keep credentials in server/.env only. The default MongoDB database is karza_mern on localhost.

For a fresh database, temporarily set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env, run `npm run init-admin` from the root, then remove both values. Existing admins are preserved. Set CUSTOMER_LOGIN=true to enable existing customer accounts. Configure SMTP_URL, MAIL_FROM and CONTACT_RECEIVER for email delivery and password recovery.

## Deploy the two packages

| Setting | React site | Express API |
|---|---|---|
| Project root | client | server |
| Install | npm ci | npm ci --omit=dev |
| Build | npm run build | None |
| Publish or start | Publish public/ | npm start |
| Health check | / | /api/health |

Publish only the contents of client/public after building. The site needs a host with reverse proxy support. Route /api/* to the Node service, preserving the full path, method, cookies, Origin, request body and Set-Cookie response. Serve existing assets directly and rewrite other requests to /index.html for page refreshes. The client reads title and description from the API after loading. API_TARGET only configures local preview.

Example Nginx locations inside the HTTPS site, with the API running on the same machine and the document root set to the published files:

    location /api/ {
        client_max_body_size 20m;
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $remote_addr;
    }
    location / {
        try_files $uri /index.html;
    }

Configure these variables on the API host.

- NODE_ENV=production, APP_URL set to the exact public HTTPS site origin, and a long random SESSION_SECRET.
- MONGO_URI including the database name. Keep this value private.
- PORT from the host and HOST=0.0.0.0 if the platform requires a network listener.
- TRUST_PROXY_HOPS=1 for the single trusted proxy above. Match the actual network topology and prevent direct access that bypasses the proxy. Secure session cookies require Express to see the original HTTPS scheme.
- Mount persistent storage at server/uploads (uploads relative to the API working directory). Back up this directory and MongoDB together.

Verify /api/health through the public domain, refresh /services, and check login and downloads.

## Tests

Run `npm test` at the root with local Chrome and MongoDB available. The suite builds the client, runs the preview and API on ports 3139 and 3140, and uses a temporary local database.

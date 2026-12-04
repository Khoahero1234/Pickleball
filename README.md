# PickleballProject

Lab 02 M1 implements US-01. Organizers can list, view, create, edit, and delete play sessions on one page, with changes saved to SQLite. The local demo runs without login. Every local user can manage every session.

## Local setup

Install Node.js 24 and npm 11. From the root of a fresh clone, run these PowerShell commands. The copy step creates your local `.env` if it is missing.

```powershell
npm ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
npm run db:setup
```

`npm run db:setup` applies the checked-in Prisma migration and generates Prisma Client. The example database URL creates `server/prisma/dev.db`. A `DATABASE_URL` set in the process environment takes precedence over the value in `.env`.

Run each development command in its own terminal from the repository root.

```powershell
# Terminal 1
npm run dev -w server

# Terminal 2
npm run dev -w client
```

Open http://127.0.0.1:5173. Vite proxies `/api` to Express at `http://127.0.0.1:3000`, where the REST resource is available at `/api/play-sessions`.

## Automated tests

Use Node.js 24 and npm 11. From a fresh clone on Windows, run these commands at the repository root.

```powershell
npm ci
npm test
npx playwright install chromium
npm run test:e2e
```

On Linux CI, run the same suites with Playwright's browser dependencies installed.

```sh
npm ci
npm test
npx playwright install --with-deps chromium
npm run test:e2e
```

`npm test` runs the client unit test and the server API suite. The API and E2E launchers each create their own temporary SQLite location, set `DATABASE_URL` for their child processes, run `prisma generate` and `prisma migrate deploy` in the server workspace, and remove their database after the run. Test mode rejects a missing or mismatched test URL. These commands work from a checkout without `.env` or a local development database.

`npm run test:e2e` starts Express on `127.0.0.1:3100` and Vite on `127.0.0.1:5174`. The browser smoke test creates a session through Vite’s `/api` proxy and verifies the saved session against Express and after a page reload. Playwright shuts down both servers. The two E2E ports must be available when the suite starts.

## Checks

```powershell
npm run typecheck
npm run build -w client
```

For browser review, create two sessions and open each from the list. Edit one session’s time and refresh its detail URL. Try saving a blank venue or a fractional open-spot count and confirm the form reports the error. Delete the edited session and reopen its detail URL to check that the app reports it missing.

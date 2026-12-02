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

## Checks

```powershell
npm run typecheck
npm run build -w client
```

For browser review, create two sessions and open each from the list. Edit one session’s time and refresh its detail URL. Try saving a blank venue or a fractional open-spot count and confirm the form reports the error. Delete the edited session and reopen its detail URL to check that the app reports it missing.

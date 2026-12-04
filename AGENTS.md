# PickleballProject agent guide

## 1. Project summary

PickleballProject helps recreational pickleball players in Da Nang find suitable sessions and helps organizers fill open spots. [docs/PRD.md](docs/PRD.md) is the source for product requirements. [docs/problem-statement.md](docs/problem-statement.md) provides the problem context.

M1 implements US-01 only. Organizers can create, list, view, edit, and delete `PlaySession` records through the web UI and REST API, with persistence in SQLite. US-02 through US-05 are planned for later.

## 2. Stack

- Package management uses npm workspaces with `client/` and `server/`.
- Client uses React, Vite, and TypeScript.
- Server uses Node.js, Express, and TypeScript.
- Database access uses Prisma ORM with SQLite for local development.
- Server request validation uses Zod.

## 3. Commands

| Task | Command |
| --- | --- |
| Installation | `npm ci` |
| Development | `npm run dev -w server` and `npm run dev -w client` in separate terminals |
| Database setup | `npm run db:setup` after setting `DATABASE_URL` as described in [README.md](README.md) |
| Type checking | `npm run typecheck` |
| Client build | `npm run build -w client` |
| Client unit and server API tests | `npm test` |
| Browser setup | `npx playwright install chromium` on Windows or `npx playwright install --with-deps chromium` on Linux CI |
| Browser E2E tests | `npm run test:e2e` |
| Linting | Not set up yet |

After `npm ci`, use the test scripts to generate Prisma Client, apply migrations, and run against disposable SQLite databases. Playwright starts the E2E API on port 3100 and Vite on port 5174. See [README.md](README.md#automated-tests) for fresh-clone and CI commands.

## 4. Folder structure

| Status | Path | Contents |
| --- | --- | --- |
| Existing | `README.md` | Repository overview. |
| Existing | `docs/` | PRD, problem statement, and project documentation. |
| Planned | `client/` | React workspace. Keep pages under `client/src/pages/` and API calls under `client/src/api/`. |
| Planned | `server/` | Express workspace. Keep routes under `server/src/routes/` and Zod validation schemas under `server/src/schemas/`. Keep Prisma schema and migration files in the location configured during scaffolding. |
| Existing | `e2e/` | Playwright browser tests. |

## 5. Coding conventions

- Use `/api/play-sessions` for the `PlaySession` REST resource.
- Validate server inputs with Zod before persisting changes. Return HTTP 400 with `{ "error": "..." }` for invalid input and HTTP 404 for a missing `PlaySession`.
- Use the fields and validation rules agreed in US-01. The confirmed fields are venue or area, date, time, and number of open spots. Reject malformed input such as a nonnumeric open-spot count. Refer to the PRD open questions for undecided fields and validation rules.
- Authentication and edit/delete permissions remain open questions in the PRD. Confirm them with the team before implementing either.

## 6. Workflow rules

- Before implementing, show the plan, proposed file list, and any new dependencies. Wait for the user's approval before starting implementation.
- Work on a feature branch. Never commit directly to `main`.
- Never read, create, or edit `.env`. Use `.env.example` to document environment variables using placeholders without real secrets.
- Keep implementation within the approved story and use its acceptance criteria to verify the work.

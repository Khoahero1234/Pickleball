---
name: qa-evidence
description: Collect PR-ready QA evidence for a PickleballProject story ID by mapping its PRD acceptance criteria to tests or manual checks and running the applicable documented checks.
---

# QA evidence

1. Take a story ID such as `US-04`. If it is missing or does not identify a story, ask for a valid ID. Read the repository's `AGENTS.md`, the story and its acceptance criteria in `docs/PRD.md`, and the **Automated tests** and **Checks** sections of `README.md`.
2. Map each criterion to the specific assertions in relevant client, server API, or Playwright tests. Check each required behavior, including negative cases and persistence when the criterion calls for them. For any uncovered behavior, specify a manual check with the fixture, steps, and expected observation. Identify any missing feature or prerequisite that prevents the manual check.
3. Run applicable documented checks from the repository root with the project's required Node.js and npm versions. Use `npm test` for the client and API suites and `npm run test:e2e` for browser coverage. The root test command runs the client suite first, so if it fails before the API suite starts, run the existing `npm test -w server` script separately when possible. Run `npm run typecheck` if relevant and report suite-wide or tooling checks separately from criterion evidence.
4. Use the npm test entry points for database-backed tests. Their existing launcher generates Prisma Client, applies migrations to a temporary SQLite database, and cleans it up. Use the README's automated-test prerequisites when needed and permitted, including Chromium for E2E. Execute a manual check only against an isolated test environment with disposable data. If a required environment is unavailable, report the check as not run and preserve the manual steps.

Never read, create, or edit `.env`. Skip any command whose configuration would load it, including the default Vite build on this branch. Avoid the local development setup, `npm run db:setup`, and direct API or Playwright runner invocations that bypass disposable database provisioning. Do not edit source files or tests, commit, or push. Test tooling may write generated or ignored artifacts and temporary data.

## PR evidence

Return the story ID and a Markdown table with at least one row per criterion. Use multiple rows when separate assertions or manual checks have different outcomes.

| Criterion | Command or manual steps | Observed result | Remaining gaps |
| --- | --- | --- | --- |
| PRD criterion ID and required behavior | Exact command and relevant test name, or reproducible manual steps | Passed, Test failed, Setup problem, or Not run, with the observation or reason | Unverified behavior and what would verify it |

Use **Test failed** when a test ran and its behavior assertion failed. Use **Setup problem** when a prerequisite, migration, browser, server startup, or runner problem blocked execution. Use **Not run** for checks you did not attempt or that the preceding failure prevented from starting. If assertions pass but teardown hangs or fails, report the observed passes and the teardown issue separately. Include exact failing test names or useful setup errors. Remove secrets and machine-specific paths from shared evidence. A passing suite provides evidence only for the behaviors its assertions cover.

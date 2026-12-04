# Lab 05 automations

## Part B · QA evidence skill

### Goal

Produce PR-ready evidence for each acceptance criterion of a PickleballProject story.

### Design

The [QA evidence skill](../.agents/skills/qa-evidence/SKILL.md) takes a story ID, reads the PRD, and maps each criterion to specific test assertions or reproducible manual steps. It runs applicable checks and reports the criterion, command or manual steps, observed result, and remaining gaps. Test failures, setup problems, and checks that were not run have distinct statuses.

### How to run

From the repository root, start Codex with workspace write permissions for test artifacts and temporary data. Use the Node.js, npm, and Chromium prerequisites under [Automated tests](../README.md#automated-tests).

> Use `$qa-evidence` to collect PR-ready evidence for US-04.

Use the story ID under review. On this branch, existing join-request tests cover submission and full-session behavior. The US-04 evidence still needs to cover listing both requests, confirming one for the organizer and the submitting player, and leaving the other unconfirmed.

### Before vs. after

Before, the author looked up the criteria, chose test commands, and assembled the evidence by hand. With the skill, Codex produces the criterion-by-criterion table for the author to review before pasting it into a PR.

- Timing pending comparable measurements on the same story and revision.
- Teammate verification pending an independent run and comparison with its test output.

### Safety

- **Runtime controls.** The API and E2E npm scripts provision and clean up disposable SQLite databases. The app and Playwright check for the matching test URL. The workspace-write sandbox allows generated Prisma files, test output, and temporary data within its writable roots. The session's approval policy controls requests for actions outside the sandbox.
- **Instructions.** The skill forbids source or test edits, `.env` access, commits, and pushes. It uses the disposable test entry points and skips commands that would load `.env` or use the local development database. Workspace-write permissions allow ordinary repository writes, so the repository and skill instructions are what prevent unrelated edits.

## Part C · PRD reviewer subagent

### Goal

Review a story diff for actionable discrepancies with the PRD and repository guidance before opening a PR.

### Design

The [reviewer](../.codex/agents/prd_reviewer.toml) inspects behavior, validation, regressions, and missing test coverage. It returns findings ordered by severity with a `file:line` reference, affected criterion, impact, and suggested correction.

### How to run

Launch a read-only parent session from the repository root in a trusted Codex CLI project.

```powershell
codex --sandbox read-only --ask-for-approval never
```

Ask the parent to delegate by name and supply a story ID and an explicit diff or comparison range.

> Delegate to `prd_reviewer`. Review US-04 using the diff I provide below. Wait for the reviewer and return its findings.

Paste the intended diff in the same prompt, or give a base and head or specify staged or unstaged changes. If the reviewer has no shell, the parent should pass the intended diff with file and line context and provide the relevant PRD criteria and `AGENTS.md` instructions if the reviewer cannot read those files. Exclude `.env` from the review material.

### Before vs. after

Before, the author manually compared the diff and tests to the story. With the subagent, the parent delegates that review and receives findings the author can trace to the changed code and acceptance criteria.

- Timing pending comparable measurements on the same story and diff.
- Teammate verification pending an independent review from the documented read-only parent session.

### Safety

- **Runtime controls.** The read-only sandbox restricts filesystem writes and `--ask-for-approval never` prevents approval prompts to go beyond the sandbox. The reviewer inherits those settings from the parent session. Its TOML defines the role and instructions. [Codex subagent permissions](https://learn.chatgpt.com/docs/agent-configuration/subagents)
- **Instructions.** The reviewer must avoid file edits, server startup, tests, `.env` access, commits, and pushes. Read-only sandboxing still permits file reads and does not itself prohibit server commands or control every connector action. Review the output before sharing it.

## Part D · Playwright MCP

### Goal

Verify that a PlaySession created through the web UI appears in the saved list and detail view after a reload.

### Design

The [project configuration](../.codex/config.toml) launches Microsoft's `@playwright/mcp@0.0.85` over stdio with headless Chromium and an isolated, in-memory browser profile. The package bundles Playwright `1.66.0-alpha-2026-11-09`, which uses browser revision `1254`. The repository's test runner keeps its existing Playwright dependency. Browser logs and snapshots go under the ignored `test-results/playwright-mcp/` directory.

### How to run

Use Node.js 24 and npm 11. From the repository root, run `npm ci` if dependencies are missing. On Windows, prepare the pinned MCP package and its matching browser. The browser installation can require network and browser-cache access.

```powershell
npx --yes @playwright/mcp@0.0.85 --version
$env:PLAYWRIGHT_SKIP_BROWSER_GC = '1'
npx --yes --package=playwright@1.66.0-alpha-2026-11-09 -- playwright install chromium
Remove-Item Env:PLAYWRIGHT_SKIP_BROWSER_GC
```

Open the repository as a trusted Codex project and restart Codex if the session predates the config. Use `/mcp` to confirm that `playwright` is active. [Codex project-scoped MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

Make sure ports 3100 and 5174 are free. From a separate PowerShell session at the repository root, start the same server and Vite mode used by the E2E suite with a new disposable database.

```powershell
$labDbDir = New-Item -ItemType Directory -Path (Join-Path ([IO.Path]::GetTempPath()) ("pickleball-mcp-" + [guid]::NewGuid()))
$labDbPath = Join-Path $labDbDir.FullName 'test.db'
$env:NODE_ENV = 'test'
$env:DATABASE_URL = 'file:' + $labDbPath.Replace('\', '/')
$env:PICKLEBALL_TEST_DATABASE_URL = $env:DATABASE_URL
$env:PORT = '3100'
$labRepo = (Get-Location).Path

Push-Location (Join-Path $labRepo 'server')
try {
    node ../node_modules/prisma/build/index.js generate
    if ($LASTEXITCODE -ne 0) { throw 'Prisma generation failed' }
    node ../node_modules/prisma/build/index.js migrate deploy
    if ($LASTEXITCODE -ne 0) { throw 'Prisma migration failed' }
} finally {
    Pop-Location
}

$labApi = Start-Process node -ArgumentList '--import','tsx','src/index.ts' -WorkingDirectory (Join-Path $labRepo 'server') -PassThru -WindowStyle Hidden
Remove-Item Env:NODE_ENV, Env:DATABASE_URL, Env:PICKLEBALL_TEST_DATABASE_URL, Env:PORT
$labUi = Start-Process node -ArgumentList '../node_modules/vite/bin/vite.js','--mode','e2e' -WorkingDirectory (Join-Path $labRepo 'client') -PassThru -WindowStyle Hidden
```

Use the MCP browser tools to navigate to `http://127.0.0.1:5174/`, open **Create session**, enter venue `Lab 05 MCP Test Court`, date `2027-01-15`, time `18:30`, and `3` open spots, then save. Reload the resulting detail URL and check the list and all four fields. Save a PNG to `test-results/lab05-playwright-mcp.png`.

Close the MCP browser. In the PowerShell session that started the servers, stop them first and then remove the test database.

```powershell
Stop-Process -InputObject @($labUi, $labApi)
Wait-Process -InputObject @($labUi, $labApi) -ErrorAction SilentlyContinue
foreach ($labSuffix in @('', '-journal', '-wal', '-shm')) {
    $labSqliteFile = $labDbPath + $labSuffix
    if (Test-Path -LiteralPath $labSqliteFile) { Remove-Item -LiteralPath $labSqliteFile }
}
[IO.Directory]::Delete($labDbDir.FullName)
```

### Observed result

On Windows with Node.js `24.12.0` and npm `11.6.2`, the package CLI reported version `0.0.85` and a direct stdio MCP connection advertised 25 tools. Both Prisma migrations applied to the new SQLite database. MCP browser tools navigated, entered the fixture in the create form, saved it, and confirmed an actual reload of `/?session=1`. The saved list and detail view displayed the fixture after reload, and the API returned exactly one matching record. The [1280×720 screenshot](../test-results/lab05-playwright-mcp.png) captures the post-reload state. It is a local, ignored artifact. Both test servers stopped and the temporary database directory was removed.

### Limitations and safety

- The managed Codex session did not load the project MCP configuration. Codex reported that this checkout was untrusted in that session. The browser check used a direct stdio MCP client with the project launch arguments against the installed package CLI. Codex-native discovery remains pending a trusted, restarted session.
- The managed sandbox blocked the browser cache write on the first launch. The successful check used scoped command approval for Chromium and ran the app only on loopback.
- The MCP launch uses an isolated profile, with no personal browser attachment or seeded storage. The browser request allowlist is scoped to the local Vite origin. Microsoft documents it as a request filter whose restrictions do not apply to redirects. [Playwright MCP launch options](https://github.com/microsoft/playwright-mcp/blob/v0.0.85/README.md#configuration)
- Express ran in test mode with matching disposable database URLs, and Vite ran in `e2e` mode with environment-file loading disabled. The verification used synthetic data and did not access `.env`, secrets, or the development database.

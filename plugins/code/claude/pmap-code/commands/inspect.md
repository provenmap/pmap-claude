---
category: map
description: "Map · Visually inspect the running app — pick components in a real browser to capture screenshots and metadata that feed work items, or screenshot every page with --pages"
argument-hint: "[--pages [--scheduled]] [--url <url> | --env <name>] [--capture <url>] [--list | --show <id>]"
allowed-tools: Read, Glob, Grep, Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-inspect.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-inspect.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-preflight.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-preflight.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js":*), AskUserQuestion
---

**Running scripts:** run each plugin script as its own Bash call, one plain `node …` line. Never chain it with `;` or `&&`, and never add `echo "EXIT=$?"` — the Bash tool reports the exit code.

Open the running app in a real browser, let the user click-select components (with notes) and draw **annotation boxes**, and record an **inspection session** under `.provenmap/inspections/<sessionId>/`.

Print every `display` verbatim; branch only on exit codes and named fields. Capture (steps 1–4) needs no credentials — never require `/configure` or `/login` first; only steps 5–7 talk to the server.

**`--pages`** (every page, no picking; `--scheduled`: unattended) — read `${CLAUDE_PLUGIN_ROOT}/knowledge/ui-inspection/references/page-sweep.md` NOW and follow it exactly in place of steps 1–7.

**1 Start** — `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-inspect.js --start [--url <url> | --env <name>]`, passing through any `--url`/`--env` argument. 0 → go to 2 · 1 unresolvable URL → **AskUserQuestion** for the app URL (offering the environments it lists), re-run with `--url <answer>` plus `--save-env <name>` if they want it remembered · 1 "already active" → `--poll` that session, or `--stop` if the user abandons it · 1 "no browser found" → cloud/headless: `--capture <url>` per the reference, else stop.

**2 Poll** — the user is picking; wait: `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-inspect.js --poll --max-wait 240`. `selectStatus: "pending"` → poll again · `"complete"`/`"browser_closed"` with selections → go to 3 · `"cancelled"`, or `browser_closed` with nothing picked → stop · exit 3 → browser connection lost; relay `error`, offer `--start` again.

**Steps 3–7 — read `session-workflow.md` in that folder NOW and follow it exactly; improvise nothing.** It holds every call, flag, branch, confirm and the other modes (`--capture`/`--list`/`--show`/`--stop`). The map: **3** interpret per the ui-inspection skill · **4** the **user** chooses what it becomes — new work item / attach to a claimed work item / keep locally (stop, name `/work-items`) · **4.5** the preflight gate, `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-preflight.js` (exit 1 → the **connect-now offer** below) · **5** propose or attach via `pmap-work-items.js` · **6** the **user** confirms the work item push, told first what leaves the machine · **7** the **user** confirms the page-capture push.

**Outcome:** `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js --brief --command inspect` (`--pages`: `--facts '{"mode":"<mode>","outcome":"<outcome>","reasonText":"<error>"}'` per its reference) → Done · Left · Next, per `${CLAUDE_PLUGIN_ROOT}/knowledge/outcome/SKILL.md`.

## Connect-now offer

Used when preflight (exit 1) or a server call reports config missing or `errorType: "auth_invalid"`. Ask with **AskUserQuestion** — "Connect to ProvenMap now?" (**Connect now** / **Not now**):

- **Connect now** → run the browser login here, each JSON `display` printed verbatim: `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js --start`, then `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js --poll --host claude --analyze-cmd analyze` (Bash timeout ≥250s). On `status: "complete"`, re-run the step that failed.
- **Not now** → stop with: `ProvenMap not configured — run /login (browser) or /configure (manual) first` (or, for rejected credentials: `Your ProvenMap credentials were rejected — run /login to reconnect`). The session stays local; nothing is lost.

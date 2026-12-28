---
category: map
description: "Map · Sync architecture analysis to ProvenMap"
argument-hint: "[--board <slug> | --all]"
allowed-tools: Read, Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-archetypes.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-archetypes.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-boards.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-boards.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-changes.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-changes.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-context-tags.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-context-tags.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-preflight.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-preflight.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-prepass.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-prepass.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-sync.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-sync.js":*), AskUserQuestion
---

**Running scripts:** run each plugin script as its own Bash call, one plain `node …` line. Never chain it with `;` or `&&`, and never add `echo "EXIT=$?"` — the Bash tool reports the exit code.

Print every `display` verbatim; branch only on exit codes and named fields.

**Modes:** `--board <slug>` = that board; `--all` = every in-scope board; none = the only board, else list them and ask.

**0 Preflight** — `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-preflight.js`: 0 → go (non-empty `repairs.boardsRecovered` = state restored, per its `display`); 1 (not connected / credentials rejected) → **connect-now offer**; 2 (binding unverified) → print `error`, stop, name `/status`; 11 branch mismatch → AskUserQuestion per the branch-mismatch prompt in `${CLAUDE_PLUGIN_ROOT}/knowledge/provenmap-integration/SKILL.md`.

**1 Config** — read `.provenmap/config.json` (`boardSlug`, `branch`, `baseUrl`); missing, or no `boardSlug` → **connect-now offer**. **2 Manifest** — read `.provenmap/boards/manifest.json` (the boards and their `layer`); missing → stop, name `/analyze`.

**Steps 2.5–6 — read `${CLAUDE_PLUGIN_ROOT}/knowledge/claude-code-plugin-sync/references/sync-workflow.md` NOW and follow it exactly; improvise nothing.** Map: **2.5** binding-scope check — a **mismatch** stops the sync on its `display`; only in-scope boards sync · **3** pick the mode's boards · **3.5** board URLs + orphaned child boards · **3.6** archetype attributes: `pmap-archetypes.js --fields`; per listed board `pmap-prepass.js --attributes <slug> --apply` (exit 1/3 → report, keep the board, go on) · **3.7** domains: `pmap-prepass.js --domains`, then `--domains-apply <plan>` · **3.8** integrity gate (`pmap-prepass.js --validate`) — **exit 3 stops the sync: push nothing** · **4** push ascending by `layer`, ≤3 at once per layer (`--summary` = what this session changed; `--no-verify` skips read-back, discouraged) · **5** always surface `conflicts`, `deletedOnServer`, `verify`, `replaceFullPayload` · **6** report each board, then coverage, styling, orphaned boards.

**`pmap-sync.js` exits** — 0 success. 1 config error → **connect-now offer**; a **branch mismatch** and an **out-of-scope board** also exit 1 — relay `error` verbatim (it names the fix; config is fine), and offer Step 2.5's cleanup for out-of-scope. 2 analysis file error → name `/analyze`. 3 validation error → relay `error` verbatim; `Invalid archetypes:` → the reference's Step 5 catalogue-gap sentence, then stop; never alter the server or its DB. 4 API error → relay `error` verbatim (the CLI already retried). `errorType: "auth_invalid"` → **connect-now offer**. `errorType: "forbidden"` → relay the server's message verbatim, never offer re-login; repair per the reference's *inconsistent board tree*.

**Outcome:** `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-changes.js --check` → print `display` if non-empty; then `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js --brief --command sync` → Done · Left · Next, per `${CLAUDE_PLUGIN_ROOT}/knowledge/outcome/SKILL.md`.

## Connect-now offer

Trigger: not configured, or `errorType: "auth_invalid"`. AskUserQuestion "Connect to ProvenMap now?":

- **Connect now** → browser login: each `display` **in your reply**: `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js --start`, then `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js --poll --host claude --domain code` (timeout ~250s). `complete` → resume the failed step; else stop (display explains).
- **Not now** → stop: "ProvenMap not configured — run `/login` (browser) or `/configure` (manual) first" (rejected: "Your ProvenMap credentials were rejected — run `/login` to reconnect").

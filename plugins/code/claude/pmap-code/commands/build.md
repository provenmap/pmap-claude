---
category: build
description: "Build · Build the app from the platform's spec — compiled skills, work items, board design, aspect contracts. WRITE-CAPABLE: creates and edits project files (after you approve the plan)"
argument-hint: "[--plan | <focus prompt>]"
allowed-tools: Read, Glob, Grep, Edit, Write, Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-build.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-build.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-decisions.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-decisions.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-preflight.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-preflight.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-skills.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-skills.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-work-items.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-work-items.js":*), AskUserQuestion
---

**Running scripts:** run each plugin script as its own Bash call, one plain `node …` line. Never chain it with `;` or `&&`, and never add `echo "EXIT=$?"` — the Bash tool reports the exit code.

**Write-capable.** No project file is created or edited before the user approves the plan (Step 3); always show what changed.

**Display contract:** print every `display` verbatim in your reply; never reformat it; branch only on exit codes and the named fields.

**0 Preflight** (script-enforced, not your judgement) — `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-preflight.js`. 0 → go (`display` reports any `repairs.boardsRecovered` restore) · 1 (not connected / credentials rejected) → **connect-now offer** · 2 (binding unverified) → print `error`, stop, name `/status` · 11 (branch mismatch) → AskUserQuestion per the branch-mismatch prompt in `${CLAUDE_PLUGIN_ROOT}/knowledge/provenmap-integration/SKILL.md`.

**1 Assemble the spec pack** — `boardSlug` from `.provenmap/config.json`, then `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-build.js --board-slug <boardSlug>`. Exit 1 (not configured), or exit 3 with `errorType: "auth_invalid"` → **connect-now offer**; other exit 3 → stop, report `error` verbatim; exit 0 → print `display`. Pack notes: relay the note on `skills.available: false`, report the sections in `warnings[]`; neither blocks the build.

**1.5 Skills freshness** — if the pack (`packPath`) has `skills.available` and (`skills.upstreamChanged` or `skills.compiledCount` is 0), sync first — a stale spec builds the wrong app: `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-skills.js --sync --host claude --board-slug <boardSlug>`; report it (name protected `localEdits[]`), then re-run `pmap-build.js` once.

**2 Branch on `nextAction`** — `none` → nothing to build from: "Compile skills for this app on the ProvenMap portal (or author a board design / work items), then re-run `/build`", stop · `map` → source but no spec: map it first — `/analyze` then `/sync`, stop · `workItems` → spec built, only work item work remains: point at `/work-items`, stop · `build` → continue.

**Steps 3–5 — read `${CLAUDE_PLUGIN_ROOT}/knowledge/platform-driven-build/SKILL.md` NOW and follow it exactly; improvise nothing.** It holds every source, invocation, branch, and rule: **3** plan from the spec — **the user approves the plan** before any file is touched, and a `--plan` argument stops there · **4** implement unit by unit — work-item-covered units go through the work item machinery, and **the user confirms** before any resolution · **5** close the loop — `/analyze`, then `/sync`.

**Outcome:** `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js --brief --command build` → Done · Left · Next, per `${CLAUDE_PLUGIN_ROOT}/knowledge/outcome/SKILL.md`.

## Connect-now offer

Trigger: not configured, or `errorType: "auth_invalid"`. AskUserQuestion "Connect to ProvenMap now?":

- **Connect now** → browser login: each `display` **in your reply**: `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js --start`, then `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js --poll --host claude --analyze-cmd analyze` (timeout ~250s). `complete` → resume the failed step; else stop (display explains).
- **Not now** → stop: "ProvenMap not configured — run `/login` (browser) or `/configure` (manual) first" (rejected: "Your ProvenMap credentials were rejected — run `/login` to reconnect").

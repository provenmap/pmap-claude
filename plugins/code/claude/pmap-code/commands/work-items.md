---
category: build
description: "Build · Pull architect-authored work items for your board and implement them here. WRITE-CAPABLE: edits project files, with your approval at each step"
argument-hint: "[<workItemId> | --list]"
allowed-tools: Read, Glob, Grep, Edit, Write, Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-decisions.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-decisions.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-preflight.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-preflight.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-work-items.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-work-items.js":*), AskUserQuestion
---

**Running scripts:** run each plugin script as its own Bash call, one plain `node …` line. Never chain it with `;` or `&&`, and never add `echo "EXIT=$?"` — the Bash tool reports the exit code.

**Write-capable.** No edit before the user approves the plan; show every change; no resolution before they see the outcome and say yes.

Print every `display` verbatim; branch only on exit codes and named fields.

**-1 Preflight** — `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-preflight.js`: 0 → go; 1 (not connected / credentials rejected) → **connect-now offer**; 2 (binding unverified) → print `error`, stop, name `/status`; 11 (branch mismatch) → AskUserQuestion per the branch-mismatch prompt in `${CLAUDE_PLUGIN_ROOT}/knowledge/provenmap-integration/SKILL.md`.

**0 Pull** — `boardSlug` from `.provenmap/config.json`, then `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-work-items.js --list --board-slug <boardSlug>` (add `--epic <slug>` when the user names an epic). Exit 1, or exit 3 with credentials rejected → **connect-now offer**; other exit 3, `featureAvailable: false`, or `count: 0` → stop. `workItems[]` is in pick order, each with `#n`, `type` and `epic` — cite `#n` in PR titles and replies.

**1 Pick** — a work item id in the command argument → Step 2. Else AskUserQuestion: top 3 of `workItems[]` (label `#n` + name; description type · priority/status + summary) plus **Pick on the board**; "Other" = another pick number, `#n`, or id. The board pick → `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-work-items.js --select-start` (`notAvailable: true` → re-ask without it), then `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-work-items.js --select-poll --max-wait 240` (~250s Bash timeout): `complete` → already claimed, payload included — Step 2 gate, then Step 4.5; `pending` → re-run, ask the user before giving up; exit 2 (denied/expired) → `--select-start` again, or re-ask; exit 3 → stop.

**Steps 2–8 — read `${CLAUDE_PLUGIN_ROOT}/knowledge/work-item-gap-review/references/implementation-workflow.md` NOW and follow it exactly; improvise nothing.** It holds every CLI call, branch, prompt, and rule: **2** gate the pick (`stale` → user's explicit override) · **3** claim (single-winner) · **4** show + map to source · **4.5** gap review (mandatory) · **4.7** ground truth + baseline → plan (user approves) · **5** implement the plan · **6** verify + record evidence · **7** resolve — only after the user confirms (structural: optional) · **8** reject / other-resolution (user-approved `--note`).

**Resolution exits** — 0 recorded; 1 `verifyRequired: true` (implemented only) → evidence first, Step 6; 2 not found → re-run `--list`; 3 unresolvable status (claim first), API error, or `notAvailable: true` → say the decision was NOT recorded.

**Outcome:** `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js --brief --command work-items` → Done · Left · Next, per `${CLAUDE_PLUGIN_ROOT}/knowledge/outcome/SKILL.md`.

## Connect-now offer

Trigger: not configured, or `errorType: "auth_invalid"`. AskUserQuestion "Connect to ProvenMap now?":

- **Connect now** → browser login: each `display` **in your reply**: `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js --start`, then `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-login.js --poll --host claude --domain code` (timeout ~250s). `complete` → resume the failed step; else stop (display explains).
- **Not now** → stop: "ProvenMap not configured — run `/login` (browser) or `/configure` (manual) first" (rejected: "Your ProvenMap credentials were rejected — run `/login` to reconnect").

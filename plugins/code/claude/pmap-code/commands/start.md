---
category: start
description: "Start here · Start here — reads this project's real state and tells you exactly what to run next"
allowed-tools: Read, AskUserQuestion, Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-help.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-help.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-playbooks.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-playbooks.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-work-items.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-work-items.js":*)
next-steps: none
---

**Running scripts:** run each plugin script as its own Bash call, one plain `node …` line. Never chain it with `;` or `&&`, and never add `echo "EXIT=$?"` — the Bash tool reports the exit code.

The one command to remember. Scripts own the reading and the ranking; you add judgment and
offer the pick.

## Workflow

1. **Surfaces card** — `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-help.js --card`; print it verbatim.
2. **Ladder** — `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js --next` (offline;
   never prints credentials); print it verbatim — never rebuild the ladder. It ranks blocking
   gates first and names a command on every line.
   **Playbooks** — `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-playbooks.js --next` (needs credentials;
   prints nothing on an older server). Print its `display` verbatim under the ladder. A live run's
   next command step outranks the ladder's lead action: it is what the team decided to do next.
   **Work items** — `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-work-items.js --next`; print a non-empty
   `display` verbatim under that.
3. **Judgment, briefly.** Where this session gives you something the script can't know — the
   user just said what they're trying to do, you already saw the failure they're about to hit,
   the lead action is one they explicitly declined earlier — say so in a sentence or two after
   the verbatim block, and name the command you'd run instead. Otherwise add nothing. `/start --for <slug>` means
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-playbooks.js --start <slug>`, then continue with its
   first step.
4. **Offer the pick** — AskUserQuestion "What next?": the lead action and the next two rungs
   (label = the command, description = its reason; work items `count > 0` → `/work-items` takes
   the last slot) plus **Not now**. Hand-off lines are never
   options. A pick → run it as this plugin's own slash command where the host lets you invoke
   one; otherwise read `${CLAUDE_PLUGIN_ROOT}/commands/<name>.md` (Cursor: `skills/<name>/SKILL.md`)
   and follow it, Outcome step included. **Not now** → stop. Hosts without the tool: ask in one
   line.

## Notes

- Exit 1 means the router itself failed (not an unconfigured project — that's a valid state
  and exits 0). Relay the message and name `/status` for the full report.
- The ladder's two hard gates return alone on purpose: with no credentials nothing runs, and on
  a branch mismatch every push-capable command refuses, so nothing else is worth listing yet.

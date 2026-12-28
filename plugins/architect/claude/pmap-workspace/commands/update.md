---
category: connect
description: "Account · Update this plugin to the latest published version"
allowed-tools: Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-architect.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-architect.js":*), Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-update.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-update.js":*)
---

**Running scripts:** run each plugin script as its own Bash call, one plain `node …` line. Never chain it with `;` or `&&`, and never add `echo "EXIT=$?"` — the Bash tool reports the exit code.

Update **ProvenMap Workspace** (`pmap-workspace`) to the latest version published for
**Claude Code**. The script looks up the plugin's actual installed marketplace and scope and
updates it directly — it does not guess or retry blindly.

## Update workflow

Run the update script:

```bash
node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-update.js --host claude --plugin-name pmap-workspace --host-name "Claude Code"
```

Print the JSON `display` field **verbatim in your reply** — the Bash output panel is collapsed for
the user, so write it out in full. It already states old → new version (or the reason it couldn't
update). Do not reformat it, and do not state a version number yourself beyond what `display` says.

If the script exits non-zero, `display` already explains what went wrong (marketplace refresh
failed, plugin not found under any scope, or the update command itself failed) — relay it as-is
rather than guessing at a fix or retrying with different flags.

**Outcome:** `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-architect.js --brief --command update` → one line, per `${CLAUDE_PLUGIN_ROOT}/knowledge/outcome/SKILL.md`.

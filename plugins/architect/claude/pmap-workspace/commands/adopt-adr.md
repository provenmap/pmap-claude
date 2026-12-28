---
category: author
description: "Author · WRITE-CAPABLE: Adopt an architecture decision — normalize it, measure the estate against it, land the decision record plus per-app remediation work items"
argument-hint: "[decision material or file]"
allowed-tools: Read, Edit(./.provenmap/**), AskUserQuestion, Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-architect.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-architect.js":*), mcp__provenmap__*, mcp__plugin_pmap-workspace_provenmap__*
---

**Running scripts:** run each plugin script as its own Bash call, one plain `node …` line. Never chain it with `;` or `&&`, and never add `echo "EXIT=$?"` — the Bash tool reports the exit code.

Turn a decision written elsewhere into governance: normalized record → a Decision work item (the
ADR: the rule, anchored where it applies) → a compliance insight batch per app (the _is_) → per-app remediation work items (the work owed).
The whole arc lives in [`${CLAUDE_PLUGIN_ROOT}/knowledge/adr-adoption/SKILL.md`](../knowledge/adr-adoption/SKILL.md)
— read it plus [`${CLAUDE_PLUGIN_ROOT}/knowledge/architect-core/SKILL.md`](../knowledge/architect-core/SKILL.md);
sweeps use [`${CLAUDE_PLUGIN_ROOT}/knowledge/board-reading/SKILL.md`](../knowledge/board-reading/SKILL.md),
landing uses [`${CLAUDE_PLUGIN_ROOT}/knowledge/work-items-authoring/SKILL.md`](../knowledge/work-items-authoring/SKILL.md) conventions.

## Workflow

1. **Working-copy check** — `get_write_session`: pre-existing uncommitted changes are surfaced
   (boards + counts) and the architect decides — one combined commit later, or pause first
   (architect-core).
2. **Intake** — normalize the material to Context / Decision / Consequences / Alternatives
   (adr-adoption §1).
3. **Blast radius** — affected apps from the landscape; per app, sweep the governed element
   classes (the aspect-family table in adr-adoption §2; default depth: apps + one layer down).
   Classify compliant / violating / unclear.
4. **Grill** — crispness, drivers, applicability, exceptions, migration stance, supersedes
   check (adr-adoption §3).
5. **Record** — `create_work_item {type: "decision", supersedes?}` with the normalized record,
   anchored to what it governs, then `propose_decision` (adr-adoption §4). The ADR is the
   standing rule; it never "completes" — the owner accepts it in the platform. To write a new
   decision from scratch, `/adr` is the door.
6. **Land, federated** — `create_insight` per swept app where violations were found, then
   remediation drafts: `promote_insights` on reviewed violations, plus `create_work_item`
   per affected code-bound app board where compliance needs work no insight covers
   (`--validate work-item` first). Unbound affected boards named + skipped with the binding gate
   narrated. Close with the standard move: `preview_write_session_commit` → present the plan →
   title/summary (AskUserQuestion) → `commit_write_session` → narrate what was generated.
7. **Hand off** — enrich the drafts via the work-items-authoring loop, or stop.

**Outcome:** `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-architect.js --brief --command adopt-adr` → Done · Left · Next, per `${CLAUDE_PLUGIN_ROOT}/knowledge/outcome/SKILL.md`.

## Failure branches

- Tools missing / connection errors → `ProvenMap not configured — run /login (browser) or /configure (manual) first`
- 401 → `Your ProvenMap MCP access token was rejected — run /login to reconnect`
- No affected board is code-bound → emit the normalized record + assessment as markdown, name
  the binding prerequisite; nothing is staged.
- Write tools absent → read-only token: normalize + assess + report; `read_write` named.

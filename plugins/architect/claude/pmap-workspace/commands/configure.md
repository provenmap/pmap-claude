---
category: connect
description: "Account · Manual MCP token setup — generate a token in ProvenMap and wire it into this host"
allowed-tools: Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-architect.js:*), Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/pmap-architect.js":*), AskUserQuestion
---

**Running scripts:** run each plugin script as its own Bash call, one plain `node …` line. Never chain it with `;` or `&&`, and never add `echo "EXIT=$?"` — the Bash tool reports the exit code.

One-time manual connection setup with a token from the `PMAP_MCP_TOKEN` environment variable:
generate a token, put it in the environment, verify. This manual path stays first-class (the only path on
hosts we can't script, or when you lack the admin permission the `/login` approve requires).

> **Faster option:** `/login` signs you in through the browser, generates the token there, and
> stores + wires it for you — no copy-paste.

> **Security rule:** the token never transits the chat. The user sets it themselves; status
> shows it masked.

## Workflow

### Step 1 — generate a token

In ProvenMap (needs the access-manage permission): open the **root hub → Workspace agent
access → Use a key → Generate token**. Choose scope (`read` or `read_write` —
authoring work items needs `read_write`) and an optional board-subtree restriction. The raw
token — and its ready-made setup snippets — are shown **exactly once** at generate.

### Step 2 — wire it in (pick the row that matches where this session runs)

| Where you run | What to do |
|---|---|
| **claude.ai / Cowork** | Paste the **connector URL snippet** (`…/api/mcp/k/<token>`) as a claude.ai custom connector: Settings → Connectors → Add custom connector → "Remote MCP server URL", OAuth fields empty. No env vars, no egress config — done, skip Step 3. |
| **Claude Code / Codex (this host)** | Set the env var, then persist + verify: the user runs `export PMAP_MCP_TOKEN="pmap_mcp_live_…"` (plus `export PMAP_MCP_URL=…` for self-hosted platforms) in the environment the host runs in, then restarts the session. |
| **Cloud IDE / CI** | Set `PMAP_MCP_TOKEN` (and `PMAP_MCP_URL` if self-hosted) in the environment/secrets configuration. The sandbox must allowlist the ProvenMap host in its network egress settings. On **Codex**, `PMAP_MCP_URL` does not redirect the MCP server — its shipped URL is literal, so a self-hosted endpoint reaches the tools only once Step 3 pins it. |

### Step 3 — verify and persist (Claude Code / Codex only)

```bash
node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-architect.js --connect --host claude
```

This reads `PMAP_MCP_TOKEN`, proves it with one probe, stores the grant (owner-only), and writes
the host's user-scope MCP server entry pinned to your endpoint. Print its `display` **verbatim**.
Rejected → generate a fresh token (Step 1). Unreachable → check
`PMAP_MCP_URL` / network / egress allowlist, then re-run.

**Outcome:** `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-architect.js --brief --command configure` → Done · Left · Next, per `${CLAUDE_PLUGIN_ROOT}/knowledge/outcome/SKILL.md`.

## Notes

- Rotating or revoking: revoke on the command center → Workspace agent access; generate a fresh token;
  update the env var. `/logout` covers removal.
- The token carries the whole authorization (workspace + scope + restriction) — switching
  workspaces means generating a different token, not changing any config file.
- **The token acts as its generating user** for authorization, but writes made here journal into
  the token's **own** working copy — separate from that person's web-app session, listed in the
  app under plugin sessions where it can also be accepted or discarded. Mint your own token; a
  shared token would merge two people's MCP work into one session.

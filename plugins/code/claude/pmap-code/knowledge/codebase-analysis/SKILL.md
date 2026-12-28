---
name: codebase-analysis
user-invokable: false
description: Analyzes codebase architecture across multiple languages to extract components, relationships, and tech stacks for C4-style visualization. Use when user asks to "analyze codebase structure", "detect tech stack", "find components", "identify frameworks", "map architecture", or "analyze monorepo". Supports JavaScript/TypeScript, Python, Java, Go, C#/.NET, Ruby, and Rust.
license: MIT
compatibility: Claude Code plugin. Requires Node.js 18+ for bundled scripts.
metadata:
  author: ProvenMap
  version: 0.3.0
---

# Codebase Analysis for Architecture Visualization

## Overview

This skill provides guidance for analyzing codebases across multiple programming languages to extract architectural structure. The analysis produces nodes (components) and edges (relationships) suitable for C4-style architecture diagrams.

## Supported Languages

| Language                  | Manifest Files                                  | Frameworks                                    |
| ------------------------- | ----------------------------------------------- | --------------------------------------------- |
| **JavaScript/TypeScript** | `package.json`                                  | Next.js, NestJS, Express, React, Angular, Vue |
| **Python**                | `requirements.txt`, `pyproject.toml`, `Pipfile` | Django, FastAPI, Flask, Celery                |
| **Java**                  | `pom.xml`, `build.gradle`                       | Spring Boot, Quarkus, Micronaut               |
| **Go**                    | `go.mod`                                        | Gin, Echo, Fiber, gRPC                        |
| **C#/.NET**               | `*.csproj`, `*.sln`                             | ASP.NET Core, Blazor                          |
| **Ruby**                  | `Gemfile`                                       | Rails, Sinatra, Sidekiq                       |
| **Rust**                  | `Cargo.toml`                                    | Actix, Axum, Rocket                           |
| **Blood**                 | `package.blood`, `workspace.blood`              | None recognised yet                           |

## Language Detection

### Step 1: Identify Primary Language

Scan for manifest files to determine language:

```
package.json          → JavaScript/TypeScript
requirements.txt      → Python
pyproject.toml        → Python
pom.xml               → Java
build.gradle          → Java/Kotlin
go.mod                → Go
*.csproj              → C#/.NET
Gemfile               → Ruby
Cargo.toml            → Rust
package.blood         → Blood
```

### Step 2: Detect Frameworks

Each language has specific framework indicators. See `references/language-patterns.md` for complete detection rules.

### Step 3: Handle Polyglot Projects

For projects with multiple languages:

1. Group by **domain across languages** — one "Payments" group holding its Go service and its
   React app. Language is `metadata.language`, not a containment level: a per-language subtree
   buries the domain structure and renders every real flow as a wire between two trees.
2. Analyze each language section independently — the grouping is shared, the parsing is not
3. Map cross-language relationships (API calls, shared databases) — these are the edges that
   make a domain group visible as one thing

## Component Classification

### Universal Archetypes

These archetypes apply across all languages:

| Archetype   | Purpose          | Cross-Language Patterns              |
| ----------- | ---------------- | ------------------------------------ |
| `service`   | Business logic   | Service classes, use cases, handlers |
| `api`       | HTTP endpoints   | Controllers, routes, handlers, views |
| `database`  | Data access      | Repositories, models, entities, DAOs |
| `component` | UI elements      | Components, templates, views         |
| `queue`     | Message handlers | Workers, consumers, processors, jobs |
| `external`  | Third-party      | SDK clients, integrations            |

### Language-Specific Patterns

Each language has specific component file patterns and import syntax. See `references/language-patterns.md` for complete detection rules per language.

## Import/Dependency Analysis

### Relationship Detection

Structural import edges are **script-owned**: the prepass skeleton
(`pmap-prepass.js`) resolves them deterministically and the rollup
(`--rollup <board-slug>`) maps them onto board nodes as `uses` — never re-parse
what the skeleton already resolved. The model owns the **semantic** edge types,
derived by reading the involved files.

An edge's `type` is its server edge archetype, and the archetype decides how the
edge is drawn — its line and its arrowhead. A board where every edge stays `uses`
draws every relationship with the same plain arrow, so re-type every edge your
reading can justify. Use only names from the server's edge archetype list (the
dispatch prompt carries it); an unknown name fails the sync. The defaults:

| `type`           | Use for                                                            | Draws as            | Owner  |
| ---------------- | ------------------------------------------------------------------ | ------------------- | ------ |
| `uses`           | Direct import / runtime use with no more specific reading          | plain arrow         | script (skeleton + rollup) |
| `sync_call`      | Request/response across a boundary: HTTP, gRPC, RPC client calls; an in-process request sent to its handler | plain arrow | model; script for a skeleton `dispatches` hand-off |
| `reads_from`     | ORM/repository/cache reads                                         | plain arrow         | model  |
| `writes_to`      | ORM/repository/cache/storage writes                                | closed arrow        | model  |
| `async_message`  | Queue/topic publish; for a consumer, draw queue → consumer         | dotted arrow        | model  |
| `domain_event`   | A domain event raised by one component and handled by another      | dotted arrow        | model; script for a skeleton `dispatches` hand-off |
| `data_flow`      | Bulk data movement: ETL, sync jobs, pipelines, exports             | double arrow, both ends | model  |
| `dependency`     | Build- or type-level coupling with no runtime call                 | dotted arrow        | model  |
| `implements`     | A class/module implementing an interface or contract               | triangle            | model  |
| `extends`        | Inheritance / specialisation                                       | triangle            | model  |

A component that both reads and writes the same store gets one `writes_to` edge
(the stronger claim) with the reads named in `detailedDescription` — never two
edges between one pair.

An edge with `metadata.provenance` is rollup-backed: the script owns its
`weight` (the import statements behind the pair — the rank that decided it
was drawn; the board holds only the drawn set, and a hub lists its undrawn
consumers on the node's `metadata.fanIn`), its `provenance` (file pairs,
import kinds, top imported symbols) and the script-written fact
`description`. You own `type` and `detailedDescription`. A crossing that carries
an in-process hand-off arrives typed from its provenance kinds instead of `uses`:
`request` (a command sent to its handler) as `sync_call`, `notification` (a
domain event to its handlers) as `domain_event`; `implementation` (a call
through an interface to its one implementer) stays `uses`. That type stays the
script's — it follows the facts, and goes when they go — until you re-type it.
Edges without provenance are model-only and persist. **Reclassifying a rollup
edge is just changing its `type`** (reasoning in `detailedDescription`) — the
next `--rollup --apply` refreshes the facts in place and keeps your type;
there is no twin.

On a drill-down board, an import leaving the scope lands on a script-emitted
**boundary port** (`port--<parent-node-slug>`, type `boundary_port`, empty
`coveredFiles`, `metadata.portOf`) standing in for the parent-board node it
reaches. Ports and their edges are script-owned and re-derived by every
`--rollup --apply`; they never count toward grouping, budget, or isolation.

## Monorepo Support

### Detection by Language

| Language   | Monorepo Indicators                                                             |
| ---------- | ------------------------------------------------------------------------------- |
| **JS/TS**  | `workspaces` in package.json, `lerna.json`, `turbo.json`, `pnpm-workspace.yaml` |
| **Python** | Multiple `pyproject.toml`, `/packages/` structure                               |
| **Java**   | Multi-module Maven/Gradle, parent `pom.xml`                                     |
| **Go**     | Multiple `go.mod` files, `/cmd/` structure                                      |
| **C#**     | `.sln` with multiple `.csproj`                                                  |
| **Ruby**   | Multiple `Gemfile`, `/gems/` structure                                          |
| **Rust**   | Cargo workspaces in `Cargo.toml`                                                |

## Analysis Workflow

When invoked by `/analyze`, the deterministic prepass has already produced the
skeleton — the ground-truth file inventory and resolved imports graph. Do not
re-glob or re-apply exclusion rules; start from the skeleton's `nodes[]`. The index also carries each file's role claims (read them through `--detail`): hints to weigh, with a script-owned `verify` flag saying which files to read before typing.

### Step 1: Project Scanning

1. Scan for all manifest files to detect languages
2. Identify monorepo configuration per language
3. Build workspace/module boundaries

### Step 2: Tech Stack Identification

1. Parse manifest files for dependencies
2. Match against framework indicators
3. Carry the stack on each node as `metadata.framework`/`metadata.language` — never create a parent node for a language or framework. A container is warranted only when the unit is also a **deployment boundary** (it ships, runs, and can fail on its own)

### Step 3: Component Discovery

1. Take the file inventory from the skeleton's `nodes[]` (exclusions already applied); glob only for files outside the skeleton
2. Read the group plan's budget (`predictedNodeCount`, `layerBand`, `budgetVerdict`) and state this board's grain — container-grade or terminal — **from the plan, never from the depth number**. See `references/layer-strategy.md` → "Board Grain"
3. Apply language-specific archetype rules
4. Build hierarchical node structure

### Step 4: Relationship Mapping

1. Run `--rollup <board-slug> --apply` — the script merges its deterministic `imports` edges into the board (never hand-merge them)
2. Reclassify edge types where file reads show the real relation (reasoning in `detailedDescription`)
3. Add semantic edges the rollup cannot see (db/api/queue)

### Step 5: Cross-Language Relationships

1. Identify shared databases (same connection strings)
2. Detect API calls between services
3. Map message queue producers/consumers

## Plan units and claims

The tree plan decides which boards exist (`.provenmap/tree-plan.json`, computed and pinned by
`pmap-prepass.js --coverage`); claiming is the honesty mechanism **inside** each one:

- **`coveredFiles`** (per node): the skeleton files the node claims, as
  repo-relative paths or directory globs (`src/billing/**` for whole subtrees). The
  denominator for a board that is a plan unit is that unit's own `ownFiles` — never the whole
  repo. Every one of a unit's files belongs in exactly one node's `coveredFiles`, or in the
  board metadata's **`waivedFiles`** (explicitly judged non-architectural — exact paths, never
  globs), or is deliberately left unclaimed to surface as pending in the unit's integrity
  check. A claim reaching a file outside the unit's scope is a defect (`outOfScope`). Never
  drop a file silently.
- **Every child unit is carried exactly once.** The plan's `children[]` (from `--scope-unit`
  or `--tree-plan`) names every child unit this board must carry. Each gets exactly one opaque
  node whose `slug` equals the unit's `nodeSlug` and whose `layerBoardSlug` equals the unit's
  `slug`; its `coveredFiles` are copied verbatim from the unit read, script-owned — never
  re-derived, and there is **no file limit**: a child unit's size never forces a split. A
  `layerBoardSlug` naming anything other than one of this board's child units fails
  `--board-report` (`A-PLAN-MARK`); the board must also stamp `metadata.planUnitId` with its
  own unit's id (`A-PLAN-UNIT` otherwise). Depth beyond what the plan carries is never marked —
  record it in `metadata.proposedDrillDowns` (`{nodeSlug, reason}`) and let the plan decide.
- **Minor files fold, never stand alone.** A skeleton row marked `minor` (small, imported, no
  exported class) is claimed by its host node's `coveredFiles` — the node covering its importer
  (one-host) or the node that owns its directory (shared / out-of-scope / cycle); it is never a
  node of its own and never waived. `pmap-prepass.js --claim-check <board.json>` names the exact
  host per unclaimed minor; `--board-report` warns (`A-MINOR-NODE`) when a node is one minor file.
- **Claim by directory, not by file — that is what makes the partition
  automatic.** A unit's `ownFiles` are disjoint by construction, so a
  board whose nodes each claim whole directory globs (`src/billing/**`) is
  exactly-once *by construction*: there is no per-file bookkeeping to get
  right, and no reason to enumerate hundreds of paths. Drop to individual file paths
  **only** where a single directory genuinely splits across two nodes, and
  then claim the minority files explicitly and leave the rest to the
  directory glob. If you find yourself listing files one by one, or wanting
  to generate the list programmatically, that is the signal to move the claim
  up to directory granularity instead.
- **Check the partition with a script, never by hand**:
  `pmap-prepass.js --claim-check <board.json>` reports unclaimed files and files
  claimed twice — before the board is written, and against a draft anywhere on disk. Exit 3
  means the one real defect: a file claimed by two nodes. Unclaimed files report as debt.
  Add `--changed-since auto` for the incremental merge decision (which nodes to
  re-analyse, which to remove, which changed files nothing claims) and
  `--list-all` when the unclaimed list is your worklist rather than a display.
  **Never glob-match board claims against a file diff by hand** — that is this
  script's job, and doing it in-head is how a run ends up writing its own.
- **Progress is plan progress, not per-file coverage.** A unit is `built` only when its board
  passes `--board-report` AND its claim integrity is clean (every member claimed exactly once
  or waived) — `pmap-prepass.js --coverage` recomputes this for every unit and reports it in
  the plan's progress line; never hand-compute it.

These are the complete claiming rules — `/analyze`'s workflow reference
(`references/analyze-workflow.md`, Step 4.5) points here rather than
duplicating them.

## Output Format

### Node Format

```json
{
  "slug": "unique-node-slug",
  "name": "ComponentName",
  "type": "archetype",
  "description": "Brief one-line description of this component (max 500 chars)",
  "coveredFiles": ["src/api/**"],
  "parentSlug": "parent-node-slug",
  "detailedDescription": "## ComponentName\n\nBrief summary of what this component does.\n\n### Responsibilities\n- Key responsibility 1\n- Key responsibility 2\n\n### Technology\n- **Framework:** FastAPI\n- **Language:** Python\n- **Path:** `/src/api`",
  "metadata": {
    "language": "python",
    "framework": "fastapi"
  }
}
```

**Required fields:** `slug`, `name`, `type`, `description`, `detailedDescription` — plus `coveredFiles` on every non-container node (the plan claim — see "Plan units and claims")
**Optional fields:** `parentSlug`, `layerBoardSlug`, `tags` (see `references/analyze-workflow.md` → Tags), `metadata`

**Never write `path`:** `--finalize` stamps it on every node from its `coveredFiles` (a container: its children's), and `/sync` links it to the repository.

### Edge Format

```json
{
  "sourceSlug": "source-node-slug",
  "targetSlug": "target-node-slug",
  "type": "relationship-type",
  "detailedDescription": "Describes how source depends on target — e.g. REST API calls over HTTP, direct database reads, event-driven via message queue.",
  "metadata": {
    "importPath": "module.path"
  }
}
```

### Description Fields

**`description`** (required, top-level): Brief one-line summary, max 500 characters. Displayed as subtitle in the UI.

**`detailedDescription`** (required, top-level): Rich **Markdown** content providing full context. This is the main documentation for the element. Every node and edge MUST have a `detailedDescription`.

**Who reads them:** someone new to this codebase, and the coding agent handed the board as context. Every board, node and edge word follows `${CLAUDE_PLUGIN_ROOT}/knowledge/board-writing/SKILL.md`: what it does, for whom, with what. Never how the board was planned, grouped, layered or drawn.

**For node detailedDescription, include:**

- What it does and the business capability it serves
- What it is responsible for, the data it owns, the interfaces it offers
- Technology choices (framework, language, notable libraries)
- Where it lives (path), so an agent can find it

**For edge detailedDescription, include:**

- What passes between the two and why (an order, a sign-in, a nightly import)
- How it travels (import, API call, event, DB access) and in which direction
- Key interfaces or contracts involved

> **Note:** Do NOT put `description` inside `metadata`. Both `description` and `detailedDescription` are top-level node fields.

## Examples

### Example 1: Analyze a Next.js monorepo

User says: "Analyze this codebase architecture"

Actions:
1. Fetch available archetypes from ProvenMap
2. Detect project structure (monorepo with turborepo)
3. Identify tech stacks (Next.js, NestJS)
4. Discover components and classify by archetype
5. Map import relationships between components
6. Write analysis to `.provenmap/boards/<board-slug>.json`

Result: Architecture analysis with 15-25 nodes and relationship edges, saved to board JSON

### Example 2: Incremental re-analysis after changes

User says: "Re-analyze the codebase"

Actions:
1. Load existing board data and `analyzedAtCommit`
2. Take the worklist from the tree plan (`.provenmap/tree-plan.json`, refreshed at the start
   of the run): a `stale` unit's `changed`/`staleFiles` (members moved, or a claimed file
   changed — re-analyze from those files), an `incomplete` unit's `integrity`
   (`unclaimed`/`doubleClaimed`/`outOfScope` — new components to place, or an overlap to fix).
   Git diff is only the plan-failure fallback and the deletion confirmer
3. Re-analyze only the worklist files, merge into existing board data
4. Update `analyzedAtCommit` to current HEAD

Result: Updated analysis with minimal re-processing — only changed nodes updated

## Troubleshooting

### Error: No archetypes available
**Cause:** ProvenMap configuration missing or API unreachable
**Solution:** Run `/configure` to set up credentials, then retry

### Error: No board slug configured
**Cause:** Configuration exists but `boardSlug` field is missing
**Solution:** Run `/configure` — the root board will be auto-discovered from the server

### Error: Analysis produces no nodes
**Cause:** Source files may all be in excluded paths
**Solution:** Check `excludePaths` in `.provenmap/config.json` and adjust

## Additional Resources

### Reference Files

- **`references/language-patterns.md`** - Complete language detection and framework patterns
- **`references/framework-patterns.md`** - JS/TS framework patterns (legacy, detailed)
- **`references/archetype-rules.md`** - Archetype classification rules
- **`references/layer-strategy.md`** - Layer ladder, board grain, grouping floor/ceiling, slug resolution
- **`references/analyze-workflow.md`** - The `/analyze` command's clause-level workflow contract (modes, steps, prompts, exit branches)

# Aspects — `pmap-aspects.js` modes, flags, and result reporting

The delegated body of the `/aspects` command. The command itself owns the preflight gate, the spine
precondition, the kind choice, the extraction step, and the invocation; everything about what the
modes and flags do and how to report what came back lives here. Follow it exactly — every flag,
branch, and rule below is part of the contract.

## Invocation

```bash
node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-aspects.js --aspect <kind> --payload <payload-file> --mode <mode>
```

`<kind>` is one of `database.schema`, `api.surface`, `ui.pages`, `event.catalog`,
`api.clients`, `logging.surface`, `analytics.events`; `<payload-file>` is the payload the extraction step wrote —
`.provenmap/aspects/tmp/<x>-payload.json`, where `<x>` is `db` | `api` | `pages` | `event` |
`clients` | `logging` | `analytics` (`ui.pages` on a layered board writes one payload per sub-board; see its skill).

The same command takes `--summary "<one sentence>"`.

## Modes

`--mode` defaults to **`replace`** — a full snapshot: rows whose slug left the payload are
diff-deleted, but **the user's manual edits and human annotations survive** (the server never
touches manual rows or human-owned columns). Use **`--mode merge`** to add without pruning.

## Flags

- `--dry-run` — validate the payload, cross-check its slugs against the synced spine and build
  the rows exactly as a push would (reused rows, `usedByResolved`) **without pushing**. Useful
  to sanity-check `unknownSlugs` before pushing for real.
- `--no-verify` — skip the post-ingest server read-back verification (see `verify` below).
- `--summary "<sentence>"` — optional: one plain sentence, at most 200 characters, on what this
  run changes, naming the tables, endpoints or channels, with no counts. Written from what this
  extraction found against the family's last push (the payload you just wrote); omit it rather
  than guess.
- `--force` — land a push the server would otherwise refuse for **collapsed shape coverage**:
  it read the shape (responses, columns, payloads) of fewer than half the rows the board's last
  push did. Only when the user has said the loss is real; the default answer is to extract the
  shapes and push again. It also lands an `analytics.events` push that names no provider for
  events the board holds (`droppedProviders`): only when the user has said the app no longer
  sends to that provider; the default answer is to read the code for it and extract it.
- `--no-copy-through` — push every row as freshly read. By default a row whose `declaredIn.file`
  is unchanged since **this aspect's** last push (`lastPushCommitByAspect[aspect]`) keeps that
  push's reading (`reused` lists them), so a re-extraction cannot drift a contract nobody
  touched. An aspect with no commit of its own reuses nothing.
- `--charter` — no push: print `charter` (what an open comparison expects this board to serve),
  `lastPushCommit` and `lastPushCommitByAspect`, then exit. The command runs it before extracting.
  With `--branch <branch>` it reads the comparison that tracks that branch instead of the board.
- `--comparisons` — no push: print `comparisons`, the branches open comparisons track for this
  board (`branch`, `comparisonSlug`, `comparisonName`), then exit. Preflight's
  `binding.comparisonBranches` is the same list.
- `--worktree <branch>` / `--worktree-remove <branch>` / `--repo <dir> --branch <branch>` — the
  comparison loop below. A branch no open comparison tracks is refused (exit 1) by every one of
  them: the branch pin is the safety line, and the script can only land rows in a set the server
  already keeps.

## Scheduled (`--scheduled`)

The unattended run a host schedule fires (`${CLAUDE_PLUGIN_ROOT}/knowledge/provenmap-integration/references/recurring-runs.md`).
Nobody answers a prompt, and every run is recorded on the platform and shown on the board's
binding.

1. **Step 0's preflight takes `--scheduled aspects`.** It opens the run, fetches the binding's
   pinned branch from origin and checks its tip out detached into a scratch folder,
   `.provenmap/worktrees/@pinned` (its JSON `worktree.dir`; the `display` names it). The checkout's
   own branch, index and working tree are not consulted and never move. **The board side's
   extraction reads only under `worktree.dir`** — `declaredIn.file` paths are relative to it —
   and the push needs no `--repo`: the script reads the same folder by itself and names the
   pinned branch and that folder's HEAD. The spine check, the payload and every `.provenmap/`
   file stay in the checkout. Never run `git fetch`, `git pull` or `git switch`. A preflight exit
   2 whose `status` is `fetch_failed` stops the run before any code is read.
2. **Every kind, unasked:** with no `--aspect`, `--db` or `--api`, the run extracts all seven kinds, in
   registry order; a flag narrows it to the kinds named. A kind the repo has nothing for pushes
   an empty set, which verifies as truthfully empty. **Comparisons are `all`,** unasked: each
   tracked branch is read through its own worktree beside the scratch folder, as below.
3. **A prompt becomes a stop.** The connect-now offer, the branch-mismatch prompt and the
   shape-coverage question (exit 5 stops; never `--force` unasked) are not asked: an unmet gate, and any exit that
   stops the command, ends the run — relay the CLI's `error` verbatim — and goes to step 4.
4. **Outcome:** `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-status.js --brief --command aspects --facts '{"aspect":"<kinds>","mode":"scheduled","outcome":"<outcome>","reasonText":"<error>"}'`.
   `outcome` is `refreshed` when any push's `inserted`, `updated` or `deleted` is above zero,
   `up_to_date` when every push landed with all three at zero, and `stopped` on any exit that
   ends the run early. `reasonText` is the stopping CLI's `error` line verbatim, and only for
   `stopped` (omit the key otherwise). Status checks both against the run's allowed values,
   records the run and removes the scratch folder; the brief's `scheduledRun` says what was
   recorded. Name a stopped run's reason in the Outcome, with the one-line fix.

## Comparisons — tracked branches, read without switching

The binding identity names the branches open comparisons track for this board (preflight prints
them on the pinned branch; `--comparisons` lists them). Every command runs on the pinned branch —
a checkout of a tracked branch is refused by preflight (exit 11, its `display` names the
comparison and this way out). `/aspects` feeds those branches itself: each one is checked out
**detached into a scratch worktree at `.provenmap/worktrees/<branch>`** — inside the repo, so
every read stays within the working directory and nothing prompts, in a terminal or a scheduled
run — the extraction reads that tree, the push names the branch, and the worktree is removed.
The user's checkout, index and HEAD never move; the folder is gitignored, so no analysis walk
sees it.

**The question** (step 2), only when the list is non-empty and `--comparisons` was not given.
Header `Comparisons`; question: "N open comparison(s) track branches of this board: `develop`
(Release check), `feat/x` (Orders rewrite). Also push their contracts? Each branch costs one more
extraction per kind." Options: **Board + every comparison (Recommended)** · **Board only** ·
**Pick** (a second `AskUserQuestion`, `multiSelect: true`, one option per branch). `--comparisons
all` = the first, `--comparisons none` = the second, without asking — the flag a scheduled or
headless run passes. The board is pushed **first**: an after set's charter is read from the
before side, and when that side is this board, its push makes the charter current.

**Per chosen branch**, after the board, in turn:

1. `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-aspects.js --worktree <branch>` — sweeps any leftover
   worktree first, fetches the branch from origin (falls back to the local branch when there is
   no origin), checks it out detached at `.provenmap/worktrees/<branch>`, prints
   `worktree: { dir, ref, commit }`.
   Exit 2 with `error` when the branch exists nowhere: relay it (it names the `git fetch`) and
   move to the next branch.
2. Per kind: `pmap-aspects.js --charter --branch <branch>` (what this comparison expects the
   branch to serve), then that kind's skill, **reading only under `worktree.dir`** — `declaredIn.file`
   paths are relative to that directory, which is the repo root of that branch — into the usual
   payload path, then `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-aspects.js --aspect <kind> --payload
   <payload-file> --mode <mode> --repo <worktree.dir> --branch <branch>` (+ the flags the user
   asked for). The push context names the tracked branch and the worktree's HEAD; copy-through
   diffs the worktree against that comparison set's own last push of the kind; `landedIn` says
   `{ kind: "comparison", comparisonName, branch }`; state lands in
   `.provenmap/aspects/<board-slug>.<aspect>@<branch>.json`, beside the board's.
3. `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-aspects.js --worktree-remove <branch>` — always, also
   after a failed push, before the next branch.

The spine check and slug cross-check read the **board's** synced spine from the checkout, as on
the board: a file the branch moved reads as `unlinked` there, and the comparison's parity shows
the contract as moved or changed — that is the point, not a defect.

## Comparison boards — after every push

Each open comparison this app is a set of has two boards, one per side with the contracts that differ, drawn
from the comparison's table and shown above it. A push moves the table, so after the board and
every chosen branch have been pushed (never on `--dry-run`, never when nothing landed), redraw the
boards whose table moved:

1. `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-aspects.js --boards` → `comparisonBoards.comparisons[]`, each
   `{ slug, name, stale }`. `notAvailable: true` → the server predates comparison boards: one
   line, then go on to the report. None `stale` → say nothing.
2. Per stale comparison: `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-aspects.js --boards-brief <slug>` →
   `comparisonBoards.briefPath`, `payloadPath`. `unchanged: true` → skip it (another app's run
   drew it already).
3. Dispatch `comparison-board-author` agents (the Task tool) in waves of at most 4, **one agent
   per comparison**, in a single message per wave. Each prompt says exactly: the comparison slug,
   the brief path, the payload path, "read the brief and the drawing rules, write the payload,
   reply with one line". When the host cannot launch agents, draw them yourself, one at a time,
   by `${CLAUDE_PLUGIN_ROOT}/knowledge/claude-code-plugin-sync/references/comparison-boards.md` — say so
   in one line first.
4. Per written payload: `node ${CLAUDE_PLUGIN_ROOT}/scripts/pmap-aspects.js --boards-push <slug>
   --payload <payloadPath>`. Exit 3 with `validationErrors[]` → fix the listed problems in the
   payload yourself and retry ONCE; still failing → name the comparison and the first problem,
   go on. Exit 4 → relay `error`, go on. A missing payload (the agent replied `not written`) is
   skipped with its reason.
5. Report each drawn pair in one line: "Drew the boards of “<name>”: <before.viewUrl> ·
   <after.viewUrl>" (the board slug when a `viewUrl` is null). They keep their addresses across
   redraws, so a link shared earlier still opens.

## Exit codes

0 success · 1 config error (a **branch mismatch** lands here — relay the `error` verbatim, it
names the pinned branch and the fix — and so does a `--branch` no comparison tracks) · 2
spine-not-synced / analysis error, or a worktree that could not be prepared · 3 payload validation
error (schema or intra-payload) or post-ingest verify drift · 4 API error · 5 refused for collapsed
shape coverage (`coverage` carries `pushed` and `previous` as `{ rows, withShape }`), or because an
`analytics.events` replace push names no provider for events the board holds (`droppedProviders`
lists each as `{ slug, name, events }`; the `error` names them). On that second refusal the
question's default is to go back to the code for the named provider and extract it, then push
again; `--force` is for a provider the app no longer sends to. A `--dry-run` lists
`droppedProviders` and exits 0.

## Reporting the result

`pmap-aspects.js` prints an `AspectUpsertResult` (or, with `--dry-run`, the validated payload's
slug cross-check, `reused` and `usedByResolved`). Summarise it for the user:

- `landedIn` — say it first when `kind` is `comparison`: "Landed in the comparison “<name>” from
  `<branch>`; the board is unchanged." On the board, say nothing. A `--repo --branch` push whose
  `landedIn.kind` is `board` is a server that no longer tracks the branch: say so.
- `inserted` / `updated` / `deleted` — what changed on the board (or in the set).
- `reused` — rows kept because their file did not change since `copyThroughBase.commit`, this
  aspect's own last push; one line with the count and the commit when non-empty: "7 rows kept
  from the push at `1c8d853`: their files are unchanged".
- `skippedManual` — manual rows the ingest left untouched (expected, not an error).
- `droppedProviders` (analytics, on a `--dry-run` or a `--force` push) — providers the board held
  events for that the payload did not name: say each by name with its event count, and that a
  push removes them.
- `domains` (tables, endpoints, channels) — `{ tagged, untagged, untaggedRows }`: the server stamps
  each row with the domain tag of the node it is used by, or of the first node above it with one.
  When `untagged` is non-zero, say "<untagged> of <tagged + untagged> rows have no domain", then
  group `untaggedRows` by `node`: for each node, name its rows and say that a `domain:<name>` tag
  on that node, or on the group it sits in, gives them one (add it in ProvenMap, then /aspects
  again). Rows with `node: null` cite no file any node owns: say so, never guess a node. Absent
  `domains` means the server predates domain tags; say nothing.
- **What the extraction left out** — when the kind's skill has you report something it read and
  did not push (analytics event names it could not read or that no code sends, logging scopes past
  the cap), say what and why here and under **Left** in the Outcome.
- **`unlinked`** — rows whose owning slug matched no node. **`unresolvedRefs`** — references whose
  `nodeSlug` matched no node.

If `unlinked` or `unresolvedRefs` is non-zero, tell the user which slugs were unknown (the CLI
reports `unknownSlugs`) and that re-running `/analyze` + `/sync` to add those nodes will
**auto-resolve** them on the next push (the server's re-resolution pass) — nothing was dropped,
they are just waiting for their node.

### `verify` — the post-ingest server read-back

`verify.ok === false` (exit 3) means the server's aspect snapshot does not match what was pushed.
Report `familyMissing` / `snapshotMismatch` / each `missingKeys` entry / `countMismatch` /
each `droppedUsedBy` slug (the server did not keep the node the row was placed on, so it cannot
stamp the row's domain) verbatim, then say:

> Post-ingest verification failed — re-run `/aspects` for this aspect; if the drift persists, ask
> your admin to check the server's aspect ingest.

`verify: {skipped: true}` (from `--no-verify`) and `verify: {unavailable: true}` must each be
reported in one line — never silently. When `unavailable` carries `notAvailable: true`, the
server predates aspect pull — the ingest itself landed; no action needed.

## State

State is written to `.provenmap/aspects/<board-slug>.<aspect>.json` so `/status` can show the last
adopt and its resolution counts; a tracked branch's push writes
`<board-slug>.<aspect>@<branch>.json` beside it, and `/status` names the branch.

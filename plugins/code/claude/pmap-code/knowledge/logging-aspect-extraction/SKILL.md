---
name: logging-aspect-extraction
user-invokable: false
description: Extracts how a repository logs (where logs are sent, and per module what it logs, the files that log, the log calls by level, structured vs string calls, sensitive-looking field names, error handlers that log nothing, request-id binding) into a LoggingSurfacePayload for /aspects --aspect logging.surface. Use when extracting the logging.surface aspect. Reads logger configuration and log call sites for pino, winston, bunyan, NestJS Logger, console, log4j/logback/slf4j, Serilog, Microsoft.Extensions.Logging, Python logging/structlog/loguru, Go slog/zap/zerolog/logrus, Ruby Logger — never runs the app or reads a log file.
license: MIT
compatibility: Claude Code plugin. Requires a synced spine (.provenmap/boards/<board>.json) so each scope can link to its module's node.
metadata:
  author: ProvenMap
  version: 0.1.0
---

# Logging Extraction (logging.surface aspect)

Extract **where this app's logs go** and **how each module logs**, and shape it into a
`LoggingSurfacePayload`:

`{ sinks: [ { slug, name, destination, transport, minLevel, format, redaction, environments[], declaredIn, textual, ownerSlug } ], scopes: [ { slug, name, about, libraries[], levels, files, callFiles[], structuredCalls, stringCalls, sensitiveFields[], silentErrorPaths, silentErrorSamples[], correlation, textual, ownerSlug } ] }`

A **sink** is one destination log lines are shipped to. A **scope** is one module's logging, summed
up: one row per spine node whose code logs. The platform shows both on the app's Logging tab.

## Golden rules

1. **Read code and config, never run.** No app boot, no log file, no log service query. Read logger
   set-up, transports, appenders and the log call sites.
2. **Counts, files and names only. Never a value.** A scope carries how many calls there are,
   the files they are in and the _names_ of fields. Never copy a log message, a logged value, a sample line, a DSN, an API key, a
   token or a connection string into any field. A `destination` is a name (`sentry`, `stdout`,
   `cloudwatch`, `datadog`, `loki`) or a file path the config states, never a URL with credentials.
3. **One scope per module, not per call and not per file.** Its `slug` and `ownerSlug` are the spine
   node's slug; `name` is the node's name. A module with no log call gets no row.
4. **`null` means "I did not read this", never "no" and never zero.** `structuredCalls`,
   `stringCalls`, `silentErrorPaths`, `correlation`, and a sink's `transport`, `minLevel`, `format`
   and `redaction` stay `null` unless you read them. Write `0` or `false` only when you looked and
   found none.
5. **Cite where you read it.** A sink carries `declaredIn: { file, line }` (the logger set-up or
   config file). Every call file, sensitive field and silent error sample carries its `file` and
   `line`.
6. **Leave `textual` empty** (`null`) and `owners` empty: they are the architect's.

## Sinks

Read the logger configuration: the root logger set-up, transports, appenders, handlers, and any
environment-specific config (`appsettings.Production.json`, `logback-spring.xml` profiles,
`NODE_ENV` branches).

| Field          | What to write                                                                                         |
| -------------- | ----------------------------------------------------------------------------------------------------- |
| `slug`         | The destination, kebab-case: `stdout`, `sentry`, `cloudwatch`, `app-log-file`                          |
| `name`         | Readable: `stdout`, `Sentry`, `CloudWatch Logs`                                                        |
| `destination`  | As the config names it. A service name, `stdout`/`stderr`, or a file path                             |
| `transport`    | The transport, appender or handler: `pino-pretty`, `RollingFileAppender`, `Serilog.Sinks.Seq`          |
| `minLevel`     | The lowest level shipped there, as configured (`info`, `WARN`)                                         |
| `format`       | `json` or `text`                                                                                       |
| `redaction`    | `true` when the config masks or drops fields (pino `redact`, a Serilog destructuring policy, a filter) |
| `environments` | The environments whose config turns it on; `[]` when it is on everywhere                               |
| `ownerSlug`    | The node whose code configures it, or `null`                                                           |

A logger that only writes to the console is one sink, `stdout`. An error tracker the logger ships
to (a Sentry transport or `captureException` in an error filter) is a sink.

## Scopes

For each spine node, read the files the board analysis lists under it.

- `about` — one short sentence, in your own words, on what the module's log lines record:
  `Records payment attempts and the provider errors that end them.` Write it from the call sites
  you read. Never quote a log message or a value; at most 200 characters; `null` when you read
  too few call sites to say.
- `libraries` — every logging library its code calls: `pino`, `winston`, `@nestjs/common Logger`,
  `console`, `slf4j`, `Serilog`, `logging`, `slog`. Two libraries in one module is worth showing;
  list both.
- `levels` — log calls by the level each is written at: `{ trace, debug, info, warn, error, fatal }`.
  Map a library's own names onto these (`verbose` → `trace`, `log` → `info`, `warning` → `warn`,
  `critical` → `fatal`). Count call sites in the source, not lines a run would emit.
- `files` — how many of the module's files contain at least one log call.
- `callFiles` — those files, most calls first: `{ file, line, levels }`, where `line` is the file's
  first log call and `levels` counts that file's calls the way the scope's `levels` does. At most
  100; `files` stays the true total. A scope's `levels` sum every file, listed or not.
- `structuredCalls` / `stringCalls` — calls that pass fields or an object
  (`logger.info({ orderId }, 'placed')`, `log.Information("Placed {OrderId}", id)`) against calls
  that build one string (`` logger.info(`placed ${orderId}`) ``, `"placed " + id`).
- `sensitiveFields` — a field or template name passed to a log call that reads as personal data or
  a secret: `email`, `phone`, `password`, `token`, `authorization`, `ssn`, `cardNumber`, `apiKey`,
  `address`, `dob`. Write `{ field, file, line }`: the **name** and where. Also list an object
  logged whole whose type plainly holds such fields (`logger.info({ user })` → `user`). At most 50.
- `silentErrorPaths` — `catch` blocks, error callbacks, `.catch(...)` handlers and `except` clauses
  that neither log nor rethrow nor return an error to the caller. `silentErrorSamples` lists up to
  20 as `{ file, line }`; the count stays the true total.
- `correlation` — whether the module's lines carry a request or trace id: `all` when the logger is
  bound to it (a child logger per request, MDC, `LogContext`, a pino mixin, an OpenTelemetry log
  bridge), `some` when only some call sites pass one, `none` when you looked and found neither.

## Sizing

A large repo has thousands of log calls. Count with search, per module, and read call sites only to
classify them; do not open every file. `callFiles` comes from the same search: group its matches
by file. Past 500 scopes, keep the modules with the most calls and
say how many you left out in your report.

## Worked example

```json
{
  "sinks": [
    {
      "slug": "stdout",
      "name": "stdout",
      "destination": "stdout",
      "transport": "pino",
      "minLevel": "info",
      "format": "json",
      "redaction": true,
      "environments": [],
      "declaredIn": { "file": "src/logger.ts", "line": 8 },
      "textual": null,
      "ownerSlug": "platform-logging"
    }
  ],
  "scopes": [
    {
      "slug": "checkout",
      "name": "Checkout",
      "about": "Records payment attempts and the provider errors that end them.",
      "libraries": ["pino"],
      "levels": { "debug": 4, "info": 21, "warn": 3, "error": 7 },
      "files": 9,
      "callFiles": [
        { "file": "src/checkout/pay.ts", "line": 31, "levels": { "info": 9, "warn": 2, "error": 4 } },
        { "file": "src/checkout/receipt.ts", "line": 18, "levels": { "debug": 4, "info": 5 } }
      ],
      "structuredCalls": 30,
      "stringCalls": 5,
      "sensitiveFields": [
        { "field": "email", "file": "src/checkout/receipt.ts", "line": 42 }
      ],
      "silentErrorPaths": 2,
      "silentErrorSamples": [
        { "file": "src/checkout/retry.ts", "line": 17 },
        { "file": "src/checkout/webhook.ts", "line": 88 }
      ],
      "correlation": "all",
      "textual": null,
      "ownerSlug": "checkout"
    }
  ]
}
```

---
name: analytics-aspect-extraction
user-invokable: false
description: Extracts a repository's product analytics (the analytics SDKs it sends to, and every named event with what it records, its properties and the places that send it) into an AnalyticsEventsPayload for /aspects --aspect analytics.events. Use when extracting the analytics.events aspect. Reads SDK set-up and track/page/screen/identify call sites for Segment, PostHog, Mixpanel, Amplitude, Google Analytics / gtag / dataLayer, RudderStack, Heap, Plausible, Firebase Analytics and in-house tracking wrappers, plus the support, replay and error tools that are told who the user is — never sends an event or reads the provider's dashboard.
license: MIT
compatibility: Claude Code plugin. Requires a synced spine (.provenmap/boards/<board>.json) so each provider and event can link to the node that sends it.
metadata:
  author: ProvenMap
  version: 0.1.0
---

# Analytics Extraction (analytics.events aspect)

Extract **which analytics providers this app sends to** and **every named event it sends**, and
shape it into an `AnalyticsEventsPayload`:

`{ providers: [ { slug, name, sdk, runtime, identifies, groups, identityTraits[], autocapture, consentGated, declaredIn, textual, ownerSlug } ], events: [ { slug, name, provider, about, callType, properties[], sites[], siteCount, runtime, textual, ownerSlug } ] }`

A **provider** is one analytics SDK or service. An **event** is one event name sent to one provider.
The platform shows both on the app's Analytics tab, and folds every app's events onto the workspace
root by name, so the same event sent by two apps with different properties shows there.

This is product analytics: what people do in the product. Message-broker events are
`event.catalog`; logs are `logging.surface`; error tracking and APM are not analytics, unless the
tool is told who the user is or records their session: see *Tools that receive user data*.

## Golden rules

1. **Read code, never send.** No app run, no network call, no provider dashboard or tracking plan
   export. Read SDK set-up and the call sites.
2. **Names only. Never a value.** An event carries its name and the _names_ of its properties.
   Never write a property value, a user id, a write key, an API key or a project token into any
   field.
3. **`name` is the event exactly as it is sent** (`Order Completed`, `checkout_started`). Do not
   tidy its case or spelling: the root matches events across apps by this string, and a difference
   in spelling between two apps is what an architect needs to see. The one name you supply is for
   a `page()` or `screen()` call that passes none: see `callType` below.
4. **One row per event name per provider.** `slug` is `<provider slug>/<event name>`. The same name
   sent to two providers is two rows. Every call site of one name is one row with many `sites`.
5. **A name you cannot read is left out, and reported.** When the name is built at runtime
   (`track(eventName)`, `` track(`${area}_clicked`) ``), do not guess. If an enum or constant map
   lists the possible names, extract each one, with the call site that takes the enum as its site.
   A name that a tracking plan, enum or registry declares and no code sends is not an event here
   either. Both go in your report: see *What you leave out, you report*.
6. **`null` means "I did not read this", never "no".** `runtime`, `identifies`, `groups`,
   `autocapture` and `consentGated` stay `null` unless you read them.
7. **Leave `textual` empty** (`null`), `owners` empty and `deprecated` false: they are the
   architect's.

## Providers

Find the SDK set-up: an `init`/`load` call, a provider component, a script snippet, a server
client constructed with a key.

| Field            | What to write                                                                                       |
| ---------------- | --------------------------------------------------------------------------------------------------- |
| `slug`           | The provider's name, lower-case: `posthog`, `segment`, `mixpanel`, `ga4`, `in-house`                 |
| `name`           | Readable: `PostHog`, `Segment`, `Google Analytics 4`                                                 |
| `sdk`            | The package imported: `posthog-js`, `@segment/analytics-node`; `null` for an in-house client         |
| `runtime`        | `client` (browser or app), `server`, or `both`                                                       |
| `identifies`     | `true` when the code calls `identify` (or sets a user id) for this provider                          |
| `groups`         | `true` when it calls `group` (or sets an account/company)                                            |
| `identityTraits` | The **names** of traits passed when identifying: `plan`, `role`, `email`                             |
| `autocapture`    | `true`/`false` from the SDK options in the code (PostHog `autocapture`, Heap, gtag `send_page_view`) |
| `consentGated`   | `true` when set-up or sending waits on a consent check (`opt_in_capturing`, a consent-manager guard) |
| `declaredIn`     | `{ file, line }` of the set-up                                                                       |
| `ownerSlug`      | The node whose code initialises it, or `null`                                                        |

An in-house wrapper (`analytics.track(...)` in a shared module) is not itself a provider: follow it
to the SDK it forwards to, and attribute its events to that provider. If it forwards to no SDK and
keeps named user actions in the company's own endpoint, queue or database table, the provider is
`in-house`. An in-house store identifies people when its rows carry a user id or an email:
`identifies` is `true`, and `identityTraits` are the names of the identity fields every row
carries (`actorEmail`, `userId`).

`autocapture` is `false` when the set-up switches the SDK's own capture off
(`autocapture: false`, gtag `send_page_view: false`) and `true` when it switches it on. A setting
kept in the provider's admin console is not in the code: leave `null` when the code says nothing.

**Look for the repo's own usage store before you finish.** It is often not called analytics, and
no SDK name finds it. Search for the tables, services and clients that record named user actions
(words like usage, activity, audit, event log, telemetry), and for a `record`, `log` or `emit`
method that takes an action or event name. Read what you find:

- It keeps a record of product use that something counts, rolls up or reports on: it is the
  `in-house` provider, and each action name it is called with is an event.
- It is only an audit or security trail that nothing reads as usage: it is not analytics. Name it
  in your report as left out, with that reason.

Look on the server as well as in the web app: a site that sends to an SDK in the browser often
keeps its own record behind the API. A step stamped by name (`stampStep(email, "firstLoginAt")`)
and an open or click written from a mail provider's webhook are events of the `in-house`
provider, named as the code names them. A count with no name (a view counter column, an
active-users figure worked out from sessions) is not an event: report it as left out.

The board keeps a provider's events only while the payload names the provider. One you do not
find is one the push would remove, so the push stops when a provider the board holds events for
is missing: read the code for it and extract it, never drop it to get past the stop.

## Events

Find every call that sends a named event: `track`, `capture`, `logEvent`, `gtag('event', …)`,
`dataLayer.push({ event: … })`, `page`, `screen`, and calls through the repo's own wrapper.

- `provider` — the provider row's `slug`.
- `about` — one short sentence, in your own words, on what the user or system did when the event
  is sent: `Sent when a buyer confirms an order on the checkout page.` Write it from the call
  sites you read. When the count would mislead someone reading the name, say why: sent before the
  work it names has finished, on every keystroke, in one mode only, for agents as well as people.
  Never a property value; at most 200 characters; `null` when the call sites do not show it.
- `callType` — `track` for an action, `page` for a page view, `screen` for a mobile screen view.
  A `page()` or `screen()` call that passes no name is still a call the code makes: write one row
  per provider with `name` `page` (or `screen`), the same `callType`, every such call as a site,
  the property names it passes, and an `about` that says no name is given and when it runs
  (`Sent on every route change, with no page name.`). Only page views the SDK sends with no call
  in the code are not events; `autocapture` on the provider covers those.
- `properties` — `{ name, type, sensitive }` per property key, merged across the event's call
  sites. `type` as the code types it (`string`, `number`, `OrderId`), `null` when untyped.
  `sensitive: true` when the **name** reads as personal data: `email`, `phone`, `name`, `address`,
  `ip`, `dob` (`actorEmail`, `firstName`). A name that says who acted and not what the value is
  (`actor`, `createdBy`, `claimedBy`, `owner`) is not enough: read the type or the expression
  passed, and mark it only when that is an email, a person's name or another of the above
  (`actor: 'person' | 'agent'` is not). At most 100.
- `sites` — `{ file, line }` for each place that sends it, at most 50. `siteCount` is the true
  total when there are more. **A site is the code that does the thing, never the helper it
  calls.** See *Events sent through a helper*.
- `runtime` — `client` or `server`, from where the call sites run.
- `ownerSlug` — the spine node that sends it from the most places; `null` if unsure.

A typed tracking plan in the repo (a generated Typewriter/Avo client, a typed `events.ts`) is the
best source for names and property types: read it first, then find the call sites.

### Events sent through a helper

Services often wrap the send in a small helper: `recordGraphChanged(id, detail, args)` whose body
calls `audit.record({ action: 'graph.changed', … })`, or `recordAudit(action, item)` that every
method of the class calls with a different name. The helper's line is where the send is written,
not where the event happens.

- **Sites are the helper's callers.** Find every call of the helper and write each as a site.
  Leave the helper's own line out. A helper that takes the name as an argument gives each caller
  to the event that caller names.
- **Follow it until the code does the thing.** When the caller is itself only a wrapper
  (`withPushAudit(…)` around `recordPush`), go up again. Stop at the method that handles the
  request, the click or the job.
- **Properties are the helper's and the callers' together.** The helper adds some (`orgId`,
  `actorEmail`); each caller passes the rest (`via`, `nodes`, `edges`). Merge both.
- **A helper nothing calls** has no site: its event is a name declared and never sent.
- A function that only forwards a name and properties it is given (`trackEvent(name, params)`) is
  the repo's wrapper, not this kind of helper: its callers were always the sites.

## Tools that receive user data

Some third-party tools are not analytics SDKs and are still told who the user is or record what
they do: a support or chat widget that calls `setUser` or sets custom attributes, session replay,
an error tracker that sets a user. An architect reading the board for "who is told who our users
are" needs them beside the analytics providers.

Write each as a **provider row with no events**:

- `identifies` `true` when the code passes it a user id, email or name; `identityTraits` the
  names of everything passed about the person or their session, custom attributes included
  (`email`, `name`, `workspaceId`, `route`).
- `autocapture` `true` when it records sessions or page activity on its own (session replay, also
  replay only on error), `false` when the code switches that off.
- `consentGated`, `runtime`, `sdk`, `declaredIn` and `ownerSlug` as for any provider.

A tool that is given no user and records no session (an error tracker with neither, a captcha, a
video embed) is not a row. Never write events for these tools: errors and chat messages are not
product events.

## What you leave out, you report

The board shows what the code sends, so some things you read do not become rows. Name each one in
your report and under **Left** in the Outcome, with the reason, never silently:

- **Names built at runtime** that no enum or map lists: the call site (`file:line`) and that its
  name is decided when the app runs.
- **Names declared and never sent** (in a tracking plan, enum or registry, with no call site): the
  names, and that no code sends them yet.
- **Events past the cap of 1000**: how many were left out.
- **A store of user actions you judged not to be analytics** (an audit or security trail): the
  file that declares it, and why.
- **Counts with no event name** (a view counter, an active-users figure): where it is counted,
  and what reads it.

When nothing was left out, say nothing.

## Worked example

```json
{
  "providers": [
    {
      "slug": "posthog",
      "name": "PostHog",
      "sdk": "posthog-js",
      "runtime": "client",
      "identifies": true,
      "groups": true,
      "identityTraits": ["plan", "role"],
      "autocapture": false,
      "consentGated": true,
      "declaredIn": { "file": "src/analytics/posthog.ts", "line": 12 },
      "textual": null,
      "ownerSlug": "web-shell"
    }
  ],
  "events": [
    {
      "slug": "posthog/Order Completed",
      "name": "Order Completed",
      "provider": "posthog",
      "about": "Sent when a buyer confirms an order on the checkout page.",
      "callType": "track",
      "properties": [
        { "name": "orderId", "type": "string", "sensitive": false },
        { "name": "total", "type": "number", "sensitive": false },
        { "name": "email", "type": "string", "sensitive": true }
      ],
      "sites": [{ "file": "src/checkout/confirm.tsx", "line": 64 }],
      "siteCount": 1,
      "runtime": "client",
      "textual": null,
      "ownerSlug": "checkout"
    }
  ]
}
```

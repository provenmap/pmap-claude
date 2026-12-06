---
name: analytics-aspect-extraction
user-invokable: false
description: Extracts a repository's product analytics (the analytics SDKs it sends to, and every named event with what it records, its properties and the places that send it) into an AnalyticsEventsPayload for /aspects --aspect analytics.events. Use when extracting the analytics.events aspect. Reads SDK set-up and track/page/screen/identify call sites for Segment, PostHog, Mixpanel, Amplitude, Google Analytics / gtag / dataLayer, RudderStack, Heap, Plausible, Firebase Analytics and in-house tracking wrappers — never sends an event or reads the provider's dashboard.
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
`event.catalog`; logs are `logging.surface`; error tracking and APM are not analytics.

## Golden rules

1. **Read code, never send.** No app run, no network call, no provider dashboard or tracking plan
   export. Read SDK set-up and the call sites.
2. **Names only. Never a value.** An event carries its name and the _names_ of its properties.
   Never write a property value, a user id, a write key, an API key or a project token into any
   field.
3. **`name` is the event exactly as it is sent** (`Order Completed`, `checkout_started`). Do not
   tidy its case or spelling: the root matches events across apps by this string, and a difference
   in spelling between two apps is what an architect needs to see.
4. **One row per event name per provider.** `slug` is `<provider slug>/<event name>`. The same name
   sent to two providers is two rows. Every call site of one name is one row with many `sites`.
5. **A name you cannot read is left out.** When the name is built at runtime
   (`track(eventName)`, `` track(`${area}_clicked`) ``), do not guess. If an enum or constant map
   lists the possible names, extract each one, with the call site that takes the enum as its site.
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
| `autocapture`    | `true`/`false` from the SDK options (PostHog `autocapture`, Heap, GA enhanced measurement)           |
| `consentGated`   | `true` when set-up or sending waits on a consent check (`opt_in_capturing`, a consent-manager guard) |
| `declaredIn`     | `{ file, line }` of the set-up                                                                       |
| `ownerSlug`      | The node whose code initialises it, or `null`                                                        |

An in-house wrapper (`analytics.track(...)` in a shared module) is not itself a provider: follow it
to the SDK it forwards to, and attribute its events to that provider. If it posts to the company's
own endpoint, the provider is `in-house`.

## Events

Find every call that sends a named event: `track`, `capture`, `logEvent`, `gtag('event', …)`,
`dataLayer.push({ event: … })`, `page`, `screen`, and calls through the repo's own wrapper.

- `provider` — the provider row's `slug`.
- `about` — one short sentence, in your own words, on what the user or system did when the event
  is sent: `Sent when a buyer confirms an order on the checkout page.` Write it from the call
  sites you read. Never a property value; at most 200 characters; `null` when the call sites do
  not show it.
- `callType` — `track` for an action, `page` for a page view, `screen` for a mobile screen view.
  Automatic page views with no name in code are not events here; `autocapture` on the provider
  covers them.
- `properties` — `{ name, type, sensitive }` per property key, merged across the event's call
  sites. `type` as the code types it (`string`, `number`, `OrderId`), `null` when untyped.
  `sensitive: true` when the **name** reads as personal data: `email`, `phone`, `name`, `address`,
  `ip`, `dob`. At most 100.
- `sites` — `{ file, line }` for each place that sends it, at most 50. `siteCount` is the true
  total when there are more.
- `runtime` — `client` or `server`, from where the call sites run.
- `ownerSlug` — the spine node that sends it from the most places; `null` if unsure.

A typed tracking plan in the repo (a generated Typewriter/Avo client, a typed `events.ts`) is the
best source for names and property types: read it first, then find the call sites.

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

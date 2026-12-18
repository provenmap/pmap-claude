---
name: board-writing
user-invokable: false
description: How to write the words of a ProvenMap board and its elements — the one contract for every flow that authors them. Use whenever you write a board's description or narrative (mdContent, metadata.detailedDescription), or a node's or edge's description and detailedDescription (/setup, /new-app, board initialisation, /board edits, /analyze and its analyzer agents). Covers who the reader is, what each field answers, the rules with a bad/good pair, and where gate overrides go.
metadata:
  author: ProvenMap
  version: 1.0.0
---

# Writing a board's words

Every flow that writes a board's, node's or edge's words follows this contract. The schemas and
tool calls live with each flow; the words live here.

## The reader

Someone new to this system: an engineer joining the team, an architect reviewing it, a product
lead asking what it does. The other reader is the coding agent that gets the board as context
before it changes the code. They read the words in the board's Documentation panel, the hub's
*About this system* card, an element's inspector, or an agent brief, **next to the picture**.
The picture already shows the boxes and lines. The words say what the picture can't: what the
system does, for whom, how it works, what it's built with, and what to know before changing it.

## What each field answers

| Field | Answers | Example |
| --- | --- | --- |
| Board `description` (one line, ≤ 500 chars) | What this system or part does, and for whom | "Takes orders from the web shop and the mobile app, charges cards and hands paid orders to the warehouse." |
| Board narrative (`mdContent` on a workspace board, `metadata.detailedDescription` on an analysed board) | A short markdown page. Use the sections that apply, in this order: **What it does** (the business capability, who uses it); **How it works** (the main parts and what each owns, plus the one or two flows that matter: an order, a sign-in, a nightly import); **Built with** (languages, frameworks, platforms, and the outside services it uses, each with what it is used for); **Before you change it** (shared data, contracts other systems call, known fragile spots) | see below |
| Landscape root narrative | What the organisation does and for whom, its products, the systems and the part each plays in the business, the people who use them, the outside services the estate depends on | |
| Node `description` (one line) | What this part does, in the system's own terms. Not its name or type restated | "Prices a basket: discounts, tax and shipping." |
| Node `detailedDescription` | What it is responsible for, the data it owns, the interfaces it offers, its technology, and where it lives in the repo (a path, so an agent can find it) | |
| Edge `description` / `detailedDescription` | What passes between the two and why | "Sends paid orders for fulfilment over a queue." Not "connects Checkout to Warehouse." |

## The rules

1. **Lead with what it does.** The first sentence is about THEIR system: its job, its users, its
   data. Never about the diagram.
2. **Name real things:** business capabilities, user types, the data, the technologies, the
   outside services and what each is used for. "Stripe for card payments" beats "a payment
   provider"; "orders and refunds" beats "transactional data".
3. **Never narrate the map.** These fields never mention how the board was made or what it
   looks like:
   - how it was built: scan, interview, testimony, inferred, scaffold, drawn, mapped on a date;
   - its shape: "this board shows", counts of nodes or edges, containers, grouping, root level,
     layers, drill-downs, slugs, archetypes;
   - the tool's state: bound or not yet bound, pushes, /sync, empty attributes, provenance,
     what a future run will reconcile;
   - your modelling choices, like "no ownership container was drawn" or "left flat at this size".

   That bookkeeping already lives in the plan, each edge's `source`, the gate reports and the
   board's own fields. Say it to the architect in chat, and never write it into the board.
4. **Say only what is known:** the interview's answers, a bound document, the code you read.
   When something is unknown, leave it out. Never write that it is missing ("owner not
   supplied", "stage left blank"): the empty attribute already shows that.
5. **Short and plain.** A narrative fits on one screen. Every sentence carries a fact a newcomer
   or an agent would act on. No buzzwords, no restating the name, no "this component is
   responsible for handling the management of".

### Bad / good

Bad, a landscape narrative that describes the map:

> **Provenance of the edges** — the 24 connections were inferred at scaffold time from repository
> identity, not asserted by the architect. **Grouping** — one container only; infrastructure sits
> at root level because it is cross-cutting. **Not yet bound** — app boards are born empty.

Good, the same landscape described for a newcomer:

> **What we do** — We sell furniture online to homeowners and to trade buyers on account.
>
> **The systems** — *Storefront* (Next.js) is where customers browse and order. *Orders* (Java)
> takes payment and sends paid orders to *Warehouse*, which plans picking and delivery.
> *Back office* is where staff handle refunds and trade accounts.
>
> **Built with** — AWS (ECS, RDS Postgres, Lambda for image resizing); Stripe for card payments,
> Auth0 for customer sign-in, Sentry for error tracking.
>
> **Before you change it** — Orders and Warehouse share the order schema; a field change there
> needs both teams.

## Gate overrides

Some gates stand down on a marker line: `Grouping rationale:` on a container,
`Drill-down rationale:` on a container kept inline. The gates read the marker in either field,
so put it as the **last line of the element's `detailedDescription`**. The one-line
`description` shows on the canvas and stays about the system. Write the line as one sentence
about the system, not the diagram: "Grouping rationale: the outside vendors we pay for and
manage by contract." Not "Grouping rationale: grouped because they are all external."

A script-written fact block (the marker-delimited block in an analysed element's
`detailedDescription`) stays exactly as written. Your words go around it.

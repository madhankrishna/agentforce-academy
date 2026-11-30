---
slug: dc-web-mobile
title: "Web & mobile engagement data (SDKs)"
module: m03
level: intermediate
duration: 40
roles: [developer, admin, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
statusNote: "SDK names and setup screens for website and mobile connectors have changed across releases. Confirm the current Web/Mobile SDK documentation for your org."
objectives:
  - Capture website and app behavior with Data 360 web/mobile connectors and SDKs
  - Design an event schema (identity, product, cart events)
  - Link anonymous behavior to known individuals responsibly
references:
  - { title: "Data 360 Integrations guide (web & mobile connectors)", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [data-stream, identity-resolution, unified-individual]
checkpoints:
  - id: cp-event-schema
    after: technical
    question: "Design the minimum event schema Northwind's app should send for product views and add-to-cart, and explain how an anonymous visitor becomes linked to Priya's profile."
    passScore: 70
    rubric:
      concepts:
        - { label: "Event fields: event id, type, timestamp, product/sku, device id", keywords: ["event id", "timestamp", "sku", "device"] }
        - { label: "Identity event when user logs in (email/loyalty id)", keywords: ["login", "identity event", "identify", "loyalty", "email"] }
        - { label: "Identity resolution links device/anonymous profile to known individual", keywords: ["identity resolution", "link", "unif"] }
        - { label: "Consent respected before tracking", keywords: ["consent", "opt"] }
      misconceptions: []
    ideal: "Each event carries event_id, event_type (PRODUCT_VIEW, ADD_TO_CART), event_time, sku, price, device_id/anonymous id. When the user logs in, the app sends an identity event with loyalty number/email, associating the device id with a known party identifier. Identity resolution (party identification / contact points) then links the anonymous engagement to Priya's unified individual. Tracking only starts after consent per the privacy policy."
quiz:
  - q: "What links anonymous web events to a known customer?"
    options: ["An identity event (login) captured with a known identifier, then identity resolution", "Guessing by IP", "Segments", "Activation"]
    answer: 0
    explanation: "Known identifiers + identity resolution."
  - q: "Web/app events belong in which stream category?"
    options: ["Engagement", "Profile", "Other"]
    answer: 0
    explanation: "Time-stamped behavior."
  - q: "Before tracking you must…"
    options: ["Respect consent preferences", "Collect passwords", "Disable cookies everywhere", "Nothing"]
    answer: 0
    explanation: "Privacy and consent come first."
interview:
  - level: intermediate
    q: "How do you keep web event data useful and cheap?"
    a: "A small, governed event schema (only events used by insights/segments/agents), consistent product ids, identity events at login, consent gating, and sampling/aggregation for noisy events."
---

## Concept introduction

Website and mobile behavior reaches Data 360 through **web and mobile connectors** and their **SDKs**, which send events (page/product views, cart actions, identity events) as **Engagement** data. Identity events at login let identity resolution link a device's anonymous history to a known person.

## Business scenario

Priya browsed jackets 7 times in the app. Northwind wants that signal on her profile and in the agent's recommendations.

## Architecture

```mermaid
flowchart LR
  APP[App / site + SDK] -->|product_view, add_to_cart| C[Web/Mobile connector] --> DLO[(Engagement DLO)]
  APP -->|identity event at login| C
  DLO --> DMO[Product Browse Engagement] --> IR[Identity resolution] --> UI[Unified Individual]
```

## Technical explanation

- Define an event schema in the connector; SDK sends events matching it.
- Include stable product ids that match your catalog.
- Identity events carry known identifiers (email, loyalty number).
- Consent: initialize tracking only after consent.

## Step-by-step implementation

1. Create the website/mobile connector; define the schema.
2. Install the SDK; send `product_view` and `add_to_cart` events.
3. Send an identity event on login.
4. Create data streams and map to engagement DMOs and party identification.
5. Validate in Data Explorer.

## Admin approach

Admins configure the connector, streams and mappings and work with marketing on which events matter.

## Developer approach

```javascript title="Event shape (illustrative — use the SDK's documented API)" label=illustrative
sdk.sendEvent({ interaction: { name: "PRODUCT_VIEW" },
  catalogObject: { type: "Product", id: "JK-TRL-01" } });
sdk.sendEvent({ interaction: { name: "LOGIN" },
  user: { identities: { loyaltyNumber: "NW-77810" } } });
```

## Real-world example

Product ids in web events used marketing slugs, not SKUs; nothing joined to the catalog. Standardizing on SKU fixed recommendations.

## Common mistakes

- Tracking everything; inconsistent product ids; no identity event; ignoring consent.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Events not on profiles | Add identity events; check party identification mapping |
| Products don't join | Use catalog SKUs |

## Best practices

- Minimal governed schema; consent first; SKU ids.

## Hands-on lab

**Lab 3.4 (runnable).** In the SQL Lab, list Priya's (UI-001) web events by time.

**Expected result:** four product views and one add-to-cart between 15 and 18 Nov 2026.

## Practical assessment

Complete the assessment below (70% to pass).

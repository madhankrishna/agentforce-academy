---
slug: dc-data-transforms
title: "Batch & streaming data transforms"
module: m04
level: intermediate
duration: 45
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Distinguish formula fields, batch data transforms and streaming data transforms
  - Normalize identifiers (email, phone) before identity resolution
  - Choose batch vs streaming transforms by latency and complexity
  - Validate transform output and handle failures
references:
  - { title: "Trailhead: Unlock Your Data with Data 360 (connect & model data)", url: "https://trailhead.salesforce.com/content/learn/modules/unlock-your-data-with-data-cloud-trailmix", kind: trailhead }
  - { title: "Data 360 Integrations guide", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [dlo, dmo, identity-resolution]
checkpoints:
  - id: cp-transform-choice
    after: technical
    question: "For each requirement, choose formula field, batch transform or streaming transform and justify: (1) lower-case emails on the web stream; (2) join OMS orders with order lines to compute order totals nightly; (3) flag high-value cart additions within seconds for a real-time offer."
    passScore: 70
    rubric:
      concepts:
        - { label: "(1) formula field — row-level cleanup at ingestion", keywords: ["formula"] }
        - { label: "(2) batch transform — joins/aggregations on a schedule", keywords: ["batch"] }
        - { label: "(3) streaming transform — near-real-time", keywords: ["streaming"] }
        - { label: "Reasoning about latency/complexity", keywords: ["real time", "real-time", "latency", "join", "aggregate", "row-level", "per row", "schedule"] }
      misconceptions: []
    ideal: "(1) Formula field on the stream: LOWER(TRIM(email)) is a simple per-row normalization at ingestion. (2) Batch data transform: it joins two DLOs and aggregates, which batch transforms are designed for, and nightly latency is fine. (3) Streaming transform: it reacts to individual events with low latency, feeding real-time use cases. Output of transforms lands in DLOs that you map to DMOs."
quiz:
  - q: "Where should you normalize email casing for identity resolution?"
    options: ["In the segment", "At ingestion (formula field) or a transform before mapping", "In the activation", "In the prompt template"]
    answer: 1
    explanation: "Clean identifiers before they reach contact point DMOs."
  - q: "Which is a typical batch transform use case?"
    options: ["Joining and aggregating multiple DLOs on a schedule", "Changing the UI theme", "Sending an email", "Calling Apex"]
    answer: 0
    explanation: "Batch transforms do heavier joins/aggregations."
  - q: "Transforms write their output to…"
    options: ["A target DLO you then map", "A CRM object", "A Flow", "Nowhere"]
    answer: 0
    explanation: "Transform output lands in a DLO, which you map to DMOs."
interview:
  - level: intermediate
    q: "Why normalize data before identity resolution even though match rules support normalized matching?"
    a: "Normalization at ingestion produces clean, consistent values everywhere — in segments, activations, agent grounding and exports — not just in matching. It also lets you handle source-specific quirks (local phone formats, role emails) that generic normalization can't."
---

## Concept introduction

Raw source data is rarely ready for unification. Data 360 offers three tools:

| Tool | Scope | Typical use |
|---|---|---|
| **Formula fields** (on a data stream) | Per row, at ingestion | Lower-case email, build composite keys, clean phone |
| **Batch data transforms** | Multiple DLOs, joins, aggregations; scheduled | Order totals, deduping, reshaping |
| **Streaming data transforms** | Per event, near-real-time | Filter/reshape streaming engagement for fast use cases |

## Business scenario

Northwind's CRM has `098450 12345`, the OMS has `+91 98450 12345`, the app has `+919845012345`. Emails differ by case. OMS order lines must be rolled up to order totals. Marketing wants real-time "added a jacket to cart" signals.

## Architecture

```mermaid
flowchart LR
  RAW[(Raw DLOs)] --> F[Formula fields<br/>normalize email/phone]
  RAW --> BT[Batch transform<br/>orders + lines → totals]
  EVT[(Streaming events)] --> ST[Streaming transform<br/>high-value cart adds]
  F & BT & ST --> OUT[(Target DLOs)] --> MAP[Map to DMOs] --> IR[Identity resolution & insights]
```

## Technical explanation

- Formula fields are defined when creating/editing a stream and computed for each ingested row.
- Batch transforms are built visually (nodes: input, join, filter, aggregate, formula, output) and run on a schedule; output DLOs are mapped like any other.
- Streaming transforms process records as they arrive (SQL-style definitions) for low-latency needs.
- Keep transforms **idempotent** and document input/output contracts.

## Step-by-step implementation

1. Web stream → **Edit** → add formula field `email_norm = LOWER(TRIM(email))`; map `email_norm` to Contact Point Email.
2. Add a phone formula that strips non-digits and applies the country code rule your data needs; map to E.164 phone field.
3. Data Transforms → **New** → *Batch* → inputs `OMS_Order`, `OMS_Order_Line` → join on order_id → aggregate SUM(line_total) → output DLO `OMS_Order_Total` → schedule daily → map to Sales Order total.
4. For real-time: Data Transforms → New → *Streaming* → filter cart events where value > 150 → output DLO → use in a streaming insight/data action.
5. Validate outputs in Data Explorer against a hand-checked sample.

## Admin approach

Formula fields and visual batch transforms are declarative. Keep a **test sample** (10 records with known expected output) and compare after every change.

## Developer approach

Developers write and review streaming transform SQL, version transform definitions alongside other metadata, and add data-quality assertions (row counts, null rates) to monitoring.

```sql title="Streaming transform — illustrative shape" label=illustrative
SELECT event_id__c, unified_id__c, sku__c, cart_value__c, event_time__c
FROM   App_Cart_Event__dll
WHERE  cart_value__c > 150
```

## Real-world example

Normalizing phones to E.164 at ingestion raised one retailer's phone-based matches by a third, because local formats (leading 0) previously never matched international formats.

## Common mistakes

- Normalizing only in match rules, not in the data.
- Fan-out joins in batch transforms doubling totals.
- Using streaming transforms for heavy joins.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Transform output empty | Join key mismatch (types/case) | Normalize keys; check types |
| Totals inflated | Many-to-many join | Aggregate before join |
| Formula errors | Null inputs | Guard with null checks |

## Best practices

- Normalize identifiers as early as possible.
- One purpose per transform; clear naming.
- Test with known-answer samples.

## Hands-on lab

**Lab 4.1 (simulated).** Open the Admin Playground identity simulator and note the normalized phone shown next to each record. Write the normalization rules (as pseudo-formulas) that produce those values from the raw formats.

**Expected result:** strip non-digits; if the original started with "+", keep it; drop a leading "0" and prefix the country code otherwise.

## Practical assessment

Complete the assessment below (70% to pass).

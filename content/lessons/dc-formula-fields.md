---
slug: dc-formula-fields
title: "Formula fields at ingestion"
module: m04
level: intermediate
duration: 30
roles: [admin, developer]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Add formula fields to data streams for normalization and derived keys
  - Handle nulls and type conversions safely
  - Know when formulas are the wrong tool
references:
  - { title: "Trailhead: Unlock Your Data with Data 360 (trailmix)", url: "https://trailhead.salesforce.com/content/learn/modules/unlock-your-data-with-data-cloud-trailmix", kind: trailhead }
related: [data-stream, dlo, identity-resolution]
checkpoints:
  - id: cp-formula-use
    after: technical
    question: "List three good uses of formula fields on Northwind's streams and one requirement that should NOT be a formula field, explaining why."
    passScore: 65
    rubric:
      concepts:
        - { label: "Normalize identifiers (lower-case email / phone)", keywords: ["lower", "normaliz", "trim"] }
        - { label: "Derive composite/prefixed keys", keywords: ["key", "concat", "prefix"] }
        - { label: "Derive simple flags/categories per row", keywords: ["flag", "category", "derive", "map value", "status"] }
        - { label: "Not for cross-row aggregation (use transforms/insights)", keywords: ["aggregat", "across rows", "join", "insight", "transform"] }
      misconceptions: []
    ideal: "Good uses: LOWER(TRIM(email)) for matching; composite keys like region-order_id; per-row flags such as is_vip_tier or mapping source status codes to a standard value. Not a formula: 'total spend per customer' — it aggregates across rows/objects, so it belongs in a calculated insight (or a batch transform), not a per-row formula."
quiz:
  - q: "Formula fields operate…"
    options: ["Per row at ingestion", "Across all rows", "Only in segments", "Only in Apex"]
    answer: 0
    explanation: "Row-level derivations."
  - q: "Best tool for lifetime value?"
    options: ["Calculated insight", "Formula field", "Activation", "Data space"]
    answer: 0
    explanation: "Aggregations belong in insights."
  - q: "Why guard formulas against nulls?"
    options: ["Null inputs can produce errors or empty keys", "Nulls are faster", "No reason", "Required by consent"]
    answer: 0
    explanation: "Defensive formulas keep data clean."
interview:
  - level: intermediate
    q: "Formula field vs batch transform?"
    a: "Formula: simple per-row derivation on one stream at ingestion. Batch transform: joins, aggregations, reshaping across DLOs on a schedule."
---

## Concept introduction

**Formula fields** add derived columns to a data stream at ingestion — computed per row from that row's values. They're ideal for **normalization** and **keys**.

## Business scenario

Northwind's sources disagree on email case, phone format and status codes (`DLY`, `Delayed`, `DELAYED`).

## Architecture

```mermaid
flowchart LR
  RAW[Source row] --> F1[email_norm = LOWER TRIM email]
  RAW --> F2[order_key = region-order_id]
  RAW --> F3[status_std = mapped value]
  F1 & F2 & F3 --> DLO[(DLO with derived fields)] --> MAP[Mapping]
```

## Technical explanation

- Formulas use the stream's fields and supported functions (text, logical, date, math).
- Output types must match how you map them.
- Guard against nulls (`IF(ISBLANK(x), …)`-style logic).
- Cross-row logic → transforms or insights.

## Step-by-step implementation

1. Open the stream → **New Formula Field**.
2. `email_norm`: lower-case + trim email.
3. `order_key`: concatenate region and order id.
4. `status_std`: map source codes to a standard set.
5. Map formula outputs instead of raw fields.

## Admin approach

Declarative. Document each formula's purpose in the mapping spec.

## Developer approach

Prototype the logic in SQL first:

```sql title="Prototype normalization (SQL Lab)" label=executable
SELECT unified_id, LOWER(TRIM(email)) AS email_norm,
       CASE WHEN status IN ('DLY','Delayed','DELAYED') THEN 'DELAYED' ELSE UPPER(status) END AS status_std
FROM unified_individual LEFT JOIN sales_order USING (unified_id);
```

## Real-world example

Mapping three status spellings to one value made a "delayed orders" segment accurate overnight.

## Common mistakes

- Aggregations in formulas; null handling forgotten; mapping raw instead of normalized fields.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Formula errors on some rows | Add null/format guards |
| Matching unchanged | Map the normalized field, not the raw one |

## Best practices

- Normalize early; map derived fields; document.

## Hands-on lab

**Lab 4.2 (runnable).** Run the prototype query in the SQL Lab.

**Expected result:** every email lower-case; statuses standardized.

## Practical assessment

Complete the assessment below (70% to pass).

---
slug: dc-data-quality
title: "Data quality, duplicates and incomplete records"
module: m04
level: intermediate
duration: 35
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Define data-quality dimensions for unification and AI grounding
  - Measure fill rates, validity and duplicates with SQL
  - Decide fix-at-source vs fix-in-Data 360
references:
  - { title: "Trailhead: Unlock Your Data with Data 360 (trailmix)", url: "https://trailhead.salesforce.com/content/learn/modules/unlock-your-data-with-data-cloud-trailmix", kind: trailhead }
related: [identity-resolution, dmo, grounding]
checkpoints:
  - id: cp-dq-plan
    after: technical
    question: "Propose four data-quality checks for Northwind's profile data and say where each issue should be fixed."
    passScore: 70
    rubric:
      concepts:
        - { label: "Completeness / fill rate of contact points", keywords: ["fill rate", "completeness", "missing", "null"] }
        - { label: "Validity (email/phone format)", keywords: ["valid", "validity", "validate", "format"] }
        - { label: "Duplicates / uniqueness", keywords: ["duplicate", "unique"] }
        - { label: "Freshness / timeliness", keywords: ["fresh", "freshness", "stale", "timeliness", "timely"] }
        - { label: "Fix at source where possible", keywords: ["at source", "source system", "upstream"] }
      misconceptions: []
    ideal: "Checks: (1) fill rate of email/phone per source — fix capture at source forms; (2) validity of email and E.164 phone — validate at source, normalize in Data 360 formulas; (3) duplicate primary keys/records — fix keys in the producer, rely on identity resolution for cross-source duplicates; (4) freshness per stream — fix producer schedules. Track trends weekly; fix at source whenever possible, normalize in Data 360 when not."
quiz:
  - q: "Why does data quality matter for agents?"
    options: ["Grounding on wrong data produces confident wrong answers", "It doesn't", "Agents fix data", "Only for reports"]
    answer: 0
    explanation: "Garbage in, grounded garbage out."
  - q: "Cross-source duplicates are primarily handled by…"
    options: ["Identity resolution", "Deleting CRM records", "Segments", "Activation"]
    answer: 0
    explanation: "Unification links them."
  - q: "Best long-term fix for invalid emails?"
    options: ["Validation at the source capture point", "Ignoring them", "Prompt instructions", "More credits"]
    answer: 0
    explanation: "Fix upstream."
interview:
  - level: architect
    q: "How do you run a data-quality program for Data 360?"
    a: "Define dimensions and thresholds per critical field, measure automatically, publish a scorecard with owners per source, fix at source, normalize where you can't, and gate AI use cases on minimum quality."
---

## Concept introduction

Data quality dimensions: **completeness**, **validity**, **uniqueness**, **consistency**, **timeliness**. Unification and AI grounding both amplify bad data, so measure before you build.

## Business scenario

Northwind's agent greeted a customer by a misspelled name because one source had a typo and "most frequent" reconciliation tied.

## Architecture

```mermaid
flowchart LR
  SRC[Sources] --> CHK[DQ checks: fill · validity · dupes · freshness] --> SC[Scorecard + owners]
  SC --> FIX1[Fix at source]
  SC --> FIX2[Normalize in Data 360]
```

## Technical explanation

- Fill rate = non-null / total for key fields.
- Validity via patterns (email regex, E.164).
- Duplicates within a source → key problems; across sources → identity resolution.
- Reconciliation rules depend on quality signals (last updated dates must be mapped).

## Step-by-step implementation

1. Choose critical fields (email, phone, name, order status).
2. Write SQL checks; schedule them.
3. Set thresholds and owners; publish a weekly scorecard.
4. Fix upstream; normalize in Data 360 where needed.

## Admin approach

Admins own the scorecard and coordinate source owners.

## Developer approach

```sql title="Fill rate & validity (SQL Lab)" label=executable
SELECT COUNT(*) AS customers,
       ROUND(100.0 * SUM(email IS NOT NULL) / COUNT(*), 1) AS email_fill_pct,
       SUM(email NOT LIKE '%_@_%._%') AS invalid_emails,
       SUM(phone NOT LIKE '+%') AS non_e164_phones
FROM unified_individual;
```

## Real-world example

A 62% phone fill rate in one source explained low match rates; fixing the checkout form raised it above 90% in two months.

## Common mistakes

- Building insights before measuring quality; fixing only in Data 360.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Wrong name on profile | Check reconciliation + source typos |
| Low consolidation | Check identifier fill rates |

## Best practices

- Measure, own, fix upstream, gate AI on quality.

## Hands-on lab

**Lab 4.3 (runnable).** Run the quality query in the SQL Lab.

**Expected result:** 10 customers, 100% email fill, 0 invalid emails, 0 non-E.164 phones in the simulated unified table.

## Practical assessment

Complete the assessment below (70% to pass).

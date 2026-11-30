---
slug: dc-ir-troubleshooting
title: "Identity resolution troubleshooting & consolidation rate"
module: m05
level: advanced
duration: 35
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Interpret consolidation rate and cluster sizes
  - Trace a unified profile back to its sources with unified link objects
  - Fix under-merging and over-merging systematically
references:
  - { title: "Trailhead: Data 360 Consultant cert-prep", url: "https://trailhead.salesforce.com/content/learn/modules/cert-prep-data-cloud-consultant", kind: trailhead }
related: [identity-resolution, unified-individual, match-rule, reconciliation-rule]
checkpoints:
  - id: cp-ir-debug
    after: technical
    question: "A unified profile has 240 linked source records. Explain how you investigate and what typically causes this."
    passScore: 70
    rubric:
      concepts:
        - { label: "Inspect unified link objects for that profile", keywords: ["unified link", "link object"] }
        - { label: "Find the shared value (role email, test phone, placeholder)", keywords: ["shared", "placeholder", "test", "role", "info@", "dummy", "generic"] }
        - { label: "Tighten rules / exclude bad values", keywords: ["exclude", "tighten", "add name", "remove rule"] }
        - { label: "Re-run and validate", keywords: ["re-run", "rerun", "validate", "test set"] }
      misconceptions: []
    ideal: "Query/inspect the unified link objects for the profile, group source records by the contact points they share, and find the culprit — typically a placeholder phone (0000000000), role email (info@, noreply@), test data or a call-center number. Exclude those values via normalization/formula (set to null), tighten rules (combine weak identifiers with name), re-run identity resolution and validate with the known-answer set and cluster-size query."
quiz:
  - q: "A giant cluster usually means…"
    options: ["A shared or placeholder identifier is matching many records", "Perfect data", "A segment error", "Too few rules"]
    answer: 0
    explanation: "Look for the common value."
  - q: "Where do you trace sources of a unified profile?"
    options: ["Unified link objects", "Activation history", "Setup audit trail", "Reports on Contacts"]
    answer: 0
    explanation: "They map sources to unified records."
  - q: "Very low consolidation with overlapping sources suggests…"
    options: ["Identifiers not mapped/normalized or rules too strict", "Over-merging", "Too many credits", "Perfect data"]
    answer: 0
    explanation: "Check mappings and normalization."
interview:
  - level: advanced
    q: "What's in your identity resolution regression suite?"
    a: "Known pairs that must merge (typos, format differences), known pairs that must not (households, namesakes, shared business lines), placeholder values, and cluster-size thresholds — run after every rule or source change."
---

## Concept introduction

Identity resolution quality shows up as **consolidation rate** (how much records were reduced) and **cluster sizes** (sources per unified profile). **Unified link objects** let you trace every unified record back to its sources.

## Business scenario

Northwind's agent greeted a customer with someone else's order — their profile had merged 240 records through a call-center phone number entered as a placeholder.

## Architecture

```mermaid
flowchart LR
  UI[Unified profile] --> ULO[Unified link objects] --> SRC[Source records]
  SRC --> GRP[Group by shared contact point] --> CULPRIT[Placeholder / role value]
  CULPRIT --> FIX[Null it at ingestion + tighten rule] --> RERUN[Re-run & validate]
```

## Technical explanation

- Over-merge signals: huge clusters, many distinct names in a cluster.
- Under-merge signals: same email in several unified profiles.
- Fixes: normalization, excluding bad values, rule changes, reconciliation tweaks.

## Step-by-step implementation

1. Run cluster-size query; sort descending.
2. Open the biggest cluster's link records; find shared values.
3. Null placeholder values via formula; adjust rules.
4. Re-run; compare known-answer results.

## Admin approach

Admins use the ruleset summary, Data Explorer and the known-answer workbook.

## Developer approach

Run the SQL Lab "Find suspicious identity clusters" exercise and adapt it to unified link objects in your org.

## Real-world example

Excluding `noreply@` and `0000000000` values reduced the largest cluster from 240 sources to 4.

## Common mistakes

- Fixing symptoms in segments; no regression set.

## Troubleshooting

| Signal | Cause | Fix |
|---|---|---|
| Huge cluster | Placeholder/shared value | Exclude value; add name criteria |
| Same email in 2 profiles | Not normalized / not mapped | Normalize; map to contact point |

## Best practices

- Monitor cluster sizes; maintain a regression suite.

## Hands-on lab

**Lab 5.3 (runnable).** Solve **SQL Lab → Find suspicious identity clusters**.

**Expected result:** UI-001 (5 sources), UI-004 and UI-009 (4 each).

## Practical assessment

Complete the assessment below (70% to pass).

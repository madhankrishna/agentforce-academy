---
slug: dc-ingestion-monitoring
title: "Refresh, monitoring & ingestion troubleshooting"
module: m03
level: intermediate
duration: 35
roles: [admin, developer]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Read data stream refresh history and status
  - Diagnose common ingestion failures (auth, schema, keys, types)
  - Set up proactive monitoring and reconciliation
references:
  - { title: "Data 360 Integrations guide", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [data-stream, dlo]
checkpoints:
  - id: cp-diagnose
    after: troubleshooting
    question: "The OMS stream shows 'Success' but today's row count is 40% lower than yesterday and some orders are missing. Walk through your diagnosis."
    passScore: 70
    rubric:
      concepts:
        - { label: "Compare with source counts (reconciliation)", keywords: ["source count", "reconcil", "compare", "count"] }
        - { label: "Check duplicate/changed primary keys overwriting rows", keywords: ["primary key", "duplicate", "overwrite"] }
        - { label: "Check producer side (partial file / failed batches / 4xx)", keywords: ["producer", "partial", "batch", "4xx", "rejected", "file"] }
        - { label: "Check schema/type changes", keywords: ["schema", "type", "column"] }
      misconceptions: []
    ideal: "Reconcile: compare source row counts with the DLO for the same window. Check whether the primary key changed or duplicated (rows collapsing via upsert). Check the producer: partial file, failed bulk batches, rejected streaming records (4xx), missed schedule. Check for schema/type drift causing rows to be dropped. Then fix the cause, backfill the gap, and add a daily count alert."
quiz:
  - q: "First place to look for a failing stream?"
    options: ["Data stream refresh history/status", "Login history", "Report folders", "Email logs"]
    answer: 0
    explanation: "Refresh history shows runs, counts and errors."
  - q: "Best proactive control?"
    options: ["Daily source-vs-target count reconciliation with alerts", "Manual weekly glance", "None", "Bigger credits"]
    answer: 0
    explanation: "Catch silent gaps early."
  - q: "A stream fails right after a password rotation. Likely cause?"
    options: ["Connector credentials expired", "Identity rules", "Segment logic", "Theme"]
    answer: 0
    explanation: "Update connector auth."
interview:
  - level: intermediate
    q: "How do you monitor Data 360 ingestion in production?"
    a: "Refresh status for every stream, daily row-count reconciliation against sources, freshness SLAs per stream, alerting on failures and anomalies, a runbook per connector, and a weekly review with source owners."
---

## Concept introduction

Ingestion fails in two ways: **loudly** (refresh errors) and **silently** (runs succeed but data is incomplete or wrong). Monitoring needs both **status** and **reconciliation**.

## Business scenario

Northwind's agent quoted an old order status; the OMS stream had silently stopped receiving updates two days earlier.

## Architecture

```mermaid
flowchart LR
  SRC[Source counts] --> REC{Reconcile daily}
  DLO[DLO counts & freshness] --> REC
  REC -- mismatch --> ALERT[Alert + runbook]
  RH[Refresh history] -- failure --> ALERT
```

## Technical explanation

- **Refresh history:** run status, rows processed, errors.
- **Freshness:** time since last successful update per stream.
- **Reconciliation:** compare counts/sums for a window.
- Common causes: expired credentials, schema drift, duplicate keys, type errors, producer outages.

## Step-by-step implementation

1. For each stream, define freshness SLA and owner.
2. Review refresh history after every change.
3. Build a daily reconciliation (source vs DLO counts).
4. Alert on failures, stale data and count deviations.

## Admin approach

Admins check refresh history and own the runbook; source owners receive alerts.

## Developer approach

Developers emit row counts/manifests from producers and run a scheduled reconciliation job comparing them with Data 360 query counts.

## Real-world example

A reconciliation alert caught a 40% drop caused by a producer filtering by the wrong timezone — fixed the same day.

## Common mistakes

- Trusting "Success" status only; no owners; no freshness SLA.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Auth failures | Rotated credentials | Update connector |
| Fewer rows | Duplicate keys / partial source | Fix key / backfill |
| Wrong values | Schema drift | Restore contract |
| Stale data | Producer stopped | Producer runbook |

## Best practices

- Status + freshness + reconciliation; owners and runbooks.

## Hands-on lab

**Lab 3.5 (design).** Write the monitoring table for Northwind's five streams: SLA, owner, check, alert channel.

**Expected result:** every stream has a freshness SLA, count check and owner.

## Practical assessment

Complete the assessment below (70% to pass).

---
slug: dc-activation-troubleshooting
title: "Troubleshooting activations"
module: m07
level: advanced
duration: 30
roles: [admin, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Diagnose empty, partial or stale activations
  - Check contact points, consent filters, schedules and target auth
  - Build an activation runbook
references:
  - { title: "Trailhead: Unlock Your Data with Data 360 (act on data)", url: "https://trailhead.salesforce.com/content/learn/modules/unlock-your-data-with-data-cloud-trailmix", kind: trailhead }
related: [activation, segment]
checkpoints:
  - id: cp-partial
    after: troubleshooting
    question: "The segment has 12,000 members but only 7,500 arrived in Marketing Cloud. List the likely causes in the order you'd check them."
    passScore: 70
    rubric:
      concepts:
        - { label: "Members without the chosen contact point", keywords: ["contact point", "no email", "without email", "missing email"] }
        - { label: "Consent / suppression filters", keywords: ["consent", "suppress", "opt"] }
        - { label: "Target-side rejections (dedupe/invalid)", keywords: ["target", "reject", "invalid", "dedup"] }
        - { label: "Timing: publish vs activation schedule", keywords: ["schedule", "timing", "publish"] }
      misconceptions: []
    ideal: "1) Members lacking the selected contact point (no email) are not activated. 2) Consent filters remove opted-out members. 3) The target rejects or dedupes records (invalid emails, duplicates). 4) Timing — the activation ran before the latest publish. Check activation history counts at each stage, then reconcile with SQL."
quiz:
  - q: "Most common reason activated count < segment count?"
    options: ["Members lack the selected contact point or are filtered by consent", "Too many credits", "Data spaces", "Theme"]
    answer: 0
    explanation: "Contact point and consent filtering."
  - q: "Activation failing with auth errors means…"
    options: ["Re-authenticate the activation target", "Rebuild the segment", "Delete DMOs", "Change identity rules"]
    answer: 0
    explanation: "Target credentials expired."
  - q: "Where to start debugging?"
    options: ["Activation history/status", "Login history", "Apex logs", "Email client"]
    answer: 0
    explanation: "History shows counts and errors."
interview:
  - level: intermediate
    q: "What's in your activation runbook?"
    a: "Owner, expected counts and ranges, schedule dependency on segment publish, contact point and consent logic, target credentials and expiry, failure alerts, reconciliation query and escalation contacts."
---

## Concept introduction

Activation problems fall into four buckets: **eligibility** (contact points, consent), **timing** (publish vs activation), **target** (auth, rejections) and **definition** (segment logic).

## Business scenario

Northwind's suppression list was 40% short — some customers with delayed orders still got promotions.

## Architecture

```mermaid
flowchart LR
  SEG[Segment 12,000] --> CP{Has email?} --> CON{Consent OK?} --> TGT[Target] --> ACC[Accepted 7,500]
  CP -- no --> X1[Dropped]
  CON -- no --> X2[Dropped]
  TGT -- reject --> X3[Rejected]
```

## Technical explanation

- Contact point selection decides who is activatable.
- Consent logic filters promotional activations.
- Targets may dedupe/reject.
- Activations run after segment publishes.

## Step-by-step implementation

1. Compare segment count, activation count, target-accepted count.
2. Query members without the contact point.
3. Check consent filters.
4. Check target errors/auth.
5. Align schedules.

## Admin approach

Activation history and target settings are declarative; keep the runbook updated.

## Developer approach

Reconciliation SQL: count segment members by "has email" and "consented" to explain gaps numerically.

## Real-world example

For suppression, a team mistakenly applied promotional consent filtering — opted-out customers weren't suppressed. Suppression needs a different consent logic than promotion (per policy).

## Common mistakes

- Same consent logic for suppression and promotion; ignoring schedule order.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| 0 sent | Target auth | Re-authenticate |
| Partial | Contact point/consent | Review selection/filters |
| Stale | Schedule | Align with publish |

## Best practices

- Runbook, reconciliation, expected ranges.

## Hands-on lab

**Lab 7.3 (design).** Write the reconciliation steps for the Northwind suppression activation.

**Expected result:** segment → has email → consent rule → accepted, with counts at each step.

## Practical assessment

Complete the assessment below (70% to pass).

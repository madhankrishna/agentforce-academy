---
slug: dc-segments
title: "Building segments: attributes, engagement and nested segments"
module: m07
level: intermediate
duration: 45
roles: [admin, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Build segments on the unified profile using attribute, related-object and engagement filters
  - Use calculated insights in segment criteria
  - Combine and nest segments, and choose a publish schedule
  - Validate segment population counts
references:
  - { title: "Trailhead: Unlock Your Data with Data 360 (segmentation)", url: "https://trailhead.salesforce.com/content/learn/modules/unlock-your-data-with-data-cloud-trailmix", kind: trailhead }
  - { title: "Trailhead: Data 360 Consultant cert-prep", url: "https://trailhead.salesforce.com/content/learn/modules/cert-prep-data-cloud-consultant", kind: trailhead }
related: [segment, calculated-insight, unified-individual, activation]
checkpoints:
  - id: cp-segment-design
    after: implementation
    question: "Design the segment 'VIP customers with a delayed order who opened an email in the last 7 days'. Which segment-on object, which filters (and on which objects/insights), and how would you validate the count?"
    passScore: 70
    rubric:
      concepts:
        - { label: "Segment on Unified Individual", keywords: ["unified individual", "segment on"] }
        - { label: "VIP via calculated insight (LTV ≥ 500)", keywords: ["insight", "ltv", "lifetime value"] }
        - { label: "Related Sales Order status = DELAYED", keywords: ["sales order", "delayed"] }
        - { label: "Engagement filter: email open within 7 days", keywords: ["engagement", "email open", "7 days", "last 7", "opened"] }
        - { label: "Validate count (sample known customers / SQL / preview)", keywords: ["count", "validate", "sql", "known", "preview", "spot check", "sample"] }
      misconceptions:
        - { patterns: ["segment on dlo", "segment on the dlo"], explanation: "Segments use the harmonized/unified model, not DLOs." }
    ideal: "Segment on Unified Individual. Filters (AND): Customer_LTV.ltv__c ≥ 500 (calculated insight with the unified ID dimension); related Sales Order where status = DELAYED; engagement filter on email engagement where event type = Open and event time within the last 7 days. Validate: check the population estimate, then confirm with a SQL query or known test customers (e.g. Daniel qualifies only if he has a delayed order) before publishing."
quiz:
  - q: "Segments are typically built 'on' which object for B2C use cases?"
    options: ["A DLO", "Unified Individual", "A Flow", "Report type"]
    answer: 1
    explanation: "Segmenting on the unified profile avoids counting the same person multiple times."
  - q: "To filter on lifetime value in a segment you need…"
    options: ["A calculated insight with the profile key as a dimension", "An Apex trigger", "A custom setting", "A dashboard"]
    answer: 0
    explanation: "Insights are segmentable when keyed to the profile."
  - q: "Why use a nested segment?"
    options: ["To reuse an existing audience definition inside another segment", "To speed up ingestion", "To bypass consent", "To create DMOs"]
    answer: 0
    explanation: "Nesting reuses definitions and keeps logic consistent."
interview:
  - level: intermediate
    q: "Your segment count looks too high. How do you investigate?"
    a: "Check the segment-on object (unified vs source individuals), AND/OR grouping of filters, related-object filter semantics (any vs all related records), time windows, and whether the identity ruleset has under-merged people. Validate with SQL and a sample of known customers."
---

## Concept introduction

A **segment** is an audience defined by filters on the harmonized/unified model. Filters can use **profile attributes** (city, tier), **related objects** (sales orders, cases), **engagement** (email opens, page views within a time window) and **calculated insights** (LTV). Segments can be **nested** and are **published** on a schedule to activation targets.

## Business scenario

Northwind marketing wants to pause promotions for VIPs whose order is delayed, and service wants a proactive outreach list for them.

## Architecture

```mermaid
flowchart LR
  UI[Unified Individual] --> SEG{Segment rules}
  CI[CI: Customer_LTV] --> SEG
  SO[Sales Order: DELAYED] --> SEG
  EE[Email engagement: open ≤ 7d] --> SEG
  SEG --> POP[Population] --> PUB[Publish schedule] --> ACT[Activations]
```

## Technical explanation

- **Segment on:** the entity you count — usually Unified Individual for people.
- **Containers / filter groups:** combine criteria with AND/OR; related-object filters evaluate against related records.
- **Engagement filters:** require Engagement-category data with an event time.
- **Insights:** usable when they include the profile key dimension.
- **Publish:** standard schedules or rapid publish for time-sensitive audiences (consumption differs).

## Step-by-step implementation

1. Data 360 app → **Segments** → **New** → choose data space → *Segment on* **Unified Individual**.
2. Drag **Customer_LTV → ltv__c ≥ 500**.
3. Add related attribute **Sales Order → Status = DELAYED**.
4. Add engagement filter **Email Engagement → Event Type = Open, Event Time = last 7 days**.
5. Check **population count**; open sample members.
6. Save as *VIP – delayed order – engaged*; set publish schedule (e.g. every 12h).
7. Create a nested segment *VIP (all)* and reuse it in other campaigns.

## Admin approach

Segment building is fully declarative. Keep a **segment catalog** (name, definition, owner, schedule, targets) to avoid near-duplicate audiences that waste credits.

## Developer approach

Developers validate segments with SQL against unified objects and build regression checks (expected count ranges) to catch upstream data issues.

```sql title="Validation query on the simulated dataset (SQL Lab)" label=executable
SELECT DISTINCT o.unified_id
FROM sales_order o
JOIN (SELECT unified_id FROM sales_order WHERE status NOT IN ('CANCELLED','RETURNED')
      GROUP BY unified_id HAVING SUM(total_amount) >= 500) vip ON vip.unified_id = o.unified_id
WHERE o.status = 'DELAYED';
```

## Real-world example

A brand cut duplicate audiences from 140 to 35 by introducing nested "base" segments (VIP, lapsed, high-intent) reused across campaigns, reducing publish consumption.

## Common mistakes

- Segmenting on source Individuals (double counting).
- Wrong AND/OR grouping.
- Over-frequent publish schedules.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Count = 0 | Insight not refreshed / filter too strict | Check insight run and filter logic |
| Count too high | OR instead of AND; segment-on wrong | Fix grouping/entity |
| Engagement filter unavailable | Stream not Engagement category | Fix stream category |

## Best practices

- Name segments by business meaning.
- Reuse base segments via nesting.
- Validate before first publish.

## Hands-on lab

**Lab 7.1 (runnable).** In the SQL Lab, run the validation query above on the simulated dataset.

**Expected result:** no rows — Priya has a delayed order but her LTV is 401; Daniel and Emma are VIPs but have no delayed order. A good reminder that segment logic must be tested against real data.

## Practical assessment

Complete the assessment below (70% to pass).

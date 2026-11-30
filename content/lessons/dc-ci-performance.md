---
slug: dc-ci-performance
title: "Performance optimization for insights"
module: m08
level: advanced
duration: 30
roles: [developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Find and fix join fan-out in insight SQL
  - Reduce scanned data with filters and focused insights
  - Align schedules to cut consumption
references:
  - { title: "Data 360 Integrations guide", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [calculated-insight]
checkpoints:
  - id: cp-fanout
    after: developer
    question: "An LTV insight joins Sales Order to Sales Order Product and sums order totals — LTV doubles for some customers. Explain the cause and two fixes."
    passScore: 70
    rubric:
      concepts:
        - { label: "Join fan-out: order total repeated per line", keywords: ["fan-out", "fan out", "per line", "repeated", "duplicat"] }
        - { label: "Fix: don't join lines when summing order totals", keywords: ["remove the join", "don't join", "do not join", "without the join", "drop the join"] }
        - { label: "Fix: aggregate lines first / sum line amounts instead", keywords: ["aggregate", "sum line", "subquery", "pre-aggregate"] }
      misconceptions: []
    ideal: "Each order row is repeated once per order line after the join, so SUM(order_total) counts the order total N times (fan-out). Fix 1: remove the join and sum order totals from Sales Order only. Fix 2: if you need line detail, aggregate lines to order level first (subquery) or sum line amounts instead of order totals."
quiz:
  - q: "Join fan-out causes…"
    options: ["Inflated sums", "Faster queries", "Fewer rows", "Better accuracy"]
    answer: 0
    explanation: "Rows multiply before aggregation."
  - q: "A good way to reduce consumption?"
    options: ["Refresh insights only as often as the use case needs", "Refresh every minute", "Add more joins", "Disable filters"]
    answer: 0
    explanation: "Schedule to need."
  - q: "Split one giant insight because…"
    options: ["Smaller focused insights are easier to optimize and reuse", "Required", "It's prettier", "No reason"]
    answer: 0
    explanation: "Focused insights."
interview:
  - level: advanced
    q: "How do you tune a slow insight?"
    a: "Check row counts at each join, remove unnecessary joins, filter early (date windows), aggregate before joining, select only needed columns, split into smaller insights, and align schedules with upstream refreshes."
---

## Concept introduction

Insights scan and join large datasets. Most performance and correctness problems come from **join fan-out**, **unfiltered scans** and **over-frequent schedules**.

## Business scenario

Northwind's LTV doubled for multi-item orders after a developer joined order lines "to have SKU detail".

## Architecture

```mermaid
flowchart LR
  SO[Sales Order 1 row] --> J{JOIN lines}
  SOL[3 order lines] --> J
  J --> X[3 rows with same order total] --> SUM[SUM = 3× total ❌]
```

## Technical explanation

- Know the grain of each object.
- Aggregate to the target grain before joining.
- Filter by date windows early.
- Align schedules: streams → identity resolution → insights → segments.

## Step-by-step implementation

1. Count rows per join step.
2. Rewrite to remove/aggregate joins.
3. Add filters.
4. Compare results with a known-answer customer.
5. Right-size the schedule.

## Admin approach

Admins own schedules and catalog; ask developers to review SQL before enabling heavy insights.

## Developer approach

```sql title="Fan-out vs correct (SQL Lab)" label=executable
-- Wrong: order totals repeated per line
SELECT o.unified_id, SUM(o.total_amount) AS ltv_wrong
FROM sales_order o JOIN sales_order_item i ON i.order_id = o.order_id
WHERE o.unified_id = 'UI-001' GROUP BY o.unified_id;
-- Right: no join needed
SELECT unified_id, SUM(total_amount) AS ltv FROM sales_order WHERE unified_id = 'UI-001' GROUP BY unified_id;
```

## Real-world example

Removing an unneeded join cut an insight's runtime substantially and fixed inflated LTVs.

## Common mistakes

- Joining for "context"; no known-answer checks.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Inflated sums | Remove/aggregate joins |
| Slow | Filter early; fewer columns |

## Best practices

- Grain-aware SQL; known-answer tests; schedule to need.

## Hands-on lab

**Lab 8.3 (runnable).** Run both queries above in the SQL Lab (the second returns Priya's correct total; the first is inflated).

**Expected result:** wrong = 802.0 (each 2-line order counted twice), right = 401.0.

## Practical assessment

Complete the assessment below (70% to pass).

---
slug: dc-calculated-insights-sql
title: "Calculated insights with SQL: LTV, frequency and engagement"
module: m08
level: intermediate
duration: 55
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Explain measures, dimensions and how calculated insights relate to unified profiles
  - Write SQL for lifetime value, purchase frequency and engagement score
  - Choose between calculated (batch) and streaming insights
  - Use insights in segments, activations and agent grounding
references:
  - { title: "Trailhead: Unlock Your Data with Data 360 (insights)", url: "https://trailhead.salesforce.com/content/learn/modules/unlock-your-data-with-data-cloud-trailmix", kind: trailhead }
  - { title: "Data 360 Integrations guide", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [calculated-insight, segment, unified-individual]
checkpoints:
  - id: cp-ci-sql
    after: developer
    question: "Write (or describe) the SQL for a calculated insight 'Customer LTV' that returns, per unified individual, the total amount of non-cancelled orders and the number of such orders. Explain which columns are measures and which are dimensions."
    passScore: 70
    rubric:
      concepts:
        - { label: "SUM of order amount as a measure", keywords: ["sum("] }
        - { label: "COUNT of orders as a measure", keywords: ["count("] }
        - { label: "GROUP BY the unified individual id (dimension)", keywords: ["group by"] }
        - { label: "Exclude cancelled (and ideally returned) orders", keywords: ["cancelled", "canceled", "status <>", "status !=", "not in", "status not"] }
        - { label: "Unified individual id is the dimension that links to the profile", keywords: ["dimension"] }
      misconceptions:
        - { patterns: ["measure is the unified", "unified id is a measure"], explanation: "The unified individual ID is a dimension — measures are the aggregated numbers.", critical: true }
    ideal: "SELECT so.unified_id AS customer_id__c, SUM(so.total_amount) AS ltv__c, COUNT(so.order_id) AS order_count__c FROM sales_order so WHERE so.status NOT IN ('CANCELLED','RETURNED') GROUP BY so.unified_id. ltv__c and order_count__c are measures (aggregated numeric results); customer_id__c is a dimension — the grouping key that ties each result row to a Unified Individual so the insight can be used in segmentation, activation and on the profile."
quiz:
  - q: "In a calculated insight, what is a measure?"
    options: ["A grouping attribute", "An aggregated numeric result such as SUM or COUNT", "A filter", "A data space"]
    answer: 1
    explanation: "Measures are aggregates; dimensions are the attributes you group by."
  - q: "To filter a segment of unified individuals by an insight, the insight must…"
    options: ["Be streaming", "Include the unified individual ID as a dimension", "Have no dimensions", "Be built in Apex"]
    answer: 1
    explanation: "The profile key dimension is what links insight rows to segment members."
  - q: "Which use case needs a streaming insight rather than a batch calculated insight?"
    options: ["Annual lifetime value", "Detecting 3 product views in the last 10 minutes to trigger an offer", "Average order value per year", "Count of customers per city"]
    answer: 1
    explanation: "Short time windows and near-real-time reactions are what streaming insights are for."
  - q: "Why exclude cancelled orders from LTV?"
    options: ["SQL requires it", "They never generated revenue, so including them inflates value", "They aren't in the DMO", "Segments can't use them"]
    answer: 1
    explanation: "Business definition matters — agree the definition of LTV with stakeholders."
  - q: "An agent should tell VIP customers about early access. What's the cleanest way to make VIP status available?"
    options: ["Hard-code a list in the prompt", "Compute LTV/tier as a calculated insight and expose it through the unified profile used for grounding", "Ask the customer", "Use a Platform Event"]
    answer: 1
    explanation: "Insights computed once in Data 360 can be reused by segments, record pages and agent grounding."
interview:
  - level: intermediate
    q: "How do calculated insights differ from formula fields at ingestion?"
    a: "Formula fields compute a value per row at ingestion (normalizing an email, deriving a key). Calculated insights aggregate across rows and objects after harmonization/unification — e.g. LTV per unified individual — and are refreshed on a schedule. Use formulas for row-level cleanup; insights for metrics."
  - level: advanced
    q: "An insight that joins orders, order items and engagement events runs slowly and consumes many credits. What do you do?"
    a: "Reduce join fan-out (aggregate items per order before joining to engagement), filter early (date window), split into multiple simpler insights, avoid unnecessary DISTINCTs, check that joins use keys, and right-size the refresh schedule. Re-validate business results after refactoring."
---

## Concept introduction

A **calculated insight (CI)** is a reusable metric defined in **SQL** over DMOs and unified objects — for example *lifetime value*, *orders in the last 90 days* or an *engagement score*. CIs are made of:

- **Measures** — aggregated numbers (`SUM`, `COUNT`, `AVG`, `MAX`…)
- **Dimensions** — attributes you group by (unified individual ID, product category, month…)

When a CI includes the **unified individual ID** as a dimension, its results can be used in **segments**, **activations**, on the **profile** and as **grounding** for agents and prompts.

**Streaming insights** are the near-real-time sibling: aggregations over short time windows on streaming engagement data, used to react quickly (e.g. trigger a data action).

## Business scenario

Northwind wants:

1. **LTV** per customer, to identify VIPs (≥ 500).
2. **Purchase frequency** (orders in the last 365 days), to find lapsing customers.
3. **Engagement score** (email clicks + product views in 30 days), to rank interest.

The Agentforce service agent should offer VIPs a free express reship when an order is delayed.

## Architecture

```mermaid
flowchart LR
  SO[(Sales Order DMO)] --> CI1[CI: Customer_LTV]
  EE[(Email engagement DMO)] --> CI2[CI: Engagement_Score]
  WE[(Web engagement DMO)] --> CI2
  UI[(Unified Individual)] --- CI1 & CI2
  CI1 --> SEG[Segment: VIP customers]
  CI1 --> PROF[Profile & agent grounding]
  CI2 --> SEG2[Segment: High intent, no purchase]
  SEG --> ACT[Activation: Marketing / CRM]
```

## Technical explanation

Rules of thumb for CI SQL:

- Every non-aggregated column in `SELECT` must be in `GROUP BY` → those are your **dimensions**.
- Name output columns with the `__c` suffix in Data 360 CI SQL (e.g. `ltv__c`) — the builder uses them as the insight's field API names.
- Join through **unified link** objects when your facts are keyed by *source* IDs; join directly when they're already keyed by the unified ID.
- Keep CIs **focused** — one business concept per insight.
- Data 360 SQL is ANSI-style; available functions and syntax can differ from other databases — validate in the CI builder.

## Step-by-step implementation

1. Data 360 app → **Calculated Insights** → **New** → *Create with SQL* (or the visual builder).
2. Paste the SQL (see *Developer approach*), click **Check syntax**.
3. Review detected **measures** and **dimensions**; set display names.
4. Choose a **schedule** (e.g. every 24h for LTV).
5. **Save & enable**; after the first run, view results in **Data Explorer**.
6. In **Segments**, add a filter on `Customer_LTV.ltv__c >= 500`.

## Admin approach

Admins can build simpler insights with the **visual insight builder** (pick objects, measures and dimensions without writing SQL) and are responsible for schedules, naming and documenting the business definition next to each insight.

## Developer approach

```sql title="Customer_LTV — calculated insight (Data 360 style, illustrative names)" label=illustrative
SELECT
  lnk.UnifiedRecordId__c               AS customer_id__c,     -- dimension
  SUM(so.ssot__GrandTotalAmount__c)    AS ltv__c,             -- measure
  COUNT(so.ssot__Id__c)                AS order_count__c      -- measure
FROM ssot__SalesOrder__dlm so
JOIN UnifiedLinkssotIndividual__dlm lnk
  ON so.ssot__SoldToCustomerId__c = lnk.SourceRecordId__c
WHERE so.ssot__SalesOrderStatusId__c NOT IN ('CANCELLED','RETURNED')
GROUP BY lnk.UnifiedRecordId__c
```

Practice the same logic on the simulated dataset (SQLite) in **Developer Playground → SQL Lab**:

```sql title="Runnable in the SQL Lab (simulated data)" label=executable
SELECT unified_id            AS customer_id,
       ROUND(SUM(total_amount),2) AS ltv,
       COUNT(order_id)       AS order_count
FROM   sales_order
WHERE  status NOT IN ('CANCELLED','RETURNED')
GROUP  BY unified_id
ORDER  BY ltv DESC;
```

## Real-world example

A sportswear brand defined “engagement score” as *email clicks × 2 + product views + add-to-carts × 3* over 30 days. Activating “high engagement, no purchase in 60 days” to paid social lifted conversion versus the generic retargeting audience — and the same score was shown on the service console so reps knew who was actively shopping.

## Common mistakes

- Forgetting the **unified ID dimension** → insight unusable in segments.
- Joining facts to **source** individuals without unified links → per-source, not per-person, metrics.
- **Fan-out joins** (orders × items × events) inflating sums.
- Undefined business terms (“does LTV include returns?”).

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| LTV doubled for some customers | Join fan-out with order items | Aggregate items first or don't join them |
| Insight not selectable in segment | No profile-key dimension | Add unified individual ID dimension |
| Results stale | Schedule too infrequent or upstream not refreshed | Align schedules: streams → identity resolution → insight |

## Best practices

- Write the **business definition** in the insight description.
- Build a **test query** with known answers (e.g. Priya's LTV = 401.0 in the sample data).
- Prefer several small insights over one giant one.
- Align refresh schedules with upstream processes.

## Hands-on lab

**Lab 8.1 — SQL Lab (runnable)**

Open **Developer Playground → SQL Lab** and solve:
1. *Customer LTV* (exclude CANCELLED and RETURNED).
2. *Orders in the last 365 days* (as of 2026-11-20).
3. *Engagement score* = clicks×2 + product views + add-to-carts×3.

**Expected result:** Priya (UI-001) LTV = 401.0 with 3 orders; Daniel (UI-004) LTV = 964.0 with 4 orders.

## Practical assessment

Complete the five-question assessment (70% to pass).

---
slug: dc-zero-copy
title: "Zero Copy & data federation (Snowflake, Databricks, BigQuery, Redshift)"
module: m11
level: expert
duration: 45
roles: [architect, developer]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Explain Zero Copy data federation into Data 360 and data sharing out of it
  - Decide ingest vs federate per dataset
  - Understand performance, cost and governance trade-offs
references:
  - { title: "Data 360 Integrations (connectors and zero-copy federation)", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
  - { title: "Salesforce: Data 360 (Zero Copy partners)", url: "https://www.salesforce.com/ap/data/?d=sh+", kind: official }
related: [zero-copy, data-360, calculated-insight]
checkpoints:
  - id: cp-ingest-or-federate
    after: technical
    question: "For each, ingest or federate? (1) 3 billion historical transactions in Databricks used monthly for LTV; (2) loyalty sign-ups needed for real-time identity resolution; (3) Data 360 segments needed by the data science team in Snowflake."
    passScore: 70
    rubric:
      concepts:
        - { label: "(1) Federate — large, warehouse-governed, batch use", keywords: ["federat"] }
        - { label: "(2) Ingest — identity resolution / low latency", keywords: ["ingest"] }
        - { label: "(3) Share out from Data 360 to Snowflake (zero copy sharing)", keywords: ["share", "sharing", "out"] }
        - { label: "Reasoning on latency/cost/governance", keywords: ["latency", "cost", "govern", "duplicat"] }
      misconceptions: []
    ideal: "(1) Federate via Zero Copy: huge, governed in Databricks, used for a monthly batch insight — avoid copying 3B rows. (2) Ingest: identity resolution and near-real-time profile updates need the data inside Data 360 (stream). (3) Share out: Data 360 can share data to supported warehouses such as Snowflake without building export pipelines. Weigh query latency, consumption on both platforms, ownership and governance."
quiz:
  - q: "Which platforms does Salesforce name for Zero Copy?"
    options: ["Snowflake, Databricks, Google BigQuery, Amazon Redshift", "Only Excel", "Only Heroku", "Oracle Forms"]
    answer: 0
    explanation: "Named Zero Copy partners."
  - q: "Zero Copy means…"
    options: ["Using data in place without building copy pipelines", "Data is free", "No permissions", "Deleting source data"]
    answer: 0
    explanation: "Federation/sharing without duplication."
  - q: "When should you ingest instead of federate?"
    options: ["When you need identity resolution or streaming on that data", "Always", "Never", "When data is huge and batch-only"]
    answer: 0
    explanation: "Unification and low latency usually require ingestion."
interview:
  - level: architect
    q: "What risks come with federation?"
    a: "Query latency depends on the external platform; costs occur on both sides; schema changes upstream can break mappings; access must be governed in both platforms; availability depends on the warehouse."
---

## Concept introduction

**Zero Copy** lets Data 360 work with data that stays in external lakehouses/warehouses — **federation** in — and makes Data 360 data available to them — **sharing** out — without building copy pipelines. Salesforce markets it with **Snowflake, Databricks, Google BigQuery and Amazon Redshift**.

## Business scenario

Northwind's finance lakehouse holds 3B transactions; data science wants segments in Snowflake.

## Architecture

```mermaid
flowchart LR
  DBX[(Databricks: transactions)] -. federate in .-> D360[(Data 360)]
  LOY[Loyalty sign-ups] -- ingest stream --> D360
  D360 -. share out .-> SNOW[(Snowflake: data science)]
```

## Technical explanation

- Federated objects can be mapped and used in insights/segments.
- Ingest when you need identity resolution, streaming or Data 360-side processing.
- Sharing out avoids export jobs.
- Governance in both platforms.

## Step-by-step implementation

1. Classify datasets: ingest vs federate vs share.
2. Configure the Zero Copy connection with least-privilege credentials.
3. Map federated objects; build insights.
4. Configure sharing targets for consumers.
5. Monitor latency and consumption.

## Admin approach

Admins configure connections and mappings with the warehouse team.

## Developer approach

Developers validate query performance and schema contracts on federated tables.

## Real-world example

Federating historical transactions avoided a nightly multi-hour copy job while LTV refreshed monthly.

## Common mistakes

- Federating data needed for real-time identity resolution; ignoring warehouse-side cost.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Slow insights | Pre-aggregate in warehouse; filter |
| Broken mapping | Upstream schema change — contract |

## Best practices

- Decide per dataset; document as ADR.

## Hands-on lab

**Lab 11.1 (design).** Write an ADR "Ingest or federate Northwind transactions".

**Expected result:** context, options, decision (federate), consequences, review date.

## Practical assessment

Complete the assessment below (70% to pass).

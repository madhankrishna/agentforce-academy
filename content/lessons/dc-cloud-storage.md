---
slug: dc-cloud-storage
title: "Amazon S3, GCS, Azure and Zero Copy sources"
module: m03
level: intermediate
duration: 40
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Ingest files from cloud object storage on a schedule
  - Design file layouts, naming and incremental loads
  - Contrast file ingestion with Zero Copy federation from warehouses
references:
  - { title: "Data 360 Integrations guide (connectors, zero-copy federation)", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
  - { title: "Salesforce: Data 360 (Zero Copy partners)", url: "https://www.salesforce.com/data/", kind: official }
related: [data-stream, zero-copy, dlo]
checkpoints:
  - id: cp-file-vs-federate
    after: technical
    question: "Northwind's web team drops daily CSVs to S3; the finance team keeps 5 years of transactions in Snowflake. How do you bring each into Data 360 and why?"
    passScore: 70
    rubric:
      concepts:
        - { label: "S3 connector data stream with scheduled file ingestion", keywords: ["s3"] }
        - { label: "Snowflake via Zero Copy federation (no copy)", keywords: ["zero copy", "federat"] }
        - { label: "Incremental/file naming pattern for daily drops", keywords: ["incremental", "pattern", "daily", "schedule", "naming"] }
        - { label: "Reasoning: volume, ownership, duplication", keywords: ["volume", "duplicat", "owned", "governance", "large"] }
      misconceptions: []
    ideal: "Create an Amazon S3 connector and a data stream that picks up the daily CSVs by file name pattern on a schedule (incremental, with a stable header/schema). Use Zero Copy federation for Snowflake so the large, finance-governed history stays in place and Data 360 queries it without building a copy pipeline — avoiding duplication of large data and keeping the warehouse as system of record."
quiz:
  - q: "Which warehouses are named by Salesforce as Zero Copy partners?"
    options: ["Snowflake, Databricks, Google BigQuery, Amazon Redshift", "Only Oracle", "Only MySQL", "None"]
    answer: 0
    explanation: "Salesforce markets Zero Copy with these platforms."
  - q: "For daily file drops you should…"
    options: ["Use consistent file naming and schema with a scheduled stream", "Rename columns daily", "Email files", "Upload manually"]
    answer: 0
    explanation: "Stable patterns enable automation."
  - q: "Main benefit of federation?"
    options: ["Use data where it lives without copy pipelines", "Faster than everything always", "Free", "No permissions needed"]
    answer: 0
    explanation: "Avoids duplication; consider latency and cost."
interview:
  - level: architect
    q: "What do you check before choosing federation over ingestion?"
    a: "Whether the use case needs identity resolution or streaming on that data, query latency and cost on both sides, data ownership/governance, supported source and auth model, and whether data must be shared back."
---

## Concept introduction

Data 360 connects to **cloud object storage** (e.g. Amazon S3, Google Cloud Storage, Azure storage) to ingest files on a schedule, and to **warehouses/lakehouses** (Snowflake, Databricks, BigQuery, Redshift) through **Zero Copy** federation — using data in place rather than copying it.

## Business scenario

Daily web CSVs land in S3; five years of finance transactions live in Snowflake.

## Architecture

```mermaid
flowchart LR
  S3[(S3 bucket<br/>web_customers_YYYYMMDD.csv)] -- scheduled file stream --> DLO[(DLO)] --> DMO[DMOs]
  SF[(Snowflake)] -. Zero Copy federation .-> DMO
```

## Technical explanation

- File streams: connector credentials, bucket/path, file name pattern, file type, header, schedule.
- Keep schemas stable; add columns at the end; never repurpose columns.
- Federation: configure the external connection; data stays in the source; consider query latency/cost on both platforms.

## Step-by-step implementation

1. Data 360 Setup → connectors → **Amazon S3** → credentials (least-privilege IAM, read-only).
2. Data Streams → New → S3 → path + pattern `web_customers_*.csv` → schedule daily.
3. Map to Individual/contact points.
4. For Snowflake: set up the Zero Copy connection → expose tables → map.

## Admin approach

Admins create connectors and streams; cloud/IAM teams provision read-only access.

## Developer approach

Developers produce files with stable schemas, UTF-8, ISO dates, and write manifests/row counts for reconciliation.

## Real-world example

A file producer changed column order; the stream mapped phone into email. A schema contract and a pre-upload check prevented repeats.

## Common mistakes

- Changing column order; broad IAM keys; copying huge warehouse tables unnecessarily.

## Troubleshooting

| Symptom | Fix |
|---|---|
| No files picked up | Check path/pattern and permissions |
| Wrong values in fields | Schema drift — fix producer |

## Best practices

- Contracts for files; read-only least-privilege credentials; federate large governed data.

## Hands-on lab

**Lab 3.3 (design).** Write the file contract for `web_customers.csv` (columns, types, encoding, naming, schedule).

**Expected result:** documented header, ISO-8601 timestamps, UTF-8, daily pattern, no column reordering.

## Practical assessment

Complete the assessment below (70% to pass).

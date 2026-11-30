---
slug: dc-ingestion-api
title: "Ingestion API: streaming vs. bulk patterns"
module: m03
level: intermediate
duration: 55
roles: [developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
statusNote: "Endpoint paths below follow the documented Ingestion API patterns; confirm exact paths and limits in the current Ingestion API reference before coding."
objectives:
  - Define an Ingestion API connector with an OpenAPI (YAML) schema
  - Send near-real-time records with the streaming pattern
  - Load large datasets with bulk jobs (create → upload CSV → close → monitor)
  - Design idempotent, retry-safe publishers
references:
  - { title: "Data 360 Integrations guide (Ingestion API)", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [ingestion-api, data-stream, dlo]
checkpoints:
  - id: cp-stream-vs-bulk
    after: technical
    question: "The OMS emits ~2,000 order-status changes per hour and must also backfill 6 million historical orders once. Which Ingestion API pattern do you use for each, and how do you make the publisher retry-safe?"
    passScore: 70
    rubric:
      concepts:
        - { label: "Streaming for ongoing small, frequent events", keywords: ["streaming"] }
        - { label: "Bulk jobs (CSV) for the historical backfill", keywords: ["bulk"] }
        - { label: "Idempotency via primary key upsert (order_id)", keywords: ["idempot", "primary key", "upsert", "order_id"] }
        - { label: "Retry transient errors (429/5xx) with backoff; don't blindly retry 4xx", keywords: ["backoff", "429", "5xx", "retry"] }
      misconceptions:
        - { patterns: ["streaming for the backfill", "stream 6 million"], explanation: "Large historical loads belong in bulk jobs; streaming is for small, frequent payloads." }
    ideal: "Use bulk jobs for the one-time 6M-row backfill (create a job, upload CSV batches, mark upload complete, monitor until it finishes). Use the streaming pattern for ongoing order-status changes, sent as small JSON batches. Both target the same object with primary key order_id, so resends upsert rather than duplicate — the publisher is idempotent. Retry 429 and 5xx with exponential backoff and jitter; treat 4xx validation errors as contract bugs: log, alert, dead-letter."
quiz:
  - q: "What defines the objects and fields of an Ingestion API connector?"
    options: ["An OpenAPI schema (YAML)", "An Apex class", "A CSV header only", "A Flow"]
    answer: 0
    explanation: "You upload an OpenAPI 3 schema when creating the connector."
  - q: "Bulk ingestion uses…"
    options: ["Jobs to which CSV data is uploaded, then closed for processing", "One HTTP call per record", "Platform Events", "Email attachments"]
    answer: 0
    explanation: "Create job → upload → mark UploadComplete → monitor."
  - q: "A 400 error says a field type is wrong. Best action?"
    options: ["Retry with backoff forever", "Log, alert and fix the payload/schema contract", "Ignore", "Switch to bulk"]
    answer: 1
    explanation: "4xx are contract errors; retrying won't help."
interview:
  - level: advanced
    q: "How do you evolve an Ingestion API schema without breaking producers?"
    a: "Add fields as optional rather than renaming/removing; update the connector schema, then the data stream fields and mappings; deploy producer changes after the schema is live; version payload contracts and test in a sandbox; monitor for 4xx spikes after release."
---

## Concept introduction

The **Ingestion API** lets external systems push data into Data 360. You define a **connector** with an **OpenAPI schema**; each schema object can back a **data stream**. Two patterns:

| Pattern | Payload | Latency | Use for |
|---|---|---|---|
| **Streaming** | Small JSON batches over HTTP | Near-real-time (minutes) | Ongoing events, status changes |
| **Bulk** | CSV uploaded to jobs | Batch | Backfills, periodic large extracts |

## Business scenario

Northwind's OMS team must stream order-status changes and backfill six million historical orders.

## Architecture

```mermaid
sequenceDiagram
  participant OMS
  participant Auth as Salesforce OAuth + token exchange
  participant ING as Data 360 Ingestion API
  participant DS as Data stream → DLO
  OMS->>Auth: client credentials / JWT
  Auth-->>OMS: Data 360 token + tenant endpoint
  OMS->>ING: POST streaming JSON (order events)
  OMS->>ING: Bulk: create job → PUT CSV → PATCH UploadComplete
  ING->>DS: process & upsert on primary key
```

## Technical explanation

- **Schema:** OpenAPI 3 YAML, object per dataset; field types must match the stream.
- **Streaming:** POST JSON `{"data":[…]}` to the source/object endpoint; small batches; asynchronous processing (accepted ≠ landed).
- **Bulk:** create a job for the object (operation upsert/delete), upload CSV data, close the job, poll status.
- **Auth:** OAuth via a connected app, then exchange for a Data 360 token (see the auth lesson).
- **Idempotency:** the stream's primary key makes resends safe.

## Step-by-step implementation

1. Setup → **Ingestion API** → New connector `Northwind_OMS` → upload schema.
2. Create a data stream from object `Order_Event` (Engagement, key `order_id`, event time `order_date`), map to Sales Order.
3. Build the publisher: obtain token; send streaming batches.
4. Backfill with bulk jobs in chunks; monitor job status.
5. Validate counts in Data Explorer.

## Admin approach

Admins create the connector and data stream, map fields and monitor stream refresh history. Payload validation can be practiced in the Developer Playground JSON lab.

## Developer approach

```python title="publisher.py — streaming + bulk (illustrative; confirm paths in the reference)" label=illustrative
import time, random, requests

def send_stream(tenant, token, records):
    url = f"https://{tenant}/api/v1/ingest/sources/Northwind_OMS/Order_Event"
    for attempt in range(6):
        r = requests.post(url, json={"data": records}, headers={"Authorization": f"Bearer {token}"}, timeout=15)
        if r.status_code < 300:
            return r.json()
        if r.status_code in (429, 500, 502, 503, 504):
            time.sleep(min(60, 2 ** attempt) + random.random())   # backoff + jitter
            continue
        raise ValueError(f"Contract error {r.status_code}: {r.text}")  # 4xx → fix, don't retry
    raise RuntimeError("Gave up after retries")

def bulk_load(tenant, token, csv_chunks):
    h = {"Authorization": f"Bearer {token}"}
    job = requests.post(f"https://{tenant}/api/v1/ingest/jobs", headers=h,
                        json={"object": "Order_Event", "sourceName": "Northwind_OMS", "operation": "upsert"}).json()
    for chunk in csv_chunks:
        requests.put(f"https://{tenant}/api/v1/ingest/jobs/{job['id']}/batches",
                     headers={**h, "Content-Type": "text/csv"}, data=chunk).raise_for_status()
    requests.patch(f"https://{tenant}/api/v1/ingest/jobs/{job['id']}", headers=h, json={"state": "UploadComplete"}).raise_for_status()
    return job["id"]   # poll GET /jobs/{id} until JobComplete / Failed
```

## Real-world example

A publisher retried 400 errors in a tight loop after a schema change, consuming quota and flooding logs. Splitting retry logic (transient vs contract) and adding alerting fixed it.

## Common mistakes

- Streaming huge backfills.
- Retrying 4xx.
- Assuming "202 Accepted" means data is queryable immediately.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| 401 | Token expired / wrong token type | Re-run token exchange |
| 400 on some rows | Type/format mismatch | Validate against schema |
| Data not in DLO yet | Async processing | Wait; check stream refresh history |

## Best practices

- Bulk for backfill, streaming for deltas.
- Idempotent keys.
- Separate retry policies by error class.

## Hands-on lab

**Lab 3.2 (simulated).** Pass the **Developer Playground → JSON payloads** exercise, then write the retry policy table (status → action) in your notes.

**Expected result:** valid `{"data":[…]}` payload; 429/5xx → backoff, 4xx → alert.

## Practical assessment

Complete the assessment below (70% to pass).

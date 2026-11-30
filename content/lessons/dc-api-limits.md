---
slug: dc-api-limits
title: "API limits, errors and performance"
module: m09
level: advanced
duration: 30
roles: [developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
statusNote: "Exact API limits change by release and contract. This lesson teaches how to design for limits; look up current values in the Data 360 API documentation."
objectives:
  - Design clients that respect rate and payload limits
  - Classify errors and apply the right retry policy
  - Batch, page and cache to reduce calls
references:
  - { title: "Data 360 Integrations guide", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [ingestion-api]
checkpoints:
  - id: cp-retry-policy
    after: technical
    question: "Write the retry policy for a Data 360 client: which status codes are retried, how, and what happens to the rest."
    passScore: 70
    rubric:
      concepts:
        - { label: "Retry 429 and 5xx", keywords: ["429", "5xx", "500", "503"] }
        - { label: "Exponential backoff with jitter and a max", keywords: ["exponential", "backoff", "jitter", "max"] }
        - { label: "Don't retry 4xx (except 429); log/alert/dead-letter", keywords: ["dead", "alert", "don't retry", "do not retry", "not retried", "4xx"] }
        - { label: "Refresh token on 401 once", keywords: ["401", "refresh", "token"] }
      misconceptions: []
    ideal: "Retry 429 and 5xx with exponential backoff plus jitter, honoring Retry-After if present, up to a max number of attempts and total time. On 401, refresh/exchange the token once and retry. Other 4xx are contract errors: don't retry; log, alert and dead-letter the payload for repair. Make writes idempotent so retries are safe."
quiz:
  - q: "Which is safe to retry?"
    options: ["503 Service Unavailable", "400 Bad Request", "403 Forbidden", "404 on a typo'd path"]
    answer: 0
    explanation: "Transient server errors."
  - q: "Why add jitter?"
    options: ["Avoid synchronized retry storms", "Make it slower always", "Required by OAuth", "No reason"]
    answer: 0
    explanation: "Spread retries."
  - q: "Best way to reduce API calls?"
    options: ["Batch records and cache tokens/results", "One call per field", "Poll every second", "Disable paging"]
    answer: 0
    explanation: "Batch and cache."
interview:
  - level: advanced
    q: "How do you load-test a Data 360 integration responsibly?"
    a: "In a non-production org, with realistic batch sizes and rates below documented limits, monitoring 429s/latency, and with agreement from the platform owner on consumption."
---

## Concept introduction

Every API has **limits** (rate, payload size, concurrency) and **error classes**. Robust clients batch, page, cache and retry only what is transient.

## Business scenario

During a sale, the OMS publisher hit rate limits and dropped events because it retried everything instantly.

## Architecture

```mermaid
flowchart LR
  C[Client] -->|batch| API[Data 360 API]
  API -->|2xx| OK[Done]
  API -->|429/5xx| RB[Backoff + jitter → retry]
  API -->|401| TK[Refresh token → retry once]
  API -->|other 4xx| DL[Dead-letter + alert]
```

## Technical explanation

- Batch records up to documented payload limits.
- Cache tokens until expiry.
- Page through large query results.
- Idempotent writes (primary keys).

## Step-by-step implementation

1. Read current limits for each API you use.
2. Implement batching and token caching.
3. Implement the retry policy.
4. Add metrics: calls, 429s, latency, dead letters.

## Admin approach

Admins watch consumption and stream health; agree peak-event plans with integration owners.

## Developer approach

Use the publisher pattern from the Ingestion API lesson; add a dead-letter queue and replay tool.

## Real-world example

Backoff with jitter plus batching turned a peak-day failure into zero lost events the next year.

## Common mistakes

- Retrying 400s; no jitter; per-record calls.

## Troubleshooting

| Symptom | Fix |
|---|---|
| 429 bursts | Batch, backoff, smooth rate |
| Lost events | Dead-letter + replay |

## Best practices

- Classify errors; batch; cache; observe.

## Hands-on lab

**Lab 9.3 (design).** Write the retry table for Northwind's OMS publisher.

**Expected result:** 429/5xx retried with backoff+jitter; 401 refresh once; other 4xx dead-lettered.

## Practical assessment

Complete the assessment below (70% to pass).

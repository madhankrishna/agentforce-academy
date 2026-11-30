---
slug: dc-streaming-insights
title: "Streaming insights & real-time use cases"
module: m08
level: advanced
duration: 40
roles: [developer, admin, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Contrast batch calculated insights with streaming insights
  - Define windowed aggregations on streaming engagement data
  - Trigger downstream action with data actions or Data 360-triggered flows
references:
  - { title: "Salesforce: Data 360 (Data 360 Triggered Flows)", url: "https://www.salesforce.com/ca/data/overview/", kind: official }
  - { title: "Data 360 Integrations guide", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [calculated-insight, data-stream]
checkpoints:
  - id: cp-realtime
    after: technical
    question: "Northwind wants to offer free shipping when a known customer adds items worth more than 150 to the cart and doesn't check out within 15 minutes. Design it with Data 360."
    passScore: 70
    rubric:
      concepts:
        - { label: "Streaming engagement data from web/app", keywords: ["streaming", "real-time", "real time"] }
        - { label: "Streaming insight with a time window (15 minutes)", keywords: ["window", "15 minute", "streaming insight"] }
        - { label: "Data action / triggered flow when threshold met", keywords: ["data action", "flow", "trigger"] }
        - { label: "Exclude customers who checked out / consent", keywords: ["exclude", "checked out", "purchase", "consent"] }
      misconceptions:
        - { patterns: ["daily calculated insight", "nightly insight"], explanation: "A daily batch insight is far too slow for a 15-minute window." }
    ideal: "Send cart and checkout events through the web/mobile streaming connector. Define a streaming insight that sums cart value per individual over a 15-minute window and flags cart value > 150 without a purchase event. When the condition is met, a data action (or Data 360-triggered flow) notifies Marketing/the site to show the free-shipping offer, respecting consent and excluding customers who already checked out."
quiz:
  - q: "Which is a streaming insight use case?"
    options: ["Cart abandonment within minutes", "Annual LTV", "Yearly churn report", "Quarterly segments"]
    answer: 0
    explanation: "Short windows, near-real-time."
  - q: "How does Data 360 trigger downstream action from real-time conditions?"
    options: ["Data actions or Data 360-triggered flows", "Email digests", "Reports", "Data Loader"]
    answer: 0
    explanation: "Event-driven targets."
  - q: "Streaming insights need…"
    options: ["Streaming engagement data with event time", "Profile data only", "CSV files", "No data"]
    answer: 0
    explanation: "Windows require event time."
interview:
  - level: advanced
    q: "When is real-time worth it?"
    a: "When the value decays within minutes (abandonment, fraud, in-session personalization). Otherwise batch is cheaper and simpler; real-time adds consumption and operational complexity."
---

## Concept introduction

**Calculated insights** run on a schedule. **Streaming insights** aggregate streaming engagement data over **time windows** to detect conditions in near-real time; **data actions** and **Data 360-triggered flows** react to them.

## Business scenario

Cart abandonment offers must fire within minutes, not tomorrow.

## Architecture

```mermaid
flowchart LR
  APP[Web/App events] --> STR[Streaming engagement] --> SI[Streaming insight<br/>sum cart value, 15-min window]
  SI -- condition met --> DA[Data action / triggered flow] --> OFFER[Offer on site / message]
```

## Technical explanation

- Windows (e.g. tumbling) aggregate per individual over time.
- Conditions on insight output trigger actions.
- Combine with profile attributes (tier) for personalization.
- Consumption is higher than batch — use sparingly.

## Step-by-step implementation

1. Ensure cart/checkout events stream in with event time.
2. Create a streaming insight: SUM(cart_value) per individual, 15-minute window.
3. Configure a data action target (e.g. platform event or webhook) or a triggered flow.
4. Add exclusion for purchase events; check consent.
5. Test with sample events.

## Admin approach

Admins configure insight, action target and flows; marketing defines offer rules.

## Developer approach

Developers build the subscriber (platform event/webhook) that shows the offer, idempotently.

```sql title="Streaming insight shape (illustrative)" label=illustrative
SELECT individual_id__c, SUM(cart_value__c) AS cart_value_15m__c,
       WINDOW.START AS window_start__c, WINDOW.END AS window_end__c
FROM   Cart_Event__dlm
GROUP  BY WINDOW(event_time__c, '15 MINUTE'), individual_id__c
```

## Real-world example

A retailer limited real-time to two use cases (abandonment, fraud flags) and kept everything else batch, controlling consumption.

## Common mistakes

- Real-time for everything; no exclusion logic; non-idempotent subscribers.

## Troubleshooting

| Symptom | Fix |
|---|---|
| No triggers | Check event time and window definition |
| Duplicate offers | Idempotent subscriber |

## Best practices

- Real-time only where value decays fast; test with synthetic events.

## Hands-on lab

**Lab 8.2 (design).** Specify the abandonment use case: events, window, condition, action, exclusions.

**Expected result:** cart events, 15-min window, >150 and no purchase, data action, consent check.

## Practical assessment

Complete the assessment below (70% to pass).

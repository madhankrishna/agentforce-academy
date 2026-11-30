---
slug: dc-event-driven
title: "Data 360 triggered flows & event-driven architecture"
module: m11
level: expert
duration: 40
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Use Data 360-triggered flows and data actions to react to data changes
  - Design event-driven patterns between Data 360, CRM, agents and external systems
  - Avoid feedback loops and duplicate processing
references:
  - { title: "Salesforce: Data 360 overview (Data 360 Triggered Flows)", url: "https://www.salesforce.com/ca/data/overview/", kind: official }
  - { title: "Platform Events Developer Guide", url: "https://developer.salesforce.com/docs/platform/platform-events/guide/platform-events-intro", kind: official }
related: [calculated-insight, segment, data-stream]
checkpoints:
  - id: cp-loop
    after: technical
    question: "A Data 360-triggered flow updates the Contact's tier when LTV changes; the CRM connector re-ingests the Contact; the change re-triggers the flow. How do you prevent this loop?"
    passScore: 70
    rubric:
      concepts:
        - { label: "Recognize feedback loop through re-ingestion", keywords: ["loop", "re-ingest", "reingest", "cycle"] }
        - { label: "Only update when value actually changes (idempotent condition)", keywords: ["only when", "changed", "differs", "condition", "idempot"] }
        - { label: "Trigger on the insight/source field, not on the written-back field", keywords: ["trigger on", "source field", "insight", "not on"] }
        - { label: "Exclude written-back field from triggering/ingestion where possible", keywords: ["exclude", "don't ingest", "do not ingest", "filter"] }
      misconceptions: []
    ideal: "It's a feedback loop: write-back → re-ingest → change → trigger. Fix by triggering only on the LTV insight change (not the Contact field you write), updating the Contact only when the new tier differs from the current one (idempotent), and excluding the written-back field from the CRM stream or from trigger conditions. Monitor flow run counts."
quiz:
  - q: "What can react to Data 360 data changes in Salesforce automation?"
    options: ["Data 360-triggered flows (and data actions)", "Only reports", "Only Apex batch", "Email-to-case"]
    answer: 0
    explanation: "Event-driven automation from Data 360."
  - q: "Main risk when writing Data 360 results back to CRM?"
    options: ["Feedback loops via re-ingestion", "Too few records", "UI colors", "None"]
    answer: 0
    explanation: "Design idempotent write-backs."
  - q: "Event subscribers should be…"
    options: ["Idempotent", "Stateful without keys", "Synchronous only", "Untested"]
    answer: 0
    explanation: "At-least-once delivery."
interview:
  - level: architect
    q: "Describe an event-driven Northwind flow end to end."
    a: "OMS streams a DELAYED status → Data 360 updates the order and profile → a streaming insight/condition fires a data action → a flow creates a proactive case and publishes a VIP_Escalation event → the agent and marketing suppression react; every consumer is idempotent and loops are prevented by change-only conditions."
---

## Concept introduction

Data 360 can **trigger automation** when data changes — via **Data 360-triggered flows** and **data actions** (to targets such as platform events or webhooks). Combined with Platform Events and CDC, this enables event-driven experiences.

## Business scenario

When an OMS order turns DELAYED for a VIP, Northwind wants a proactive case and suppression of promotions — automatically.

## Architecture

```mermaid
flowchart LR
  OMS -->|stream DELAYED| D360[(Data 360)]
  D360 -->|condition met| FLOW[Data 360-triggered flow]
  FLOW --> CASE[Proactive case]
  FLOW --> PE((VIP_Escalation__e))
  PE --> MKT[Suppression] & AG[Agent context]
  FLOW -.write-back.-> CRM[(Contact)] -.CRM connector.-> D360
```

## Technical explanation

- Triggers on Data 360 objects/insight changes start flows.
- Data actions push events to external/internal targets.
- At-least-once semantics → idempotent consumers.
- Write-backs can loop through connectors.

## Step-by-step implementation

1. Define the condition (VIP and DELAYED).
2. Create the Data 360-triggered flow; add change-only conditions.
3. Create case; publish platform event.
4. Subscribers: suppression list update, notification.
5. Test loops with sample updates.

## Admin approach

Flows and conditions are declarative; document triggers and owners.

## Developer approach

Developers build idempotent subscribers and monitor event volumes.

## Real-world example

A write-back loop ran a flow thousands of times overnight; a change-only condition stopped it.

## Common mistakes

- Triggering on written-back fields; non-idempotent consumers.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Flow runs explode | Check loop; add change-only condition |
| Duplicate cases | Idempotency key |

## Best practices

- Change-only triggers; idempotency; monitoring.

## Hands-on lab

**Lab 11.2 (design).** Draw the Northwind DELAYED-VIP event flow and mark idempotency keys.

**Expected result:** case creation keyed on order id; suppression keyed on unified id.

## Practical assessment

Complete the assessment below (70% to pass).

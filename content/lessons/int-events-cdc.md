---
slug: int-events-cdc
title: "Platform Events & Change Data Capture"
module: m23
level: advanced
duration: 45
roles: [developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Distinguish Platform Events from Change Data Capture (CDC)
  - Publish and subscribe to events in Apex, Flow and external systems
  - Design idempotent subscribers with replay
  - Apply events to the Northwind order-sync and agent-escalation flows
references:
  - { title: "Salesforce Developers: Platform Events Developer Guide", url: "https://developer.salesforce.com/docs/platform/platform-events/guide/platform-events-intro", kind: official }
  - { title: "Salesforce Developers: Change Data Capture Developer Guide", url: "https://developer.salesforce.com/docs/atlas.en-us.change_data_capture.meta/change_data_capture/cdc_what.htm", kind: official }
related: [invocable-apex]
checkpoints:
  - id: cp-pe-vs-cdc
    after: technical
    question: "Northwind needs (a) the OMS to know whenever a Retail_Order__c status changes in Salesforce, and (b) a business event 'Agent escalated a VIP' that several systems react to. Which mechanism for each, and how do subscribers avoid processing duplicates?"
    passScore: 70
    rubric:
      concepts:
        - { label: "(a) Change Data Capture for record changes", keywords: ["change data capture", "cdc"] }
        - { label: "(b) Custom Platform Event for business events", keywords: ["platform event"] }
        - { label: "Idempotent subscriber (dedupe by key / replay id)", keywords: ["idempot", "dedup", "replay", "duplicate", "event uuid", "key"] }
        - { label: "Pub/Sub API or CometD for external subscribers", keywords: ["pub/sub", "pub sub", "cometd", "subscribe"] }
      misconceptions: []
    ideal: "(a) Enable Change Data Capture on Retail_Order__c; the OMS subscribes (Pub/Sub API) to the change events and receives changed fields. (b) Define a custom Platform Event VIP_Escalation__e published from the agent's escalation action (Apex/Flow); Flow, Apex triggers and external systems subscribe. Delivery is at-least-once, so subscribers store the last processed replay ID and dedupe by a business key (e.g. case id + timestamp) so reprocessing is harmless."
quiz:
  - q: "Which mechanism publishes field-level changes to records automatically?"
    options: ["Change Data Capture", "Custom Platform Event", "Outbound email", "Reports"]
    answer: 0
    explanation: "CDC emits change events for selected objects."
  - q: "Event delivery should be treated as…"
    options: ["At-least-once — make subscribers idempotent", "Exactly-once always", "Best effort, never duplicated", "Synchronous"]
    answer: 0
    explanation: "Design for duplicates and replay."
  - q: "How do external systems subscribe efficiently?"
    options: ["Pub/Sub API (gRPC) or CometD streaming", "Polling reports", "Email-to-case", "Data Loader"]
    answer: 0
    explanation: "Event APIs push events to subscribers."
interview:
  - level: architect
    q: "When would you use events instead of direct API calls between Salesforce and the OMS?"
    a: "When producers shouldn't wait on consumers, when multiple consumers react, or when you need decoupling and replay. Use synchronous calls when the caller needs an immediate answer (e.g. agent needs live status). Combine: synchronous for reads in conversation, events for propagation."
---

## Concept introduction

- **Platform Events:** custom, schema-defined business events (`My_Event__e`) you publish and subscribe to.
- **Change Data Capture (CDC):** Salesforce publishes **change events** for selected objects (create/update/delete/undelete) automatically.
Both are **asynchronous**, support **replay**, and are consumed by Apex triggers, Flow, and external subscribers (Pub/Sub API, CometD).

## Business scenario

Keep the OMS informed of status changes made in Salesforce (CDC), and broadcast "VIP escalated by agent" to marketing suppression and the account manager's Slack (Platform Event).

## Architecture

```mermaid
flowchart LR
  RO[(Retail_Order__c)] -- CDC --> BUS((Event bus))
  AG[Agent escalation action] -- publish VIP_Escalation__e --> BUS
  BUS --> OMS[OMS via Pub/Sub API]
  BUS --> FL[Flow: notify account manager]
  BUS --> AT[Apex trigger: log + task]
```

## Technical explanation

- Define Platform Events in Setup with fields; publish via `EventBus.publish`, Flow *Create Records*, or API.
- Choose **publish behavior** (publish immediately vs after commit) deliberately.
- Enable CDC per object; consumers get changed fields and header info.
- Subscribers track **replay IDs**; design for duplicates and out-of-order delivery.
- CDC is the *continuous synchronization* part of replication (after an initial day-0 copy); change events are retained for **three days**, so a Pub/Sub API or CometD subscriber that was down can catch up within that window.
- CDC change events respect field-level security for the subscribing user; Apex change-event triggers run asynchronously after the transaction commits.

## Step-by-step implementation

1. Setup → **Platform Events** → New `VIP_Escalation__e` (Case Id, Unified Id, Reason).
2. In the escalation action, publish the event after creating the case.
3. Record-triggered Flow on `VIP_Escalation__e` → post to account owner.
4. Setup → **Change Data Capture** → select `Retail_Order__c`.
5. OMS subscribes to the change channel with the Pub/Sub API, storing replay IDs.

## Admin approach

Admins define events, enable CDC, and build event-triggered flows.

## Developer approach

```apex title="Publish from Apex and an idempotent trigger subscriber" label=executable
public with sharing class NW_Escalations {
    public static void publish(Id caseId, String reason) {
        Database.SaveResult sr = EventBus.publish(new VIP_Escalation__e(Case_Id__c = caseId, Reason__c = reason));
        if (!sr.isSuccess()) { System.debug(LoggingLevel.ERROR, sr.getErrors()); }
    }
}

trigger VIP_EscalationSubscriber on VIP_Escalation__e (after insert) {
    Set<Id> caseIds = new Set<Id>();
    for (VIP_Escalation__e e : Trigger.new) caseIds.add(e.Case_Id__c);
    // idempotent: skip cases that already have an escalation task
    Set<Id> done = new Set<Id>();
    for (Task t : [SELECT WhatId FROM Task WHERE WhatId IN :caseIds AND Subject = 'VIP escalation follow-up']) done.add(t.WhatId);
    List<Task> tasks = new List<Task>();
    for (Id c : caseIds) if (!done.contains(c)) tasks.add(new Task(WhatId = c, Subject = 'VIP escalation follow-up', Priority = 'High'));
    insert tasks;
}
```

## Real-world example

A subscriber that created a task per event produced duplicates after a replay. Adding an idempotency check keyed on the case fixed it.

## Common mistakes

- Assuming exactly-once delivery.
- Using events where the caller needs an immediate answer.
- Publishing before the transaction commits when consumers need committed data.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Duplicate side effects | Idempotency keys; check replay handling |
| Subscriber misses events | Store/resume from replay ID; check retention window |
| Events not firing | Check publish result; CDC entity selected |

## Best practices

- Events for decoupling, APIs for synchronous needs.
- Idempotent consumers.
- Monitor event usage and subscriber lag.

## Hands-on lab

**Lab 23.1 (design).** Draw Northwind's event map: every event, producer, consumers and idempotency key.

**Expected result:** CDC on Retail_Order__c → OMS; VIP_Escalation__e → Flow, trigger, marketing; each consumer lists a dedupe key.

## Practical assessment

Complete the assessment below (70% to pass).

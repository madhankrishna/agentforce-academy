---
slug: dc-activation
title: "Activation targets: Marketing Cloud, advertising and CRM"
module: m07
level: intermediate
duration: 40
roles: [admin, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Configure activation targets and activations
  - Choose contact points and attributes to send
  - Respect consent when activating
  - Monitor and troubleshoot activations
references:
  - { title: "Trailhead: Unlock Your Data with Data 360 (act on data)", url: "https://trailhead.salesforce.com/content/learn/modules/unlock-your-data-with-data-cloud-trailmix", kind: trailhead }
  - { title: "Data 360 Integrations guide (activation connectors)", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [activation, segment]
checkpoints:
  - id: cp-activation-design
    after: implementation
    question: "Northwind wants to send the 'VIP – delayed order' segment to Marketing Cloud for a suppression list and to Service Cloud for proactive outreach. What do you configure, which contact point and attributes do you send, and what must you check about consent?"
    passScore: 70
    rubric:
      concepts:
        - { label: "Activation targets for each destination", keywords: ["activation target", "target"] }
        - { label: "Activation per target with contact point (email)", keywords: ["contact point", "email"] }
        - { label: "Only necessary attributes (minimize data)", keywords: ["attribute", "only", "minimal", "necessary"] }
        - { label: "Consent / suppression honored", keywords: ["consent", "opt", "unsubscribe", "suppress"] }
        - { label: "Schedule / monitoring", keywords: ["schedule", "monitor", "status", "history"] }
      misconceptions: []
    ideal: "Create (or reuse) activation targets for Marketing Cloud and Salesforce CRM. Create two activations of the segment: to Marketing Cloud with Contact Point Email as the contact point and minimal attributes (e.g. first name, order number) used for suppression; to CRM for a proactive service list/flow. Apply consent: only activate contact points with valid consent for the purpose (suppression is allowed even for opted-out customers in many policies, but promotional sends are not) — follow the company's privacy policy. Align the activation schedule with the segment publish and monitor activation status/history."
quiz:
  - q: "What is an activation target?"
    options: ["A destination system configuration", "A DMO", "A match rule", "A report"]
    answer: 0
    explanation: "Targets define where segments go; activations send a segment to a target."
  - q: "Why select only needed attributes in an activation?"
    options: ["Data minimization, privacy and performance", "It's required to be under 3", "Targets reject all attributes", "No reason"]
    answer: 0
    explanation: "Send the minimum data needed for the use case."
  - q: "An activation sent zero members although the segment has 5,000. Likely cause?"
    options: ["No valid contact point / consent filters exclude members", "Too many credits", "Wrong theme", "Agent inactive"]
    answer: 0
    explanation: "Activations need a usable contact point per member."
interview:
  - level: intermediate
    q: "How do segments, publishing and activation relate?"
    a: "A segment defines the audience; publishing recalculates membership on a schedule; activations attached to the segment send membership plus selected attributes and contact points to targets each time it publishes."
---

## Concept introduction

**Activation** sends a segment's members — with chosen **contact points** (email, phone, ad identifiers) and **attributes** — to an **activation target** such as Marketing Cloud, advertising platforms, Salesforce CRM or cloud storage. It runs when the segment publishes.

## Business scenario

Suppress promotional emails to VIPs with delayed orders (marketing), and give service a proactive call list (CRM).

## Architecture

```mermaid
flowchart LR
  SEG[Segment: VIP – delayed order] --> PUB[Publish]
  PUB --> A1[Activation → Marketing Cloud<br/>email · first name]
  PUB --> A2[Activation → Salesforce CRM<br/>contact id · order no.]
  PUB --> A3[Activation → Ad platform<br/>hashed email]
  CONSENT[Consent DMOs] -.filter.-> A1 & A3
```

## Technical explanation

- **Targets** are configured once per destination (and data space).
- **Activations** choose the segment, target, contact point mapping, attributes (direct and related), and refresh behavior.
- **Consent:** model consent with contact point consent data and apply it for promotional activations.
- **Monitoring:** activation status and history show successes, failures and counts.

## Step-by-step implementation

1. Data 360 app → **Activation Targets** → **New** → choose Marketing Cloud (or other) → authenticate/configure.
2. **Activations** → **New** → segment *VIP – delayed order* → target Marketing Cloud.
3. Contact point: **Email** (choose source priority if multiple).
4. Attributes: First Name, latest delayed order number — nothing else.
5. Save; repeat for the CRM target.
6. Publish the segment; check **activation history** for counts and errors.

## Admin approach

Fully declarative. Maintain an **activation register** (segment → target → attributes → purpose → consent basis).

## Developer approach

For cloud-storage targets, developers build downstream loaders that are idempotent and validate file schemas; for CRM targets, they ensure flows consuming the data are bulk-safe.

## Real-world example

An ad activation underperformed because it sent raw emails to a platform expecting hashed identifiers; using the target's supported identifier configuration fixed match rates.

## Common mistakes

- Sending every attribute.
- Ignoring consent for promotional use.
- Activation schedule faster than segment publish.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| 0 activated members | No contact point / consent filter | Check contact point mapping and consent |
| Target auth error | Expired credentials | Re-authenticate target |
| Stale audience | Publish schedule | Adjust segment schedule |

## Best practices

- Minimum necessary attributes.
- Document consent basis per activation.
- Monitor every first run.

## Hands-on lab

**Lab 7.2 (design).** Fill an activation register for three Northwind activations (suppression, proactive service, high-intent ads).

**Expected result:** each row lists target, contact point, ≤ 3 attributes, purpose, consent basis and schedule.

## Practical assessment

Complete the assessment below (70% to pass).

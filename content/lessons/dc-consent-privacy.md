---
slug: dc-consent-privacy
title: "Consent management, privacy and retention"
module: m10
level: advanced
duration: 40
roles: [admin, architect, developer]
verifiedOn: "2026-11-20"
featureStatus: GA
statusNote: "This lesson is not legal advice. Privacy obligations depend on jurisdiction (e.g. GDPR, India's DPDP Act, CCPA) and your policies — involve your privacy/legal team."
objectives:
  - Model consent per contact point and purpose
  - Apply consent in segments and activations
  - Handle data subject requests (access/deletion) and retention
references:
  - { title: "Trailhead: Data 360 Consultant cert-prep (ethics, privacy & governance)", url: "https://trailhead.salesforce.com/content/learn/modules/cert-prep-data-cloud-consultant", kind: trailhead }
related: [activation, segment, unified-individual]
checkpoints:
  - id: cp-consent-design
    after: technical
    question: "Priya opted out of promotional email but still needs order updates. How should Northwind model and apply this in Data 360?"
    passScore: 70
    rubric:
      concepts:
        - { label: "Consent per contact point and purpose (promotional vs transactional)", keywords: ["purpose", "promotional", "transactional"] }
        - { label: "Ingest consent data from source of truth", keywords: ["ingest", "source", "preference center", "consent data"] }
        - { label: "Apply consent filter in promotional segments/activations", keywords: ["filter", "segment", "activation"] }
        - { label: "Transactional messages still allowed per policy", keywords: ["order update", "transactional", "service"] }
      misconceptions:
        - { patterns: ["delete her profile", "stop all emails"], explanation: "An opt-out from promotions isn't a deletion request and doesn't block transactional messages." }
    ideal: "Model consent at contact point + purpose level (email / promotional = opted out; email / transactional = allowed), ingesting it from the preference center or CRM as the source of truth into consent-related DMOs. Promotional segments/activations filter on promotional consent; order-status messages (transactional) continue per policy. Her profile remains — opting out is not a deletion request."
quiz:
  - q: "Consent should be modeled at which granularity?"
    options: ["Contact point and purpose", "Org-wide only", "Per segment name", "Per agent"]
    answer: 0
    explanation: "Purpose-specific consent."
  - q: "A deletion request (right to be forgotten) requires…"
    options: ["Deleting data in Data 360 and sources per policy, and stopping re-ingestion", "Only hiding the profile", "Nothing", "Unsubscribing"]
    answer: 0
    explanation: "Delete across systems and prevent re-creation."
  - q: "Who decides retention periods?"
    options: ["Privacy/legal policy, implemented by admins", "The LLM", "Marketing alone", "Default forever"]
    answer: 0
    explanation: "Policy-driven."
interview:
  - level: architect
    q: "How do you prevent deleted customers reappearing?"
    a: "Delete at the sources (or suppress), process the deletion in Data 360, keep a suppression list of hashed identifiers to block re-ingestion where policy allows, and verify downstream targets (marketing, ads) also delete."
---

## Concept introduction

Unified profiles must respect **consent** (what each contact point may be used for), **data subject rights** (access, deletion) and **retention** policies.

## Business scenario

Priya unsubscribed from promotions. Another customer requested deletion of all data.

## Architecture

```mermaid
flowchart LR
  PC[Preference center / CRM consent] --> CON[(Consent DMOs: contact point × purpose)]
  CON --> SEG[Promotional segments: filter]
  CON --> ACT[Activations: filter]
  DSR[Deletion request] --> SRC[Sources] & D360[Data 360 deletion] & TGT[Downstream targets]
```

## Technical explanation

- Consent dimensions: contact point, purpose, status, effective date, source.
- Promotional activations filter on consent; transactional communications follow policy.
- Deletion: process in sources and Data 360; ensure targets delete too.
- Retention: define per data type; purge on schedule.

## Step-by-step implementation

1. Identify consent source of truth.
2. Ingest consent with purpose; map to consent-related DMOs.
3. Add consent filters to promotional segments/activations.
4. Define the deletion workflow across systems.
5. Define retention per stream.

## Admin approach

Admins configure consent mapping, segment filters and the deletion runbook.

## Developer approach

Developers implement deletion propagation (APIs to sources/targets) and suppression lists with hashed identifiers.

## Real-world example

A brand used one global "opted_out" flag and stopped order notifications too — customers complained. Purpose-level consent fixed it.

## Common mistakes

- Single global flag; forgetting downstream targets in deletions.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Opted-out customers emailed | Consent filter missing in activation |
| Deleted customer reappears | Source not deleted / no suppression |

## Best practices

- Purpose-level consent; documented deletion workflow; legal review.

## Hands-on lab

**Lab 10.2 (design).** Write the deletion runbook for Northwind across web, OMS, CRM, marketing, app and Data 360.

**Expected result:** every system listed with owner, method and verification step.

## Practical assessment

Complete the assessment below (70% to pass).

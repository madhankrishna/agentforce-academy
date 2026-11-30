---
slug: dc-enterprise-patterns
title: "Enterprise implementation patterns"
module: m11
level: expert
duration: 45
roles: [architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Choose patterns for multi-org, multi-brand and multi-region Data 360
  - Plan a phased rollout from first use case to platform
  - Establish governance (design authority, standards, consumption budget)
references:
  - { title: "Salesforce: Data 360 overview", url: "https://www.salesforce.com/data/", kind: official }
  - { title: "Data 360 Integrations guide", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [data-space, zero-copy, identity-resolution]
checkpoints:
  - id: cp-rollout
    after: technical
    question: "Outline a phased rollout for a retailer with 3 brands, 2 Salesforce orgs and a Databricks lakehouse. What goes in phase 1, and why?"
    passScore: 70
    rubric:
      concepts:
        - { label: "Start with one high-value use case", keywords: ["one use case", "single use case", "first use case", "high-value", "high value", "pilot"] }
        - { label: "Home org decision + connect other org", keywords: ["home org", "connect", "org"] }
        - { label: "Data spaces per brand", keywords: ["data space"] }
        - { label: "Federate lakehouse where appropriate", keywords: ["federat", "zero copy"] }
        - { label: "Governance: standards, design authority, budget", keywords: ["govern", "standard", "design authority", "budget"] }
      misconceptions: []
    ideal: "Phase 1: one high-value use case (e.g. service agent order-status for the largest brand) to prove value; choose the home org where service users/agents work and connect the second org; create data spaces per brand but populate only brand 1; federate lakehouse history rather than copying; set up governance (design authority, naming/model standards, consumption budget, monitoring). Phase 2: more brands/use cases; Phase 3: platform scale and self-service."
quiz:
  - q: "Best first step for an enterprise rollout?"
    options: ["One high-value, measurable use case", "Ingest every system first", "Build 50 segments", "Buy more credits"]
    answer: 0
    explanation: "Value-led phasing."
  - q: "Multi-brand separation inside one Data 360 typically uses…"
    options: ["Data spaces", "Separate DMOs per brand", "Record types", "Queues"]
    answer: 0
    explanation: "Logical partitions."
  - q: "A design authority helps by…"
    options: ["Enforcing standards and approving model changes", "Writing all code", "Removing documentation", "Skipping reviews"]
    answer: 0
    explanation: "Prevents sprawl."
interview:
  - level: architect
    q: "What are your non-negotiables for an enterprise Data 360 program?"
    a: "Use-case-led roadmap, standard-first data model, identity strategy with regression tests, data spaces and access model, consent/privacy design, consumption budget and monitoring, CI/CD for configuration, and a design authority."
---

## Concept introduction

Enterprise Data 360 programs succeed with **value-led phasing**, a deliberate **topology** (home org, connected orgs, data spaces, federation) and **governance** (standards, design authority, consumption budget).

## Business scenario

Northwind's parent group has three brands, two orgs and a Databricks lakehouse.

## Architecture

```mermaid
flowchart TB
  ORG1[Service org (home)] --> D360[(Data 360)]
  ORG2[Sales org] -- CRM connector --> D360
  DBX[(Databricks)] -. Zero Copy .-> D360
  D360 --> DS1[Data space: Brand A] & DS2[Brand B] & DS3[Brand C]
  GOV[Design authority · standards · budget] -.-> D360
```

## Technical explanation

- Home org = where users and agents work most.
- Connect other orgs as sources/targets.
- Data spaces for brand/region separation.
- Federate large governed history.
- CI/CD and environments for configuration.

## Step-by-step implementation

1. Use-case inventory and value ranking.
2. Topology decision (ADR).
3. Phase 1 delivery with KPIs.
4. Governance setup.
5. Expand by brand/use case.

## Admin approach

Admins run standards (naming, model), access and monitoring.

## Developer approach

Developers build reusable ingestion frameworks and CI/CD.

## Real-world example

A group that started with "ingest everything" spent a year without a live use case; restarting with one service use case delivered value in a quarter.

## Common mistakes

- Big-bang ingestion; no design authority; no budget.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Model sprawl | Design authority review |
| Cost surprises | Budget + monitoring per workload |

## Best practices

- Value-led phases, ADRs, governance from day one.

## Hands-on lab

**Lab 11.3 (design).** Write the 3-phase roadmap for Northwind's group.

**Expected result:** phase goals, use cases, KPIs, governance items.

## Practical assessment

Complete the assessment below (70% to pass).

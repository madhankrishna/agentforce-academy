---
slug: dc-data-spaces
title: "Data spaces: logical partitioning of data"
module: m02
level: intermediate
duration: 35
roles: [admin, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Explain what data spaces partition and why
  - Design data spaces for brands, regions or business units
  - Control access per data space with permission sets
references:
  - { title: "Trailhead: Data 360 Consultant cert-prep (setup & administration)", url: "https://trailhead.salesforce.com/content/learn/modules/cert-prep-data-cloud-consultant", kind: trailhead }
related: [data-space, data-360]
checkpoints:
  - id: cp-space-design
    after: technical
    question: "Northwind acquires a kids' brand that must keep marketing audiences separate, but both brands share the product catalog. Design the data spaces and access."
    passScore: 70
    rubric:
      concepts:
        - { label: "Separate data space per brand", keywords: ["data space per brand", "separate data space", "two data spaces", "each brand", "per brand"] }
        - { label: "Shared reference data available to both (filtered/mapped into each)", keywords: ["shared", "catalog", "both"] }
        - { label: "Access via permission sets per data space", keywords: ["permission set"] }
        - { label: "Segments/activations scoped to the space", keywords: ["segment", "activation"] }
      misconceptions: []
    ideal: "Create a data space per brand (Northwind, Kids). Make the product catalog stream available to both spaces (with data space filters as needed) while customer profile and engagement data are mapped only into their brand's space. Marketers get permission sets granting only their brand's data space, so segments and activations built there only see that brand's customers."
quiz:
  - q: "What do data spaces partition?"
    options: ["Data, metadata and processes within Data 360", "CRM sharing rules", "Lightning apps", "Email templates"]
    answer: 0
    explanation: "Logical partitions inside one Data 360 instance."
  - q: "When should data spaces be decided?"
    options: ["Before building streams and models", "After go-live", "Never", "Only for Marketing Cloud"]
    answer: 0
    explanation: "Retrofitting is costly."
  - q: "How do users get access to a data space?"
    options: ["Permission sets for that data space", "Role hierarchy", "Public groups", "Queues"]
    answer: 0
    explanation: "Access is permission-based."
interview:
  - level: architect
    q: "Data spaces vs separate orgs?"
    a: "Data spaces separate data and processes inside one Data 360 instance with shared admin and optional shared reference data — usually sufficient for brands/regions. Separate orgs are for hard legal/tenancy isolation or entirely separate operating models, at higher cost and integration complexity."
---

## Concept introduction

A **data space** is a logical partition of data, metadata and processes (streams mapped in, identity rulesets, insights, segments, activations). Every org has a **default** data space.

## Business scenario

Northwind adds a kids' brand. Marketing audiences must not mix; the catalog is shared.

## Architecture

```mermaid
flowchart TB
  CAT[(Product catalog stream)] --> DS1 & DS2
  subgraph DS1[Data space: Northwind]
    P1[Profiles] --> S1[Segments]
  end
  subgraph DS2[Data space: Kids]
    P2[Profiles] --> S2[Segments]
  end
  PS1[Permission set: Northwind marketers] --> DS1
  PS2[Permission set: Kids marketers] --> DS2
```

## Technical explanation

- Streams can be made available to one or more data spaces (optionally with filters).
- Identity resolution, insights, segments and activations live **inside** a space.
- Access is granted per data space via permission sets.

## Step-by-step implementation

1. Data 360 Setup → **Data Spaces** → New *Kids*.
2. Assign streams/mappings to the correct spaces; share catalog.
3. Create permission sets granting each space.
4. Build identity rulesets and segments per space.

## Admin approach

Fully declarative; maintain a data-space matrix (streams × spaces × personas).

## Developer approach

Queries and APIs are data-space aware — pass/choose the correct space when querying.

## Real-world example

A bank separated retail and wealth with data spaces, sharing branch reference data, satisfying internal separation requirements without a second org.

## Common mistakes

- Everything in default, then splitting later.
- Granting all spaces to every marketer.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Object not visible in segment builder | Check the stream is mapped in that space |
| User sees wrong brand | Review data space permission sets |

## Best practices

- Decide early; document; least privilege per space.

## Hands-on lab

**Lab 2.4 (design).** Build the data-space matrix for Northwind + Kids.

**Expected result:** catalog in both; profiles/engagement per brand; two marketer permission sets.

## Practical assessment

Complete the assessment below (70% to pass).

---
slug: dc-vs-crm
title: "Data 360 vs. traditional CRM data"
module: m01
level: beginner
duration: 30
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Contrast the transactional CRM database with the Data 360 lakehouse
  - Decide which workloads belong in CRM objects and which in Data 360
  - Explain how data flows back from Data 360 into CRM (record pages, flows, activation, agents)
references:
  - { title: "Salesforce: Data 360 product overview", url: "https://www.salesforce.com/data/", kind: official }
  - { title: "Data 360 Integrations guide", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [data-360, dmo, dlo, zero-copy]
checkpoints:
  - id: cp-where-does-it-live
    after: technical
    question: "Northwind wants to store (a) Priya's open service case, (b) 18 months of website clickstream, (c) her lifetime value. Where should each live — CRM objects or Data 360 — and why?"
    passScore: 70
    rubric:
      concepts:
        - { label: "Case stays in CRM (transactional record users work on)", keywords: ["case in crm", "case stays in crm", "case should stay", "case belongs in crm", "service cloud", "case remains in crm", "case lives in crm"] }
        - { label: "Clickstream in Data 360 (high-volume engagement data)", keywords: ["clickstream in data 360", "clickstream belongs in data 360", "clickstream goes to data 360", "engagement data", "volume", "lakehouse"] }
        - { label: "LTV computed in Data 360 as a calculated insight", keywords: ["calculated insight", "insight"] }
        - { label: "Results surfaced back to CRM (record page, flow, agent)", keywords: ["record page", "surface", "back to crm", "related list", "copy field", "agent", "flow"] }
      misconceptions:
        - { patterns: ["clickstream in crm", "store clickstream as records", "custom object for clickstream"], explanation: "Billions of clickstream events don't belong in transactional CRM storage — they'd exhaust storage and governor limits." }
    ideal: "(a) The open case stays in Service Cloud — it's a transactional record that agents update, route and report on. It is also ingested into Data 360 (CRM connector) so it appears on the unified profile. (b) Clickstream goes to Data 360 as an Engagement stream — it's high-volume, append-only behavioral data that CRM storage isn't designed for. (c) LTV is computed in Data 360 as a calculated insight over unified orders, then surfaced back into CRM on the Contact record page (Data 360 component or copy field), used in flows, and used to ground the agent."
quiz:
  - q: "Which data is the best fit for CRM objects rather than Data 360 storage?"
    options: ["Website clickstream", "An open opportunity a sales rep edits daily", "Five years of email opens", "IoT telemetry"]
    answer: 1
    explanation: "Transactional records people work on belong in CRM; high-volume engagement data belongs in Data 360."
  - q: "How does Data 360 data typically reach a service rep in the console?"
    options: ["Reps log in to a separate tool", "Data 360 components or related lists on Lightning record pages, plus flows and agents", "Nightly CSV emails", "It can't"]
    answer: 1
    explanation: "Data 360 surfaces unified data and insights inside Salesforce UI and automation."
  - q: "Which statement is true?"
    options: ["Data 360 requires deleting duplicates in CRM first", "Data 360 unifies across CRM and non-CRM sources without changing CRM records", "Data 360 replaces Contacts", "Data 360 is only batch"]
    answer: 1
    explanation: "Unification produces unified objects; source records are untouched."
interview:
  - level: beginner
    q: "Why not just put everything into custom objects?"
    a: "CRM storage, row-level sharing and governor limits are designed for transactional records worked by users, not billions of behavioral events. Data 360's lakehouse handles volume, harmonization, identity resolution and segmentation, then sends results back into CRM where users and agents need them."
  - level: architect
    q: "How do you decide between a CRM custom object and Data 360 for a new dataset?"
    a: "Ask: will users edit it record by record? Does it need CRM sharing, workflows and reporting? What's the volume and growth? Is it needed for unification, segmentation or AI grounding? Transactional + user-maintained → CRM (and optionally ingest to Data 360). High-volume, multi-source, analytical/activation → Data 360, surfaced back as insights."
---

## Concept introduction

Salesforce CRM (Sales, Service, custom objects) is a **transactional system of record**: users create and edit records, sharing rules decide who sees what, and automation fires on each change. **Data 360** is a **data platform** built on a lakehouse: it ingests huge volumes from many systems, harmonizes and unifies them, and computes insights. The two are complementary: CRM is where work happens; Data 360 is where customer data comes together and becomes context.

## Business scenario

Northwind's admin is asked to "put the website data into Salesforce so reps can see what customers browse". A custom object `Web_Event__c` would receive ~40 million rows a month. Data 360 is the right home; reps still see the result on the Contact page.

## Architecture

```mermaid
flowchart LR
  subgraph CRM[Salesforce CRM — system of record]
    C[Contacts · Cases · Opportunities]
  end
  subgraph D[Data 360 — lakehouse]
    S[Streams → DLO → DMO] --> U[Unified profile] --> I[Insights]
  end
  C -- CRM connector --> S
  EXT[Web · OMS · Marketing] --> S
  I -- record page components / copy fields --> C
  I -- flows & activation --> C
  U -- grounding --> AG[Agentforce]
```

## Technical explanation

| Dimension | CRM objects | Data 360 |
|---|---|---|
| Purpose | Work records (create/edit) | Unify, analyze, activate |
| Volume | Transactional; storage-limited | Very high (events, logs) |
| Model | sObjects you design | DLOs → harmonized DMOs |
| Access | Profiles, permission sets, sharing | Permission sets, data spaces |
| Identity | One record per object | Identity resolution across sources |
| Processing | Triggers, Flow per record | Batch/streaming transforms, insights |
| Pricing | Per-user licenses + storage | Consumption-based (credits) |

Data reaches CRM users through Data 360 components on Lightning pages, related lists of DMO data, data-triggered flows, activation to CRM, and agent/prompt grounding.

## Step-by-step implementation

1. List each dataset with *who edits it*, *volume*, *sources*, *used for*.
2. Mark user-maintained, low-volume records → CRM; high-volume/multi-source → Data 360.
3. For Data 360 datasets, define how results return to CRM (component, copy field, flow, activation).
4. Record the decision in the design document.

## Admin approach

Use the **Data Cloud / Data 360** app to view a Contact's unified profile, then add a Data 360 profile component to the Contact Lightning page in Lightning App Builder so reps see insights without leaving the console.

## Developer approach

Developers avoid creating high-volume custom objects; instead they ingest via the Ingestion API and read results with SQL/Query API or grounding. Where CRM automation needs an insight value, prefer a data-triggered flow or a narrow copy field over polling.

## Real-world example

A subscription business replaced a 300M-row custom event object with a Data 360 engagement stream, cut storage costs and still showed "last 5 interactions" on the account page via a Data 360 component.

## Common mistakes

- Modeling clickstream or logs as custom objects.
- Expecting Data 360 to change or dedupe CRM records.
- Forgetting to plan how insights return to users.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Storage alerts in CRM | Event data in custom objects | Move to Data 360 stream |
| Reps can't see insights | No component/permission on page | Add component; grant Data 360 permissions |

## Best practices

- Decide placement per dataset with a simple matrix.
- Keep CRM lean; bring context back selectively.
- Document the return path for every insight.

## Hands-on lab

**Lab 1.3 (simulated).** Classify these Northwind datasets as CRM, Data 360, or both: Opportunities, Cases, email opens, store visits (Wi-Fi), loyalty tier, product catalog.

**Expected result:** Opportunities, Cases → CRM (also ingested to Data 360); email opens, store visits → Data 360; loyalty tier → system of record in loyalty/CRM, unified in Data 360; product catalog → Data 360 (Other) and CRM Products if sold via CRM.

## Practical assessment

Complete the assessment below (70% to pass).

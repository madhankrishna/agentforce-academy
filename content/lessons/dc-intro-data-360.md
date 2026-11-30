---
slug: dc-intro-data-360
title: "What is Data 360? Fragmentation, Customer 360 and the unified profile"
module: m01
level: beginner
duration: 35
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
statusNote: "Data Cloud was renamed Data 360 at Dreamforce (October 2025). Many setup screens, Trailhead modules, metadata names and exam questions still say “Data Cloud” — they mean the same product."
objectives:
  - Explain the customer-data fragmentation problem in business terms
  - Describe what Data 360 (formerly Data Cloud) is and where it sits in the Salesforce platform
  - Name the five stages of the Data 360 value chain — Connect, Harmonize, Unify, Analyze, Act
  - Explain how Data 360 feeds Agentforce with trusted customer context
references:
  - { title: "Salesforce: Data 360 product overview", url: "https://www.salesforce.com/data/", kind: official }
  - { title: "Data 360 Integrations guide (Salesforce Developers)", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
  - { title: "Trailhead: Data 360 cert-prep module", url: "https://trailhead.salesforce.com/content/learn/modules/cert-prep-data-cloud-consultant", kind: trailhead }
related: [data-360, unified-individual, identity-resolution, activation, zero-copy]
checkpoints:
  - id: cp-fragmentation
    after: scenario
    question: "In your own words: why can't the retail company simply build Priya Sharma's 360° view inside Sales Cloud by importing every system's records into Contacts? Name at least two problems."
    passScore: 65
    rubric:
      concepts:
        - { label: "Volume / scale of engagement data", keywords: ["volume", "billions", "millions of events", "clickstream", "too much data", "scale", "storage limits", "data storage"], explain: "Behavioral and transactional events are orders of magnitude larger than CRM storage is designed for." }
        - { label: "Duplicate / conflicting identities across systems", keywords: ["duplicate", "different ids", "different emails", "multiple records", "conflicting", "identity", "match", "same person"], explain: "Each system has its own key and partial contact details; you need matching rules, not a single import." }
        - { label: "Different data shapes / need for a common model", keywords: ["schema", "data model", "different formats", "harmonize", "map", "structure"], explain: "Orders, web events and email engagement don't fit the Contact object model." }
        - { label: "Freshness / continuous ingestion", keywords: ["real time", "real-time", "streaming", "stale", "continuous", "refresh", "sync"], explain: "A one-off import goes stale immediately; profiles need continuous ingestion." }
      misconceptions:
        - { patterns: ["data 360 replaces crm", "replace sales cloud", "no longer need crm"], explanation: "Data 360 does not replace the CRM. CRM remains the system of record for transactional work; Data 360 unifies and activates data across systems." }
    ideal: "Importing everything into Contacts fails for several reasons. (1) Scale: web/mobile clickstream, email engagement and order lines can be billions of rows — far beyond what transactional CRM storage and governor limits are designed for. (2) Identity: Priya exists as different records with different keys and slightly different emails/phones in each system, so a plain import creates duplicates; you need match rules and a unified profile. (3) Shape: orders, product views and email events don't fit the Contact model and need a common, harmonized data model. (4) Freshness: a one-time import is stale immediately; you need continuous batch/streaming ingestion. Data 360 solves this with a lakehouse that ingests at scale, harmonizes to a canonical model, resolves identity and then activates the result back into CRM, marketing and Agentforce."
  - id: cp-value-chain
    after: architecture
    question: "Walk Priya's 'order delayed' support request through the Data 360 value chain. What happens at Connect, Harmonize, Unify, Analyze and Act — and where does Agentforce benefit?"
    passScore: 70
    rubric:
      concepts:
        - { label: "Connect — ingest sources via data streams/connectors", keywords: ["connect", "ingest", "data stream", "connector"] }
        - { label: "Harmonize — map to the data model (DMOs)", keywords: ["harmonize", "map", "mapping", "data model object", "dmo"] }
        - { label: "Unify — identity resolution builds a unified profile", keywords: ["unify", "identity resolution", "unified individual", "unified profile", "match rule"] }
        - { label: "Analyze — insights/metrics (e.g. calculated insights)", keywords: ["analyze", "insight", "calculated insight", "lifetime value", "ltv", "metric"] }
        - { label: "Act — segments, activation, flows or agent grounding", keywords: ["act", "activate", "activation", "segment", "flow", "action"] }
        - { label: "Agentforce grounded in the unified profile", keywords: ["ground", "grounding", "agent", "agentforce", "context"] }
      misconceptions: []
    ideal: "Connect: the OMS orders, Service Cloud cases, e-commerce registrations and email engagement arrive through data streams (CRM connector, Ingestion API, cloud storage). Harmonize: each stream's DLO fields are mapped to standard DMOs such as Individual, Contact Point Email, Sales Order and Case. Unify: identity resolution matches Priya's records (e.g. normalized email + phone) into one Unified Individual. Analyze: calculated insights compute her lifetime value and recent order delays. Act: the service agent (Agentforce) is grounded with her unified profile and order history so it can answer 'where is my order?' accurately, offer a VIP-appropriate remedy, and escalate with full context; marketing can suppress promotional emails while the issue is open."
quiz:
  - q: "What is the current official name for Salesforce Data Cloud?"
    options: ["Customer 360 Audiences", "Data 360", "Salesforce Genie", "Einstein Data Platform"]
    answer: 1
    explanation: "Data Cloud was renamed Data 360 at Dreamforce in October 2025, as part of Agentforce 360. Earlier names include Customer 360 Audiences, Salesforce CDP, Marketing Cloud CDP and Salesforce Genie."
  - q: "Which stage turns several source records for the same person into one profile?"
    options: ["Connect", "Harmonize", "Unify", "Act"]
    answer: 2
    explanation: "Unify = identity resolution. Match rules link source records; reconciliation rules choose which attribute values win on the Unified Individual."
  - q: "A customer wants to use Snowflake data in Data 360 without copying it. Which capability fits?"
    options: ["Bulk Ingestion API", "Zero Copy data federation", "Data Loader", "Platform Events"]
    answer: 1
    explanation: "Zero Copy federation lets Data 360 query data that stays in supported warehouses (e.g. Snowflake, Databricks, BigQuery, Redshift) instead of ingesting a copy."
  - q: "Which statement about Data 360 and CRM is correct?"
    options: ["Data 360 replaces Sales and Service Cloud objects", "Data 360 complements CRM: it unifies and activates data across systems, and CRM stays the system of record for transactional work", "Data 360 can only use data from Salesforce orgs", "Data 360 is only for Marketing Cloud"]
    answer: 1
    explanation: "Data 360 sits alongside CRM. It ingests from Salesforce and non-Salesforce sources and activates results back into CRM, marketing, analytics and Agentforce."
  - q: "How is Data 360 priced, at a conceptual level?"
    options: ["Per named user only", "Consumption-based — you pay for the services you use (credits)", "Free with every Sales Cloud license, unlimited", "Per data stream, flat fee"]
    answer: 1
    explanation: "Salesforce describes Data 360 pricing as consumption-based. Exact rate cards and packaging change — always check with your Salesforce account team."
interview:
  - level: beginner
    q: "What problem does Data 360 solve that a well-maintained CRM does not?"
    a: "CRM is a transactional system of record optimized for record-level work by users. Customer data, however, is spread across commerce, marketing, mobile, support and external systems, often at very high volume and with inconsistent identifiers. Data 360 ingests that data at scale into a lakehouse, harmonizes it into a common data model, resolves identities into unified profiles, computes insights and then activates the result — into CRM pages, flows, segments, ad platforms and as grounding context for Agentforce."
  - level: intermediate
    q: "A stakeholder says: 'We already have a data warehouse; why do we need Data 360?' How do you respond?"
    a: "Acknowledge the warehouse as the analytics source of truth. Data 360's value is operational: real-time-capable unified profiles, identity resolution, segmentation and activation that are natively usable inside Salesforce (record pages, flows, Agentforce grounding, Prompt Builder) under the platform's security model. With Zero Copy federation, Data 360 can use warehouse tables without duplicating them, and can share data back. The decision is about activation and AI-readiness, not storage."
  - level: architect
    q: "How would you frame the business case for Data 360 + Agentforce for a multi-channel retailer?"
    a: "Tie it to measurable outcomes: higher self-service resolution (agent answers order/return questions with unified context), lower handle time for human agents (handoff includes full context), better marketing efficiency (suppress customers with open issues, target by LTV), and reduced integration cost (one profile reused by every channel). Identify the 2–3 highest-volume intents, the data required to serve them, the sources and their quality, then phase delivery: data foundation → first agent use case → expansion. Include consumption-credit estimates and governance in the case."
---

## Concept introduction

Every customer leaves a trail across many systems. A single shopper might **register on your website**, **buy running shoes**, **open a support case** about a late delivery, **click a marketing email** and **browse jackets in the mobile app** — all in one week. Each of those systems stores its own partial copy of the customer, with its own ID and its own version of the truth.

**Data 360** (formerly **Data Cloud**) is Salesforce's real-time data platform — a customer data platform (CDP) built into the Salesforce platform. It:

1. **Connects** to Salesforce and non-Salesforce sources and ingests data at scale (or federates it in place with *Zero Copy*).
2. **Harmonizes** that data into a common, canonical data model.
3. **Unifies** records that belong to the same person into a **Unified Individual** using identity resolution.
4. **Analyzes** the unified data with calculated and streaming insights (lifetime value, engagement scores…).
5. **Acts** on it — segments, activations, data-triggered flows, Lightning record pages, Prompt Builder and **Agentforce grounding**.

> **Naming note.** Salesforce renamed Data Cloud to **Data 360** in October 2025 as part of *Agentforce 360*. Before that it was Customer 360 Audiences, Salesforce CDP, Marketing Cloud CDP, Salesforce Genie and Data Cloud. You will still see “Data Cloud” in setup apps, docs and exams — treat the names as equivalent.

### Why it matters

AI agents are only as good as the context they receive. An agent that can see *one* of Priya's three customer records will give an incomplete — or wrong — answer. Data 360 is what gives Agentforce a **trusted, unified, permission-aware** view of the customer.

## Business scenario

**Company:** *Northwind Running Co.*, an omnichannel sportswear retailer (our end-to-end project company).

| System | What it knows about Priya Sharma | Identifier |
|---|---|---|
| E-commerce site | Registered account, addresses, wishlist | `customer_id = WEB-88213`, `priya.sharma@example.com` |
| Order Management System (external) | 3 orders, one delayed | `oms_customer = 550193`, phone `+91 98450 12345` |
| Service Cloud | Case: “Where is my order?” | Contact `003…`, email `Priya.Sharma@Example.com` |
| Marketing platform | Opens/clicks on 12 campaigns | Subscriber key = email |
| Mobile app | Viewed trail jackets 7 times | Device ID + loyalty number |

**The business problem:** a service rep (or an AI agent) handling Priya's case can't see that she's a high-value customer with a delayed order, who is still receiving “Buy now!” promotions, and who has been browsing jackets all week. The result: slow handling, a generic answer, and an irritated customer.

**The goal:** one unified, continuously updated profile that every channel — including an Agentforce service agent — can use.

## Architecture

```mermaid
flowchart LR
  subgraph Sources
    A[Sales & Service Cloud]:::s
    B[E-commerce]:::s
    C[External OMS]:::s
    D[Marketing platform]:::s
    E[Mobile app / Web SDK]:::s
    W[(Snowflake / Databricks<br/>Zero Copy)]:::s
  end
  subgraph D360[Data 360]
    direction LR
    C1[Connect<br/>data streams → DLOs] --> H[Harmonize<br/>map to DMOs] --> U[Unify<br/>identity resolution] --> AN[Analyze<br/>calculated insights] --> ACT[Act<br/>segments · activation · flows]
  end
  A & B & C & D & E --> C1
  W -. federate .-> H
  ACT --> CRM[CRM record pages & Flow]
  ACT --> MC[Marketing / Ads]
  U --> AF[Agentforce grounding<br/>& Prompt Builder]
  classDef s fill:#eef7ff,stroke:#338dfc,color:#0f172a
```

**Read the diagram left to right:** data enters through *data streams* and lands in **Data Lake Objects (DLOs)**; DLO fields are *mapped* to **Data Model Objects (DMOs)**; identity resolution produces **Unified Individuals**; insights compute metrics; activation and Agentforce consume the result.

## Technical explanation

Key ideas you'll build on in the rest of the course:

- **Lakehouse storage.** Data 360 stores ingested data in a scalable lakehouse (open table formats such as Apache Iceberg/Parquet), not in the transactional CRM database. That's why it can hold engagement data at volumes CRM objects can't.
- **Two layers of objects.** *DLOs* hold data as it arrived from a source. *DMOs* are the harmonized, canonical model (e.g. `Individual`, `Contact Point Email`, `Sales Order`). You query and segment on DMOs.
- **Identity resolution** is rule-based: *match rules* decide which records are the same person; *reconciliation rules* decide which value wins when sources disagree.
- **Insights** are defined in SQL (calculated insights) or on streams (streaming insights).
- **Activation** publishes segments and attributes to targets such as Marketing Cloud, ad platforms or Salesforce CRM.
- **Data spaces** partition data and metadata logically (for example by brand or region).
- **Zero Copy** federation lets Data 360 use data that stays in Snowflake, Databricks, Google BigQuery or Amazon Redshift — and share data back — without building copy pipelines.
- **Pricing** is consumption-based (credits per operation type). Design choices — streaming vs batch, how often insights refresh — affect cost.

## Step-by-step implementation

This lesson is conceptual; the build starts in Module 2. Here is the implementation *sequence* you'll follow in every Data 360 project — memorize it:

1. **Discover** — list use cases (e.g. *“agent answers order-status questions with customer context”*) and the data each one needs.
2. **Inventory sources** — systems, owners, volume, refresh frequency, identifiers, data quality.
3. **Provision & secure** — Data 360 provisioned in the org, permission sets assigned, data spaces decided.
4. **Connect** — create data streams for each source.
5. **Harmonize** — map DLOs to standard DMOs (custom DMOs only when needed).
6. **Unify** — configure an identity resolution ruleset; validate consolidation.
7. **Analyze** — build calculated insights for the metrics your use cases need.
8. **Act** — segments, activations, record-page components, data-triggered flows, Agentforce grounding.
9. **Operate** — monitor refreshes, quality and credit consumption.

## Admin approach

As an administrator you'll own steps 3–8 declaratively, using the **Data Cloud / Data 360 app** in your org:

- Assign the standard Data 360 permission sets (e.g. admin vs. marketing/data-aware roles) — least privilege.
- Create data streams from the CRM connector using **data bundles** (prebuilt mappings for common objects).
- Review mappings in the **Data Model** tab; prefer standard DMOs.
- Configure identity resolution and check the **consolidation rate**.
- Add Data 360 components to Lightning record pages so reps see unified data.

**Hands-on (declarative):** in the Admin Playground, run the *“Plan a Data 360 rollout”* simulation and place each task in the right stage.

## Developer approach

As a developer you'll typically own:

- **Ingestion API** connectors for systems like the OMS (streaming for near-real-time events, bulk for backfills).
- **SQL** for calculated insights and ad-hoc queries via the Query API.
- **Apex** that reads Data 360 data (for example through Connect API classes) inside agent actions — always respecting user permissions.
- **CI/CD** for Data 360 metadata (data kits / packaging) alongside agent metadata.

A first taste — what an Ingestion API *streaming* payload for an order event looks like (illustrative schema):

```json title="POST /api/v1/ingest/sources/Northwind_OMS/Order_Event" label=illustrative
{
  "data": [
    {
      "order_id": "SO-10045",
      "oms_customer_id": "550193",
      "email": "priya.sharma@example.com",
      "status": "DELAYED",
      "promised_date": "2026-11-18",
      "total_amount": 189.0,
      "event_time": "2026-11-19T10:42:00Z"
    }
  ]
}
```

## Real-world example

A retailer with ~4M customers had **2.9 customer records per real person** on average across e-commerce, OMS and CRM. After unifying on normalized email + phone + loyalty number, service reps saw a single profile; the support agent began greeting customers with their open orders, and marketing suppressed promotions to customers with an open complaint. *(Composite example based on typical CDP rollouts — figures illustrative.)*

## Common mistakes

- **Treating Data 360 as a CRM replacement.** It complements CRM; CRM stays the system of record for transactional work.
- **Starting with ingestion instead of use cases.** Ingesting “everything” burns credits and produces nothing activatable.
- **Ignoring identifiers.** If sources don't share at least one reliable identifier (email, phone, loyalty ID), identity resolution can't help.
- **Building custom DMOs too early.** Standard DMOs power out-of-the-box features; custom models need more maintenance.
- **Forgetting consent.** A unified profile must still honor communication consent and privacy requests.

## Troubleshooting

| Symptom | Likely cause | Check |
|---|---|---|
| Can't see the Data Cloud / Data 360 app | Missing permission set or Data 360 not provisioned | Setup → Permission Set Assignments; provisioning status |
| Profiles show only CRM data | Other sources not mapped to the same DMOs | Data Model → mapping of each data stream |
| Too many / too few unified profiles | Match rules too loose / too strict | Identity resolution ruleset & consolidation rate |

## Best practices

- Write a **one-page use-case canvas** (goal, users, data needed, success metric) before configuring anything.
- Pick **2–3 identifiers** you trust and normalize them early.
- Prefer **standard DMOs** and **data bundles**.
- Plan **data spaces** up front if you have multiple brands/regions.
- Estimate **credit consumption** for ingestion, unification and insights during design.

## Hands-on lab

**Lab 1.1 — Map the fragmentation (simulated, no org needed)**

1. Open the *Real-World Projects → Phase 1* page and download the five sample CSVs for Priya Sharma.
2. For each file, write down: the source system, the record key, and every contact point (email, phone, address, device).
3. Circle the values that differ only by formatting (case, spaces, country code).
4. Decide which two identifiers you would use to match her records, and why.

**Expected result:** You should find 5 source records for Priya; email (after lower-casing) appears in 4 of them and the phone (after E.164 normalization) in 3 — enough to unify all five.

## Practical assessment

Answer the five questions below. You need **70%** to complete this lesson. Each question explains the correct answer after you submit.

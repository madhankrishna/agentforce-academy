---
slug: int-reference-architecture
title: "End-to-end reference architecture"
module: m22
level: advanced
duration: 50
roles: [architect, developer, admin]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Trace data from source systems to an agent response end to end
  - Identify systems of record, engagement and intelligence
  - Explain how each academy module fits the Northwind reference architecture
references:
  - { title: "Salesforce: Agentforce and RAG — best practices", url: "https://www.salesforce.com/agentforce/agentforce-and-rag/", kind: architect }
  - { title: "Data 360 Integrations guide", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [data-360, agent, rag, unified-individual, trust-layer]
checkpoints:
  - id: cp-trace
    after: architecture
    question: "Trace Priya's question 'My jacket order is late — can I get it faster?' through the full Northwind architecture, naming each component involved."
    passScore: 70
    rubric:
      concepts:
        - { label: "Channel → agent → router → Order Status subagent", keywords: ["router", "subagent", "channel"] }
        - { label: "Verify customer + Get Order Status action (OMS/synced data)", keywords: ["verify", "order status", "oms"] }
        - { label: "Data 360 unified profile / insight (tier, LTV)", keywords: ["data 360", "unified", "insight", "tier"] }
        - { label: "Deterministic eligibility → reship action / case", keywords: ["eligib", "reship", "case"] }
        - { label: "Trust Layer + response / handoff", keywords: ["trust layer", "handoff", "escalat", "respond"] }
      misconceptions: []
    ideal: "Web messaging channel → agent → Agent Router selects Order Status → deterministic Verify Customer → Get Order Status (synced Retail_Order__c or OMS callout via Named Credential) → profile context from Data 360 (unified individual, tier/LTV insight) → eligibility computed in code (DELAYED + Gold) → agent offers express reship; on acceptance a Flow creates the reship case and a platform event notifies operations → LLM calls pass through the Trust Layer → reply; escalation to Omni-Channel if needed. Data origin: OMS → Ingestion API → Data 360; CRM via connector; identity resolution unifies sources."
quiz:
  - q: "Which is the system of record for order status in Northwind?"
    options: ["The OMS", "The LLM", "The search index", "Marketing"]
    answer: 0
    explanation: "Data 360 unifies; the OMS owns orders."
  - q: "Where are business eligibility rules enforced?"
    options: ["Deterministic actions/script", "Prompt wording", "Segments", "Theme"]
    answer: 0
    explanation: "Code/flow/script."
  - q: "What provides who-the-customer-is context?"
    options: ["Data 360 unified profile and insights", "Knowledge articles", "The router", "Email templates"]
    answer: 0
    explanation: "Unified profile."
interview:
  - level: architect
    q: "Walk me through your reference architecture for Data 360 + Agentforce."
    a: "Sources and systems of record → ingestion (connectors, Ingestion API, federation) → harmonization and identity resolution → insights/data graphs → activation (segments, flows) and grounding (actions, RAG) → agents with subagents, deterministic script and actions → Trust Layer → channels and human handoff → observability, security and CI/CD across all layers."
---

## Concept introduction

This lesson ties the academy together: **systems of record** (OMS, CRM), the **intelligence layer** (Data 360: unify, analyze), the **engagement layer** (agents, channels, marketing) and **cross-cutting concerns** (security, Trust Layer, observability, DevOps).

## Business scenario

Northwind's steering committee wants one diagram explaining how the retail assistant works.

## Architecture

```mermaid
flowchart TB
  subgraph SOR[Systems of record]
    OMS[(OMS)] ; CRM[(Sales/Service Cloud)] ; WEB[(E-commerce)] ; MKT[(Marketing)] ; APP[(Mobile app)]
  end
  subgraph D360[Data 360 — intelligence]
    ING[Streams · Ingestion API · Zero Copy] --> MOD[DLO → DMO] --> IR[Identity resolution] --> INS[Insights · data graphs · search index]
  end
  subgraph AF[Agentforce — engagement]
    CH[Web/app messaging] --> AG[Agent] --> RT{Agent Router} --> SUBS[Subagents + Agent Script]
    SUBS --> ACTS[Flow · Apex · Prompt · API actions]
  end
  OMS & CRM & WEB & MKT & APP --> ING
  INS --> ACTS
  ACTS --> OMS & CRM
  AG --> TL[Einstein Trust Layer] --> LLM[LLM]
  AG --> HUM[Omni-Channel human handoff]
  OBS[Observability · Testing Center · CI/CD · security] -.-> D360 & AF
```

## Technical explanation

| Layer | Modules |
|---|---|
| Ingest & model | 2–4, 9 |
| Unify & analyze | 5–8, 11 |
| Activate | 7, 11 |
| Agent design | 12–17 |
| Code & integration | 18, 23 |
| Grounding | 19 |
| Security & trust | 10, 21 |
| Operate | 20, 24 |

## Step-by-step implementation

1. Draw systems of record and owners.
2. Draw ingestion paths and identity strategy.
3. Draw agent subagents and actions with data sources.
4. Overlay security, Trust Layer, monitoring and CI/CD.
5. Validate by tracing 5 real requests.

## Admin approach

Admins own configuration layers (streams, identity, segments, agent builder, permissions).

## Developer approach

Developers own integrations, actions, Agent Script in source control and pipelines.

## Real-world example

Tracing five real requests across the diagram exposed one missing integration (returns status) before build started.

## Common mistakes

- Diagrams without systems of record; ignoring cross-cutting concerns.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Can't trace a request | Missing component/integration — add to design |

## Best practices

- One reference diagram; trace real requests; keep current.

## Hands-on lab

**Lab 22.1 (design).** Complete project Phase 5's solution architecture using this diagram, and trace three requests.

**Expected result:** each request touches named components end to end.

## Practical assessment

Complete the assessment below (70% to pass).

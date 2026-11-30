---
slug: dc-profile-explorer
title: "Exploring unified profiles & related attributes"
module: m06
level: intermediate
duration: 35
roles: [admin, developer]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Navigate a Unified Individual, its contact points and related data
  - Surface unified data on Lightning record pages
  - Use data graphs for fast, pre-joined profile access
references:
  - { title: "Salesforce: Data 360 overview", url: "https://www.salesforce.com/data/", kind: official }
  - { title: "Data 360 Integrations guide", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [unified-individual, calculated-insight, dmo]
checkpoints:
  - id: cp-profile-surface
    after: implementation
    question: "Service reps want to see, on the Contact page, Priya's unified tier, LTV, last 3 orders and recent product views. How do you surface this, and what do you need to make sure of for access?"
    passScore: 70
    rubric:
      concepts:
        - { label: "Data 360 profile/related-list components on the Lightning page", keywords: ["component", "lightning", "record page", "related list"] }
        - { label: "Link Contact to unified individual (identity resolution)", keywords: ["unified", "identity"] }
        - { label: "Insights (LTV) and related engagement data", keywords: ["insight", "ltv", "engagement"] }
        - { label: "Reps need Data 360 permissions / data space access", keywords: ["permission", "data space", "access"] }
      misconceptions: []
    ideal: "In Lightning App Builder, add Data 360 profile components/related lists to the Contact page that resolve the Contact to its Unified Individual and show related DMO data (Sales Orders, product browse engagement) and calculated insights (LTV, tier). Assign reps the appropriate Data 360 permission set and data space access, and keep the components to the few fields reps need."
quiz:
  - q: "Where do you browse unified records during build?"
    options: ["Data Explorer", "Schema Builder", "Dev Console", "Reports only"]
    answer: 0
    explanation: "Data Explorer browses DLOs, DMOs and unified objects."
  - q: "Data graphs are useful for…"
    options: ["Fast, pre-joined profile lookups for real-time/AI use", "Ingesting files", "Identity rules", "Billing"]
    answer: 0
    explanation: "Pre-joined views speed lookups."
  - q: "Reps can't see the profile component. Likely cause?"
    options: ["Missing Data 360 permission/data space access", "Too many orders", "Dark mode", "Agent inactive"]
    answer: 0
    explanation: "Access is permission-based."
interview:
  - level: intermediate
    q: "How do you decide what to show from the unified profile on a record page?"
    a: "Start from the rep's decisions (who is this, what's open, what's their value, what did they just do), show only fields that support those, prefer precomputed insights, and test load time."
---

## Concept introduction

The **unified profile** is the Unified Individual plus its unified contact points, related engagement and transactional DMOs, and insights. You explore it in **Data Explorer** and surface it in Salesforce with **Lightning components**; **data graphs** provide pre-joined views for fast access (e.g. real-time and AI).

## Business scenario

Reps handling Priya's case should see her tier, LTV, recent orders and browsing without leaving the console.

## Architecture

```mermaid
flowchart LR
  C[Contact page] --> CMP[Data 360 profile component]
  CMP --> UI[Unified Individual]
  UI --> SO[Sales Orders] & WE[Product views] & CI[LTV insight]
  DG[Data graph] -.fast lookup.-> AG[Agent / prompts]
```

## Technical explanation

- Contact ↔ Unified Individual via unified link objects.
- Components show attributes and related lists from DMOs/insights.
- Data graphs define a root (e.g. Unified Individual) and related objects/fields, precomputed for low-latency use.

## Step-by-step implementation

1. Data Explorer → Unified Individual → find Priya → review related data.
2. Lightning App Builder → Contact page → add Data 360 profile/related components; choose fields.
3. Assign permissions; test as a rep.
4. (Optional) define a data graph for agent grounding.

## Admin approach

All declarative; keep pages lean.

## Developer approach

Developers query data graphs/insights for agent actions rather than assembling profiles with many queries.

## Real-world example

A console page with 12 Data 360 components loaded slowly; trimming to 3 (insights, recent orders, recent views) improved handle time.

## Common mistakes

- Overloaded pages; showing source rather than unified data; missing permissions.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Component empty | Check identity link and data space |
| Slow page | Fewer components/fields; use insights |

## Best practices

- Decision-driven fields; insights over raw data.

## Hands-on lab

**Lab 6.1 (runnable).** In the SQL Lab, build Priya's "profile card": name, tier, LTV, open cases.

**Expected result:** Priya Sharma, Gold, 401.0, 1 open case (CS-501).

## Practical assessment

Complete the assessment below (70% to pass).

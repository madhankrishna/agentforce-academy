---
slug: af-profile-grounding
title: "Customer-context grounding with unified profiles"
module: m19
level: advanced
duration: 45
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Ground agents and prompts with unified profile attributes and insights
  - Choose between actions, data graphs and prompt grounding for profile context
  - Personalize safely (verified identity, minimal data)
references:
  - { title: "Trailhead: Enable trusted agents with Data 360", url: "https://trailhead.salesforce.com/content/learn/modules/data-cloud-powered-agentforce/enable-trusted-agents-with-data-cloud", kind: trailhead }
  - { title: "Salesforce: Agentforce and RAG — best practices", url: "https://www.salesforce.com/agentforce/agentforce-and-rag/", kind: official }
related: [unified-individual, calculated-insight, grounding, retriever]
checkpoints:
  - id: cp-personalize
    after: technical
    question: "How should Northwind's agent personalize a reply to Priya using Data 360 — which data, how retrieved, and which safeguards?"
    passScore: 70
    rubric:
      concepts:
        - { label: "Profile attributes/insights (tier, LTV, recent orders/views)", keywords: ["tier", "ltv", "insight", "recent"] }
        - { label: "Retrieved via action/data graph keyed by verified identity", keywords: ["data graph", "action", "verified"] }
        - { label: "Minimal data in prompt", keywords: ["minimal", "only", "few fields", "necessary"] }
        - { label: "Combine with RAG for policy where needed", keywords: ["rag", "retriever", "policy"] }
      misconceptions:
        - { patterns: ["put customer records in the search index"], explanation: "Customer-specific structured data should come from actions/data graphs, not a knowledge index." }
    ideal: "After verification, an action (or data graph lookup) keyed on her verified unified individual returns a compact context: loyalty tier (Gold), LTV band, open case, last 3 orders, recently viewed in-stock products. The agent uses it to tailor answers (e.g. reship offer, jacket recommendation), combined with RAG for policy text. Keep the payload minimal and never let the LLM choose whose profile to fetch."
quiz:
  - q: "Best source for customer-specific context?"
    options: ["Actions/data graphs over unified profiles and insights", "The knowledge search index", "The LLM's memory", "Hard-coded text"]
    answer: 0
    explanation: "Structured, permissioned, current."
  - q: "Why use insights (e.g. LTV) instead of raw orders in prompts?"
    options: ["Compact, precomputed, consistent", "They're secret", "Raw orders can't be read", "No reason"]
    answer: 0
    explanation: "Less tokens, consistent definitions."
  - q: "Whose profile should the agent retrieve?"
    options: ["Only the verified customer's", "Any name mentioned", "Random", "All"]
    answer: 0
    explanation: "Deterministic identity."
interview:
  - level: advanced
    q: "Data graph vs ad-hoc query for agent grounding?"
    a: "Data graphs give pre-joined, low-latency profile views ideal for conversational grounding; ad-hoc queries are flexible but slower and need careful limits. Use insights for metrics either way."
---

## Concept introduction

**Customer-context grounding** feeds the agent who-the-customer-is facts from Data 360: unified attributes, **calculated insights**, recent engagement and transactions — via **actions**, **data graphs** or prompt grounding — alongside **RAG** for company knowledge.

## Business scenario

Priya asks for a jacket recommendation while her order is delayed. The agent should know she's Gold, has an open case and viewed the Featherlite jacket.

## Architecture

```mermaid
flowchart LR
  V[Verify customer] --> ID[(verified unified id)]
  ID --> DG[Data graph / action: profile context]
  DG --> CTX[tier · LTV band · open case · recent views]
  RAG[Retriever: policies] --> P[Prompt / agent reasoning]
  CTX --> P --> R[Personalized, grounded reply]
```

## Technical explanation

- Context payload: small, typed, explicit.
- Source: data graphs / insights / narrow queries.
- Identity: verified id only.
- Combine with RAG and deterministic eligibility.

## Step-by-step implementation

1. Define the context contract (fields).
2. Build data graph or action returning it.
3. Add to the subagent (action or prompt resource).
4. Instruct how to use it (and what not to reveal).
5. Test personalization cases.

## Admin approach

Admins define the contract with business owners and configure actions/prompts.

## Developer approach

Developers implement the context action (Apex/ConnectApi or data graph) returning compact JSON/text.

```json title="Context contract (example)" label=illustrative
{ "tier": "Gold", "ltvBand": "300-500", "openCases": 1,
  "recentOrders": [{"id":"SO-10045","status":"DELAYED"}],
  "recentlyViewedInStock": ["SH-RUN-03","JK-WND-02"] }
```

## Real-world example

Adding a 6-field context payload made recommendations relevant without large prompts.

## Common mistakes

- Full profile dumps; LLM-chosen identities; customer data in knowledge indexes.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Generic replies | Context not passed/used — check instructions |
| Wrong customer | Use verified id only |

## Best practices

- Contract-first, minimal, verified.

## Hands-on lab

**Lab 19.2 (runnable).** Solve SQL Lab "Agent recommendation feed".

**Expected result:** SH-RUN-03 and JK-WND-02.

## Practical assessment

Complete the assessment below (70% to pass).

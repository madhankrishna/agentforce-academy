---
slug: af-trust-layer
title: "Einstein Trust Layer, prompt injection and guardrails"
module: m21
level: advanced
duration: 40
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Describe Einstein Trust Layer capabilities and what they do not do
  - Defend against prompt injection with layered guardrails
  - Use audit data for governance
references:
  - { title: "Salesforce: Agentforce and RAG — best practices", url: "https://www.salesforce.com/agentforce/agentforce-and-rag/", kind: official }
  - { title: "Salesforce: Levels of determinism", url: "https://www.salesforce.com/agentforce/levels-of-determinism/", kind: official }
related: [trust-layer, grounding, agent-action]
checkpoints:
  - id: cp-trust-limits
    after: technical
    question: "A stakeholder says 'The Trust Layer makes the agent secure, so we don't need to restrict the agent user.' Respond."
    passScore: 70
    rubric:
      concepts:
        - { label: "Trust Layer protects data sent to/returned from the LLM (masking, zero retention, toxicity, audit)", keywords: ["mask", "retention", "toxic", "audit"] }
        - { label: "It doesn't replace access control", keywords: ["doesn't replace", "does not replace", "not a substitute", "not replace", "still need"] }
        - { label: "Least privilege agent user + action checks", keywords: ["least privilege", "permission", "action", "ownership"] }
        - { label: "Defense in depth", keywords: ["defense in depth", "layer", "layered"] }
      misconceptions:
        - { patterns: ["trust layer is enough", "no need to restrict"], explanation: "The Trust Layer doesn't decide what data an action may access.", critical: true }
    ideal: "Disagree. The Trust Layer protects the generative AI path — e.g. masking sensitive data, zero data retention with model providers, toxicity detection and audit trail. It does not decide which records an action may read or change; that's governed by the agent user's permissions, sharing/FLS and checks inside actions. Security needs defense in depth: least-privilege agent user, deterministic checks, Trust Layer and testing."
quiz:
  - q: "Which is a Trust Layer capability?"
    options: ["Data masking for prompts", "Record sharing rules", "Field history tracking", "Validation rules"]
    answer: 0
    explanation: "Masking is part of the Trust Layer."
  - q: "Zero data retention refers to…"
    options: ["Model providers not retaining prompts/responses under Salesforce's agreements", "Deleting CRM data", "No logs anywhere", "Turning off audit"]
    answer: 0
    explanation: "Provider-side retention."
  - q: "Best defense against injection that requests refunds?"
    options: ["Deterministic eligibility checks + least privilege", "Telling the model to be careful", "Lower temperature", "Shorter prompts"]
    answer: 0
    explanation: "Enforce outside the model."
interview:
  - level: advanced
    q: "What would you check in a Trust Layer configuration review?"
    a: "Masking settings for sensitive fields, model/provider choices, audit trail retention and review process, toxicity handling, and that grounding only includes needed data — plus confirmation that access control is handled separately."
---

## Concept introduction

The **Einstein Trust Layer** sits between Salesforce data and LLMs. Its capabilities include secure data retrieval and grounding, **data masking**, **zero data retention** agreements with model providers, **toxicity detection**, and an **audit trail**. It protects the AI path — it does **not** replace permissions or business rules.

## Business scenario

Before launch, Northwind's CISO asks how customer PII is protected and how injection is prevented.

## Architecture

```mermaid
flowchart LR
  APP[Agent / prompt] --> TL{Trust Layer}
  TL -->|masked prompt| LLM[LLM provider<br/>zero retention]
  LLM --> TL -->|toxicity check, unmask| APP
  TL --> AUD[(Audit trail)]
  PERM[Agent user permissions + action checks] -.separate control.-> APP
```

## Technical explanation

- Masking replaces sensitive values before the LLM sees them.
- Zero retention: providers don't keep prompts/responses under agreements.
- Toxicity detection and audit data support governance.
- Guardrails: deterministic rules, least privilege, curated content, adversarial tests.

## Step-by-step implementation

1. Review Trust Layer settings (masking, models).
2. Confirm audit data retention and review cadence.
3. Threat-model injection per action; add deterministic checks.
4. Add adversarial tests.

## Admin approach

Admins configure Trust Layer settings and run audit reviews.

## Developer approach

Developers enforce rules in actions and treat LLM-provided inputs as untrusted.

## Real-world example

Audit-trail review found prompts containing full addresses; trimming grounding fields reduced exposure.

## Common mistakes

- Assuming Trust Layer = access control; no audit review.

## Troubleshooting

| Symptom | Fix |
|---|---|
| PII in prompts | Mask fields; trim grounding |
| Injection succeeds | Deterministic checks |

## Best practices

- Defense in depth; review audit data regularly.

## Hands-on lab

**Lab 21.2 (design).** Write Northwind's AI security controls table (risk, Trust Layer control, platform control, test).

**Expected result:** each risk has both an AI-path and an access/logic control.

## Practical assessment

Complete the assessment below (70% to pass).

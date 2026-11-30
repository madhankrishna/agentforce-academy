---
slug: af-actions-overview
title: "Action types, inputs/outputs and when to use which"
module: m15
level: intermediate
duration: 40
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Compare standard, Flow, Apex, Prompt Template and API-based actions
  - Design action inputs/outputs and instructions
  - Decide when an action requires user confirmation
references:
  - { title: "Legacy guide: reasoning, subagents, instructions and actions", url: "https://www.salesforce.com/agentforce/legacy-guide/", kind: official }
  - { title: "Apex Developer Guide: InvocableMethod annotation", url: "https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_annotation_InvocableMethod.htm", kind: official }
related: [agent-action, invocable-apex, prompt-template]
checkpoints:
  - id: cp-action-type
    after: technical
    question: "Choose the action type for each and justify: (1) create a return case; (2) answer a policy question from documents; (3) live price from an external pricing service with custom retries; (4) summarize the customer's record."
    passScore: 70
    rubric:
      concepts:
        - { label: "(1) Flow", keywords: ["flow"] }
        - { label: "(2) Prompt template with retriever", keywords: ["prompt template", "retriever", "rag"] }
        - { label: "(3) Apex (or API action) for callout logic", keywords: ["apex", "api"] }
        - { label: "(4) Standard/record summary action or prompt", keywords: ["standard", "summary"] }
      misconceptions: []
    ideal: "(1) Flow — simple record creation admins maintain. (2) Prompt Template action grounded by a Data 360 retriever (RAG). (3) Apex invocable (or an API-based action) — callout with custom retries/timeouts and error handling. (4) A standard summarize-record action or a Record Summary prompt template."
quiz:
  - q: "Which action type is best for admin-maintained CRUD?"
    options: ["Flow", "Apex", "Prompt template", "API"]
    answer: 0
    explanation: "Declarative and maintainable."
  - q: "Why require confirmation for some actions?"
    options: ["They change data or have consequences the user should approve", "To slow down", "Required for all", "To save tokens"]
    answer: 0
    explanation: "Human confirmation for consequential actions."
  - q: "What guides the agent on when to use an action?"
    options: ["Action name, description and input/output descriptions/instructions", "The color", "Its API version", "Nothing"]
    answer: 0
    explanation: "Descriptions drive selection."
interview:
  - level: intermediate
    q: "How many actions per subagent?"
    a: "As few as needed — typically a handful — each with a distinct, well-described purpose so the planner can choose reliably."
---

## Concept introduction

Agent actions come in several types:

| Type | Use |
|---|---|
| **Standard** | Salesforce-provided (e.g. record lookup/summaries, knowledge answers) |
| **Flow** | Declarative CRUD/orchestration |
| **Apex** | Complex logic, callouts, performance |
| **Prompt Template** | Generated content/grounded answers |
| **API-based** | External services (e.g. via External Services/MuleSoft) |

Each has **inputs, outputs and instructions** the planner reads.

## Business scenario

Northwind's agent needs order status, return cases, policy answers, recommendations and record summaries.

## Architecture

```mermaid
flowchart LR
  SUB[Subagent] --> F[Flow: Create Return Case]
  SUB --> AX[Apex: Get Order Status]
  SUB --> PT[Prompt: Answer with Policy]
  SUB --> ST[Standard: Summarize record]
  SUB --> API[API: Pricing service]
```

## Technical explanation

- Inputs: clear names/descriptions, required flags, formats.
- Outputs: compact; mark which are shown to the user.
- Confirmation for data-changing actions.
- Keep action count per subagent small.

## Step-by-step implementation

1. List required capabilities per subagent.
2. Choose type per capability.
3. Write descriptions/instructions.
4. Configure confirmation and output display.
5. Test each action in the preview.

## Admin approach

Admins create Flow/Prompt/standard actions in Agentforce Builder.

## Developer approach

Developers build Apex/API actions with clean contracts (see Apex lessons).

## Real-world example

Splitting a "do everything" Apex action into three focused actions improved selection accuracy.

## Common mistakes

- Vague descriptions; mega-actions; no confirmation on updates.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Wrong action chosen | Sharpen descriptions |
| Updates without consent | Require confirmation |

## Best practices

- Right type, small surface, clear contracts.

## Hands-on lab

**Lab 15.1 (design).** Build Northwind's action catalog: name, type, inputs, outputs, confirmation.

**Expected result:** ~8 actions with clear contracts.

## Practical assessment

Complete the assessment below (70% to pass).

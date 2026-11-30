---
slug: af-actions-testing
title: "Testing and reusing actions"
module: m15
level: intermediate
duration: 35
roles: [admin, developer]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Test actions in isolation and inside the agent
  - Build a reusable action library across agents
  - Version and change actions safely
references:
  - { title: "Get Started with Agent Script (testing with Agentforce DX)", url: "https://developer.salesforce.com/docs/einstein/genai/guide/agent-script.html", kind: official }
related: [agent-action, invocable-apex]
checkpoints:
  - id: cp-test-layers
    after: technical
    question: "Describe the three layers of testing you'd apply to the Get Order Status action."
    passScore: 70
    rubric:
      concepts:
        - { label: "Unit tests (Apex tests / flow debug)", keywords: ["unit", "apex test", "debug"] }
        - { label: "Action-in-agent tests (preview / Testing Center)", keywords: ["testing center", "preview", "agent test"] }
        - { label: "Negative/edge cases (not found, no access, bulk)", keywords: ["negative", "not found", "no access", "bulk", "edge"] }
      misconceptions: []
    ideal: "1) Unit: Apex tests for happy path, not found, other customer's order, bulk 200 (or Flow debug runs). 2) In-agent: preview and Testing Center cases verifying the right action is chosen with correct inputs and the reply uses outputs. 3) Negative/edge: not found, no access, injection attempts, external outage."
quiz:
  - q: "Unit tests prove…"
    options: ["The action's logic works independent of the LLM", "The agent will choose it", "The UI looks right", "Nothing"]
    answer: 0
    explanation: "Logic correctness."
  - q: "Testing Center proves…"
    options: ["The agent selects and uses actions correctly for utterances", "Apex coverage", "Data quality", "Consumption"]
    answer: 0
    explanation: "Behavior in context."
  - q: "Reusable actions should be…"
    options: ["Generic, well-described, owned and versioned", "Copied per agent", "Undocumented", "Hidden"]
    answer: 0
    explanation: "Library discipline."
interview:
  - level: intermediate
    q: "How do you change a shared action safely?"
    a: "Treat it as an API: backward-compatible changes, new version for breaking changes, update descriptions, rerun unit and agent test suites for every agent using it."
---

## Concept introduction

Actions need testing at two levels — **logic** (unit) and **behavior** (in the agent) — plus **negative cases**. Shared actions should be a governed **library**.

## Business scenario

Three Northwind agents (service, sales, store staff) reuse Get Order Status.

## Architecture

```mermaid
flowchart LR
  LIB[Action library] --> A1[Service agent] & A2[Sales agent] & A3[Store agent]
  UT[Unit tests] --> LIB
  TC[Testing Center suites] --> A1 & A2 & A3
```

## Technical explanation

- Unit: Apex tests, Flow debug.
- Behavior: preview traces, Testing Center.
- Library: naming, owners, descriptions, versioning.

## Step-by-step implementation

1. Write unit tests (incl. negative/bulk).
2. Add Testing Center cases per agent.
3. Register the action in a catalog with owner/version.
4. Change process with regression runs.

## Admin approach

Admins maintain the catalog and Testing Center suites.

## Developer approach

Developers keep actions generic (inputs not tied to one agent) and run tests in CI.

## Real-world example

A breaking change to a shared action's output name broke the sales agent; versioning and catalog impact checks prevented recurrence.

## Common mistakes

- Only testing in preview; copying actions per agent.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Works alone, fails in agent | Description/input mapping |
| Change breaks other agents | Version + regression |

## Best practices

- Two-level testing; governed library.

## Hands-on lab

**Lab 15.2 (simulated).** Pass the Developer Playground *test-class review* exercise.

**Expected result:** assertions and bulk test present.

## Practical assessment

Complete the assessment below (70% to pass).

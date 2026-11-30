---
slug: af-flow-actions
title: "Building flow-based agent actions"
module: m17
level: intermediate
duration: 50
roles: [admin, developer]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Build an autolaunched flow with input/output variables for an agent action
  - Describe inputs and outputs so the reasoning engine uses them correctly
  - Add fault paths that return agent-friendly results
  - Register, test and debug the flow as an agent action
references:
  - { title: "Legacy guide: reasoning, subagents, instructions and actions", url: "https://www.salesforce.com/agentforce/legacy-guide/", kind: official }
  - { title: "Salesforce Admins: Inside the New Agentforce Builder", url: "https://admin.salesforce.com/blog/2026/build-with-confidence-inside-the-new-agentforce-builder", kind: official }
related: [agent-action, agent, invocable-apex]
checkpoints:
  - id: cp-flow-design
    after: implementation
    question: "Describe the Create Return Case flow for the agent: flow type, input and output variables, the main elements, and what happens when Create Records fails."
    passScore: 70
    rubric:
      concepts:
        - { label: "Autolaunched flow (no screens)", keywords: ["autolaunched", "auto-launched", "autolaunch"] }
        - { label: "Input variables marked available for input", keywords: ["input"] }
        - { label: "Output variables marked available for output (e.g. case number, success)", keywords: ["output"] }
        - { label: "Create Records for Case", keywords: ["create records", "create a case", "create case"] }
        - { label: "Fault path returns a friendly message / success=false", keywords: ["fault"] }
      misconceptions:
        - { patterns: ["screen flow"], explanation: "Agent actions use autolaunched flows; screens don't run inside an agent conversation." }
    ideal: "An autolaunched flow. Inputs (available for input, with descriptions): contactId (Text), orderNumber (Text), reason (Text). Outputs (available for output): success (Boolean), caseNumber (Text), message (Text). Elements: Get Records for the order (ownership check against contactId) → Decision (found?) → Create Records: Case (Type Return, Origin Web Agent, Subject 'Return request ' + orderNumber) → Get Records to read CaseNumber → Assignments for outputs. A fault connector on Get/Create Records assigns success=false and message='I couldn't create the return right now — I'll connect you to an agent.' so the conversation continues gracefully."
quiz:
  - q: "Which flow type is used for agent actions?"
    options: ["Screen flow", "Autolaunched flow", "Scheduled flow only", "Platform event flow only"]
    answer: 1
    explanation: "Agent actions invoke autolaunched flows."
  - q: "What makes a flow variable visible to the agent as an input?"
    options: ["'Available for input' checked", "Its default value", "Being a collection", "Its API name length"]
    answer: 0
    explanation: "Inputs/outputs are flow variables marked available for input/output."
  - q: "Best practice for errors inside a flow action?"
    options: ["Let the flow fail", "Fault paths that return success=false and a customer-safe message", "Send an email to the customer", "Retry forever"]
    answer: 1
    explanation: "The agent can then explain and escalate."
interview:
  - level: intermediate
    q: "How do you make a flow action reliable for an agent?"
    a: "Clear input/output descriptions, input validation, ownership checks against verified IDs, fault paths on every data element, compact outputs, and Testing Center cases covering success, not-found and failure."
---

## Concept introduction

Many agent actions are **autolaunched flows**. The agent passes values into the flow's **input variables**, the flow runs, and **output variables** come back to the agent. Flows are ideal for admin-maintained CRUD and orchestration.

## Business scenario

Northwind's Returns subagent needs **Create Return Case** and the Order Status subagent needs **Verify Customer** — both built by the admin in Flow.

## Architecture

```mermaid
flowchart LR
  AG[Returns subagent] -->|contactId, orderNumber, reason| F[Autolaunched flow]
  F --> G[Get Records: order owned by contact]
  G --> D{Found?}
  D -- yes --> C[Create Records: Case]
  D -- no --> NF[success=false, message]
  C -- fault --> ERR[success=false, safe message]
  C --> OUT[caseNumber, success=true]
  OUT & NF & ERR --> AG
```

## Technical explanation

- **Variables:** set *Available for input/output*; write descriptions — they appear as action input/output instructions.
- **Data access:** flows invoked by agents run in the agent's context; the agent user's permissions apply (see Agent security lesson).
- **Fault paths:** connect every Get/Create/Update element to a fault path.
- **Keep outputs small:** a message, IDs and a few fields.
- **Subflows** for reusable logic across actions.

## Step-by-step implementation

1. Setup → **Flows** → **New Flow** → *Autolaunched Flow (No Trigger)*.
2. Create inputs `contactId`, `orderNumber`, `reason`; outputs `success`, `caseNumber`, `message`.
3. **Get Records** `Retail_Order__c` where Order_Number = orderNumber AND Contact = contactId.
4. **Decision**: found → continue; else assign `success=false`, `message="I couldn't find that order on your account."`.
5. **Create Records** Case (ContactId, Type=Return, Origin=Web Agent, Subject, Description=reason).
6. **Get Records** Case by Id → assign `caseNumber`, `success=true`, `message`.
7. Add **fault connectors** with a safe message.
8. **Debug** with sample inputs → **Activate**.
9. Agentforce Builder → Returns subagent → **New action** → reference type **Flow** → select → review generated input/output instructions → enable output display where needed.
10. Test in the preview: "I want to return the jacket from SO-10045".

## Admin approach

This lesson is primarily admin work. Practice the design in the retail project Phase 2 and add Testing Center cases for success, not-found and failure.

## Developer approach

When logic grows (callouts, complex calculations), call an invocable Apex action from the flow, keeping the flow as the orchestrator admins can maintain.

## Real-world example

A flow without fault paths returned a raw "An unhandled fault has occurred" to the agent, which then apologized vaguely and looped. Adding fault outputs with a clear message and an escalation instruction fixed the experience.

## Common mistakes

- Using screen flows.
- Missing descriptions on variables.
- No fault paths.
- No ownership check (any order number works for any customer).

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Flow not selectable | Not autolaunched / not active | Activate an autolaunched flow |
| Agent passes wrong values | Vague input descriptions | Add format examples |
| Insufficient privileges | Agent user permissions | Grant least-privilege access |

## Best practices

- One flow = one job.
- Describe every input/output.
- Fault paths everywhere.
- Verify ownership with verified IDs.

## Hands-on lab

**Lab 17.1 (in your org, optional).** Build *Create Return Case* exactly as above in a Developer Edition or trial org with Agentforce. **Simulated alternative:** write the flow spec (variables, elements, fault paths) in your notes on this lesson.

**Expected result:** flow debug run creates a Case and returns its number; invalid order returns success=false with a friendly message.

## Practical assessment

Complete the assessment below (70% to pass).

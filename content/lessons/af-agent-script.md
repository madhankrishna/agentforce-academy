---
slug: af-agent-script
title: "Agent Script & hybrid reasoning (deterministic control)"
module: m14
level: advanced
duration: 55
roles: [developer, admin, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
statusNote: "Agent Script is the language behind the new Agentforce Builder (Canvas and Script views). Syntax shown here is simplified for teaching — always check the official Agent Script reference; the language is evolving quickly."
objectives:
  - Explain hybrid reasoning — combining LLM reasoning with deterministic logic
  - Read and write core Agent Script constructs (subagents, instructions, actions, variables, conditions, transitions)
  - Sequence actions deterministically (run, set, with) and gate on variables
  - Manage Agent Script in source control with Agentforce DX
references:
  - { title: "Get Started with Agent Script", url: "https://developer.salesforce.com/docs/einstein/genai/guide/agent-script.html", kind: official }
  - { title: "Agent Script Reference", url: "https://developer.salesforce.com/docs/ai/agentforce/guide/ascript-reference.html", kind: official }
  - { title: "Salesforce: Levels of determinism", url: "https://www.salesforce.com/agentforce/levels-of-determinism/", kind: official }
related: [agent-script, subagent, agent-action, agent]
checkpoints:
  - id: cp-what-to-script
    after: technical
    question: "For Northwind's Order Status subagent, which behaviors would you put in deterministic Agent Script logic and which would you leave to LLM reasoning? Give at least two of each."
    passScore: 70
    rubric:
      concepts:
        - { label: "Script: verify identity before order lookup", keywords: ["verify", "verification", "identity"] }
        - { label: "Script: eligibility/reship or refund gating, sequencing (run ... with ...)", keywords: ["eligib", "sequence", "order of", "before", "run", "gate", "transition"] }
        - { label: "LLM: understanding the request / extracting order number / tone", keywords: ["understand", "extract", "tone", "phrasing", "language", "explain"] }
        - { label: "LLM: explaining results empathetically / answering follow-ups", keywords: ["empath", "follow-up", "follow up", "natural", "conversation"] }
      misconceptions:
        - { patterns: ["script everything", "no llm"], explanation: "Over-scripting loses the flexibility agents need; script only what must be predictable." }
    ideal: "Deterministic (Agent Script): always run Verify Customer before Get Order Status and only proceed when @variables.verified is true; pass the verified contact id into the action with `with`; offer express reship only when the action's eligibility output is true; transition to the Returns subagent when the customer asks for a refund on an undelivered order. LLM reasoning: understanding varied phrasings, extracting the order number from free text, explaining delays empathetically, answering follow-up questions, choosing wording and tone."
quiz:
  - q: "What is hybrid reasoning?"
    options: ["Combining LLM reasoning with deterministic script logic in one agent", "Using two LLMs", "Running Flow and Apex together", "Hybrid search"]
    answer: 0
    explanation: "Agent Script lets you mix predictable steps with LLM flexibility."
  - q: "Which construct binds an input parameter when running an action?"
    options: ["with", "bind", "pass", "map"]
    answer: 0
    explanation: "Per the reference: run an action and bind inputs with `with`, store values with `set`."
  - q: "Where can you author Agent Script?"
    options: ["Agentforce Builder Script/Canvas views, or Agentforce DX in source control", "Only Developer Console", "Only Excel", "Lightning App Builder"]
    answer: 0
    explanation: "Builder views stay in sync; DX enables version control."
interview:
  - level: advanced
    q: "Why not put all logic in instructions?"
    a: "Instructions are interpreted by an LLM and can be followed inconsistently. Steps that must always happen in order (identity verification), gates with financial or security impact, and cross-subagent transitions should be deterministic in Agent Script (or Flow/Apex), leaving language understanding and explanation to the LLM."
---

## Concept introduction

**Agent Script** is the language behind the new **Agentforce Builder**. The Canvas view (visual) and Script view (text) edit the same definition. It supports **hybrid reasoning**: parts of the agent's behavior are LLM-reasoned (understanding, wording), others are **deterministic** (always run X before Y, branch on a variable, transition to another subagent).

Core ideas (see the reference for exact syntax):
- **Subagents** with descriptions and reasoning instructions.
- **Actions** invoked deterministically with `run`, inputs bound with `with`, values stored with `set`.
- **Variables** (e.g. `@variables.verified`) to carry state.
- **Conditions** and **transitions** between subagents.
- Prompt text lines (instructions to the LLM) mixed with logic lines.

## Business scenario

UAT showed the agent sometimes looked up orders before verifying the customer. That must be impossible.

## Architecture

```mermaid
flowchart TB
  U[Message] --> R{Agent Router}
  R --> OS[Order Status subagent]
  OS --> V[run verify_customer]
  V --> C{verified?}
  C -- no --> ASK[LLM: ask for email/order no.]
  C -- yes --> G[run get_order_status with contact_id, order_id]
  G --> E{reship eligible?}
  E -- yes --> OFFER[LLM: offer express reship]
  E -- no --> EXPL[LLM: explain status]
  OS -- refund requested --> RT[transition → Returns]
```

## Technical explanation

- **Determinism where it matters:** sequencing, gates, transitions, data passing.
- **LLM where it helps:** understanding, extraction, explanation.
- **Variables** make state explicit and testable.
- **Source control:** Agentforce DX lets you retrieve/deploy agent definitions (including Agent Script bundles) with the Salesforce CLI and review diffs in pull requests.

## Step-by-step implementation

1. Open the agent in Agentforce Builder → **Script** view.
2. In Order Status, add a deterministic step running *Verify Customer* first and storing the result in a variable.
3. Gate *Get Order Status* on the variable; bind the verified contact id with `with`.
4. Add instructions for explaining results.
5. Add a transition to Returns for refund requests on undelivered orders.
6. Switch to **Canvas** to review visually; test in the preview; add Testing Center cases for "skip verification" attempts.

## Admin approach

Admins can build most of this in the Canvas view and with the builder's AI assistant, which generates Agent Script from natural-language requests — then review the result in Script view.

## Developer approach

```text title="Order Status — simplified Agent Script sketch (check the reference for exact syntax)" label=illustrative
subagent order_status:
  description: "Where an order is, delivery dates, delays, tracking. Not refunds or returns."
  reasoning:
    instructions: ->
      run @actions.verify_customer
        with email = @variables.customer_email
        with order_id = @variables.order_id
      set @variables.verified = @outputs.verified
      if @variables.verified:
        run @actions.get_order_status
          with order_id = @variables.order_id
          with contact_id = @outputs.contact_id
        | Explain the status plainly and empathetically.
        | Offer express reship only if the action returned expressReshipEligible = true.
      else:
        | Ask for the email used on the order and the order number. Do not share any order details.
```

Keep the `.agent` files in Git (Agentforce DX), require review on changes, and run agent tests in CI.

## Real-world example

Moving "verify first" from an instruction into a deterministic step eliminated the remaining identity-skip failures in a team's adversarial test set.

## Common mistakes

- Scripting everything (rigid bot behavior).
- Scripting nothing (unpredictable critical steps).
- Editing in two places without reviewing generated script.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Action still skipped | Ensure it's a `run` step, not an instruction line |
| Variable empty | Check `set` from the correct action output |
| Loops between subagents | Add explicit exit conditions on transitions |

## Best practices

- Script the must-always; reason the may-vary.
- Name variables clearly; test each branch.
- Review script diffs in pull requests.

## Hands-on lab

**Lab 14.2 (design).** Extend the sketch for the Returns subagent: verify, retrieve policy, create return case only after the customer confirms. Mark each line as *deterministic* or *LLM*.

**Expected result:** verification, case creation and confirmation gating are deterministic; policy explanation and wording are LLM.

## Practical assessment

Complete the assessment below (70% to pass).

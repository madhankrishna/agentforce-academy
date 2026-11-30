---
slug: af-subagent-design
title: "Designing subagents: scope, classification and instructions"
module: m14
level: intermediate
duration: 45
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: Mixed
statusNote: "Subagents were called topics before April 2026 (no functional change). Older docs and the legacy builder say 'topic' and 'classification description'."
objectives:
  - Split an agent into subagents by job-to-be-done
  - Write descriptions/scope the Agent Router can classify reliably
  - Write positive, specific, testable instructions
  - Define fallback and escalation behavior and test routing
references:
  - { title: "Salesforce: Levels of determinism (subagents, Agent Router)", url: "https://www.salesforce.com/agentforce/levels-of-determinism/", kind: official }
  - { title: "Get Started with Agent Script", url: "https://developer.salesforce.com/docs/einstein/genai/guide/agent-script.html", kind: official }
  - { title: "Legacy guide: reasoning, subagents, instructions and actions", url: "https://www.salesforce.com/agentforce/legacy-guide/", kind: official }
related: [subagent, agent-router, agent, agent-script]
checkpoints:
  - id: cp-rewrite-instructions
    after: technical
    question: "Rewrite these Returns instructions to be specific and testable: 'Be helpful with returns. Don't do bad things. Try to avoid refunds.'"
    passScore: 70
    rubric:
      concepts:
        - { label: "Positive, concrete actions (always/when…then)", keywords: ["always", "when", "if", "first"] }
        - { label: "Uses policy/knowledge as the source", keywords: ["policy", "knowledge", "article"] }
        - { label: "Calls the right action (e.g. create return case)", keywords: ["action", "case", "create"] }
        - { label: "Refund boundary handled deterministically / no promises", keywords: ["never promise", "do not promise", "don't promise", "eligib", "approval"] }
        - { label: "Escalation path", keywords: ["escalat", "human", "transfer", "hand off", "handoff"] }
      misconceptions: []
    ideal: "1. Always confirm the order number and the item the customer wants to return. 2. Answer return-window and condition questions only from the Returns Policy knowledge; if the policy doesn't cover it, say so and offer a specialist. 3. When the customer wants to proceed, run Create Return Case and share the case number. 4. Never promise a refund amount or date — refund eligibility is determined by the Request Refund action. 5. If the customer is upset, mentions legal action or asks for a manager, transfer to a human with a summary."
quiz:
  - q: "What does the Agent Router mainly rely on to pick a subagent?"
    options: ["Subagent descriptions/scope", "Action count", "Alphabetical order", "Instructions of every subagent"]
    answer: 0
    explanation: "Routing is classification against subagent descriptions."
  - q: "Which instruction is best?"
    options: ["Be nice.", "Don't be rude.", "When the customer asks about an order, first verify their email, then run Get Order Status.", "Handle orders."]
    answer: 2
    explanation: "Specific, positive, testable."
  - q: "Two subagents both mention 'delivery'. Effect?"
    options: ["Ambiguous routing", "Faster routing", "No effect", "Higher accuracy"]
    answer: 0
    explanation: "Overlap causes inconsistent classification."
interview:
  - level: intermediate
    q: "How many subagents and actions should an agent have?"
    a: "As few as the jobs-to-be-done require; each subagent focused on one job with a handful of well-described actions. Split when descriptions start overlapping or instructions conflict; test routing with real utterances."
---

## Concept introduction

A **subagent** (formerly **topic**) is one job the agent does. Each has:
- **Name & description / scope** — what it covers and what it doesn't; used by the **Agent Router**.
- **Instructions** — how to behave inside the subagent.
- **Actions** — the tools available there.

Good subagent design is the single biggest lever on agent quality.

## Business scenario

Northwind's first draft had one subagent "Customer Help" with 22 instructions. Routing was trivial but behavior was erratic. We'll split it.

## Architecture

```mermaid
flowchart TB
  M[Message] --> R{Agent Router}
  R --> OS[Order Status<br/>scope: where/when/late/tracking]
  R --> RT[Returns<br/>scope: return/refund/exchange/label]
  R --> PA[Product Advice<br/>scope: choose/size/stock]
  R --> ES[Escalation<br/>scope: complaints, legal, manager]
  R --> OT[Off-topic<br/>polite decline]
```

## Technical explanation

**Description pattern**
> *Handles* questions about **X** (e.g. "…", "…"). *Includes* A, B. *Does not include* C (→ other subagent).

**Instruction rules**
- Positive and specific ("When…, do…").
- Reference actions by name.
- One idea per instruction; number them.
- Put must-never rules in deterministic logic (Agent Script, Flow, Apex); instructions explain behavior.
- Include fallback: what to do when data is missing.

**Agent Script** can enforce sequencing and transitions (e.g. from Order Status to Returns when the customer wants a refund for an undelivered order).

## Step-by-step implementation

1. List the top 20 real customer messages; cluster into jobs.
2. Create one subagent per cluster in Agentforce Builder.
3. Write descriptions using the pattern above; check for overlap.
4. Write 4–7 numbered instructions per subagent.
5. Assign actions to each subagent.
6. Add an off-topic/escalation path.
7. Test each clustered utterance in the preview; record results in Testing Center.

## Admin approach

All declarative in Agentforce Builder (Canvas view). Use the Admin Playground *Subagent designer* to practice routing before touching an org.

## Developer approach

Developers review the generated Agent Script in source control, add deterministic transitions, and automate routing tests in CI with expected subagent per utterance.

## Real-world example

Splitting a catch-all into four subagents and adding "does not include" clauses raised correct routing in a team's test suite from roughly two-thirds to over 90% of utterances.

## Common mistakes

- Overlapping descriptions.
- Negative, vague instructions.
- Policies encoded only in instructions.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Wrong subagent | Add include/exclude examples to descriptions |
| Ignores instruction | Make it specific; move hard rule into logic |
| Loops between subagents | Define explicit transitions |

## Best practices

- Job-to-be-done per subagent.
- Include/exclude scope language.
- Test with real utterances.

## Hands-on lab

**Lab 14.1 (simulated).** Complete **Admin Playground → Subagent designer & routing simulator** with ≥ 10/12 routed correctly and all instruction checks passing.

**Expected result:** passed exercise recorded on your progress page.

## Practical assessment

Complete the assessment below (70% to pass).

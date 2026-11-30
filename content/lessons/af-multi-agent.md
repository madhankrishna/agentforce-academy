---
slug: af-multi-agent
title: "Multi-agent orchestration & handoffs"
module: m20
level: expert
duration: 45
roles: [architect, developer]
verifiedOn: "2026-11-20"
featureStatus: Mixed
statusNote: "Multi-agent features and open protocols (e.g. Model Context Protocol, Agent2Agent) are evolving quickly in Agentforce. Confirm current support in release notes before designing on them."
objectives:
  - Decide when to split work across multiple agents
  - Design handoffs with explicit context contracts (agent-to-agent and agent-to-human)
  - Apply security boundaries across agents
references:
  - { title: "Salesforce: Levels of determinism", url: "https://www.salesforce.com/agentforce/levels-of-determinism/", kind: official }
  - { title: "Get Started with Agent Script", url: "https://developer.salesforce.com/docs/einstein/genai/guide/agent-script.html", kind: official }
related: [agent, subagent, agent-script]
checkpoints:
  - id: cp-handoff
    after: technical
    question: "Northwind's service agent must hand a VIP refund dispute to a human supervisor, and order-sourcing questions to a supplier agent. Design both handoffs."
    passScore: 70
    rubric:
      concepts:
        - { label: "Context contract (summary, ids, what was tried)", keywords: ["summary", "context", "contract"] }
        - { label: "Human handoff via Omni-Channel / queue", keywords: ["omni", "queue", "human", "supervisor"] }
        - { label: "Agent-to-agent with scoped data and security boundary", keywords: ["agent-to-agent", "agent to agent", "boundary", "scoped", "a2a", "least"] }
        - { label: "Clear trigger conditions for handoff", keywords: ["trigger", "condition", "when"] }
      misconceptions: []
    ideal: "Human: when a refund dispute involves a VIP or exceeds a threshold (deterministic condition), create/route the conversation to a supervisor queue via Omni-Channel with a summary, customer/case ids, actions attempted and the customer's request. Supplier agent: when a sourcing question arises, call the supplier agent with a minimal contract (SKU, quantity, region) — no customer PII — and respect each agent's security boundary; the service agent remains responsible for the customer conversation."
quiz:
  - q: "When should you split into multiple agents?"
    options: ["Different owners, users, security contexts or domains", "Whenever there are 3 subagents", "Never", "Always"]
    answer: 0
    explanation: "Split by boundary, not by count."
  - q: "A good handoff includes…"
    options: ["A context summary, ids and what was tried", "Nothing — start over", "The full raw transcript only", "Customer password"]
    answer: 0
    explanation: "Contracts avoid repetition."
  - q: "Data shared with an external partner agent should be…"
    options: ["Minimal and non-sensitive", "The full profile", "Everything", "Credentials"]
    answer: 0
    explanation: "Least data across boundaries."
interview:
  - level: architect
    q: "What are the failure modes of multi-agent systems?"
    a: "Context loss in handoffs, loops between agents, unclear ownership of the customer conversation, inconsistent policies, security leakage across boundaries and hard-to-debug traces. Mitigate with contracts, ownership rules, loop limits, shared policy actions and end-to-end tracing."
---

## Concept introduction

Multi-agent designs split work across agents (or across agents and humans) with **handoffs**. Each agent has its own **scope, users and security context**. Handoffs need explicit **context contracts**. Open protocols such as MCP and A2A are emerging for tool and agent interoperability.

## Business scenario

Northwind's service agent escalates disputes to supervisors and asks a supplier's agent about restock dates.

## Architecture

```mermaid
flowchart LR
  C[Customer] --> SA[Service agent]
  SA -- dispute, VIP --> OC[Omni-Channel → supervisor<br/>summary + ids]
  SA -- SKU, qty, region --> SUP[Supplier agent]
  SUP -- restock date --> SA
```

## Technical explanation

- Split by boundary: ownership, users, security, domain.
- Contracts: purpose, fields, owner of the customer conversation.
- Loop prevention: max hops; deterministic triggers.
- Security: minimal data across boundaries; separate credentials.

## Step-by-step implementation

1. Define agents and owners.
2. Define handoff triggers (deterministic).
3. Define contracts; implement as actions.
4. Configure human routing.
5. Test end-to-end with traces.

## Admin approach

Admins configure escalation routing and Testing Center cases for handoffs.

## Developer approach

Developers implement agent-to-agent calls/actions with scoped payloads and correlation ids.

## Real-world example

Adding a structured summary to escalations removed the need for customers to repeat themselves.

## Common mistakes

- Splitting too early; unstructured handoffs; sharing PII with partners.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Customer repeats info | Add summary contract |
| Agents loop | Hop limit; clear ownership |

## Best practices

- Boundaries first; contracts; tracing.

## Hands-on lab

**Lab 20.2 (design).** Write the two handoff contracts for Northwind.

**Expected result:** fields, trigger, owner, data minimization noted.

## Practical assessment

Complete the assessment below (70% to pass).

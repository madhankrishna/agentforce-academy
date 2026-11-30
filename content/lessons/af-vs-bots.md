---
slug: af-vs-bots
title: "Agentforce vs. Einstein Bots vs. Flow automation"
module: m13
level: beginner
duration: 30
roles: [admin, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Choose between Agentforce, Einstein Bots and Flow for a requirement
  - Plan a migration from bot dialogs to agent subagents
references:
  - { title: "Legacy guide: reasoning, subagents, instructions and actions", url: "https://www.salesforce.com/agentforce/legacy-guide/", kind: official }
related: [agent, subagent, agent-action]
checkpoints:
  - id: cp-which-tool
    after: technical
    question: "Pick the best tool and justify: (1) set case priority when a VIP case is created; (2) answer varied customer questions about orders and returns; (3) a 3-option menu to route chats to departments."
    passScore: 70
    rubric:
      concepts:
        - { label: "(1) Record-triggered Flow", keywords: ["record-triggered", "record triggered", "flow"] }
        - { label: "(2) Agentforce", keywords: ["agentforce", "agent"] }
        - { label: "(3) Simple bot/flow menu acceptable (or agent if language varies)", keywords: ["bot", "menu", "simple"] }
        - { label: "Reasoning: deterministic vs open language", keywords: ["determin", "language", "open-ended", "fixed"] }
      misconceptions: []
    ideal: "(1) Record-triggered Flow — no conversation, deterministic rule. (2) Agentforce — open-ended language, multiple tasks, data access. (3) A simple menu can stay a basic bot/flow-driven routing; consider an agent only if customers type free-form and routing needs understanding."
quiz:
  - q: "Background rule with no conversation?"
    options: ["Flow", "Agentforce", "Prompt template", "Bot"]
    answer: 0
    explanation: "Deterministic automation."
  - q: "Open-ended multi-task conversations?"
    options: ["Agentforce", "Validation rule", "Report", "Approval process"]
    answer: 0
    explanation: "Reasoning + actions."
  - q: "Migrating bot dialogs to an agent, dialogs map best to…"
    options: ["Subagents with actions", "Reports", "Data spaces", "Segments"]
    answer: 0
    explanation: "Jobs-to-be-done → subagents."
interview:
  - level: intermediate
    q: "How would you migrate an Einstein Bot to Agentforce?"
    a: "Inventory bot intents and dialogs, group into jobs-to-be-done (subagents), reuse existing flows/Apex as actions, write descriptions/instructions, rebuild tests from bot transcripts, run in parallel or by channel, then retire dialogs."
---

## Concept introduction

| Tool | Best for |
|---|---|
| **Flow** | Deterministic automation, no conversation |
| **Einstein Bots** (legacy pattern) | Fixed dialog trees, menus |
| **Agentforce** | Open-ended language, multi-step tasks with actions and grounding |

## Business scenario

Northwind has a 2019 bot with 60 dialogs and wants to modernize without breaking routing.

## Architecture

```mermaid
flowchart LR
  BOT[Bot dialogs] --> MAP[Group by job] --> SUB[Subagents]
  FL[Existing flows/Apex] --> ACT[Agent actions]
  SUB & ACT --> AGENT[Agentforce agent]
```

## Technical explanation

- Reuse existing autolaunched flows and invocable Apex as actions.
- Map intents → subagent descriptions.
- Keep simple deterministic automation in Flow.

## Step-by-step implementation

1. Export bot intents/dialogs.
2. Cluster into subagents.
3. Register reusable flows/Apex as actions.
4. Build tests from transcripts.
5. Pilot on one channel; retire dialogs.

## Admin approach

Admin-led migration in Agentforce Builder.

## Developer approach

Refactor non-invocable logic into invocable actions.

## Real-world example

60 dialogs collapsed into 5 subagents reusing 12 existing flows.

## Common mistakes

- Using agents for pure background automation; porting dialog trees 1:1.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Agent too rigid | You ported trees; let reasoning handle phrasing |
| Background rules flaky | Move to Flow |

## Best practices

- Right tool per job; reuse actions.

## Hands-on lab

**Lab 13.3 (design).** Map 6 old bot intents to Northwind subagents.

**Expected result:** each intent assigned to a subagent or Flow.

## Practical assessment

Complete the assessment below (70% to pass).

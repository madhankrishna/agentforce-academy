---
slug: ai-agents-concepts
title: "What makes an AI agent? Reasoning, tools and memory"
module: m12
level: beginner
duration: 30
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Distinguish chatbots, copilots/assistants and autonomous agents
  - Explain the agent loop — perceive, reason, act, observe
  - Explain deterministic vs generative automation and when to mix them
references:
  - { title: "Salesforce: Levels of determinism in Agentforce", url: "https://www.salesforce.com/agentforce/levels-of-determinism/", kind: official }
related: [agent, llm, grounding, agent-action]
checkpoints:
  - id: cp-agent-loop
    after: technical
    question: "Explain the agent loop using Northwind's 'Where is my order?' request, and say which steps must be deterministic."
    passScore: 70
    rubric:
      concepts:
        - { label: "Understand/classify the request (reason)", keywords: ["understand", "classif", "reason", "intent"] }
        - { label: "Choose and call a tool/action", keywords: ["action", "tool", "call"] }
        - { label: "Observe the result and respond or continue", keywords: ["observe", "result", "respond", "continue", "output"] }
        - { label: "Deterministic: identity verification / business rules", keywords: ["verif", "determin", "rule", "eligib"] }
      misconceptions: []
    ideal: "The agent reads the message and reasons that it's an order-status request (perceive/reason), decides to call Verify Customer then Get Order Status (act), observes the outputs (status DELAYED, reship eligible), and responds or asks a follow-up (loop). Verification and reship eligibility must be deterministic (script/flow/code); understanding and wording are generative."
quiz:
  - q: "What distinguishes an agent from a scripted chatbot?"
    options: ["It reasons about goals and chooses tools/actions dynamically", "It has a nicer UI", "It only answers FAQs", "It can't use data"]
    answer: 0
    explanation: "Reasoning + tool use."
  - q: "Which should be deterministic?"
    options: ["Refund eligibility rules", "Greeting wording", "Paraphrasing", "Tone"]
    answer: 0
    explanation: "Rules with business impact."
  - q: "'Memory' in an agent session typically refers to…"
    options: ["Conversation context and variables carried across turns", "RAM size", "Disk storage", "The LLM's training"]
    answer: 0
    explanation: "Session context/state."
interview:
  - level: beginner
    q: "Copilot vs agent?"
    a: "A copilot assists a human who stays in control of each step; an agent can pursue a goal more autonomously by reasoning and taking actions, within guardrails, and escalating when needed."
---

## Concept introduction

An **AI agent** combines an LLM's **reasoning** with **tools** (actions), **context/memory** (conversation, variables, grounding data) and **guardrails**. It runs a loop: *perceive → reason → act → observe → repeat or respond*.

| Kind | Behavior |
|---|---|
| Scripted chatbot | Fixed dialog trees |
| Copilot / assistant | Helps a human step by step |
| Agent | Pursues a goal, chooses actions, escalates |

## Business scenario

Northwind compares its old FAQ bot (fixed menu) with an agent that can actually check orders and create cases.

## Architecture

```mermaid
flowchart LR
  P[Perceive message] --> R[Reason: plan] --> A[Act: call action] --> O[Observe result]
  O --> R
  R --> RESP[Respond / escalate]
```

## Technical explanation

- **Reasoning:** LLM interprets intent, plans steps.
- **Tools:** actions with clear descriptions.
- **Memory:** conversation history, variables, grounding.
- **Determinism spectrum:** from free reasoning to fully scripted; mix by risk.

## Step-by-step implementation

1. Pick a job-to-be-done.
2. List actions needed.
3. Mark rules that must be deterministic.
4. Define escalation.
5. Prototype in Agentforce Builder.

## Admin approach

Admins design jobs, actions and guardrails in Agentforce Builder.

## Developer approach

Developers build actions and deterministic logic (Flow/Apex/Agent Script).

## Real-world example

Replacing a 40-node bot tree with a 4-subagent agent cut maintenance while handling more phrasing variety.

## Common mistakes

- Treating an agent as a FAQ bot; no guardrails.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Agent "chats" but doesn't act | Add/describe actions |
| Unsafe actions | Deterministic gates |

## Best practices

- Clear jobs, tools and guardrails; deterministic where risky.

## Hands-on lab

**Lab 12.2 (design).** Map one Northwind request through the agent loop with action names.

**Expected result:** reason → verify → get status → observe → respond/escalate.

## Practical assessment

Complete the assessment below (70% to pass).

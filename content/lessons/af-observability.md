---
slug: af-observability
title: "Agent observability, analytics and evaluation"
module: m20
level: expert
duration: 50
roles: [developer, admin, architect]
verifiedOn: "2026-11-20"
featureStatus: Mixed
statusNote: "Agentforce analytics, session tracing and evaluation features are evolving and some depend on Data 360. Confirm feature availability and names in your org before designing dashboards."
objectives:
  - Define the KPIs that matter for agents (containment, escalation, accuracy, latency, errors, cost)
  - Use session traces to diagnose routing and action failures
  - Build an evaluation set and regression process
  - Turn production failures into test cases
references:
  - { title: "Salesforce: Agentforce and RAG — evaluation guidance", url: "https://www.salesforce.com/agentforce/agentforce-and-rag/", kind: architect }
  - { title: "Get Started with Agent Script (testing via Agentforce DX)", url: "https://developer.salesforce.com/docs/einstein/genai/guide/agent-script.html", kind: official }
related: [agent, rag, hallucination]
checkpoints:
  - id: cp-kpis
    after: technical
    question: "Propose an agent scorecard for Northwind: at least four metrics, how each is measured, and one action you'd take if it degrades."
    passScore: 70
    rubric:
      concepts:
        - { label: "Containment / resolution rate", keywords: ["containment", "resolution", "resolved"] }
        - { label: "Escalation rate / handoff quality", keywords: ["escalat", "handoff", "hand off", "transfer"] }
        - { label: "Accuracy / grounded answer quality via eval set", keywords: ["accuracy", "eval", "faithful", "correct"] }
        - { label: "Action error rate / latency", keywords: ["error", "latency", "failure"] }
        - { label: "Corrective action", keywords: ["add test", "fix", "update", "investigate", "trace", "retrain", "improve"] }
      misconceptions: []
    ideal: "Containment rate (sessions resolved without handoff, per intent) — if it drops, review traces for new unhandled intents and add a subagent/test cases. Escalation quality (% handoffs with summary; human CSAT) — fix the escalation action. Answer accuracy (weekly eval set: faithful to retrieved policy, correct facts) — fix retrieval filters/instructions. Action error rate and p95 latency — inspect integration health/permissions. Also CSAT and consumption cost per session. Every failure found becomes a Testing Center case."
quiz:
  - q: "What's the best first tool for 'why did the agent choose the wrong action?'"
    options: ["The session/reasoning trace", "Org storage page", "Login history", "Email logs"]
    answer: 0
    explanation: "Traces show router choice, actions, inputs and outputs."
  - q: "Why evaluate retrieval separately from final answers?"
    options: ["To know whether failures come from search or generation", "It's cheaper to skip", "Answers can't be measured", "Retrievers are optional"]
    answer: 0
    explanation: "Separate diagnosis leads to the right fix."
  - q: "What should happen to every escalated failure found in production?"
    options: ["Become a regression test case", "Be deleted", "Be ignored", "Be emailed to the customer"]
    answer: 0
    explanation: "Production feeds the test suite."
interview:
  - level: architect
    q: "How do you evaluate an agent continuously?"
    a: "Offline: a versioned eval set (routing, actions, answer quality, refusals, injection) run in Testing Center/CI on every change with thresholds. Online: dashboards for containment, escalation, errors, latency, CSAT and cost; sampled human review of transcripts; feedback loop where failures become test cases."
---

## Concept introduction

You can't improve what you can't see. Agent **observability** combines **session traces** (what the agent decided and why), **analytics** (rates over time), and **evaluation** (did it do the right thing, against a known set).

## Business scenario

Two weeks after launch, Northwind's escalation rate rose from 18% to 31%. Leadership asks why.

## Architecture

```mermaid
flowchart LR
  S[Sessions] --> TR[Traces: router, actions, I/O]
  S --> AN[Analytics: containment, escalations, errors, latency]
  TR --> TRIAGE[Triage]
  AN --> TRIAGE
  TRIAGE --> TC[New Testing Center cases]
  TC --> FIX[Fix descriptions/instructions/actions]
  FIX --> REG[Regression run] --> REL[Release]
```

## Technical explanation

| Metric | Measures | Typical source |
|---|---|---|
| Containment | Resolved without human | Session outcomes |
| Escalation rate & reasons | Where agent gives up | Handoff records |
| Answer accuracy | Correctness/faithfulness | Eval set runs |
| Action errors | Integration/permission health | Traces, logs |
| Latency (p95) | Customer experience | Traces |
| Cost per session | Consumption | Usage reports |

Traces reveal which subagent was chosen, which actions ran with which inputs/outputs, and errors.

## Step-by-step implementation

1. Define the scorecard and targets with the business.
2. Build dashboards from available agent analytics/session data in your org.
3. Weekly: sample 30 escalated sessions; categorize root causes (routing, missing intent, action error, policy gap).
4. Convert each into Testing Center cases; fix; re-run regression.
5. Track metric movement after each release.

## Admin approach

Admins own dashboards, weekly triage and the Testing Center suite growth.

## Developer approach

Developers add structured logging in actions (correlation id, action, duration, outcome), alerts on error/latency thresholds, and CI runs of agent tests (Agentforce DX) on every change.

## Real-world example

Northwind's escalation spike traced to a new promotion: customers asked about "price match", which no subagent covered. A small Promotions subagent with RAG over the promo terms brought escalations back down.

## Common mistakes

- Watching only containment (can hide bad answers).
- No sampling of transcripts.
- Fixes without regression tests.

## Troubleshooting

| Signal | Likely cause |
|---|---|
| Escalations up, errors flat | New intent / routing gap |
| Errors up | Integration or permissions change |
| Accuracy down | Content/index change or instruction regression |

## Best practices

- Balanced scorecard (quality + efficiency + cost).
- Weekly triage ritual.
- Every failure → test.

## Hands-on lab

**Lab 20.1 (design).** Using the Phase 5 KPI table, define thresholds and the first action for each when breached.

**Expected result:** a scorecard with owner, threshold and playbook per KPI.

## Practical assessment

Complete the assessment below (70% to pass).

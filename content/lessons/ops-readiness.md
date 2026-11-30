---
slug: ops-readiness
title: "Production readiness checklist"
module: m24
level: expert
duration: 40
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Run a go-live readiness review across data, agent, security, testing and operations
  - Define monitoring KPIs and alert thresholds
  - Prepare rollback and hypercare plans
references:
  - { title: "Salesforce: Agentforce and RAG best practices", url: "https://www.salesforce.com/agentforce/agentforce-and-rag/", kind: architect }
  - { title: "Salesforce: Levels of determinism", url: "https://www.salesforce.com/agentforce/levels-of-determinism/", kind: architect }
related: [agent, data-360, trust-layer]
checkpoints:
  - id: cp-go-no-go
    after: technical
    question: "It's the go/no-go meeting for Northwind's agent. Test pass rate is 93% (target 90%), but the agent user still has View All Data and there's no rollback plan. Go or no-go? Justify and list what must happen first."
    passScore: 70
    rubric:
      concepts:
        - { label: "No-go (or conditional) decision", keywords: ["no-go", "no go", "not go", "delay", "block", "conditional"] }
        - { label: "Remove View All / least privilege", keywords: ["view all", "least privilege", "permission"] }
        - { label: "Rollback plan (previous version / deactivate)", keywords: ["rollback", "roll back", "previous version", "deactivate"] }
        - { label: "Security outweighs test pass rate", keywords: ["security", "risk", "data exposure", "leak"] }
      misconceptions:
        - { patterns: ["go because 93", "tests passed so go"], explanation: "A passing test rate doesn't override a security blocker." }
    ideal: "No-go until two blockers are fixed: (1) remove View All Data from the agent user and replace it with a least-privilege permission set, then re-run the test suite in the channel context; (2) document and rehearse rollback (deactivate the agent or reactivate the previous version, route the channel to humans). The 93% pass rate meets target, but a data-exposure risk is a hard blocker. Re-convene after fixes."
quiz:
  - q: "Which is a hard go-live blocker?"
    options: ["Agent user with View All Data", "A test pass rate 1% above target", "Dark mode missing", "Long agent name"]
    answer: 0
    explanation: "Security issues block go-live."
  - q: "What belongs in a rollback plan?"
    options: ["How to deactivate/revert the agent version and route to humans", "Deleting all data", "Turning off Data 360", "Nothing"]
    answer: 0
    explanation: "Fast, rehearsed reversal."
  - q: "Which KPI best indicates an agent is resolving issues itself?"
    options: ["Containment rate", "Number of subagents", "Prompt length", "Credits"]
    answer: 0
    explanation: "Containment = conversations resolved without human handoff."
interview:
  - level: architect
    q: "What's on your production readiness checklist?"
    a: "Data: streams healthy, identity validated, insights refreshed. Agent: subagents/actions reviewed, Agent Script reviewed. Security: least-privilege agent user, action checks, Trust Layer settings, injection tests. Testing: suite pass rate ≥ target in channel context, UAT sign-off. Ops: monitoring dashboards, alerts, support rota, human handoff staffed, rollback rehearsed, consumption budget, comms plan."
---

## Concept introduction

Going live is a decision, not a deployment. A **readiness review** checks five areas — **data, agent, security, testing, operations** — with explicit blockers and owners.

## Business scenario

Northwind's retail assistant is scheduled for launch before a holiday sale. The steering group needs a clear go/no-go.

## Architecture

```mermaid
flowchart LR
  D[Data readiness] --> R{Go / No-go}
  A[Agent readiness] --> R
  S[Security review] --> R
  T[Test results] --> R
  O[Ops & rollback] --> R
  R -->|go| L[Launch + hypercare]
  R -->|no-go| F[Fix blockers]
```

## Technical explanation

| Area | Must be true |
|---|---|
| Data | Streams refreshing; identity resolution validated; insights current |
| Agent | Subagents/actions reviewed; descriptions & instructions signed off |
| Security | Least-privilege agent user; ownership checks; Trust Layer reviewed; injection tests pass |
| Testing | Suite ≥ threshold in channel context; UAT sign-off |
| Operations | Dashboards & alerts; handoff queue staffed; rollback rehearsed; consumption budget |

## Step-by-step implementation

1. Copy the checklist into the project's deployment doc (Phase 5).
2. Assign an owner per line; collect evidence (screenshots, test reports).
3. Mark blockers vs warnings.
4. Hold go/no-go; record the decision and conditions.
5. Launch with hypercare (daily review of sessions, errors, escalations for two weeks).

## Admin approach

Admins own the evidence for configuration, permissions, Testing Center results and channel setup.

## Developer approach

Developers provide CI test reports, code-review sign-offs, monitoring/alerting setup and the deployment/rollback scripts.

## Real-world example

A launch was paused for 48 hours when the review found the handoff queue wasn't staffed on weekends — avoiding stranded customers on a peak weekend.

## Common mistakes

- Treating test pass rate as the only criterion.
- No rehearsed rollback.
- No consumption budget/alerts.

## Troubleshooting

| Post-launch symptom | First check |
|---|---|
| Escalations spike | New intents not covered → add subagent/test cases |
| Action errors | Integration health, permissions |
| Data stale | Stream refresh and identity run history |

## Best practices

- Blockers vs warnings, explicit owners.
- Evidence-based sign-off.
- Hypercare with daily review.

## Hands-on lab

**Lab 24.1 (design).** Complete the Phase 5 deployment and security checklists for Northwind in your project notes and mark which items are blockers.

**Expected result:** a checklist with owners and at least the permission, testing and rollback items marked as blockers.

## Practical assessment

Complete the assessment below (70% to pass).

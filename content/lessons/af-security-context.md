---
slug: af-security-context
title: "Agent user context, sharing and FLS"
module: m21
level: advanced
duration: 45
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Explain which user an agent's actions run as for service vs employee agents
  - Apply least privilege to the agent user with permission sets
  - Enforce sharing and field-level security in Flow and Apex actions
  - Verify identity before revealing personal data
references:
  - { title: "Legacy guide: reasoning, subagents, instructions and actions", url: "https://www.salesforce.com/agentforce/legacy-guide/", kind: official }
  - { title: "Apex Developer Guide: InvocableMethod annotation", url: "https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_annotation_InvocableMethod.htm", kind: official }
related: [agent, agent-action, trust-layer, invocable-apex]
checkpoints:
  - id: cp-least-privilege
    after: technical
    question: "A customer-facing agent could read internal CaseComments and any customer's orders. Explain the two root causes and how you'd fix both."
    passScore: 70
    rubric:
      concepts:
        - { label: "Agent user over-permissioned", keywords: ["agent user", "permission"] }
        - { label: "Least privilege — remove CaseComment/View All", keywords: ["least privilege", "remove", "view all", "casecomment", "case comment"] }
        - { label: "Actions don't check ownership against a verified customer", keywords: ["ownership", "verified", "verify", "belongs to"] }
        - { label: "Enforce sharing/FLS in actions (with sharing, USER_MODE)", keywords: ["with sharing", "user_mode", "user mode", "fls", "sharing"] }
      misconceptions:
        - { patterns: ["instructions will stop", "tell the agent not to"], explanation: "Instructions are not a security control. Fix permissions and enforce checks in actions.", critical: true }
    ideal: "Root cause 1: the agent user has excessive permissions (e.g. read on CaseComment, View All Data) — fix with a least-privilege permission set containing only the objects/fields the actions need. Root cause 2: actions look up orders by whatever number the LLM extracted without checking ownership — fix by verifying the customer first and filtering by the verified contact ID, with `with sharing` and WITH USER_MODE in Apex (or equivalent Flow checks). Instructions alone are not a security control."
quiz:
  - q: "Customer-facing service agents typically execute actions as…"
    options: ["The System Administrator", "A dedicated agent user", "The customer's own Salesforce user always", "No user"]
    answer: 1
    explanation: "Service agents run as an agent user whose permissions you control."
  - q: "Which is a real security control?"
    options: ["An instruction 'never reveal other customers' data'", "Permission sets and ownership checks in actions", "A friendly tone", "Higher temperature"]
    answer: 1
    explanation: "Controls must be deterministic."
  - q: "Employee-facing agents in Lightning typically run with…"
    options: ["The logged-in user's permissions", "Guest user permissions", "No permissions", "View All Data"]
    answer: 0
    explanation: "They act on behalf of the signed-in user."
interview:
  - level: advanced
    q: "How do you security-review an agent before go-live?"
    a: "List every action and the data it reads/writes; confirm the agent user's permission sets grant only that; confirm Apex uses with sharing and user mode and Flows check ownership; confirm identity verification precedes personal data; test with a second customer's identifiers; review Trust Layer masking; check audit logging; include prompt-injection tests."
---

## Concept introduction

An agent is only as safe as the **user context** its actions run in and the **checks inside those actions**. Customer-facing service agents run as a dedicated **agent user**; employee agents act as the **signed-in user**. Profiles, permission sets, sharing and field-level security (FLS) of that user decide what the agent can touch.

## Business scenario

During UAT, a tester asked Northwind's agent about order SO-10045 while pretending to be someone else — and got the details. The agent user also had read access to internal case comments.

## Architecture

```mermaid
flowchart LR
  C[Customer] --> AG[Service agent]
  AG --> V[Verify Customer action] --> ID[(verified contactId)]
  AG --> A[Get Order Status action]
  ID --> A
  A -->|with sharing + USER_MODE + ownership check| DB[(Orders)]
  PS[Agent user permission set<br/>least privilege] -. governs .-> A
```

## Technical explanation

- **Permission sets** for the agent user: only the objects/fields actions require; no View All/Modify All.
- **Apex:** `with sharing`, `WITH USER_MODE` / `Security.stripInaccessible`, ownership filters.
- **Flow:** ownership conditions in Get Records; avoid system-context elements that bypass access unless justified.
- **Identity verification** as a deterministic step before any personal data (Agent Script sequencing).
- **Trust Layer:** masking and zero data retention protect data sent to the LLM — they don't replace access control.

## Step-by-step implementation

1. Identify the agent user in the agent's settings.
2. Create permission set *Northwind Agent – Service* with only required object/field access.
3. Remove broader permissions from the agent user.
4. Add a *Verify Customer* step before order actions (Agent Script or flow).
5. Ensure actions filter by the verified contact ID.
6. Test with another customer's order number — expect "not found".

## Admin approach

Complete **Admin Playground → Least-privilege agent user**. Document the permission set and review it on every new action.

## Developer approach

Apply the patterns in *Building Apex agent actions*: `with sharing`, `WITH USER_MODE`, ownership check, minimal outputs; add a test with `System.runAs` using a restricted user.

## Real-world example

A pilot agent leaked internal notes because a "Get Case Details" action returned all fields. Restricting outputs to Subject/Status/Next Step and removing CaseComment access closed the gap.

## Common mistakes

- Granting admin-like permissions to "make it work".
- Relying on instructions for security.
- Returning full records from actions.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Action fails in channel, works in preview | Preview runs as you | Fix agent user permissions |
| Data from other customers visible | Missing ownership check | Filter by verified ID |

## Best practices

- Least privilege; review per action.
- Verify identity first.
- Minimal outputs.
- Adversarial tests in Testing Center.

## Hands-on lab

**Lab 21.1 (simulated).** Pass **Admin Playground → Least-privilege agent user**, then pass the *Order lookup action* review in the Developer Playground.

**Expected result:** both exercises recorded as passed.

## Practical assessment

Complete the assessment below (70% to pass).

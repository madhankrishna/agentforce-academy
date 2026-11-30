---
slug: af-agentforce-fundamentals
title: "Agentforce fundamentals: agents, subagents, instructions & actions"
module: m13
level: beginner
duration: 50
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: Mixed
statusNote: "Since April 2026, agent “topics” are called “subagents” and the “Topic Selector” is the “Agent Router” (no functional change). The new Agentforce Builder (Canvas and Script views, Agent Script) is GA; the older builder under Setup → Agents is the legacy experience. Expect a mix of old and new terms in docs and exams."
objectives:
  - Describe the anatomy of an Agentforce agent — role, subagents (formerly topics), instructions, actions, variables and channels
  - Explain how the Agent Router selects a subagent and how the reasoning engine selects actions
  - Compare Agentforce with Einstein Bots and Flow automation
  - Outline the agent lifecycle — build, test, activate, deploy, monitor
references:
  - { title: "Salesforce Developers: Get Started with Agent Script", url: "https://developer.salesforce.com/docs/einstein/genai/guide/agent-script.html", kind: official }
  - { title: "Salesforce: Levels of determinism (subagents, Agent Router)", url: "https://www.salesforce.com/agentforce/levels-of-determinism/", kind: official }
  - { title: "Salesforce Admins: Inside the New Agentforce Builder", url: "https://admin.salesforce.com/blog/2026/build-with-confidence-inside-the-new-agentforce-builder", kind: official }
  - { title: "Legacy guide: reasoning, subagents, instructions and actions", url: "https://www.salesforce.com/agentforce/legacy-guide/", kind: official }
related: [agent, subagent, agent-action, agent-router, agent-script, trust-layer]
checkpoints:
  - id: cp-anatomy
    after: technical
    question: "Northwind's retail assistant must handle order status, product recommendations and returns. Sketch the agent: which subagents would you create, what goes in each subagent's description vs. instructions, and give one action per subagent."
    passScore: 70
    rubric:
      concepts:
        - { label: "Separate subagents (topics) per job-to-be-done", keywords: ["subagent", "topic"] }
        - { label: "Description/classification drives routing by the Agent Router", keywords: ["description", "classification", "router", "routing", "select", "scope"] }
        - { label: "Instructions guide behavior within the subagent", keywords: ["instruction"] }
        - { label: "Actions do the work (Flow/Apex/prompt)", keywords: ["action", "flow", "apex", "prompt template"] }
        - { label: "Escalation / handoff to a human", keywords: ["escalat", "human", "handoff", "hand off", "transfer"] }
      misconceptions:
        - { patterns: ["one topic for everything", "single subagent for everything", "one subagent for all"], explanation: "One giant subagent makes routing and instructions ambiguous. Split by job-to-be-done." }
    ideal: "Subagents: (1) Order Status — description: 'Questions about where an order is, delivery dates, delays'; instructions: verify the customer, look up the order, explain delays and offer the VIP remedy where eligible; action: Get Order Status (Apex/Flow calling the OMS). (2) Product Recommendations — description: 'Help choosing running shoes, apparel and accessories'; instructions: ask about use case/size, recommend only in-stock items; action: Recommend Products (Apex using profile + browsing insights) and Check Availability. (3) Returns & Refunds — description: 'Returns, exchanges, refunds'; instructions: explain policy from knowledge, never promise refunds outside policy; actions: Answer from Knowledge (RAG), Create Return Case (Flow). Plus an Escalation subagent/behavior that hands off to a human with the conversation summary. The Agent Router uses each subagent's description to pick the subagent; instructions shape behavior once inside; actions perform work."
quiz:
  - q: "What is the current name for an Agentforce 'topic'?"
    options: ["Skill", "Subagent", "Intent", "Playbook"]
    answer: 1
    explanation: "Since April 2026, topics are called subagents. Functionality is unchanged."
  - q: "What decides which subagent handles a user message?"
    options: ["The Agent Router, using subagent descriptions/classification", "Alphabetical order", "A Flow decision element", "The user must pick from a menu"]
    answer: 0
    explanation: "The Agent Router (formerly Topic Selector) classifies the request against subagent descriptions."
  - q: "Which is NOT a type of Agentforce action you can build?"
    options: ["Flow", "Apex (invocable)", "Prompt template", "Validation rule"]
    answer: 3
    explanation: "Actions can be Flows, invocable Apex, prompt templates and API-based actions; validation rules aren't actions."
  - q: "Where do you author deterministic control (e.g. 'always run Verify Customer before Get Order') in the new builder?"
    options: ["Agent Script (Script view) / Canvas", "Lightning App Builder", "Apex triggers only", "Process Builder"]
    answer: 0
    explanation: "Agent Script, edited through Canvas or Script views, adds deterministic control such as action sequencing and transitions."
  - q: "Before activating an agent you want to run 50 test utterances and check expected subagents and actions. Which tool fits?"
    options: ["Testing Center (Agentforce testing)", "Debug logs", "Data Loader", "Schema Builder"]
    answer: 0
    explanation: "Testing Center supports batch tests with expected subagent/action/outcome."
interview:
  - level: beginner
    q: "How is Agentforce different from Einstein Bots?"
    a: "Einstein Bots follow designer-built dialog trees with intent matching; every path is scripted. Agentforce agents use an LLM-based reasoning engine to interpret requests, route to subagents and choose actions dynamically, grounded in CRM and Data 360 data — while still allowing deterministic control (Agent Script, flows) where needed. Bots are fine for narrow, fixed menus; agents handle open-ended language and multi-step tasks."
  - level: intermediate
    q: "What makes a good subagent description?"
    a: "It states the job-to-be-done and its boundaries in plain language, with representative phrasings and what's explicitly out of scope, so the Agent Router can distinguish it from neighbors. Keep descriptions non-overlapping and test routing with real utterances in Testing Center."
  - level: advanced
    q: "Where should business rules live in an agent — instructions, Agent Script or actions?"
    a: "Instructions guide judgment and tone. Agent Script/flows enforce sequence and conditions deterministically (e.g. verify identity before order lookup). Actions enforce data rules and security (FLS, sharing, eligibility checks) in code/flows. Anything with financial, legal or security impact must be enforced deterministically, not only described in instructions."
---

## Concept introduction

**Agentforce** is Salesforce's platform for building AI **agents** that understand natural language, reason about what to do, and **take actions** on Salesforce data and beyond. An agent is assembled from:

| Building block | What it is | Analogy |
|---|---|---|
| **Agent** (role/description) | The overall job and persona, channels where it runs | A new team member |
| **Subagents** *(formerly topics)* | Jobs-to-be-done with a description, scope and instructions | Departments |
| **Instructions** | Natural-language guidance for behavior inside a subagent | Team playbook |
| **Actions** | Things the agent can do: Flow, Apex, prompt template, API | Tools |
| **Variables / context** | Data carried through the conversation | Notes |
| **Agent Router** *(formerly Topic Selector)* | Chooses the subagent for a message | Receptionist |

The **new Agentforce Builder** offers a **Canvas** view (visual) and a **Script** view showing the agent as **Agent Script** — a language that adds deterministic control (e.g. action sequencing, transitions between subagents) on top of LLM reasoning (*hybrid reasoning*).

## Business scenario

Northwind's service team receives ~40% “where is my order?” contacts, ~20% returns and ~15% product questions. Goal: an **Agentforce Service Agent** on the website and app that resolves these end-to-end, using Priya's unified profile from Data 360, and hands off to a human with full context when needed.

## Architecture

```mermaid
flowchart TB
  U[Customer message] --> R{Agent Router}
  R -->|order questions| S1[Subagent: Order Status]
  R -->|returns/refunds| S2[Subagent: Returns]
  R -->|product help| S3[Subagent: Product Advice]
  R -->|off-topic / sensitive| S4[Subagent: Escalation]
  S1 --> A1[Action: Verify Customer · Flow]
  S1 --> A2[Action: Get Order Status · Apex → OMS]
  S2 --> A3[Action: Answer from Knowledge · RAG]
  S2 --> A4[Action: Create Return Case · Flow]
  S3 --> A5[Action: Recommend Products · Apex + Data 360]
  S4 --> A6[Action: Transfer to human · Omni-Channel]
  A1 & A2 & A3 & A4 & A5 -.-> TL[Einstein Trust Layer]
  A2 & A5 -.-> D360[(Data 360 unified profile)]
```

## Technical explanation

**Reasoning loop (simplified):**
1. The **Agent Router** classifies the message against subagent descriptions.
2. Inside the subagent, the **reasoning engine** reads instructions and available actions (their names, descriptions and input/output definitions) and plans.
3. It calls an action, observes the output, and either calls another action or responds.
4. Agent Script can make parts of this **deterministic** (always run X before Y; transition to another subagent when a condition holds).

**Why descriptions matter:** the router and planner rely on the **natural-language descriptions** of subagents, actions and action inputs. Vague descriptions → wrong routing or wrong action.

**Security context:** actions run in a user context — for customer-facing service agents typically a dedicated **agent user**; for employee agents, the logged-in user. Permissions, sharing and FLS of that user determine what actions can see and do (Module 21).

**Lifecycle:** build in Agentforce Builder → test in the builder's conversation preview and **Testing Center** (batch tests) → **activate** → deploy to channels (Messaging for In-App and Web, Experience Cloud, Slack…) → monitor sessions and analytics → iterate with versions.

**Agentforce vs. alternatives:**

| Need | Best fit |
|---|---|
| Fixed, menu-driven dialog | Einstein Bots (legacy) / simple flows |
| Background automation with no conversation | Record-triggered Flow |
| Open-ended language + multi-step tasks + data access | **Agentforce** |

## Step-by-step implementation

1. Setup → enable Agentforce / Einstein generative AI (requires appropriate licensing).
2. Open **Agentforce Builder** → **New Agent** → choose a template (e.g. *Agentforce Service Agent*) → describe the agent's job.
3. Review subagents generated from your description (Canvas view). Rename and refine: **Order Status**, **Returns**, **Product Advice**, **Escalation**.
4. For each subagent write a **description** (routing) and **instructions** (behavior).
5. Add **actions** to each subagent (start with standard ones; custom Flow/Apex actions come in Modules 15–18).
6. Use the **conversation preview** to test; inspect the reasoning trace (router choice, actions called).
7. Create a **test suite** in Testing Center with expected subagent and actions per utterance.
8. **Activate**, then connect a channel.

## Admin approach

The entire flow above is declarative. Admin focus areas: writing crisp **descriptions and instructions**, choosing **standard actions**, building **Flow actions**, configuring the **agent user's permissions**, channels and **Testing Center** suites.

## Developer approach

Developers build **custom actions** (invocable Apex, autolaunched flows, API actions), author or review **Agent Script** in source control with **Agentforce DX**, and automate tests in CI. An Agent Script fragment illustrating deterministic sequencing (simplified — see the official reference for exact syntax):

```text title="Agent Script — illustrative fragment (check the Agent Script reference for exact syntax)" label=illustrative
subagent order_status:
  description: "Answer questions about order location, delivery dates and delays"
  reasoning:
    instructions: ->
      | Always verify the customer before sharing order details.
      run @actions.verify_customer
      if @variables.verified:
        run @actions.get_order_status
          with order_id = @variables.order_id
      | Explain delays plainly. Offer express reship only if the action says eligible.
```

## Real-world example

A retailer launched with one “catch-all” subagent. Routing was fine but behavior wasn't: return instructions leaked into order-status replies. Splitting into four subagents with non-overlapping descriptions and moving “verify before lookup” into deterministic script cut wrong-action rates noticeably in Testing Center.

## Common mistakes

- One giant subagent with 30 instructions.
- **Overlapping** subagent descriptions → unpredictable routing.
- Vague **action descriptions** (“Does order stuff”).
- Relying on instructions for **must-never-happen** rules.
- Giving the **agent user** broad permissions “to make it work”.

## Troubleshooting

| Symptom | Where to look | Fix |
|---|---|---|
| Wrong subagent chosen | Reasoning trace → router decision | Sharpen descriptions; add scope exclusions |
| Right subagent, wrong action | Action descriptions & inputs | Rename/describe actions precisely; reduce action count per subagent |
| Action errors | Action output in trace; debug logs | Fix permissions of agent user; handle errors in action |
| Agent refuses valid requests | Instructions too restrictive | Rewrite instructions positively and specifically |

## Best practices

- One subagent per **job-to-be-done**; ~a handful of actions each.
- Write descriptions as **routing rules** (what's in, what's out).
- Put hard rules in **Agent Script / Flow / Apex**.
- Least-privilege **agent user**.
- Maintain a **Testing Center** suite and run it before every activation.

## Hands-on lab

**Lab 13.1 — Design the Northwind agent (Admin Playground)**

Open **Admin Playground → Subagent designer**. Write descriptions and instructions for *Order Status* and *Returns*. The simulator routes 12 sample utterances using your descriptions (keyword-based simulation of routing) and grades your instructions against best-practice checks.

**Expected result:** ≥ 10/12 utterances routed correctly; instructions include identity verification, escalation and no-promise rules.

## Practical assessment

Complete the five-question assessment (70% to pass).

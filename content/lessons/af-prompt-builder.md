---
slug: af-prompt-builder
title: "Prompt Builder template types and grounding"
module: m16
level: intermediate
duration: 50
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Choose between Sales Email, Field Generation, Record Summary and Flex templates
  - Ground templates with merge fields, related lists, Flow, Apex and Data 360 retrievers
  - Test prompts with real records and iterate
  - Expose a prompt template as an agent action
references:
  - { title: "Trailhead: Prompt Builder Basics", url: "https://trailhead.salesforce.com/content/learn/modules/prompt-builder-basics/get-to-know-prompt-builder", kind: trailhead }
  - { title: "Trailhead: Build a Field Generation Prompt Template", url: "https://trailhead.salesforce.com/content/learn/modules/prompt-builder-basics/build-a-field-generation-prompt-template", kind: trailhead }
  - { title: "Salesforce Developers blog: Ground prompt templates with Flow or Apex", url: "https://developer.salesforce.com/blogs/2024/04/ground-your-prompt-templates-with-data-using-flow-or-apex", kind: official }
  - { title: "Trailhead: Prompt Builder Templates Superbadge Unit", url: "https://trailhead.salesforce.com/content/learn/superbadges/superbadge_prompt_builder_templates_sbu", kind: trailhead }
related: [prompt-template, grounding, retriever, trust-layer]
checkpoints:
  - id: cp-template-type
    after: technical
    question: "Pick the template type for each and explain: (1) auto-write a 'Case AI Summary' field; (2) draft a follow-up email to a customer; (3) an agent action that answers return-policy questions using retrieved policy chunks plus the customer's order."
    passScore: 70
    rubric:
      concepts:
        - { label: "(1) Field Generation", keywords: ["field generation"] }
        - { label: "(2) Sales Email", keywords: ["sales email"] }
        - { label: "(3) Flex", keywords: ["flex"] }
        - { label: "Grounding source for (3): retriever and/or Flow/Apex", keywords: ["retriever", "apex", "flow", "ground"] }
      misconceptions:
        - { patterns: ["record summary for the field"], explanation: "Writing into a specific field is Field Generation; Record Summary summarizes a record for display/agent use." }
    ideal: "(1) Field Generation — it generates content for a specific record field (Case AI Summary) and can be triggered from the record page or a flow. (2) Sales Email — designed to draft personalized emails from record data. (3) Flex — custom purpose with your own inputs (question, contact/order), grounded with a Data 360 retriever for policy chunks plus Flow/Apex grounding for the order; expose it as a prompt template action on the Returns subagent."
quiz:
  - q: "Which template type is for custom purposes with your own defined inputs?"
    options: ["Flex", "Sales Email", "Field Generation", "Record Summary"]
    answer: 0
    explanation: "Flex templates let you define resources/inputs for any purpose."
  - q: "Best way to ground a template with an aggregated value like 'orders in the last 90 days'?"
    options: ["Hard-code it", "Flow or Apex grounding that computes it", "Ask the LLM to calculate", "Raise temperature"]
    answer: 1
    explanation: "Compute deterministically, then pass it in."
  - q: "What protects sensitive data in prompts sent to the LLM?"
    options: ["The Einstein Trust Layer (e.g. masking, zero data retention)", "A longer prompt", "Record types", "List views"]
    answer: 0
    explanation: "Trust Layer capabilities apply to Prompt Builder requests."
interview:
  - level: intermediate
    q: "How do you test a prompt template before production?"
    a: "Preview against several real records (typical, sparse, edge cases), check grounding resolves, compare outputs to a written expected answer, iterate on instructions, check token size, and add regression examples. Then test as an agent action in Testing Center."
---

## Concept introduction

**Prompt Builder** creates reusable, governed prompts. Standard template types:

| Type | Purpose |
|---|---|
| **Sales Email** | Draft personalized emails from record data |
| **Field Generation** | Generate a value for a specific record field |
| **Record Summary** | Summarize a record (used e.g. by summarize-record actions) |
| **Flex** | Any purpose; you define the inputs/resources |

Templates are **grounded** with merge fields, related lists, **Flow** or **Apex** grounding, Data 360 data and **retrievers**, and run through the **Einstein Trust Layer**.

## Business scenario

Northwind wants: a *Case AI Summary* field for reps, personalized delay-apology emails, and a policy-answer action for the agent.

## Architecture

```mermaid
flowchart LR
  T[Prompt template] --> R1[Merge fields: Case, Contact]
  T --> R2[Flow/Apex grounding: recent orders]
  T --> R3[Retriever: policy chunks]
  T --> TL[Einstein Trust Layer] --> LLM[LLM]
  LLM --> OUT1[Field value] & OUT2[Email draft] & OUT3[Agent answer]
```

## Technical explanation

- **Instructions first**, then grounded context, then the task; state output format and length.
- Insert resources with the **resource picker** (generates correct merge syntax).
- **Flow/Apex grounding** returns text for computed or related data.
- **Retrievers** pull RAG chunks from Data 360 search indexes.
- **Model selection** and Trust Layer settings are managed in setup.
- Templates can be invoked from record pages, Flow, Apex, the API and **agent actions**.

## Step-by-step implementation

1. Setup → **Prompt Builder** → **New Prompt Template** → type **Field Generation** → object Case → field *Case AI Summary*.
2. Write instructions: "Summarize the customer's issue in ≤ 3 sentences, include order number and current status. Do not invent dates."
3. Insert merge fields (Subject, Description, Contact name) and a Flow grounding that returns the order status.
4. **Preview** with 3 cases → iterate → **Activate**.
5. Repeat for a **Sales Email** template (delay apology) and a **Flex** template (policy answer with retriever input).
6. Agentforce Builder → Returns subagent → **New action** → Prompt Template → *Answer with Returns Policy*.

## Admin approach

All declarative. Keep a **prompt catalog** with owner, version, purpose and test records.

## Developer approach

Developers build Apex grounding classes (compact, permission-checked outputs) and can call templates from Apex. A grounding class should return a short text block rather than raw records.

## Real-world example

A team's summary template hallucinated delivery dates when the order field was empty. Adding "If no status is provided, say the status is unavailable" and Flow grounding fixed it.

## Common mistakes

- Wrong template type (Record Summary where Field Generation is needed).
- Grounding entire records.
- No fallback instructions for missing data.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Blank merge values | Check field access and record context |
| Output too long | Specify length and format |
| Invented facts | Add missing-data instruction; ground the fact |

## Best practices

- Instruction → context → task → format.
- Ground facts; compute numbers deterministically.
- Test with edge-case records.

## Hands-on lab

**Lab 16.1 (simulated).** Draft the Field Generation instructions for *Case AI Summary* in your lesson notes, including a missing-data rule and output length.

**Expected result:** ≤ 3 sentences, includes order number/status, explicit "don't invent" rule.

## Practical assessment

Complete the assessment below (70% to pass).

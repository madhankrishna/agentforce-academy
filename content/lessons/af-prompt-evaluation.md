---
slug: af-prompt-evaluation
title: "Prompt testing, evaluation and token optimization"
module: m16
level: advanced
duration: 40
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Build a prompt evaluation set with expected outputs and criteria
  - Measure faithfulness, completeness, format and safety
  - Reduce tokens without losing quality
references:
  - { title: "Trailhead: Prompt Builder Basics", url: "https://trailhead.salesforce.com/content/learn/modules/prompt-builder-basics/get-to-know-prompt-builder", kind: trailhead }
  - { title: "Salesforce: Agentforce and RAG — best practices", url: "https://www.salesforce.com/agentforce/agentforce-and-rag/", kind: official }
related: [prompt-template, grounding, context-window, hallucination]
checkpoints:
  - id: cp-eval-criteria
    after: technical
    question: "Define evaluation criteria for the 'Case AI Summary' prompt and two ways to cut its token usage."
    passScore: 70
    rubric:
      concepts:
        - { label: "Faithfulness (no invented facts)", keywords: ["faithful", "invent", "hallucinat", "accura"] }
        - { label: "Completeness (key facts present)", keywords: ["complete", "key facts", "includes"] }
        - { label: "Format/length", keywords: ["format", "length", "sentences"] }
        - { label: "Token reduction: fewer/shorter grounding fields, summaries, remove redundant instructions", keywords: ["fewer fields", "trim", "shorter", "only needed", "summar", "remove", "reduce"] }
      misconceptions: []
    ideal: "Criteria: faithfulness (every fact traceable to grounding), completeness (issue, order number, status, next step), format (≤ 3 sentences, plain text), safety (no PII beyond needed). Token cuts: ground only needed fields (not whole records or long comment threads — pre-summarize or take last N), and remove redundant/duplicated instructions; keep output length constrained."
quiz:
  - q: "Faithfulness measures…"
    options: ["Whether output claims are supported by the provided context", "Response speed", "Token count", "Tone"]
    answer: 0
    explanation: "Grounded correctness."
  - q: "Good way to reduce tokens?"
    options: ["Ground only necessary fields", "Add more examples", "Paste entire records", "Repeat instructions"]
    answer: 0
    explanation: "Less, more relevant context."
  - q: "Eval sets should include…"
    options: ["Typical, sparse/edge and adversarial records", "Only perfect records", "One record", "None"]
    answer: 0
    explanation: "Coverage matters."
interview:
  - level: advanced
    q: "How do you prevent prompt regressions?"
    a: "Version prompts, keep an eval set with expected outputs/criteria, run it on every change (human or model-assisted grading with rubrics), track scores over time and gate activation."
---

## Concept introduction

Prompts need **evaluation** like code needs tests: an **eval set** (inputs + expected properties), **criteria** (faithfulness, completeness, format, safety) and a **process** to re-run on every change. **Token optimization** cuts cost and latency.

## Business scenario

Northwind's Case AI Summary sometimes included internal notes and ran long.

## Architecture

```mermaid
flowchart LR
  V1[Prompt vN] --> RUN[Run on eval set] --> SCORE[Score: faithful · complete · format · safe]
  SCORE -->|≥ threshold| ACT[Activate]
  SCORE -->|<| FIX[Revise]
```

## Technical explanation

- Eval cases: typical, sparse data, long histories, adversarial content.
- Grading: rubric-based human review or model-assisted with spot checks.
- Tokens: trim grounding, summarize long histories, constrain output.

## Step-by-step implementation

1. Collect 20 representative records.
2. Write expected properties per case.
3. Preview each; score.
4. Iterate; record version scores.
5. Gate activation on threshold.

## Admin approach

Admins run previews and maintain eval spreadsheets/catalog.

## Developer approach

Developers automate evaluation runs (e.g. invoking templates via Apex/API) and track scores in CI.

## Real-world example

Grounding the last 5 case comments instead of all comments cut prompt size sharply and removed irrelevant old details.

## Common mistakes

- Testing on one record; whole-record grounding.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Internal notes leak | Remove field from grounding |
| Too long | Explicit length/format |

## Best practices

- Version, evaluate, gate.

## Hands-on lab

**Lab 16.2 (design).** Write 6 eval cases for Case AI Summary with expected properties.

**Expected result:** includes a sparse case and an adversarial description case.

## Practical assessment

Complete the assessment below (70% to pass).

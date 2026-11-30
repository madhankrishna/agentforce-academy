---
slug: dc-ir-fuzzy
title: "Exact, normalized and fuzzy matching strategies"
module: m05
level: advanced
duration: 40
roles: [admin, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Choose exact, exact-normalized or fuzzy methods per attribute
  - Combine weak and strong identifiers safely
  - Balance over-merging and under-merging with a test set
references:
  - { title: "Trailhead: Data 360 Consultant cert-prep (identity resolution)", url: "https://trailhead.salesforce.com/content/learn/modules/cert-prep-data-cloud-consultant", kind: trailhead }
related: [identity-resolution, match-rule, unified-individual]
checkpoints:
  - id: cp-method-choice
    after: technical
    question: "For each attribute choose a match method and explain: email, phone, first name, last name, loyalty number, street address."
    passScore: 70
    rubric:
      concepts:
        - { label: "Email → exact normalized", keywords: ["email"] }
        - { label: "Phone → exact normalized, combined with name", keywords: ["phone"] }
        - { label: "First name → fuzzy", keywords: ["fuzzy"] }
        - { label: "Loyalty number → exact", keywords: ["loyalty"] }
        - { label: "Address → normalized and only combined with name (households)", keywords: ["address"] }
      misconceptions:
        - { patterns: ["fuzzy email", "fuzzy loyalty"], explanation: "Identifiers like email and loyalty numbers should match exactly (after normalization)." }
    ideal: "Email: exact normalized (case/whitespace). Phone: exact normalized (formats), but only together with name criteria. First name: fuzzy to tolerate typos/nicknames. Last name: exact (or normalized). Loyalty number: exact via party identification. Street address: normalized, and only in combination with name because addresses are shared by households."
quiz:
  - q: "Fuzzy matching is most appropriate for…"
    options: ["First names", "Loyalty numbers", "Email addresses", "Order IDs"]
    answer: 0
    explanation: "Names have typos and variants."
  - q: "Address alone as a rule tends to…"
    options: ["Over-merge households", "Under-merge", "Do nothing", "Improve accuracy"]
    answer: 0
    explanation: "Households share addresses."
  - q: "How do you know a rule change improved things?"
    options: ["Known-answer test set before/after", "Consolidation rate up is always better", "Gut feel", "Credit usage"]
    answer: 0
    explanation: "Higher consolidation can mean over-merging."
interview:
  - level: advanced
    q: "Consolidation went from 35% to 55% after a rule change. Good or bad?"
    a: "Unknown until validated — check the known-answer set for false merges (households, shared emails), inspect the largest clusters via unified link objects, and sample new merges. Higher isn't automatically better."
---

## Concept introduction

Match criteria use one of three methods:
- **Exact** — identical values.
- **Exact normalized** — identical after normalization (case, whitespace, phone formats, etc.).
- **Fuzzy** — tolerates small spelling differences (typically for names).

Strong identifiers (email, loyalty id) can stand alone; weak ones (phone, address, name) should be combined.

## Business scenario

"Pria Sharma" in marketing and "Priya Sharma" in CRM; a shared household phone for the Mehtas.

## Architecture

```mermaid
flowchart LR
  E[Email: exact normalized] --> R1[Rule 1]
  P[Phone: normalized] --> R2[Rule 2]
  FN[First name: fuzzy] --> R2
  LN[Last name: exact] --> R2
  L[Loyalty: exact] --> R3[Rule 3]
  R1 & R2 & R3 --> OR{Any rule matches}
```

## Technical explanation

| Attribute | Method | Alone? |
|---|---|---|
| Email | Exact normalized | Yes (exclude role emails) |
| Loyalty / party id | Exact | Yes |
| Phone | Exact normalized | No — add name |
| Address | Normalized | No — add name |
| First name | Fuzzy | No |
| Last name | Exact | No |

## Step-by-step implementation

1. Classify identifiers strong/weak.
2. Draft rules; run on a sandbox or sample.
3. Validate against known answers; inspect large clusters.
4. Iterate; document reasons.

## Admin approach

Practice with **Admin Playground → Identity resolution ruleset designer**, then configure in Identity Resolutions.

## Developer approach

Use SQL on unified link objects to find suspicious clusters (see SQL Lab "Find suspicious identity clusters").

## Real-world example

Adding fuzzy first-name matching recovered typo variants such as "Pria"/"Priya", while removing phone-only rules stopped household merges. Nicknames ("Dan"/"Daniel") are not reliably caught by fuzzy matching — handle them with stronger identifiers such as email or loyalty number.

## Common mistakes

- Fuzzy on identifiers; weak identifiers alone; judging by consolidation rate only.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Spouses merged | Add name criteria to phone/address rules |
| Typos not merged | Use fuzzy first name with another strong criterion |

## Best practices

- Strong alone, weak combined; known-answer tests.

## Hands-on lab

**Lab 5.2 (simulated).** In the ruleset designer, compare "Phone alone" vs "Phone + name" and note consolidation and over-merges.

**Expected result:** phone alone over-merges the Mehtas; phone + name doesn't.

## Practical assessment

Complete the assessment below (70% to pass).

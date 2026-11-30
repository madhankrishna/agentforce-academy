---
slug: dc-standard-custom-model
title: "Standard vs. custom data model (Customer 360 data model)"
module: m02
level: intermediate
duration: 35
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Navigate the standard Customer 360 data model subject areas
  - Decide when a custom DMO (or custom fields on a standard DMO) is justified
  - Understand what standard DMOs unlock downstream
references:
  - { title: "Trailhead: Unlock Your Data with Data 360 (connect & model data)", url: "https://trailhead.salesforce.com/content/learn/modules/unlock-your-data-with-data-cloud-trailmix", kind: trailhead }
  - { title: "Data 360 Integrations guide", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [dmo, mapping, identity-resolution]
checkpoints:
  - id: cp-custom-or-standard
    after: technical
    question: "Northwind tracks 'shoe mileage' per customer from its running app. Would you map it to a standard DMO, add a custom field, or create a custom DMO? Explain your reasoning."
    passScore: 65
    rubric:
      concepts:
        - { label: "Check standard DMOs first", keywords: ["standard first", "check standard", "standard dmo", "existing dmo"] }
        - { label: "Event-like data → engagement-style custom DMO (or custom fields) if no standard fit", keywords: ["custom dmo", "custom object", "custom field"] }
        - { label: "Relationship to Individual so it reaches the profile", keywords: ["individual", "relationship", "profile"] }
        - { label: "Trade-off: standard unlocks features; custom adds maintenance", keywords: ["maintenance", "feature", "trade", "out-of-the-box", "out of the box"] }
      misconceptions: []
    ideal: "Check the standard model first — there's no standard 'shoe mileage' concept, so a custom DMO (e.g. Running Activity, engagement-style with event time and individual id) is justified, related to Individual so it reaches the unified profile and can feed insights. Keep identity data (email, phone) on standard contact point DMOs. Standard DMOs power out-of-the-box features (identity resolution, many segmentation and activation defaults); custom DMOs add mapping and maintenance cost, so create them only where nothing standard fits."
quiz:
  - q: "Why prefer standard DMOs?"
    options: ["They are used by out-of-the-box features and keep models consistent", "They are cheaper per row", "They are the only ones you can query", "Custom DMOs are deprecated"]
    answer: 0
    explanation: "Standard DMOs align with identity resolution, segmentation and other built-ins."
  - q: "Where must emails go for identity resolution?"
    options: ["Contact Point Email (standard)", "A custom DMO", "Individual.Description", "A custom field anywhere"]
    answer: 0
    explanation: "Match rules use contact point DMOs."
  - q: "A custom DMO for app activity should include…"
    options: ["A key, event time and a relationship to Individual", "Only a name field", "No key", "Only a formula"]
    answer: 0
    explanation: "Keys, time and relationships make it usable."
interview:
  - level: intermediate
    q: "How do you avoid model sprawl in Data 360?"
    a: "Standard-first policy, a model review step for every new custom DMO, naming conventions, documenting each DMO's purpose and owner, and reusing DMOs across sources via mapping instead of one DMO per source."
---

## Concept introduction

Data 360 ships a **standard Customer 360 data model** organized by subject areas — for example **Party** (Individual, contact points, party identification), **Engagement** (email, web, mobile events), **Sales Order**, **Case**, **Product**, and more. You can add **custom fields** and **custom DMOs** when nothing standard fits.

## Business scenario

Northwind's running app sends runs (distance, shoe SKU). The architect must decide how to model it without breaking unification.

## Architecture

```mermaid
flowchart LR
  subgraph Standard
    IND[Individual] --- CPE[Contact Point Email] & CPP[Contact Point Phone] & PI[Party Identification]
    SO[Sales Order] --> IND
    EE[Email Engagement] --> IND
  end
  subgraph Custom
    RUN[Running Activity DMO] --> IND
  end
```

## Technical explanation

- Map to **standard DMOs** whenever the concept exists.
- Add **custom fields** to a standard DMO for small extensions.
- Create **custom DMOs** for genuinely new concepts; give them keys, categories (profile/engagement/other) and relationships.
- Identity data always uses standard Party/contact point DMOs.

## Step-by-step implementation

1. List concepts per source; find the standard DMO for each in **Data Model**.
2. For gaps, decide: custom field vs custom DMO.
3. Create the custom DMO, fields, primary key; relate to Individual.
4. Map the stream; validate in Data Explorer.

## Admin approach

Done declaratively in the Data Model tab and stream mapping canvas. Record decisions in the mapping spec.

## Developer approach

Developers check API names (`__dlm`) of standard vs custom DMOs and keep SQL insights referencing standard objects where possible for portability.

## Real-world example

A team created one custom "Customer" DMO per source; identity resolution couldn't use them. Re-mapping all sources to Individual + contact points fixed unification.

## Common mistakes

- Custom DMO per source.
- Identity data on custom fields.
- Custom DMOs without relationships.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Custom data missing on profile | Add relationship to Individual |
| Can't use in engagement filters | Set engagement category with event time |

## Best practices

- Standard-first; document every custom DMO.
- One concept, one DMO, many sources.

## Hands-on lab

**Lab 2.2 (design).** Model Northwind's running-app data: DMO name, category, key, fields, relationship.

**Expected result:** custom engagement-style DMO, event time, key run_id, related to Individual; contact details mapped to standard contact points.

## Practical assessment

Complete the assessment below (70% to pass).

---
slug: dc-keys-relationships
title: "Primary keys, foreign keys and relationships"
module: m02
level: intermediate
duration: 35
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Choose primary keys that are unique across rows and stable over time
  - Build composite keys with formula fields
  - Define relationships between DMOs so profiles reach related data
references:
  - { title: "Trailhead: Unlock Your Data with Data 360 (trailmix)", url: "https://trailhead.salesforce.com/content/learn/modules/unlock-your-data-with-data-cloud-trailmix", kind: trailhead }
related: [dmo, dlo, data-stream, mapping]
checkpoints:
  - id: cp-composite-key
    after: technical
    question: "The OMS order-lines file has order_id and line_number but no line id. Orders from two OMS regions can reuse the same order_id. What primary key do you use for order lines, and how do lines relate to orders and orders to customers?"
    passScore: 70
    rubric:
      concepts:
        - { label: "Composite key including region + order_id + line_number", keywords: ["composite", "concat", "region"] }
        - { label: "Built with a formula field", keywords: ["formula"] }
        - { label: "Lines relate to orders via order key (foreign key)", keywords: ["foreign key", "relates to order", "order key", "relationship"] }
        - { label: "Orders relate to Individual (Sold To Customer)", keywords: ["individual", "sold to", "customer"] }
      misconceptions:
        - { patterns: ["order_id alone", "line_number alone"], explanation: "Neither is unique alone — collisions overwrite rows." }
    ideal: "Create a formula field key = region || '-' || order_id || '-' || line_number and use it as the line primary key. Orders get key region || '-' || order_id. Order lines carry the order key as a foreign key related to Sales Order; Sales Order relates to Individual through Sold To Customer, so the unified profile reaches orders and their lines."
quiz:
  - q: "What happens when two rows share a primary key?"
    options: ["The later one overwrites (upserts) the earlier", "Both are kept", "Ingestion fails silently forever", "They merge fields"]
    answer: 0
    explanation: "Primary keys upsert."
  - q: "How do you create a key from several columns?"
    options: ["Formula field concatenation", "Calculated insight", "Segment", "Activation"]
    answer: 0
    explanation: "Formula fields at ingestion."
  - q: "Without a relationship from Sales Order to Individual…"
    options: ["Orders don't appear on unified profiles", "Ingestion fails", "Identity resolution merges orders", "Nothing changes"]
    answer: 0
    explanation: "Relationships connect objects to profiles."
interview:
  - level: intermediate
    q: "What makes a good primary key?"
    a: "Unique per row, stable over time, present on every row, and globally unique across all sources feeding the same object (prefix with source/region when needed)."
---

## Concept introduction

Every stream needs a **primary key**; DMOs connect through **relationships** defined on **foreign key** fields. Keys decide what is *one record*; relationships decide what *belongs together*.

## Business scenario

Northwind's OMS regions (IN, UK) reuse order numbers. Order lines have no id.

## Architecture

```mermaid
flowchart LR
  OL[Sales Order Product<br/>key: region-order-line] -- order key --> SO[Sales Order<br/>key: region-order]
  SO -- Sold To Customer --> IND[Individual]
```

## Technical explanation

- Keys must be unique **across all sources** mapped to the same object.
- Use **formula fields** to build composite or prefixed keys.
- Define relationships in the data model (cardinality typically N:1 to parents).
- Keys of source Individuals feed unified link objects.

## Step-by-step implementation

1. Profile source uniqueness (count distinct vs count).
2. Create formula keys where needed.
3. Set the stream primary key to the formula field.
4. Map foreign keys; define relationships in the Data Model.
5. Validate joins in Data Explorer/SQL.

## Admin approach

Formula fields and relationships are declarative; keep a key register per object.

## Developer approach

Check uniqueness before ingestion:

```sql title="Uniqueness check (SQL Lab style)" label=executable
SELECT order_id, COUNT(*) AS n FROM sales_order_item GROUP BY order_id HAVING COUNT(*) > 1;
```

## Real-world example

Two regions overwrote each other's orders for weeks until a region prefix was added to the key.

## Common mistakes

- Non-unique keys; missing relationships; keys that change over time.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Fewer rows than source | Non-unique key |
| Related data missing | Define relationship / map FK |

## Best practices

- Prefix keys with source/region when sources share an object.
- Register keys and relationships.

## Hands-on lab

**Lab 2.3 (runnable).** In the SQL Lab, run the uniqueness check above.

**Expected result:** order_id repeats in `sales_order_item` (several lines per order) — so order_id alone can't key lines.

## Practical assessment

Complete the assessment below (70% to pass).

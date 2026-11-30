---
slug: dc-crm-connector
title: "Salesforce CRM connector & data bundles"
module: m03
level: beginner
duration: 40
roles: [admin, developer]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Connect Salesforce orgs to Data 360 with the CRM connector
  - Use data bundles to ingest common objects with starter mappings
  - Add individual objects and fields, and choose refresh behavior
  - Validate CRM data in DLOs and DMOs
references:
  - { title: "Data 360 Integrations guide (connectors)", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
  - { title: "Trailhead: Unlock Your Data with Data 360 (trailmix)", url: "https://trailhead.salesforce.com/content/learn/modules/unlock-your-data-with-data-cloud-trailmix", kind: trailhead }
related: [data-stream, dlo, dmo, mapping]
checkpoints:
  - id: cp-bundle-vs-custom
    after: technical
    question: "Northwind needs Contacts, Cases and the custom object Retail_Order__c in Data 360. Describe how you'd bring each in with the CRM connector and what you must do differently for the custom object."
    passScore: 70
    rubric:
      concepts:
        - { label: "Use a data bundle for standard service objects (prebuilt mappings)", keywords: ["bundle"] }
        - { label: "Add the custom object as an individual object stream", keywords: ["custom object", "individual object", "add object", "new data stream"] }
        - { label: "Custom object needs manual mapping (e.g. to Sales Order) and relationship to Individual", keywords: ["map", "mapping", "sales order", "relationship", "individual"] }
        - { label: "Field-level access for the connector / integration user", keywords: ["permission", "field", "access", "fls", "integration user"] }
      misconceptions: []
    ideal: "Connect the org in Data 360 Setup → Salesforce CRM. Use the Service data bundle for Contact and Case — it deploys streams with starter mappings to Individual, contact points and Case. Add Retail_Order__c as an individual object stream (Engagement, key Id or Order_Number__c, event time = order date), select only needed fields, and map it manually to Sales Order with Sold To Customer → the Contact/Individual. Ensure the connector's integration user can read the custom object and its fields, then validate rows in DLO and DMO via Data Explorer."
quiz:
  - q: "What does a data bundle provide?"
    options: ["Packaged streams with starter mappings for common objects", "Free credits", "An identity ruleset", "A Lightning page"]
    answer: 0
    explanation: "Bundles accelerate setup for common CRM objects."
  - q: "A custom object field isn't available when creating the stream. Most likely cause?"
    options: ["The connector's user lacks field-level access", "Data spaces are full", "Identity resolution is off", "The object has too few records"]
    answer: 0
    explanation: "The connector reads with an integration user's permissions."
  - q: "Can Data 360 ingest from more than one Salesforce org?"
    options: ["No, only the home org", "Yes, by connecting additional orgs", "Only via CSV", "Only Marketing Cloud"]
    answer: 1
    explanation: "Multiple CRM orgs can be connected as sources."
interview:
  - level: intermediate
    q: "Bundle or individual objects — how do you choose?"
    a: "Start with a bundle when the standard objects and starter mappings match your model — it's faster and consistent. Add individual objects for custom objects, extra standard objects or when you need tighter field selection. Always review bundle mappings rather than accepting them blindly."
---

## Concept introduction

The **Salesforce CRM connector** brings Sales, Service and custom-object data from one or more orgs into Data 360. **Data bundles** package common objects (e.g. for Sales or Service) with ready-made streams and **starter mappings** to standard DMOs. You can also add **individual objects** and pick fields yourself.

## Business scenario

Northwind's Service Cloud holds Contacts, Cases and a custom `Retail_Order__c` synced from the OMS. All three must feed Priya's unified profile.

## Architecture

```mermaid
flowchart LR
  ORG[(Service Cloud org)] -- CRM connector --> B[Service data bundle]
  ORG -- individual object --> RO[Stream: Retail_Order__c]
  B --> C1[Stream: Contact] --> IND[Individual + Contact Points]
  B --> C2[Stream: Case] --> CASE[Case DMO]
  RO --> SO[Sales Order DMO] --> IND
```

## Technical explanation

- **Connection:** Data 360 Setup → Salesforce CRM → connect the org (home org or others). An integration user's permissions determine readable objects/fields.
- **Bundles:** deploy multiple streams at once with mappings you can review and change.
- **Individual objects:** choose the object, category, primary key, fields; map manually.
- **Refresh:** CRM streams keep data up to date automatically according to the connector's refresh behavior; a full refresh can be triggered when needed.
- **Field selection:** ingest what you need — fewer fields, less consumption and less sensitive data exposure.

## Step-by-step implementation

1. Data 360 Setup → **Salesforce CRM** → connect the org; confirm status *Active*.
2. Data Streams → **New** → *Salesforce CRM* → choose the **Service** bundle → select Contact and Case → review fields → **Deploy**.
3. Data Streams → New → *Salesforce CRM* → **All Objects** → `Retail_Order__c` → category Engagement, key `Id`, event time `CreatedDate` (or order date field) → choose fields → Deploy.
4. Open the Retail_Order stream → **Mappings** → map to **Sales Order**; set Sold To Customer from `Contact__c`.
5. **Data Explorer** → check DLO row counts match CRM; check DMOs populated.

## Admin approach

Everything above is declarative. Keep the **field list minimal**, document every deviation from bundle mappings, and check the integration user's object/field access when something is missing.

## Developer approach

Developers verify counts with SQL (e.g. `SELECT COUNT(*) FROM ssot__SalesOrder__dlm`) and ensure CRM-side automation that syncs OMS data into `Retail_Order__c` is bulk-safe — Data 360 will faithfully ingest duplicates you create in CRM.

## Real-world example

A team ingested all 400 Account fields "just in case". Mapping took weeks and sensitive fields leaked into segments. Re-scoping to 35 fields shortened setup and simplified governance.

## Common mistakes

- Accepting bundle mappings without review.
- Ingesting every field.
- Forgetting custom-object relationships to Individual.
- Missing FLS for the integration user.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Object/field not listed | Integration user lacks access | Grant read access to object/fields |
| DLO populated, DMO empty | Missing mapping | Map the stream |
| Orders not on profile | No Sold To Customer relationship | Map foreign key to Individual |

## Best practices

- Bundles first, then targeted individual objects.
- Minimal field sets.
- Validate every stream in Data Explorer.

## Hands-on lab

**Lab 3.1 (simulated).** In the Admin Playground, complete *Configure Northwind data streams*. Then write a one-line mapping note for `Retail_Order__c` → Sales Order.

**Expected result:** Engagement category, unique key, Sales Order DMO, Sold To Customer populated.

## Practical assessment

Complete the assessment below (70% to pass).

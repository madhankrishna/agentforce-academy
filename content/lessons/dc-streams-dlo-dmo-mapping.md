---
slug: dc-streams-dlo-dmo-mapping
title: "Data Streams, DLOs, DMOs and mapping"
module: m02
level: beginner
duration: 50
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Create a data stream from the Salesforce CRM connector and from an Ingestion API connector
  - Choose primary keys, categories and refresh modes correctly
  - Map DLO fields to the standard Individual, Contact Point and Sales Order DMOs
  - Validate mappings and relationships with Data Explorer
references:
  - { title: "Data 360 Integrations guide (connectors & Ingestion API)", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
  - { title: "Trailhead: Unlock Your Data with Data 360 (trailmix)", url: "https://trailhead.salesforce.com/content/learn/modules/unlock-your-data-with-data-cloud-trailmix", kind: trailhead }
related: [data-stream, dlo, dmo, ingestion-api]
checkpoints:
  - id: cp-mapping-design
    after: implementation
    question: "The OMS file has columns order_id, oms_customer_id, email, phone, order_date, status, total_amount. Describe how you would map this into Data 360 so that orders appear on Priya's unified profile. Mention the stream category, primary key, event time and target DMOs."
    passScore: 70
    rubric:
      concepts:
        - { label: "Engagement category with order_date as event time", keywords: ["engagement"] }
        - { label: "order_id as the primary key", keywords: ["order_id as primary", "primary key order_id", "order_id is the primary", "primary key is order_id", "key order_id", "order_id primary"] }
        - { label: "Map to the Sales Order DMO", keywords: ["sales order"] }
        - { label: "Link to Individual via the customer id (foreign key / relationship)", keywords: ["individual", "foreign key", "sold to", "relationship", "customer id"] }
        - { label: "Map email/phone to contact point DMOs (so identity resolution can match)", keywords: ["contact point", "contact point email", "contact point phone"] }
      misconceptions:
        - { patterns: ["email as primary key", "primary key email", "primary key is email"], explanation: "Email isn't unique per order — using it as the primary key would overwrite orders. Use order_id.", critical: true }
        - { patterns: ["profile category"], explanation: "Orders are time-stamped events — the Engagement category (with an event time) is the right choice." }
    ideal: "Create an Ingestion API (or cloud storage) data stream for OMS orders with category Engagement, primary key order_id and event time order_date. Map the order fields (order_id, order_date, status, total_amount) to the Sales Order DMO and set Sold To Customer from oms_customer_id so the order relates to an Individual. Because the OMS is also a source of identity, map oms_customer_id to Individual (as a separate profile mapping or from a customer feed) and email/phone to Contact Point Email/Phone with the Individual as party. Identity resolution can then match the OMS Individual to the web and CRM Individuals, and the unified profile reaches the orders through the relationship."
quiz:
  - q: "You create an Ingestion API connector. What must you upload to define its objects and fields?"
    options: ["A CSV sample", "A schema file in OpenAPI (YAML) format", "An Apex class", "A JSON Web Token"]
    answer: 1
    explanation: "Ingestion API connectors are defined by an OpenAPI 3 schema (YAML) describing objects and fields; data streams are then created from those objects."
  - q: "Which is the best primary key for an email-engagement event stream?"
    options: ["Subscriber email", "Campaign ID", "A unique event ID", "Event date"]
    answer: 2
    explanation: "Each row must be unique; only an event ID guarantees that."
  - q: "What do CRM connector data bundles provide?"
    options: ["Prebuilt streams and mappings for common Salesforce objects", "Free credits", "Identity resolution rulesets", "Agent templates"]
    answer: 0
    explanation: "Data bundles package common CRM objects with starter mappings, accelerating setup."
  - q: "After mapping, where do you verify that records landed in a DMO?"
    options: ["Data Explorer", "Developer Console", "Schema Builder", "Debug logs"]
    answer: 0
    explanation: "Data Explorer lets you browse DLO, DMO and unified records."
  - q: "Why map the email from every source to Contact Point Email instead of a custom field on Individual?"
    options: ["It's cheaper", "Identity resolution match rules operate on contact point DMOs", "Required by Apex", "It isn't necessary"]
    answer: 1
    explanation: "Match rules use standard contact point objects (email, phone, address) and party identifiers."
interview:
  - level: intermediate
    q: "When would you use the Ingestion API's streaming pattern versus the bulk pattern?"
    a: "Streaming for small, frequent, near-real-time events (order status changes, app events) sent as JSON in small batches; bulk for large historical loads or periodic full/incremental extracts uploaded as CSV jobs. Many projects use bulk for the initial backfill and streaming for ongoing changes."
  - level: intermediate
    q: "A mapping is wrong and data is already ingested. Do you need to re-ingest?"
    a: "Generally not — the DLO keeps the source-shaped data, so you can correct mappings to DMOs. Expect downstream processes (identity resolution, insights, segments) to need to run again to reflect the change, and validate in a sandbox first."
---

## Concept introduction

A **data stream** is the unit of ingestion in Data 360. Each stream:

- reads **one dataset** from a **data source** (a Salesforce object, a file in S3, an Ingestion API object…),
- writes it into a **Data Lake Object (DLO)**,
- runs on a **refresh schedule** (or continuously, for streaming sources).

**Mapping** then connects DLO fields to **Data Model Object (DMO)** fields — this is *harmonization*. Many streams can map into the same DMO, which is exactly how five versions of Priya end up in one `Individual` DMO, ready for identity resolution.

## Business scenario

Northwind needs three sources live for Phase 1:

1. **Service Cloud Contacts & Cases** (Salesforce CRM connector)
2. **E-commerce registrations** (daily CSV in an S3 bucket)
3. **OMS orders** (pushed in near-real-time by the OMS team through the Ingestion API)

## Architecture

```mermaid
flowchart LR
  CRM[(Service Cloud)] -- CRM connector + data bundle --> S1[Stream: CRM_Contact] --> D1[(DLO)]
  S3[(S3 bucket)] -- cloud storage connector --> S2[Stream: Web_Registration] --> D2[(DLO)]
  OMS[OMS] -- Ingestion API streaming --> S4[Stream: OMS_Order] --> D3[(DLO)]
  D1 & D2 --> IND[DMO: Individual]
  D1 & D2 & D3 --> CPE[DMO: Contact Point Email]
  D3 --> SO[DMO: Sales Order]
  SO -- Sold To Customer --> IND
```

## Technical explanation

| Decision | Options | Rule of thumb |
|---|---|---|
| Category | Profile / Engagement / Other | Events with a timestamp → Engagement |
| Primary key | Any unique field (or a formula-derived composite) | Must be unique *per row* |
| Event time | Date/time field (Engagement only) | When the event happened, not when it was loaded |
| Refresh | Full refresh vs incremental (source-dependent); streaming for Ingestion API streaming | Incremental where the source supports it |
| Formula fields | Derived at ingestion | Normalize keys (e.g. `LOWER(email)`), build composite keys |

**Ingestion API** connectors are defined by an **OpenAPI schema (YAML)**. Each schema object becomes something you can create a data stream from. Two interaction patterns exist: **streaming** (small JSON payloads, near-real-time) and **bulk** (CSV jobs for large loads).

```yaml title="northwind_oms_schema.yaml — Ingestion API schema" label=illustrative
openapi: 3.0.3
components:
  schemas:
    Order_Event:
      type: object
      properties:
        order_id:        { type: string }
        oms_customer_id: { type: string }
        email:           { type: string }
        phone:           { type: string }
        status:          { type: string }
        total_amount:    { type: number }
        order_date:      { type: string, format: date-time }
```

## Step-by-step implementation

**A. CRM connector stream (admin)**
1. Data 360 Setup → confirm the **Salesforce CRM connector** to your org is connected.
2. Data 360 app → **Data Streams** → **New** → *Salesforce CRM*.
3. Pick a **data bundle** (e.g. the Service bundle) or individual objects (Contact, Case).
4. Review fields, category (Contact → Profile), primary key (`Id`) → **Deploy**.
5. Open the stream → **Review mappings**: Contact → Individual, Contact Point Email, Contact Point Phone (bundles prefill these).

**B. Ingestion API stream (developer + admin)**
1. Setup → **Ingestion API** → New connector `Northwind_OMS` → upload the YAML schema.
2. Create a **connected app** with the scopes required for Data 360 ingestion; note the client credentials (store them in the OMS team's secrets vault — never in code).
3. Data 360 app → Data Streams → New → *Ingestion API* → choose `Northwind_OMS` → object `Order_Event`.
4. Category **Engagement**, primary key `order_id`, event time `order_date` → Deploy.
5. Map: `order_id` → Sales Order.Id, `order_date` → Order Start Date, `total_amount` → Grand Total Amount, `oms_customer_id` → Sold To Customer.
6. Also map identity: `oms_customer_id` → Individual.Id (via a profile mapping or a separate customer stream), `email` → Contact Point Email, `phone` → Contact Point Phone (party = the Individual).

**C. Validate**
1. **Data Explorer** → DMO *Sales Order* → confirm rows exist and *Sold To Customer* is populated.
2. Data Explorer → *Individual* → filter by `oms_customer_id = 550193` → open related contact points.

## Admin approach

Everything in A and the mapping parts of B/C is declarative. Your checklist per stream: **category ✔ primary key ✔ event time ✔ refresh ✔ mapping to Individual/contact points ✔ relationship to Individual ✔**.

## Developer approach

The OMS team sends events to the Ingestion API streaming endpoint after obtaining a Data 360 access token (OAuth via the connected app, then token exchange for the Data 360 instance). Keep the client **idempotent** — resend the same `order_id` safely, because the primary key upserts.

```bash title="Send one order event (illustrative — replace host, token and names)" label=illustrative
curl -X POST "https://$TENANT_ENDPOINT/api/v1/ingest/sources/Northwind_OMS/Order_Event" \
  -H "Authorization: Bearer $DATA360_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"data":[{"order_id":"SO-10045","oms_customer_id":"550193","email":"priya.sharma@example.com","phone":"+919845012345","status":"DELAYED","total_amount":189.0,"order_date":"2026-11-12T09:15:00Z"}]}'
```

Error handling: treat `4xx` as data/contract errors (log and alert — don't retry blindly) and `429/5xx` as transient (retry with exponential backoff and jitter).

## Real-world example

A retailer mapped OMS `customer_email` directly to a custom `Email__c` field on Individual. Identity resolution never matched OMS customers to web customers because match rules use **Contact Point Email**. Re-mapping to the standard contact point DMO raised their consolidation rate from 8% to 41%.

## Common mistakes

- Using **email as the primary key** of an order or event stream.
- Choosing **Profile** for order data.
- Mapping contact details to **custom fields** instead of contact point DMOs.
- Forgetting the **relationship** from Sales Order to Individual.
- Embedding Ingestion API credentials in source code.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Stream shows rows but DMO is empty | No mapping or mapping not saved | Open stream → mappings |
| Fewer rows than source | Duplicate primary keys collapsed rows | Choose a unique key |
| Ingestion API returns 401 | Expired/invalid token or wrong scopes | Re-check connected app scopes and token exchange |
| Dates shifted by hours | Timezone not specified in source values | Send ISO-8601 with `Z`/offset |

## Best practices

- Normalize identifiers at ingestion with **formula fields** (lower-case email, E.164 phone).
- Keep a **mapping spec** (source column → DLO field → DMO field) in source control.
- Backfill with **bulk**, then switch to **streaming** for deltas.
- Validate every new stream in **Data Explorer** before building on it.

## Hands-on lab

**Lab 2.1 — Design the Northwind mappings (simulated)**

Using the sample OMS and web CSVs from *Real-World Projects → Phase 1*, fill in a mapping spec with columns *source field / DLO field / DMO / DMO field*. Then check your work in the **Developer Playground → JSON payload validator** by validating the sample order event against the schema above.

**Expected result:** every contact detail maps to a contact point DMO; every order maps to Sales Order with Sold To Customer populated; no stream uses email as its primary key.

## Practical assessment

Complete the assessment below (70% to pass).

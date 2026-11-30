---
slug: dc-architecture-terminology
title: "Data 360 architecture & core terminology"
module: m01
level: beginner
duration: 40
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Define data source, data stream, DLO, DMO, data space, unified individual, calculated insight, segment, activation target and data graph
  - Explain the layered architecture from ingestion to activation
  - Distinguish the Profile, Engagement and Other data stream categories
  - Choose the right object layer to query, segment or ground an agent on
references:
  - { title: "Data 360 Integrations guide (links to the official Data 360 Glossary in Salesforce Help)", url: "https://developer.salesforce.com/docs/data/data-cloud-int/guide/c360-a-data-cloud-integrations.html", kind: official }
  - { title: "Trailhead: Unlock Your Data with Data 360 (trailmix)", url: "https://trailhead.salesforce.com/content/learn/modules/unlock-your-data-with-data-cloud-trailmix", kind: trailhead }
related: [data-stream, dlo, dmo, data-space, unified-individual, calculated-insight, activation]
checkpoints:
  - id: cp-dlo-vs-dmo
    after: technical
    question: "Explain the difference between a Data Lake Object (DLO) and a Data Model Object (DMO). Which one should a segment or an agent use, and why?"
    passScore: 70
    rubric:
      concepts:
        - { label: "DLO stores data as ingested from the source (source-shaped)", keywords: ["as ingested", "raw", "source", "as it arrives", "source shape", "landing"] }
        - { label: "DMO is the harmonized/canonical model", keywords: ["harmonized", "canonical", "standard model", "common model", "unified model", "data model"] }
        - { label: "Mapping connects DLO fields to DMO fields", keywords: ["map", "mapping", "mapped"] }
        - { label: "Segments, identity resolution, insights and agents work on DMOs", keywords: ["segment on dmo", "use the dmo", "dmos are used", "identity resolution", "query dmo", "dmo because"] }
      misconceptions:
        - { patterns: ["dmo stores the raw", "dlo is harmonized", "dmo is raw"], explanation: "It's the other way round: the DLO holds source-shaped data; the DMO is the harmonized model.", critical: true }
    ideal: "A DLO is the storage container for data as it was ingested by a data stream — its fields follow the source's shape. A DMO is a harmonized, canonical object in the Customer 360 data model (e.g. Individual, Contact Point Email, Sales Order). Mapping connects DLO fields to DMO fields, so many sources can feed one DMO. Identity resolution, calculated insights, segments, activations and Agentforce grounding all work against DMOs (and the unified objects built from them), because DMOs give one consistent model regardless of how many sources there are."
quiz:
  - q: "A web clickstream feed has an event timestamp per row. Which data stream category fits?"
    options: ["Profile", "Engagement", "Other", "Insight"]
    answer: 1
    explanation: "Engagement streams are time-series behavioral data and require an event date/time field. Profile = who someone is; Other = everything else (e.g. product catalog)."
  - q: "Where does identity resolution write its output?"
    options: ["Back into the source DLOs", "Into unified objects such as Unified Individual plus unified link objects", "Into Contact records in CRM", "Into a calculated insight"]
    answer: 1
    explanation: "Identity resolution creates unified objects (e.g. Unified Individual) and link objects that record which source records were merged."
  - q: "Two brands must keep customer data separate in one org. Which feature is designed for this?"
    options: ["Record types", "Data spaces", "Divisions", "Separate data streams only"]
    answer: 1
    explanation: "Data spaces logically partition data, metadata and processes within one Data 360 instance."
  - q: "What is an activation target?"
    options: ["A DMO field", "A destination (e.g. Marketing Cloud, an ad platform, CRM) that segments are published to", "A match rule", "An Apex class"]
    answer: 1
    explanation: "Activation targets are destinations; an activation publishes a segment (with chosen attributes) to a target."
  - q: "Which object layer is closest to the original source system's structure?"
    options: ["DMO", "Unified Individual", "DLO", "Calculated insight"]
    answer: 2
    explanation: "DLOs are source-shaped."
interview:
  - level: beginner
    q: "List the main Data 360 object types from ingestion to activation."
    a: "Data source → data stream (pipeline + schedule) → Data Lake Object (source-shaped storage) → mapping → Data Model Object (canonical model) → identity resolution → Unified Individual and unified link objects → calculated/streaming insights → segments → activations to activation targets. Data spaces partition these; data graphs provide pre-joined views of profile data for real-time use."
  - level: intermediate
    q: "Why does Data 360 separate DLOs from DMOs instead of storing everything in one canonical table?"
    a: "Decoupling ingestion from modeling. Sources change independently; the DLO keeps a faithful copy of what arrived (useful for audit and re-mapping), while the DMO layer gives every downstream feature one stable model. Many DLOs can map to one DMO, and you can re-map without re-ingesting."
---

## Concept introduction

Data 360 has its own vocabulary. Learning it precisely now will save you hours later — most configuration mistakes come from confusing *where* in the pipeline something lives.

| Term | One-line definition |
|---|---|
| **Data source** | A system data comes from (Salesforce org, S3 bucket, Ingestion API connector, Marketing Cloud…). |
| **Data stream** | The configured pipeline that brings one dataset from a source into Data 360, with a refresh schedule. |
| **Data Lake Object (DLO)** | Storage container holding the stream's data in the *source's* shape. |
| **Data Model Object (DMO)** | Harmonized object in the canonical Customer 360 data model (e.g. `Individual`, `Sales Order`). |
| **Mapping** | Field-level links from DLO fields to DMO fields. |
| **Data space** | Logical partition of data, metadata and processes (e.g. per brand/region). |
| **Identity resolution ruleset** | Match + reconciliation rules that create unified profiles. |
| **Unified Individual** | The resolved person built from many source Individuals. |
| **Calculated insight** | SQL-defined metric (e.g. lifetime value) computed over DMOs. |
| **Segment** | A filtered audience built on DMOs/insights. |
| **Activation / activation target** | Publishing a segment (plus attributes) to a destination. |
| **Data graph** | A pre-defined, pre-joined view of profile and related data, designed for fast lookups (e.g. real-time and AI use cases). |

## Business scenario

Northwind's project kickoff: the marketing lead says *“just put the OMS data into the customer table.”* The data engineer says *“the OMS has orders and order lines, not customers.”* The service lead asks *“will the agent see the same data as marketing?”*

Shared terminology resolves all three: OMS data lands in its own **DLOs**, is **mapped** to the standard **Sales Order** and **Sales Order Product** DMOs, linked to the **Individual** via a customer key, unified by **identity resolution**, and exposed to both marketing (segments) and service (agent grounding) from the same **unified profile**.

## Architecture

```mermaid
flowchart TB
  subgraph L1[1 · Ingestion layer]
    DS1[Data stream: CRM Contacts] --> DLO1[(DLO: Contact_Home)]
    DS2[Data stream: OMS Orders] --> DLO2[(DLO: OMS_Order)]
    DS3[Data stream: Web events] --> DLO3[(DLO: Web_Engagement)]
  end
  subgraph L2[2 · Harmonization layer]
    DMO1[DMO: Individual]
    DMO2[DMO: Contact Point Email]
    DMO3[DMO: Sales Order]
    DMO4[DMO: Engagement DMO]
  end
  DLO1 -- mapping --> DMO1 & DMO2
  DLO2 -- mapping --> DMO3
  DLO3 -- mapping --> DMO4
  subgraph L3[3 · Unification layer]
    UI[Unified Individual] --- ULO[Unified link objects]
  end
  DMO1 & DMO2 --> UI
  subgraph L4[4 · Intelligence & action]
    CI[Calculated insights] --> SEG[Segments] --> ACTV[Activations]
    DG[Data graphs] --> AG[Agentforce / Prompt Builder]
  end
  UI --> CI & DG
  DMO3 --> CI
```

## Technical explanation

### Data stream categories
When you create a data stream you choose a **category**, which controls how the data can be used:

- **Profile** — attributes about *who* someone is (contacts, loyalty members). Feeds identity resolution.
- **Engagement** — time-stamped behavioral events (orders, email opens, page views). Requires an **event date/time** field; used for engagement-based segmentation and insights.
- **Other** — reference data that is neither (product catalog, store list).

### Keys
Every DLO needs a **primary key**. DMOs relate through **foreign keys** — e.g. `Sales Order.Sold To Customer` → `Individual.Individual Id`. Getting keys right is what allows the unified profile to “reach” orders and cases.

### Data spaces
Data spaces partition data and metadata. A segment built in the *Brand A* data space can't see *Brand B* data unless you deliberately make it available. Plan them **before** building streams.

### Unified objects
Identity resolution doesn't overwrite your DMOs. It creates **unified** objects (e.g. Unified Individual, Unified Contact Point Email) and **unified link objects** recording which source records belong to which unified record — essential for troubleshooting.

## Step-by-step implementation

Exploring the model in an org (read-only walkthrough):

1. Open the **Data Cloud / Data 360** app from the App Launcher.
2. **Data Streams** tab → open any stream → note *category*, *primary key*, *refresh schedule* and the DLO it writes to.
3. **Data Lake Objects** tab → open that DLO → view fields as ingested.
4. **Data Model** tab → open `Individual` → *Relationships* to see how Contact Point and Sales Order DMOs link to it.
5. **Identity Resolutions** tab → open the ruleset → note match and reconciliation rules.
6. **Data Explorer** → choose a DMO or Unified Individual and browse records.

## Admin approach

Build a **terminology map** for your org: a table listing every stream → DLO → DMO(s) → used by (segment / insight / agent). Keep it in your project's design document; it is the fastest troubleshooting tool you'll ever have.

## Developer approach

Developers query **DMOs** (API names end in `__dlm`) and **DLOs** (API names end in `__dll`) with SQL through the Query API or from Apex. A typical exploratory query:

```sql title="Count orders per unified individual (illustrative)" label=illustrative
SELECT ui.ssot__Id__c            AS unified_id,
       COUNT(so.ssot__Id__c)     AS order_count
FROM   UnifiedIndividual__dlm ui
JOIN   UnifiedLinkssotIndividual__dlm lnk ON lnk.UnifiedRecordId__c = ui.ssot__Id__c
JOIN   ssot__SalesOrder__dlm so           ON so.ssot__SoldToCustomerId__c = lnk.SourceRecordId__c
GROUP  BY ui.ssot__Id__c
```

> Object and field API names vary by org and data model version. Always confirm names in **Data Explorer** or the object's API name before using them in code.

## Real-world example

A bank created separate **data spaces** for retail banking and wealth management because of regulatory separation. Shared reference data (branch list) was made available to both, while customer profiles stayed separate. Without planning this up front, they would have had to rebuild every stream later.

## Common mistakes

- Choosing **Profile** for an event feed (you then can't do engagement-based segmentation).
- Picking a **non-unique primary key** (e.g. email) for a stream — later rows overwrite earlier ones.
- Building segments on **DLOs** — segmentation and unification work on the harmonized model.
- Deciding on **data spaces** after go-live.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Event data not available in engagement filters | Stream category isn't Engagement or event time not set | Recreate stream with correct category and event time field |
| Records “disappear” after refresh | Non-unique primary key overwrote rows | Use a true unique key (or a formula-derived composite key) |
| Can't relate orders to customers | Missing relationship between DMOs | Map the customer foreign key and define the relationship |

## Best practices

- Name streams `<Source>_<Object>` and keep the DLO name aligned.
- Document every mapping in a shared terminology map.
- Use **standard DMOs** wherever possible.
- Decide **data spaces** and **stream categories** during design, not during build.

## Hands-on lab

**Lab 1.2 — Classify Northwind's datasets (simulated)**

For each dataset decide the category (Profile / Engagement / Other), a primary key and the target DMO(s):

1. E-commerce registrations
2. OMS orders
3. Email engagement (opens/clicks)
4. Product catalog
5. Mobile app product views

**Expected result:** 1 = Profile (key `customer_id` → Individual + Contact Point Email/Phone/Address); 2 = Engagement (key `order_id`, event time `order_date` → Sales Order); 3 = Engagement (key `event_id` → email engagement DMO); 4 = Other (key `sku` → Product/Goods Product); 5 = Engagement (key `event_id` → product browse engagement DMO).

## Practical assessment

Complete the five-question assessment below (70% to pass).

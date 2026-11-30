---
slug: dc-licensing-setup
title: "Licensing, prerequisites, provisioning & first-time setup"
module: m01
level: beginner
duration: 35
roles: [admin, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
statusNote: "Packaging, editions, credit rates and permission-set names change between releases and contracts. Treat this lesson as the process; confirm entitlements with your Salesforce account team and current Salesforce Help."
objectives:
  - Explain consumption-based (credit) pricing and what drives consumption
  - Walk through provisioning Data 360 and the first setup steps
  - Assign least-privilege access with the standard Data 360 permission sets
  - Plan sandboxes, data spaces and the CRM connector before building
references:
  - { title: "Salesforce: Data 360 product & pricing overview", url: "https://www.salesforce.com/data/", kind: official }
  - { title: "Data 360 Integrations guide (standard permission sets, connect data)", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
  - { title: "Trailhead: Data 360 Consultant cert-prep (setup & administration)", url: "https://trailhead.salesforce.com/content/learn/modules/cert-prep-data-cloud-consultant", kind: trailhead }
related: [data-360, data-space]
checkpoints:
  - id: cp-credit-drivers
    after: technical
    question: "Your CFO asks what will make the Data 360 bill go up. Name at least three drivers of consumption and one design choice that reduces each."
    passScore: 65
    rubric:
      concepts:
        - { label: "Ingestion volume / streaming vs batch", keywords: ["ingest", "volume", "streaming", "batch"] }
        - { label: "Identity resolution runs / unification", keywords: ["identity resolution", "unification", "unify", "ruleset"] }
        - { label: "Calculated insights / segment refresh frequency", keywords: ["insight", "segment", "refresh", "schedule", "frequency"] }
        - { label: "Activation / queries / data actions", keywords: ["activation", "query", "queries", "data action", "publish"] }
        - { label: "Concrete reduction lever", keywords: ["reduce", "less frequent", "only ingest", "federat", "zero copy", "filter", "incremental"] }
      misconceptions:
        - { patterns: ["per user only", "flat fee", "unlimited"], explanation: "Data 360 is described by Salesforce as consumption-based — usage, not just seats, drives cost." }
    ideal: "Drivers: (1) volume and mode of ingestion — streaming costs differ from batch; ingest only needed fields/objects and use incremental refresh; (2) identity resolution runs — don't re-run rulesets unnecessarily; (3) calculated insights and segment publishes — refresh only as often as the use case needs; (4) activations, queries and data actions — consolidate segments and query efficiently. Zero Copy federation can avoid ingesting large warehouse tables. Get the current rate card from the account team and model scenarios."
quiz:
  - q: "How does Salesforce describe Data 360 pricing?"
    options: ["Per-user only", "Consumption-based", "Free and unlimited", "Per data stream"]
    answer: 1
    explanation: "Consumption-based: you pay for services used. Confirm rates with your account team."
  - q: "Best way to give a marketing user segment-building access without admin rights?"
    options: ["System Administrator profile", "The appropriate standard Data 360 marketing permission set", "View All Data", "Share the admin login"]
    answer: 1
    explanation: "Standard permission sets map to personas; assign least privilege."
  - q: "Which decision should be made before creating data streams?"
    options: ["Data spaces strategy", "Email template colors", "Report folders", "Chatter groups"]
    answer: 0
    explanation: "Streams and models are created within data spaces; changing later means rework."
  - q: "Where do you start configuring Data 360 in an org?"
    options: ["Data Cloud / Data 360 Setup", "Schema Builder", "Developer Console", "Process Builder"]
    answer: 0
    explanation: "Provisioning and core configuration live in Data 360 Setup and the Data Cloud / Data 360 app."
interview:
  - level: beginner
    q: "What do you check before turning on Data 360 in production?"
    a: "Contract entitlements and credit budget, which org hosts Data 360 (home org), sandbox strategy, data spaces, persona-to-permission-set mapping, CRM connector scope, consent/privacy requirements and an owner for monitoring consumption."
  - level: architect
    q: "How do you estimate Data 360 consumption early?"
    a: "Inventory sources with row counts, growth and refresh needs; list rulesets, insights and segments with schedules; estimate activations and query workloads; apply the current rate card from the account team; produce low/expected/high scenarios and identify levers (batch vs streaming, refresh cadence, federation)."
---

## Concept introduction

Before you build anything you need: an **entitlement** (Data 360 in your contract or a trial/Developer org that includes it), **provisioning** in the right org, **people with the right permissions**, and a **plan** for data spaces, sandboxes and the CRM connector. Data 360 is **consumption-based**: ingestion, unification, insights, segmentation, activation and queries consume credits.

## Business scenario

Northwind signed for Data 360. The admin must have it provisioned in the production org, give the marketing team segment access, give the data engineer ingestion access, and keep the service team read-only — before the integration project starts Monday.

## Architecture

```mermaid
flowchart TB
  CONTRACT[Contract / entitlements] --> PROV[Provision Data 360 in home org]
  PROV --> PS[Assign permission sets per persona]
  PROV --> DS[Data spaces: default + brand/region]
  PROV --> CON[CRM connector to this org & others]
  PS --> TEAM[Admins · Marketers · Engineers · Service]
  DS --> BUILD[Streams · Model · Identity · Insights]
  CON --> BUILD
  BUILD --> MON[Consumption & refresh monitoring]
```

## Technical explanation

- **Home org:** the Salesforce org where Data 360 is provisioned. Other orgs can be connected as sources/targets via the CRM connector.
- **Permission sets:** Salesforce ships standard Data 360 permission sets aligned to personas (administration, architecture/data-aware work, marketing roles). Exact names have changed across releases ("Data Cloud …" → "Data 360 …") — use the ones listed in your org.
- **Data spaces:** a `default` space exists; add more for brands/regions/business units with separate data and access.
- **Sandboxes:** Data 360 configuration in sandboxes and moving it between orgs (e.g. data kits/packaging) is covered in Module 24 — check current support for your edition.
- **Consumption:** monitor usage from the Data 360 setup/usage pages and set internal budgets per workload.

## Step-by-step implementation

1. Confirm entitlements and the home org with your account team.
2. Setup → **Data Cloud / Data 360 Setup** → follow the provisioning ("Get started") steps; wait for completion.
3. Setup → **Permission Sets** → assign the standard Data 360 permission sets per persona (admin → you; marketing → segment builders; engineer → ingestion/modeling).
4. Data 360 Setup → **Salesforce CRM** connector → connect this org (and others if needed).
5. Decide **data spaces**; create additional spaces before creating streams.
6. Open the **Data Cloud / Data 360** app from the App Launcher; confirm tabs (Data Streams, Data Model, Identity Resolutions, Segments…) are visible for each persona.
7. Set up a monthly **consumption review**.

## Admin approach

All steps are declarative. Keep a **persona-to-permission-set matrix** and review it quarterly. Never grant System Administrator just to "make Data 360 work".

## Developer approach

Developers need access to the objects they ingest and query, a **connected app** for Ingestion/Query APIs (OAuth scopes for Data 360), and secrets stored in a vault or Named/External Credentials — not in code.

## Real-world example

A retailer provisioned Data 360 in a secondary org by mistake; all CRM data had to be pulled cross-org and Lightning components couldn't show profiles natively in the service org. Choosing the home org deliberately avoids this.

## Common mistakes

- Provisioning in the wrong org.
- Creating streams before deciding data spaces.
- Over-granting permissions.
- No owner for consumption monitoring.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Data Cloud/Data 360 app missing | No permission set | Assign the standard permission set |
| Tabs missing for marketers | Wrong persona set | Assign the marketing permission set |
| CRM objects not available as sources | Connector not set up | Configure the Salesforce CRM connector |

## Best practices

- Provision in the org where users and agents work.
- Least-privilege permission sets per persona.
- Decide data spaces up front.
- Budget and review consumption monthly.

## Hands-on lab

**Lab 1.4 (simulated).** Build Northwind's persona matrix: Admin (you), Marketing Manager, Data Engineer, Service Agent, Agentforce agent user. For each, list what they must do in Data 360 and the least-privilege access you'd grant.

**Expected result:** only the admin has full Data 360 admin access; marketers get segmentation/activation; the engineer gets ingestion/modeling; service users get read access to profile components; the agent user gets only what its actions need.

## Practical assessment

Complete the assessment below (70% to pass).

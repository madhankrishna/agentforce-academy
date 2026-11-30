---
slug: dc-security-model
title: "Data 360 security model & permission sets"
module: m10
level: advanced
duration: 35
roles: [admin, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Describe the layers of Data 360 security (org, permission sets, data spaces, connectors, field minimization)
  - Secure connectors and integration users
  - Plan a security review for a Data 360 implementation
references:
  - { title: "Data 360 Integrations guide (standard permission sets)", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [data-space, data-360]
checkpoints:
  - id: cp-security-layers
    after: technical
    question: "Name the security layers you'd review for Northwind's Data 360 implementation and one control in each."
    passScore: 70
    rubric:
      concepts:
        - { label: "User access: permission sets / personas", keywords: ["permission set", "persona"] }
        - { label: "Data spaces", keywords: ["data space"] }
        - { label: "Connector/integration credentials least privilege", keywords: ["connector", "integration user", "credential", "iam"] }
        - { label: "Data minimization (fields ingested/activated)", keywords: ["minimi", "fields", "only needed"] }
        - { label: "Downstream: activations/agents/exports governed", keywords: ["activation", "agent", "export"] }
      misconceptions: []
    ideal: "User access — persona permission sets with least privilege; data spaces — separate brands/regions and grant per space; connectors — read-only, least-privilege integration users and cloud IAM roles, secrets managed and rotated; data minimization — ingest and activate only needed fields; downstream — activation register with consent basis, agent users restricted, exports audited."
quiz:
  - q: "Least-privilege connector credentials means…"
    options: ["Read-only access to only the needed objects/buckets", "Admin keys for convenience", "Shared personal accounts", "No credentials"]
    answer: 0
    explanation: "Limit blast radius."
  - q: "Data minimization in Data 360 means…"
    options: ["Ingest and activate only needed fields", "Ingest everything", "Delete DMOs", "Disable identity resolution"]
    answer: 0
    explanation: "Less data, less risk."
  - q: "Data spaces help security by…"
    options: ["Scoping which data features and users see", "Encrypting the CRM", "Replacing permission sets", "Hiding the UI"]
    answer: 0
    explanation: "Logical separation."
interview:
  - level: architect
    q: "How do you run a Data 360 security review?"
    a: "Inventory data and flows, map personas to permission sets and data spaces, review connector credentials, check field minimization, review activations and consent, agent user access, monitoring/audit, and document risks with owners."
---

## Concept introduction

Data 360 security is layered: **who** (permission sets, personas), **what data** (data spaces, field minimization), **how data enters** (connector credentials) and **where it goes** (activations, agents, exports).

## Business scenario

Northwind's audit asks for evidence that customer data in Data 360 is protected end to end.

## Architecture

```mermaid
flowchart LR
  IN[Connectors: least-privilege creds] --> D360[(Data 360)]
  U[Users: persona permission sets] --> D360
  DS[Data spaces] --> D360
  D360 --> OUT[Activations · agents · exports — governed]
```

## Technical explanation

- Persona permission sets; avoid broad admin grants.
- Data spaces scope data and features.
- Connector credentials: read-only, scoped, rotated.
- Field minimization at ingestion and activation.
- Downstream governance: activation register, agent user least privilege.

## Step-by-step implementation

1. Inventory sources, fields, destinations.
2. Review permission set assignments.
3. Review connector credentials and scopes.
4. Remove unneeded fields from streams/activations.
5. Document and sign off.

## Admin approach

Admins own assignments, connector configs and evidence.

## Developer approach

Developers ensure integration users and Apex/API code follow least privilege and never log personal data.

## Real-world example

An S3 connector used an IAM key with write access to the entire bucket estate; replacing it with a read-only role scoped to one prefix closed a finding.

## Common mistakes

- Admin access for convenience; ingesting all fields; unreviewed exports.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Users see other brand data | Fix data space access |
| Over-broad connector | Rotate to scoped credentials |

## Best practices

- Layered controls with evidence; quarterly reviews.

## Hands-on lab

**Lab 10.1 (design).** Draft Northwind's Data 360 security checklist (one control per layer).

**Expected result:** user, data space, connector, minimization and downstream controls each listed with an owner.

## Practical assessment

Complete the assessment below (70% to pass).

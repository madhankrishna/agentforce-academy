---
slug: dc-profile-access
title: "Profile data access & permissions"
module: m06
level: intermediate
duration: 30
roles: [admin, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Map personas to Data 360 permission sets and data spaces
  - Limit sensitive profile attributes
  - Audit who can see unified profiles
references:
  - { title: "Data 360 Integrations guide (standard permission sets)", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [data-space, unified-individual]
checkpoints:
  - id: cp-access-matrix
    after: technical
    question: "Who at Northwind should see full unified profiles, who should see only summary insights, and who should see nothing? Explain how you enforce it."
    passScore: 65
    rubric:
      concepts:
        - { label: "Persona-based access matrix", keywords: ["persona", "matrix", "role"] }
        - { label: "Least privilege / need to know", keywords: ["least privilege", "need to know", "minimum"] }
        - { label: "Permission sets + data spaces enforce it", keywords: ["permission set", "data space"] }
        - { label: "Sensitive attributes limited / masked", keywords: ["sensitive", "mask", "pii", "limit"] }
      misconceptions: []
    ideal: "Data 360 admins/architects: full access in their data spaces. Service reps: summary profile components (tier, LTV, recent orders) — not raw engagement exports. Marketers: segmentation on attributes, not free browsing of individual records where not needed. Others: no Data 360 access. Enforce with persona permission sets, data space access and limited fields on components; treat sensitive attributes as restricted and review access quarterly."
quiz:
  - q: "How is access to Data 360 features granted?"
    options: ["Permission sets (plus data space access)", "Sharing rules on Contact", "Queues", "Report folders"]
    answer: 0
    explanation: "Persona permission sets."
  - q: "Least privilege means…"
    options: ["Grant only what each persona needs", "Grant admin to everyone", "Grant nothing", "Grant by seniority"]
    answer: 0
    explanation: "Need-to-know."
  - q: "Agent users need…"
    options: ["Only the data their actions use", "Full profiles", "View All Data", "Nothing"]
    answer: 0
    explanation: "Same principle applies to agents."
interview:
  - level: architect
    q: "How do you prove profile access is appropriate?"
    a: "Documented persona matrix, permission set assignments reviewed quarterly, data space boundaries, field minimization on components and actions, and audit logs of access and exports."
---

## Concept introduction

Unified profiles concentrate personal data, so access must be deliberate: **persona permission sets**, **data space** boundaries and **field minimization** on components and actions.

## Business scenario

An intern in marketing could browse every customer's full profile. Northwind needs a fix before audit.

## Architecture

```mermaid
flowchart LR
  P1[Data 360 admin] -->|full, own spaces| UI[(Profiles)]
  P2[Service rep] -->|summary component| UI
  P3[Marketer] -->|segments| UI
  P4[Agent user] -->|action fields only| UI
```

## Technical explanation

- Standard permission sets map to personas; assign minimal ones.
- Data space access limits what data a user's features see.
- Components/actions expose selected fields only.

## Step-by-step implementation

1. Build the persona matrix.
2. Assign minimal permission sets; remove broad ones.
3. Review components and actions for over-exposed fields.
4. Schedule quarterly access reviews.

## Admin approach

Declarative; keep evidence for audits.

## Developer approach

Actions return only required fields and run with sharing/user mode.

## Real-world example

Removing a broad permission set from 140 marketing users and assigning segment-only access closed an audit finding.

## Common mistakes

- One permission set for everyone; exporting profiles freely.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Users see too much | Reassign minimal permission sets |
| Users can't see needed data | Add data space access |

## Best practices

- Matrix, least privilege, reviews.

## Hands-on lab

**Lab 6.2 (design).** Fill the persona matrix for Northwind (admin, architect, marketer, rep, agent user, intern).

**Expected result:** intern → no Data 360 access; rep → summary only.

## Practical assessment

Complete the assessment below (70% to pass).

---
slug: int-credentials
title: "Named Credentials & External Credentials"
module: m23
level: advanced
duration: 40
roles: [developer, admin, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Explain the split between Named Credentials (endpoint) and External Credentials (authentication)
  - Choose named-principal vs per-user principals
  - Grant principal access through permission sets
  - Rotate secrets without code changes
references:
  - { title: "Salesforce Developers: Get Started with Named Credentials", url: "https://developer.salesforce.com/docs/platform/named-credentials/guide", kind: official }
  - { title: "Apex Developer Guide: Named Credentials as Callout Endpoints", url: "https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_callouts_named_credentials.htm", kind: official }
related: [invocable-apex, agent-action]
checkpoints:
  - id: cp-principal
    after: technical
    question: "The OMS issues one API key for Salesforce, while a marketing tool requires each employee to authorize with their own account. How do you configure credentials for each, and how does the agent user get access to the OMS?"
    passScore: 70
    rubric:
      concepts:
        - { label: "Named principal for the shared OMS key", keywords: ["named principal"] }
        - { label: "Per-user principal for individual authorization", keywords: ["per-user", "per user"] }
        - { label: "External Credential holds auth; Named Credential holds URL", keywords: ["external credential"] }
        - { label: "Grant principal via permission set (agent user)", keywords: ["permission set"] }
      misconceptions:
        - { patterns: ["custom setting", "hard-code the key", "custom metadata for the key"], explanation: "Secrets belong in External Credentials, not settings or code." }
    ideal: "OMS: External Credential with a named principal holding the single API key (e.g. custom header auth), referenced by a Named Credential Northwind_OMS with the base URL; grant the principal to the agent user (and integration users) via a permission set. Marketing tool: External Credential using OAuth with per-user principals so each employee authenticates individually; the Named Credential points at the tool's URL. Code uses callout:Name/... and never sees secrets; rotation happens in the External Credential."
quiz:
  - q: "Which holds the authentication protocol and secrets?"
    options: ["External Credential", "Named Credential", "Remote Site Setting", "Custom Label"]
    answer: 0
    explanation: "Named Credentials reference External Credentials for auth."
  - q: "How do users (or the agent user) get to use a principal?"
    options: ["Permission set (or profile) principal access", "Sharing rule", "Role hierarchy", "Public group"]
    answer: 0
    explanation: "Principal access is granted through permission sets."
  - q: "Benefit of Named Credentials for rotation?"
    options: ["Update the secret in setup — no code deploy", "Secrets never expire", "No benefit", "Requires redeploying Apex"]
    answer: 0
    explanation: "Config change, not code change."
interview:
  - level: advanced
    q: "Named principal vs per-user principal — trade-offs?"
    a: "Named principal: one identity for all callers, simple, but the external system can't distinguish users and the credential is powerful. Per-user: individual authorization and auditability in the external system, more setup and user friction. For agents acting for anonymous customers, a named principal with least privilege is common; for employee agents acting on users' behalf, consider per-user."
---

## Concept introduction

**Named Credentials** define *where* to call (URL) and reference an **External Credential** that defines *how* to authenticate (OAuth, JWT, custom headers…) and *as whom* (**principals**). Apex and Flow call `callout:Named_Credential/...` and never handle secrets.

## Business scenario

Northwind integrates the OMS (shared API key) and a marketing tool (OAuth per employee). The agent user must call the OMS only.

## Architecture

```mermaid
flowchart LR
  CODE[Apex/Flow: callout:Northwind_OMS] --> NC[Named Credential: URL]
  NC --> EC[External Credential: protocol]
  EC --> P1[Named principal: OMS key]
  PS[Permission set: Agent Service] -->|principal access| P1
  P1 --> OMS[(OMS)]
```

## Technical explanation

- **Named principal:** one shared identity.
- **Per-user principal:** each user authorizes individually.
- **Principal access** is granted via permission sets.
- **Custom headers/parameters** can use formula references to credentials.
- Rotation updates the External Credential only.
- The same named credential *name* can point to different URLs in each org (dev, UAT, prod), so one Apex callout definition deploys everywhere.
- **Legacy named credentials** (pre-Winter '23 model) are deprecated — Salesforce recommends the Named + External Credential model for all new work.

## Step-by-step implementation

1. Setup → **External Credentials** → New *OMS_Auth* (protocol: custom or OAuth per vendor) → add named principal → enter secret.
2. Add custom header `Authorization` referencing the principal's credential if using API keys.
3. Setup → **Named Credentials** → New *Northwind_OMS* → URL → External Credential *OMS_Auth*.
4. Permission set *Northwind Agent – Service* → External Credential Principal Access → add *OMS_Auth – principal*.
5. Test with a callout from Anonymous Apex as a user with the permission set.

## Admin approach

All declarative. Keep an inventory: credential, owner, principal type, who has access, expiry date.

## Developer approach

Use only `callout:` endpoints; no `Remote Site Settings` + hard-coded hosts for new code. Write mocks in tests.

## Real-world example

An audit found three integrations storing tokens in custom metadata. Migrating to External Credentials removed secrets from metadata deployments entirely.

## Common mistakes

- Secrets in custom settings/metadata/code.
- Forgetting principal access for the agent user.
- Per-user principals for unattended agents.

## Troubleshooting

| Error | Fix |
|---|---|
| No access to the principal | Add principal access to the permission set |
| 401 from vendor | Rotate/refresh secret; check header formula |
| Unauthorized endpoint | Use callout: syntax |

## Best practices

- One External Credential per auth model; least-privilege principal access.
- Rotation calendar.
- Inventory and owners.

## Hands-on lab

**Lab 23.2 (design).** Fill the credential inventory for Northwind's OMS and marketing tool.

**Expected result:** OMS → named principal, agent + integration users only; marketing → per-user OAuth for marketers.

## Practical assessment

Complete the assessment below (70% to pass).

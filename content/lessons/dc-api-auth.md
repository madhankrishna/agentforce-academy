---
slug: dc-api-auth
title: "Authentication: connected apps, OAuth and token exchange"
module: m09
level: advanced
duration: 40
roles: [developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
statusNote: "Scope names, token endpoints and connected-app vs external-client-app options evolve. Treat code as illustrative and confirm in current Data 360 API docs."
objectives:
  - Configure a connected app (or external client app) for Data 360 APIs
  - Obtain a Salesforce access token with a server-to-server OAuth flow
  - Exchange it for a Data 360 token and tenant endpoint
  - Store secrets safely and rotate them
references:
  - { title: "Data 360 Integrations guide", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [ingestion-api]
checkpoints:
  - id: cp-token-flow
    after: technical
    question: "Explain the steps an external OMS service goes through to call the Data 360 Ingestion API, from credentials to request — and where the secrets live."
    passScore: 70
    rubric:
      concepts:
        - { label: "Connected app with Data 360 scopes", keywords: ["connected app", "external client app", "scope"] }
        - { label: "Server-to-server OAuth flow (JWT bearer / client credentials)", keywords: ["jwt", "client credentials", "oauth"] }
        - { label: "Exchange for a Data 360 token + tenant endpoint", keywords: ["exchange", "tenant", "data 360 token", "data cloud token", "a360"] }
        - { label: "Secrets in a vault / not in code; rotation", keywords: ["vault", "secret manager", "not in code", "rotate", "certificate"] }
      misconceptions:
        - { patterns: ["username and password in code", "store password in the code"], explanation: "Never embed credentials in code; use a server-to-server flow and a secrets manager." }
    ideal: "An admin creates a connected app (or external client app) with the Data 360 API scopes needed (e.g. ingestion) and enables a server-to-server flow such as JWT bearer with a certificate or client credentials for a dedicated integration user. The OMS obtains a Salesforce access token, then calls the Data 360 token exchange endpoint to get a Data 360 access token and the tenant-specific endpoint, then calls the Ingestion API with that bearer token. The private key/client secret lives in the OMS's secrets manager, never in code, and is rotated on a schedule."
quiz:
  - q: "Why a token exchange step?"
    options: ["Data 360 APIs use their own token and tenant endpoint", "To bypass security", "To get a free trial", "It's optional decoration"]
    answer: 0
    explanation: "A Salesforce token is exchanged for a Data 360-specific token and endpoint."
  - q: "Best OAuth flow for an unattended backend service?"
    options: ["Server-to-server (JWT bearer or client credentials)", "Username-password in code", "User clicks login every hour", "No auth"]
    answer: 0
    explanation: "No interactive user and no embedded passwords."
  - q: "Where should the private key live?"
    options: ["In the service's secrets manager", "In Git", "In the prompt", "In a custom label"]
    answer: 0
    explanation: "Secrets stay out of code and repos."
interview:
  - level: advanced
    q: "How do you limit blast radius for an integration's credentials?"
    a: "Dedicated integration user with least privilege, only the API scopes required, certificate-based JWT with short-lived tokens, IP restrictions where possible, secrets in a vault, rotation, and monitoring of login/API usage."
---

## Concept introduction

External code calling Data 360 needs: a **connected app** (or external client app) with the right **OAuth scopes**, a **server-to-server flow** to get a Salesforce token, and a **token exchange** that returns a **Data 360 token** plus the **tenant endpoint** used by Data 360 APIs.

## Business scenario

The OMS team needs credentials for the Ingestion API that never expire silently, can be rotated and grant nothing else.

## Architecture

```mermaid
sequenceDiagram
  participant S as OMS service (secrets in vault)
  participant SF as Salesforce OAuth
  participant EX as Data 360 token exchange
  participant API as Data 360 API (tenant endpoint)
  S->>SF: JWT bearer assertion (signed with private key)
  SF-->>S: Salesforce access token + instance URL
  S->>EX: exchange Salesforce token
  EX-->>S: Data 360 token + tenant endpoint
  S->>API: Bearer Data 360 token
```

## Technical explanation

- **Scopes:** grant only the Data 360 scopes required (ingestion vs query vs profile) plus what the flow needs.
- **Flows:** JWT bearer (certificate) or client credentials with a run-as integration user.
- **Exchange:** POST the Salesforce token to the documented Data 360 token endpoint; cache the result until expiry.
- **Inside Salesforce (Apex):** use Named/External Credentials instead of handling tokens yourself where supported.

## Step-by-step implementation

1. Create an integration user with a minimal permission set.
2. Create a connected app: enable OAuth, upload certificate, select scopes, pre-authorize the integration user's profile/permission set.
3. In the service, sign a JWT and request a token.
4. Exchange for a Data 360 token; cache it with expiry.
5. Call the API; refresh on 401.
6. Document rotation (annual certificate renewal).

## Admin approach

Admins own the connected app, the integration user and its permissions, IP restrictions and the rotation calendar.

## Developer approach

```python title="token.py — JWT bearer + exchange (illustrative)" label=illustrative
import time, jwt, requests   # PyJWT

def salesforce_token(login_url, client_id, username, private_key):
    assertion = jwt.encode({"iss": client_id, "sub": username, "aud": login_url,
                            "exp": int(time.time()) + 180}, private_key, algorithm="RS256")
    r = requests.post(f"{login_url}/services/oauth2/token",
                      data={"grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer", "assertion": assertion})
    r.raise_for_status(); return r.json()   # access_token, instance_url

def data360_token(sf):
    r = requests.post(f"{sf['instance_url']}/services/a360/token",
                      data={"grant_type": "urn:salesforce:grant-type:external:cdp",
                            "subject_token": sf["access_token"],
                            "subject_token_type": "urn:ietf:params:oauth:token-type:access_token"})
    r.raise_for_status(); return r.json()   # access_token, instance_url (tenant endpoint), expires_in
```

## Real-world example

An integration used a personal admin account; when that admin left, ingestion stopped. A dedicated integration user with JWT auth removed the dependency.

## Common mistakes

- Personal users for integrations.
- Over-broad scopes.
- Secrets in repos.
- Not caching tokens (rate limits).

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| invalid_grant | User not pre-authorized / clock skew | Pre-authorize; sync clock |
| 401 on Data 360 API | Used Salesforce token, not exchanged token | Do the exchange |
| 403 | Missing scope/permission | Add minimal scope/permission |

## Best practices

- Dedicated least-privilege integration user.
- Certificate-based JWT, short-lived tokens.
- Vault + rotation.

## Hands-on lab

**Lab 9.1 (design).** Write the credential runbook for Northwind's OMS: user, permission set, scopes, flow, where secrets live, rotation date, who to call.

**Expected result:** a one-page runbook with no secret values in it.

## Practical assessment

Complete the assessment below (70% to pass).

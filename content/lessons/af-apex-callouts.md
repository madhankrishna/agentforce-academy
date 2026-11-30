---
slug: af-apex-callouts
title: "Callouts from agent actions: Named Credentials, mocks and retries"
module: m18
level: advanced
duration: 55
roles: [developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Call an external system from an invocable action with Named and External Credentials
  - Handle timeouts, errors and partial failures without breaking the conversation
  - Respect callout limits and transaction rules
  - Unit-test callouts with HttpCalloutMock
references:
  - { title: "Apex Developer Guide: InvocableMethod annotation", url: "https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_annotation_InvocableMethod.htm", kind: official }
  - { title: "Apex Developer Guide: Named Credentials as Callout Endpoints", url: "https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_callouts_named_credentials.htm", kind: official }
related: [invocable-apex, agent-action, governor-limits]
checkpoints:
  - id: cp-callout-review
    after: developer
    kind: code
    language: apex
    question: "Make this OMS status action production-ready: Named Credential, timeout, error handling, invocable metadata, sharing and one result per request."
    starter: |
      public class OmsStatusAction {
          @InvocableMethod(label='OMS Status' description='Get status from OMS')
          public static List<String> status(List<String> orderIds) {
              HttpRequest req = new HttpRequest();
              req.setEndpoint('https://oms.northwind.example/api/orders/' + orderIds[0]);
              req.setHeader('Authorization', 'Bearer sk_live_12345');
              req.setMethod('GET');
              HttpResponse res = new Http().send(req);
              return new List<String>{ res.getBody() };
          }
      }
    passScore: 75
    codeRules: [named-credential, sharing, invocable, bulk-signature, error-handling, invocable-vars]
    rubric:
      concepts:
        - { label: "Sets a timeout", keywords: ["settimeout"] }
        - { label: "Loops over all requests (not just index 0)", keywords: ["for (", "for("] }
        - { label: "Checks status code", keywords: ["getstatuscode"] }
      misconceptions: []
    ideal: |
      public with sharing class OmsStatusAction {
          public class Request {
              @InvocableVariable(label='Order Number' description='Order number, e.g. SO-10045' required=true)
              public String orderNumber;
          }
          public class Result {
              @InvocableVariable(label='Status' description='OMS order status, empty if unavailable')
              public String status;
              @InvocableVariable(label='Message' description='Customer-safe explanation')
              public String message;
          }
          @InvocableMethod(label='Get OMS Order Status' description='Returns live status from the order management system for an order number.')
          public static List<Result> status(List<Request> requests) {
              List<Result> results = new List<Result>();
              for (Request r : requests) {
                  Result res = new Result();
                  try {
                      HttpRequest req = new HttpRequest();
                      req.setEndpoint('callout:Northwind_OMS/api/orders/' + EncodingUtil.urlEncode(r.orderNumber, 'UTF-8'));
                      req.setMethod('GET');
                      req.setTimeout(10000);
                      HttpResponse hr = new Http().send(req);
                      if (hr.getStatusCode() == 200) {
                          res.status = (String) ((Map<String, Object>) JSON.deserializeUntyped(hr.getBody())).get('status');
                          res.message = 'Status retrieved.';
                      } else {
                          res.message = 'The order system could not find that order right now.';
                      }
                  } catch (Exception e) {
                      res.message = 'The order system is unavailable. I can connect you to an agent.';
                  }
                  results.add(res);
              }
              return results;
          }
      }
quiz:
  - q: "Where should the OMS host and credentials live?"
    options: ["Named Credential + External Credential", "Hard-coded in Apex", "Custom label", "Prompt instructions"]
    answer: 0
    explanation: "callout:Named_Credential/path keeps hosts and secrets out of code."
  - q: "Which is true about callouts and DML in one transaction?"
    options: ["Do DML before a callout and you'll hit 'uncommitted work pending'", "No restrictions", "DML is forbidden in Apex", "Callouts commit DML"]
    answer: 0
    explanation: "Callouts after uncommitted DML in the same transaction fail; order work carefully or make the action callout-only."
  - q: "How do you test callouts?"
    options: ["Test.setMock with an HttpCalloutMock", "Call production from tests", "Skip tests", "Use Data Loader"]
    answer: 0
    explanation: "Tests can't make real callouts."
interview:
  - level: advanced
    q: "An OMS call takes 8 seconds at peak. How do you keep the agent responsive?"
    a: "Set sensible timeouts, return a graceful message on timeout, and avoid synchronous calls on the conversational path where possible — keep a synced copy (Retail_Order__c or Data 360 via Ingestion API) for status reads, and call the OMS only for fresh-critical operations. Monitor latency and alert."
---

## Concept introduction

Agent actions often need live data from external systems. Apex callouts from invocable actions must use **Named Credentials** (endpoint) with **External Credentials** (auth), set **timeouts**, handle failures per request, and respect **callout limits** — all while returning something the agent can explain.

## Business scenario

The Order Status action should confirm live status with the OMS for orders updated in the last hour; otherwise read the synced copy.

## Architecture

```mermaid
flowchart LR
  AG[Agent] --> ACT[Invocable Apex]
  ACT -->|recent change?| OMS[(OMS via callout:Northwind_OMS)]
  ACT -->|else| DB[(Retail_Order__c / Data 360)]
  NC[Named Credential] --> EC[External Credential: OAuth / API key principal]
  PS[Permission set grants principal access] --> EC
```

## Technical explanation

- **Named Credential:** URL + reference to an External Credential.
- **External Credential:** auth protocol (OAuth, custom header…) and principals; users/agent user get access via permission sets.
- **Endpoint:** `callout:Northwind_OMS/api/orders/...`.
- **Limits:** callouts per transaction and cumulative timeout limits apply; bulk requests may need a batch endpoint.
- **Transaction rule:** no callouts after uncommitted DML in the same transaction.

## Step-by-step implementation

1. Setup → **External Credentials** → New (protocol per OMS) → add principal.
2. Setup → **Named Credentials** → New `Northwind_OMS` → URL → link External Credential.
3. Grant the principal to the agent user via permission set.
4. Build the action (see code checkpoint).
5. Write tests with `HttpCalloutMock` for 200, 404, 503 and exception.

## Admin approach

Admins configure Named/External Credentials and principal access for the agent user; they also add the action to the subagent and Testing Center.

## Developer approach

See the checkpoint's ideal answer and the `NW_OmsClient` pattern in project Phase 3. Keep the HTTP client in a separate class so actions can be tested with mocks.

## Real-world example

A team stored an OMS API key in a custom setting readable by many users. Moving it to an External Credential with principal access limited to the agent user closed an audit finding.

## Common mistakes

- Hard-coded hosts/tokens.
- Only handling `orderIds[0]`.
- No timeouts.
- DML before callouts.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Unauthorized endpoint | Not using Named Credential | Use callout: syntax |
| Principal access error | Agent user lacks principal | Grant via permission set |
| Uncommitted work pending | DML before callout | Reorder or split work |

## Best practices

- Named + External Credentials always.
- Per-request try/catch with safe messages.
- Prefer synced data for reads; call live sparingly.

## Hands-on lab

**Lab 18.3 (simulated).** Pass **Developer Playground → OMS callout action** and this lesson's code checkpoint.

**Expected result:** all review checks green.

## Practical assessment

Complete the assessment below (70% to pass).

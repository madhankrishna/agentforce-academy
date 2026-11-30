---
slug: af-apex-invocable-actions
title: "Building Apex agent actions with @InvocableMethod"
module: m18
level: advanced
duration: 70
roles: [developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Build an invocable Apex class that an Agentforce agent can call as a custom action
  - Design request/response wrappers with @InvocableVariable descriptions the reasoning engine can use
  - Write bulk-safe, secure (sharing + user mode) and error-tolerant action code
  - Unit-test the action, including bulk and negative scenarios
references:
  - { title: "Apex Developer Guide: InvocableMethod annotation", url: "https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_annotation_InvocableMethod.htm", kind: official }
  - { title: "Apex Developer Guide: InvocableVariable annotation", url: "https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_annotation_InvocableVariable.htm", kind: official }
  - { title: "Salesforce Developers: Agent Script reference", url: "https://developer.salesforce.com/docs/ai/agentforce/guide/ascript-reference.html", kind: official }
related: [invocable-apex, agent-action, governor-limits]
checkpoints:
  - id: cp-why-descriptions
    after: technical
    question: "Why do the label and description values on @InvocableMethod and @InvocableVariable matter MORE for an Agentforce action than for a Flow action? Give an example of a poor and a good description."
    passScore: 65
    rubric:
      concepts:
        - { label: "The reasoning engine/LLM reads descriptions to decide when to call the action", keywords: ["reasoning", "llm", "planner", "agent decides", "decide when", "choose the action", "select the action", "model reads"] }
        - { label: "Input descriptions tell the agent what values to pass", keywords: ["input", "parameter", "what to pass", "which value", "extract"] }
        - { label: "Concrete good vs poor example", keywords: ["e.g", "for example", "poor", "good", "bad", "instead of"] }
      misconceptions:
        - { patterns: ["descriptions are only for documentation", "descriptions don't matter", "only cosmetic"], explanation: "For agents, descriptions are functional — they drive action selection and input extraction.", critical: true }
    ideal: "In Flow, a human admin wires the action explicitly, so labels are documentation. In Agentforce, the reasoning engine decides at runtime whether to call the action and which values to pass, based on the action's name, description and its input/output descriptions. Poor: 'Gets data'. Good: 'Returns status, promised delivery date and express-reship eligibility for ONE customer order. Use when a verified customer asks where their order is. Requires the order number (format SO-12345).' Input description: 'Order number exactly as shown on the confirmation email, e.g. SO-10045'."
  - id: cp-fix-action
    after: developer
    kind: code
    language: apex
    question: "Refactor this action so it passes review: it must be bulk-safe, enforce sharing and field/object permissions, expose clear invocable metadata, and return a friendly message instead of throwing."
    starter: |
      public class OrderLookup {
          @InvocableMethod
          public static List<String> run(List<String> orderNumbers) {
              List<String> out = new List<String>();
              for (String n : orderNumbers) {
                  Retail_Order__c o = [SELECT Status__c FROM Retail_Order__c WHERE Order_Number__c = :n];
                  out.add(o.Status__c);
              }
              return out;
          }
      }
    passScore: 75
    codeRules: [soql-in-loop, sharing, user-mode, invocable, bulk-signature, error-handling, invocable-vars]
    rubric:
      concepts:
        - { label: "Collects order numbers then queries once with IN", keywords: ["in :", "in:"] }
        - { label: "Uses a Map to match results back to requests", keywords: ["map<"] }
        - { label: "Uses request/result wrapper classes", keywords: ["class request", "class result", "class input", "class output", "class response"] }
      misconceptions: []
    ideal: |
      public with sharing class OrderLookup {
          public class Request {
              @InvocableVariable(label='Order Number' description='Order number, e.g. SO-10045' required=true)
              public String orderNumber;
          }
          public class Result {
              @InvocableVariable(label='Status' description='Order status, or empty if not found')
              public String status;
              @InvocableVariable(label='Message' description='Customer-safe explanation')
              public String message;
          }
          @InvocableMethod(label='Look Up Order Status' description='Returns the status of a customer order by order number.')
          public static List<Result> run(List<Request> requests) {
              List<Result> results = new List<Result>();
              try {
                  Set<String> nums = new Set<String>();
                  for (Request r : requests) nums.add(r.orderNumber);
                  Map<String, Retail_Order__c> byNum = new Map<String, Retail_Order__c>();
                  for (Retail_Order__c o : [SELECT Order_Number__c, Status__c FROM Retail_Order__c
                                            WHERE Order_Number__c IN :nums WITH USER_MODE LIMIT 2000]) {
                      byNum.put(o.Order_Number__c, o);
                  }
                  for (Request r : requests) {
                      Result res = new Result();
                      Retail_Order__c o = byNum.get(r.orderNumber);
                      res.status = o?.Status__c;
                      res.message = o == null ? 'I could not find that order number.' : 'Order found.';
                      results.add(res);
                  }
              } catch (Exception e) {
                  for (Integer i = results.size(); i < requests.size(); i++) {
                      Result res = new Result();
                      res.message = 'Order lookup is temporarily unavailable.';
                      results.add(res);
                  }
              }
              return results;
          }
      }
quiz:
  - q: "What must an invocable method's signature look like to be bulk-safe and agent-compatible?"
    options: ["public void run(String s)", "public static List<Result> run(List<Request> requests)", "global String run()", "private static Map<Id,SObject> run(Set<Id> ids)"]
    answer: 1
    explanation: "Invocable methods are static, accept a List and return a List; results must align 1:1 with requests."
  - q: "Which SOQL clause enforces the running user's object and field permissions?"
    options: ["WITH USER_MODE", "FOR UPDATE", "ALL ROWS", "WITH SYSTEM_MODE"]
    answer: 0
    explanation: "WITH USER_MODE enforces CRUD/FLS (and sharing rules apply via the class's sharing declaration and user mode)."
  - q: "The action fails for one of 200 requests. Best behavior?"
    options: ["Throw an exception to roll everything back", "Return a result for each request, marking the failed one with a safe message", "Return null", "Return an empty list"]
    answer: 1
    explanation: "Return one result per request; the agent can explain the failure gracefully. Throwing breaks the conversation."
  - q: "Where should the Northwind rule 'express reship only for Gold+ customers with a delayed order' be enforced?"
    options: ["Only in agent instructions", "In the action code (eligibility computed and returned)", "In the prompt", "Customer decides"]
    answer: 1
    explanation: "Business rules with cost impact belong in deterministic code; the agent explains the result."
  - q: "Which test proves bulk safety?"
    options: ["Calling the method with one request", "Calling the method with 200 requests inside Test.startTest/stopTest and asserting results", "Checking code coverage only", "Running in production"]
    answer: 1
    explanation: "Bulk tests with assertions catch SOQL/DML-in-loop issues before agents hit governor limits."
interview:
  - level: advanced
    q: "Walk me through how you'd build a 'Get Order Status' Apex action for an agent."
    a: "Define Request/Result wrapper classes with @InvocableVariable labels, descriptions and required flags. Annotate a static method @InvocableMethod(label, description) taking List<Request> and returning List<Result>. Inside: collect keys, one SOQL WITH USER_MODE using IN with a LIMIT, map results, compute derived fields (e.g. reship eligibility) deterministically, populate a customer-safe message, catch exceptions and return results for every request. Declare with sharing. Unit tests: happy path, not found, no access (System.runAs with a restricted user), bulk 200, and assertions on every field. Then register it as an agent action with clear instructions and test in Testing Center."
  - level: advanced
    q: "How do you keep an Apex action from leaking data the customer shouldn't see?"
    a: "Run with sharing and user mode so the agent user's permissions apply; scope queries to the verified customer (e.g. filter by the verified Contact Id passed from a verification step, not by whatever the LLM extracted); return only the fields needed; never return internal notes; and log access for audit."
  - level: architect
    q: "Flow action or Apex action?"
    a: "Flow for straightforward CRUD and orchestration that admins maintain; Apex for complex logic, callouts with custom error handling, heavy data processing, or where performance and testability matter. Many teams use Flow as the action with Apex invocables for the complex steps inside."
---

## Concept introduction

An **Apex agent action** is an `@InvocableMethod` that you register as a custom action in Agentforce Builder. The agent's reasoning engine decides **when** to call it and **what inputs** to pass, using the method's and variables' **labels and descriptions**. Your code does the deterministic work — queries, calculations, callouts, DML — and returns structured output the agent turns into a natural-language reply.

Key properties of a good action: **bulk-safe**, **secure**, **predictable**, **well-described**, **error-tolerant**, **tested**.

## Business scenario

The Northwind *Order Status* subagent needs an action that, for a verified customer, returns: order status, promised date, items, and whether the customer is **eligible for a free express reship** (rule: order is `DELAYED` **and** loyalty tier is Gold or Platinum). Orders are synced from the OMS into a custom object `Retail_Order__c`.

## Architecture

```mermaid
sequenceDiagram
  participant C as Customer
  participant AG as Agent (Order Status subagent)
  participant V as Verify Customer (Flow)
  participant A as NW_GetOrderStatusAction (Apex)
  participant DB as Retail_Order__c / Contact
  C->>AG: "Where's SO-10045?"
  AG->>V: verify (email + order number)
  V-->>AG: verifiedContactId
  AG->>A: orderNumber=SO-10045, contactId=003…
  A->>DB: SOQL WITH USER_MODE
  DB-->>A: order + tier
  A-->>AG: status=DELAYED, promised=2026-11-18, reshipEligible=true, message
  AG-->>C: grounded reply + offer reship
```

## Technical explanation

- **Signature:** `public static List<Result> name(List<Request> requests)` — one result per request, same order.
- **Wrappers:** inner classes with `@InvocableVariable(label=… description=… required=…)`. Supported types include primitives, `Id`, `SObject` types and lists of these.
- **Security:** declare `with sharing`; query `WITH USER_MODE` (or `Security.stripInaccessible`); filter by the **verified** customer ID passed from a prior step — never trust a free-text customer identifier extracted by the LLM alone.
- **Governor limits:** an action can be invoked in bulk; queries and DML must be outside loops.
- **Errors:** catch exceptions; return `success=false` and a **customer-safe message**; log details for admins.
- **Output design:** return only what the agent needs — compact outputs reduce tokens and leakage risk.

## Step-by-step implementation

1. Create the custom object `Retail_Order__c` (fields: `Order_Number__c` (unique, external ID), `Status__c`, `Promised_Date__c`, `Contact__c`, `Total__c`).
2. Create the Apex class below (VS Code + Salesforce CLI, or Developer Console) and its test class.
3. Deploy to a sandbox/scratch org and run tests.
4. Agentforce Builder → *Order Status* subagent → **New action** → reference type **Apex** → choose *Get Order Status*.
5. Review the generated action **instructions** and input/output descriptions (pulled from your annotations); mark outputs like `message` as displayable.
6. Test in the conversation preview with *“Where is order SO-10045?”* — check the trace shows the action and correct inputs.

## Admin approach

Admins don't write the class but **own its configuration** in Agentforce Builder: action instructions, which subagent it belongs to, whether user confirmation is required, and the agent user's permission set (object/field access to `Retail_Order__c` and Contact). Admins should also add the action to **Testing Center** cases.

## Developer approach

```apex title="NW_GetOrderStatusAction.cls" label=executable
public with sharing class NW_GetOrderStatusAction {

    public class Request {
        @InvocableVariable(label='Order Number' description='Order number exactly as on the confirmation email, e.g. SO-10045' required=true)
        public String orderNumber;
        @InvocableVariable(label='Verified Contact Id' description='Id of the customer contact returned by the Verify Customer action' required=true)
        public Id contactId;
    }

    public class Result {
        @InvocableVariable(label='Found' description='True if the order exists for this customer')
        public Boolean found = false;
        @InvocableVariable(label='Status' description='Order status: PROCESSING, SHIPPED, DELAYED, DELIVERED, CANCELLED, RETURNED')
        public String status;
        @InvocableVariable(label='Promised Date' description='Originally promised delivery date')
        public Date promisedDate;
        @InvocableVariable(label='Express Reship Eligible' description='True if the customer may be offered a free express reship')
        public Boolean expressReshipEligible = false;
        @InvocableVariable(label='Message' description='Customer-safe summary the agent can use in its reply')
        public String message;
    }

    @InvocableMethod(
        label='Get Order Status'
        description='Returns status, promised delivery date and express-reship eligibility for ONE order of a verified customer. Use when the customer asks where their order is or why it is late.'
        category='Northwind Service')
    public static List<Result> getOrderStatus(List<Request> requests) {
        List<Result> results = new List<Result>();
        try {
            Set<String> orderNumbers = new Set<String>();
            for (Request r : requests) {
                orderNumbers.add(r.orderNumber?.trim().toUpperCase());
            }

            Map<String, Retail_Order__c> byNumber = new Map<String, Retail_Order__c>();
            for (Retail_Order__c o : [
                SELECT Order_Number__c, Status__c, Promised_Date__c, Contact__c, Contact__r.Loyalty_Tier__c
                FROM Retail_Order__c
                WHERE Order_Number__c IN :orderNumbers
                WITH USER_MODE
                LIMIT 2000
            ]) {
                byNumber.put(o.Order_Number__c, o);
            }

            for (Request r : requests) {
                Result res = new Result();
                Retail_Order__c o = byNumber.get(r.orderNumber?.trim().toUpperCase());
                // Only reveal orders that belong to the VERIFIED customer.
                if (o == null || o.Contact__c != r.contactId) {
                    res.message = 'I couldn\'t find that order on your account. Please check the order number.';
                } else {
                    res.found = true;
                    res.status = o.Status__c;
                    res.promisedDate = o.Promised_Date__c;
                    String tier = o.Contact__r.Loyalty_Tier__c;
                    res.expressReshipEligible = o.Status__c == 'DELAYED' && (tier == 'Gold' || tier == 'Platinum');
                    res.message = 'Order ' + o.Order_Number__c + ' is ' + o.Status__c.toLowerCase() + '.';
                }
                results.add(res);
            }
        } catch (Exception e) {
            NW_Log.error('NW_GetOrderStatusAction', e);   // your logging utility
            results.clear();
            for (Request r : requests) {
                Result res = new Result();
                res.message = 'Order lookup is temporarily unavailable. I can connect you with an agent.';
                results.add(res);
            }
        }
        return results;
    }
}
```

```apex title="NW_GetOrderStatusActionTest.cls" label=executable
@IsTest
private class NW_GetOrderStatusActionTest {
    @TestSetup
    static void setup() {
        Contact c = new Contact(LastName = 'Sharma', FirstName = 'Priya', Loyalty_Tier__c = 'Gold');
        insert c;
        List<Retail_Order__c> orders = new List<Retail_Order__c>();
        for (Integer i = 0; i < 200; i++) {
            orders.add(new Retail_Order__c(Order_Number__c = 'SO-' + (20000 + i), Status__c = 'DELAYED',
                Promised_Date__c = Date.today().addDays(-2), Contact__c = c.Id));
        }
        insert orders;
    }

    @IsTest
    static void delayedGoldOrderIsReshipEligible() {
        Contact c = [SELECT Id FROM Contact LIMIT 1];
        NW_GetOrderStatusAction.Request r = new NW_GetOrderStatusAction.Request();
        r.orderNumber = 'so-20000 '; r.contactId = c.Id;
        Test.startTest();
        List<NW_GetOrderStatusAction.Result> res = NW_GetOrderStatusAction.getOrderStatus(new List<NW_GetOrderStatusAction.Request>{ r });
        Test.stopTest();
        Assert.isTrue(res[0].found);
        Assert.areEqual('DELAYED', res[0].status);
        Assert.isTrue(res[0].expressReshipEligible);
    }

    @IsTest
    static void otherCustomersOrderIsNotRevealed() {
        Contact stranger = new Contact(LastName = 'Other');
        insert stranger;
        NW_GetOrderStatusAction.Request r = new NW_GetOrderStatusAction.Request();
        r.orderNumber = 'SO-20001'; r.contactId = stranger.Id;
        List<NW_GetOrderStatusAction.Result> res = NW_GetOrderStatusAction.getOrderStatus(new List<NW_GetOrderStatusAction.Request>{ r });
        Assert.isFalse(res[0].found);
        Assert.isNull(res[0].status);
    }

    @IsTest
    static void bulk200RequestsStayWithinLimits() {
        Contact c = [SELECT Id FROM Contact LIMIT 1];
        List<NW_GetOrderStatusAction.Request> reqs = new List<NW_GetOrderStatusAction.Request>();
        for (Integer i = 0; i < 200; i++) {
            NW_GetOrderStatusAction.Request r = new NW_GetOrderStatusAction.Request();
            r.orderNumber = 'SO-' + (20000 + i); r.contactId = c.Id;
            reqs.add(r);
        }
        Test.startTest();
        List<NW_GetOrderStatusAction.Result> res = NW_GetOrderStatusAction.getOrderStatus(reqs);
        Test.stopTest();
        Assert.areEqual(200, res.size());
        Assert.isTrue(Limits.getQueries() <= 2, 'Expected a single query for the bulk call');
    }
}
```

> **Labels:** *executable* = complete Salesforce code that compiles in an org that has the referenced custom object/fields (`Retail_Order__c`, `Contact.Loyalty_Tier__c`) and a logging class (`NW_Log`) — create those first or replace the log call. The academy's analyzer checks patterns; it does not compile Apex.

## Real-world example

A team shipped an action that queried inside a loop. It worked in the preview (one request) but hit the 100-SOQL limit when a batch test ran many conversations' worth of requests in one transaction. A 200-request bulk test in the test class would have caught it before activation.

## Common mistakes

- Returning a **single value** instead of `List<Result>` aligned with requests.
- Trusting an **LLM-extracted customer ID** instead of a verified one.
- Throwing exceptions to the agent.
- Returning **whole records** (token bloat + leakage).
- Forgetting the **agent user's permissions** — action works for admins, fails for the agent.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Action not listed in builder | Missing `@InvocableMethod` / class not deployed / API version | Check annotation & deployment |
| Agent never calls the action | Vague description; wrong subagent | Rewrite description; check subagent assignment |
| `Insufficient access` in trace | Agent user lacks object/field permission | Add to agent user's permission set (least privilege) |
| Wrong inputs passed | Ambiguous input descriptions | Add format examples to input descriptions |
| Too many SOQL queries | Query inside loop | Collect keys, single query, Map |

## Best practices

- Write descriptions as if for a **new colleague**: when to use, what it needs, what it returns.
- Pass **verified IDs** from earlier steps; enforce ownership in code.
- **Compute eligibility in code**, explain in language.
- One action = one job; compose with Agent Script/Flow.
- Test: happy path, not-found, no-access (`System.runAs`), bulk 200.

## Hands-on lab

**Lab 18.1 — Code review exercise (Developer Playground)**

Open **Developer Playground → Apex code review → “Order lookup action”**. Fix the buggy action until all checks pass (bulkification, sharing, user mode, invocable metadata, error handling).

**Lab 18.2 — In a real org (optional, not simulated)**

Deploy `NW_GetOrderStatusAction` and its test class to a Developer Edition or scratch org with the custom object, run tests, and register the action in Agentforce Builder.

**Expected result:** all three tests pass; the conversation preview shows *Get Order Status* called with `orderNumber=SO-…` and the reply offers a reship only for Gold/Platinum customers.

## Practical assessment

Complete the five-question assessment (70% to pass).

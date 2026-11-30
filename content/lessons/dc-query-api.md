---
slug: dc-query-api
title: "Querying Data 360 (Query API & Apex ConnectApi)"
module: m09
level: advanced
duration: 50
roles: [developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
statusNote: "Data 360 offers more than one query endpoint/version. Class, method and path names below are illustrative — confirm in the current Data 360 Query API and Apex ConnectApi references."
objectives:
  - Query DMOs and unified objects with SQL from external code
  - Query Data 360 from Apex for agent actions and grounding
  - Handle pagination, limits and permissions
  - Choose between querying, data graphs and insights
references:
  - { title: "Data 360 Integrations guide", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [dmo, unified-individual, calculated-insight, invocable-apex]
checkpoints:
  - id: cp-query-design
    after: developer
    question: "An agent action needs Priya's LTV and her 3 most recent orders from Data 360 at conversation time. Describe how you'd query it from Apex and what you'd do to keep it fast, safe and small."
    passScore: 70
    rubric:
      concepts:
        - { label: "Apex ConnectApi Data 360 query (SQL)", keywords: ["connectapi", "query"] }
        - { label: "Filter by the verified unified/contact id; LIMIT 3; select only needed fields", keywords: ["limit", "where", "filter", "only needed", "verified"] }
        - { label: "Use precomputed insight for LTV rather than aggregating live", keywords: ["insight", "precomputed", "calculated"] }
        - { label: "Error handling + compact output to the agent", keywords: ["try", "catch", "error", "compact", "small", "summary"] }
      misconceptions: []
    ideal: "Resolve the verified contact to her unified individual ID (via the unified link object), then run a SQL query through the Apex ConnectApi Data 360 query method selecting only the order number, date and status with WHERE on that ID, ORDER BY date DESC LIMIT 3. Read LTV from the precomputed Customer_LTV calculated insight rather than summing orders live. Wrap the call in try/catch, return a compact text/structured summary to the agent, and never let the LLM supply the ID used in the WHERE clause."
quiz:
  - q: "Which object layer do you normally query for application use?"
    options: ["DMOs / unified objects", "Raw DLOs only", "Setup audit trail", "Report types"]
    answer: 0
    explanation: "Harmonized and unified objects give a consistent model."
  - q: "Why read LTV from a calculated insight in an agent action?"
    options: ["Precomputed, consistent and fast", "Insights are free", "SQL can't sum", "Agents can't read DMOs"]
    answer: 0
    explanation: "Avoid heavy live aggregation in conversational paths."
  - q: "Best protection against the LLM requesting another customer's data in a query action?"
    options: ["Use a verified ID from a prior step in the WHERE clause", "Ask nicely in instructions", "Higher LIMIT", "No filter"]
    answer: 0
    explanation: "Deterministic filtering by verified identity."
interview:
  - level: advanced
    q: "Query API vs data graphs vs insights — when do you use each?"
    a: "Insights for reusable metrics computed on a schedule; data graphs for fast, pre-joined profile lookups in real-time/AI use cases; ad-hoc or flexible reads via SQL Query API (external) or ConnectApi (Apex). In conversational paths prefer precomputed structures and narrow queries."
---

## Concept introduction

Data 360 data can be read with **SQL** over DMOs, unified objects and insights: from external systems through the **Query API**, and from Apex through **ConnectApi** Data 360 query methods. For low-latency profile lookups, **data graphs** and precomputed **insights** are often better than ad-hoc queries.

## Business scenario

Northwind's *Product Advice* action needs Priya's tier, LTV and recent orders during the conversation; the BI team needs nightly exports.

## Architecture

```mermaid
flowchart LR
  AG[Agent action (Apex)] -->|ConnectApi SQL, verified id| D360[(DMOs · Unified · Insights)]
  EXT[External BI job] -->|Query API + token| D360
  D360 --> DG[Data graph: profile + orders] --> AG
```

## Technical explanation

- **SQL dialect:** ANSI-style over object API names (`__dlm` for DMOs); validate in Data Explorer/query tools.
- **Pagination & limits:** large results are paged; design for row limits and timeouts.
- **Permissions:** queries respect Data 360 permissions and data spaces.
- **Latency:** keep conversation-time queries narrow; push heavy work to insights.

## Step-by-step implementation

1. Confirm object/field API names in Data Explorer.
2. Prototype SQL (start in the SQL Lab with simulated data).
3. External: token + Query API call, handle paging.
4. Apex: wrap the ConnectApi query in a service class; return compact results.
5. Add tests (mock the service layer) and error handling.

## Admin approach

Admins ensure the insight (LTV) exists and refreshes, grant query permissions to the right users, and provide object names from Data Explorer.

## Developer approach

```apex title="NW_Data360Service.cls (illustrative — verify ConnectApi class/method names for your API version)" label=illustrative
public with sharing class NW_Data360Service {
    public static List<Map<String, Object>> recentOrders(String unifiedId) {
        ConnectApi.CdpQueryInput input = new ConnectApi.CdpQueryInput();
        input.sql = 'SELECT ssot__Id__c, ssot__OrderStartDate__c, ssot__SalesOrderStatusId__c '
                  + 'FROM ssot__SalesOrder__dlm WHERE ssot__SoldToCustomerId__c = \'' + String.escapeSingleQuotes(unifiedId) + '\' '
                  + 'ORDER BY ssot__OrderStartDate__c DESC LIMIT 3';
        ConnectApi.CdpQueryOutputV2 out = ConnectApi.CdpQuery.queryAnsiSqlV2(input);
        List<Map<String, Object>> rows = new List<Map<String, Object>>();
        for (ConnectApi.CdpQueryV2Row r : out.data) {
            rows.add(new Map<String, Object>{ 'order' => r.rowData[0], 'date' => r.rowData[1], 'status' => r.rowData[2] });
        }
        return rows;
    }
}
```

Note `String.escapeSingleQuotes` — the ID must come from a verified step, and is still escaped.

## Real-world example

An action aggregated two years of orders live on every message, adding seconds of latency. Switching to an LTV insight plus a `LIMIT 3` recent-orders query made responses feel instant.

## Common mistakes

- Live aggregation in conversations.
- Unescaped string concatenation in SQL.
- Querying DLOs instead of DMOs.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Object not found | Use the API name from Data Explorer (`__dlm`) |
| Empty result | Check unified vs source ID and data space |
| Slow | Narrow columns, add filters/LIMIT, use insights |

## Best practices

- Precompute; query narrowly.
- Escape inputs; use verified IDs.
- Wrap in a service class you can mock.

## Hands-on lab

**Lab 9.2 (runnable).** In the SQL Lab, write the simulated equivalent: Priya's (UI-001) 3 most recent orders.

**Expected result:** SO-10045 (2026-11-12, DELAYED), SO-10023, SO-10001.

## Practical assessment

Complete the assessment below (70% to pass).

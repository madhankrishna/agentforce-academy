## Goal
Turn five fragmented sources into one trusted profile per customer, with insights and audiences ready for marketing and for the agent.

## Architecture

```mermaid
flowchart LR
  WEB[(web_customers.csv<br/>S3)] -->|Profile| S1[Stream: Web_Customer]
  OMS[(OMS)] -->|Ingestion API · Engagement| S2[Stream: OMS_Order]
  CRM[(Service Cloud)] -->|CRM connector · Profile| S3[Stream: CRM_Contact]
  MKT[(Marketing)] -->|Engagement| S4[Stream: Email_Engagement]
  APP[(Mobile app)] -->|Engagement| S5[Stream: App_Event]
  S1 & S3 --> IND[Individual + Contact Points]
  S2 --> SO[Sales Order] --> IND
  S4 --> EE[Email Engagement]
  S5 --> PB[Product Browse Engagement]
  S5 -->|loyalty_no| PI[Party Identification]
  IND & PI --> IR{Identity resolution} --> UI[Unified Individual]
  UI --> CI[Insights: LTV · Frequency · Engagement]
  CI --> SEG[Segments] --> ACT[Activations]
```

## Admin approach
1. **Streams** — create five streams (Admin Playground → *Configure Northwind data streams* gives you the expected category/key/DMO for each).
2. **Formula fields** — add `LOWER(TRIM(email))` and an E.164-normalized phone on each stream that carries contact points.
3. **Mapping** — map every email/phone to Contact Point Email/Phone with the stream's Individual as party; map `loyalty_no` to Party Identification (type *Loyalty*).
4. **Identity resolution** — rules: R1 normalized email; R2 normalized phone **AND** fuzzy first name **AND** exact last name; R3 loyalty number. Reconciliation: email/phone *Last updated*; loyalty tier *Source priority* (CRM first).
5. **Insights** — create *Customer_LTV*, *Orders_365*, *Engagement_30d* (SQL from the SQL Lab).
6. **Segments** — *VIP* (`ltv ≥ 500`), *Open delayed order* (Sales Order status = DELAYED), *High intent, no purchase 60d*.
7. **Activation** — VIP → Marketing (journey), *Open delayed order* → suppression list, *High intent* → advertising audience.
8. **Monitoring** — add a weekly review of stream refresh history, consolidation rate and contact-point fill rates.

## Developer approach
- Build the OMS Ingestion API schema (see lesson *Data Streams, DLOs, DMOs and mapping*) and validate payloads in the **JSON validator**.
- Implement the OMS publisher with idempotent upserts on `order_id`, retry on 429/5xx with exponential backoff, dead-letter on 4xx.
- Write and test insight SQL in the **SQL Lab**; then port to Data 360 object names.

## Sample payload (OMS → Ingestion API, streaming)

```json title="Order_Event — valid example" label=illustrative
{ "data": [ {
  "order_id": "SO-10045", "oms_customer_id": "550193",
  "email": "priya.sharma@example.com", "phone": "+919845012345",
  "status": "DELAYED", "total_amount": 189.0,
  "order_date": "2026-11-12T09:15:00Z"
} ] }
```

## Test scenarios & expected results
| # | Scenario | Expected |
|---|---|---|
| 1 | Run identity resolution on samples | Priya → 1 unified profile linked to 5 sources |
| 2 | Rahul & Anita Mehta share a phone | 2 unified profiles (names differ) |
| 3 | Daniel's email differs in case across sources | 1 profile (normalized email) |
| 4 | Customer_LTV for UI-001 | 401.00 from 3 orders |
| 5 | VIP segment | Includes Daniel (964.00) and Emma (541.00); excludes Priya (401.00) |
| 6 | OMS sends status change for SO-10045 | Sales Order updated (upsert on order_id), no duplicate |

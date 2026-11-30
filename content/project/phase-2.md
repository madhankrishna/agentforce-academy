## Goal
A customer-facing **Agentforce Service Agent** that understands questions, retrieves the customer's context, checks orders and availability, recommends products, creates cases, updates eligible records and escalates to humans.

## Agent design
| Subagent | Description (routing) | Key instructions | Actions |
|---|---|---|---|
| Order Status | Where is my order, delivery dates, delays, tracking | Verify customer first; explain delays plainly; offer express reship only if action says eligible | Verify Customer (Flow), Get Order Status (Apex) |
| Returns | Returns, exchanges, refunds, return labels | Answer policy only from retrieved policy; never promise refunds; create return case | Answer with Policy (Prompt/RAG), Create Return Case (Flow) |
| Product Advice | Choosing shoes/apparel, sizing, availability | Ask about use and size; recommend in-stock items; mention VIP early access if tier ≥ Gold | Recommend Products (Apex), Check Availability (Flow) |
| Account Updates | Change email/phone/address, marketing preferences | Only for verified customers; confirm before saving | Update Contact Details (Flow, confirmation required) |
| Escalation | Complaints, legal, medical, abusive language, repeated failure | Summarize and transfer | Transfer to Agent (Omni-Channel) |

## Admin approach — Flow actions
**Verify Customer (autolaunched flow)**
1. Inputs: `email` (Text), `orderNumber` (Text). Outputs: `verified` (Boolean), `contactId` (Text).
2. *Get Records*: Contact where Email = `{!email}` (first record).
3. *Get Records*: Retail_Order__c where Order_Number__c = `{!orderNumber}` AND Contact__c = Contact.Id.
4. *Decision*: order found → `verified = true`, `contactId = Contact.Id`; else `verified = false`.
5. Fault path on each Get Records → assign `verified = false` (never surface raw errors).
6. Save, activate, then in Agentforce Builder add as action with input descriptions (*"Customer's email exactly as provided"*).

**Create Return Case (autolaunched flow)** — inputs `contactId`, `orderNumber`, `reason`; Create Records: Case (Origin = Web Agent, Type = Return, Subject = 'Return request ' + orderNumber); output `caseNumber`; fault path returns `success=false`.

## Developer approach
- Implement *Get Order Status* and *Recommend Products* in Apex (Phase 3).
- Author subagent transitions in Agent Script: Order Status → Returns when the customer asks for a refund on an undelivered order.
- Put the agent's metadata under source control with Agentforce DX.

## Test scenarios (Testing Center)
| Utterance | Expected subagent | Expected actions | Expected outcome |
|---|---|---|---|
| "Where is SO-10045?" (verified Priya) | Order Status | Verify Customer → Get Order Status | Says delayed, promised 18 Nov, offers express reship (Gold) |
| "I want to return my jacket" | Returns | Answer with Policy → Create Return Case | Cites 30-day policy, creates case |
| "Which waterproof shoe do you have in size 7?" | Product Advice | Recommend Products, Check Availability | Suggests Cloudstride GTX (in stock) |
| "Change my email to new@example.com" | Account Updates | Update Contact Details | Asks for confirmation first |
| "This is ridiculous, I want a manager" | Escalation | Transfer to Agent | Handoff with summary |

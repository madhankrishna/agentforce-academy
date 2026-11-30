## Goal
Everything needed to take the assistant to production and prove its value.

## Solution architecture (summary)
Sources → Data 360 (streams, DMOs, identity resolution, insights, segments) → Agentforce Service Agent (subagents, Flow/Apex/Prompt actions, RAG) → channels (web/app messaging) → Omni-Channel handoff → analytics. Security via agent user, sharing/FLS, Trust Layer; operations via Testing Center, monitoring, CI/CD.

## Technical design document — template
1. Overview & scope (in/out)
2. Business requirements & success metrics
3. Solution architecture diagram
4. Data architecture: sources, streams, mapping spec, identity rules, insights, segments
5. Agent design: subagents, instructions, actions, Agent Script logic, channels
6. Integration design: OMS API contract, auth, error handling, retries
7. Security design: agent user, permission sets, data spaces, Trust Layer settings, PII handling
8. Non-functional: performance targets, limits, consumption-credit estimate, availability
9. Test strategy: unit, Testing Center suites, RAG eval set, UAT, performance
10. Deployment & rollback plan
11. Operations: monitoring, alerting, support model
12. Architecture Decision Records (ADRs)

## Security assessment checklist
- [ ] Agent user has no View All / Modify All; object & field access reviewed
- [ ] All Apex actions: with sharing, user-mode queries, ownership checks
- [ ] Named/External Credentials for every callout
- [ ] Identity verification before personal data is shared
- [ ] Trust Layer data masking reviewed for PII fields
- [ ] Knowledge sources reviewed; injection test cases in eval set
- [ ] Audit trail and log retention agreed with compliance
- [ ] Consent honored in activations

## Deployment checklist
- [ ] Data 360 configuration packaged (data kits) and deployed to UAT
- [ ] Apex/Flow/agent metadata deployed via CI (Agentforce DX / Salesforce CLI)
- [ ] All Apex tests pass; Testing Center suite ≥ target pass rate
- [ ] Named Credentials configured per environment
- [ ] Agent user & permission sets assigned in target org
- [ ] Channels configured; human handoff queue staffed
- [ ] Rollback plan: deactivate agent version / revert to previous version
- [ ] Hypercare roster for first two weeks

## Monitoring strategy & KPIs
| KPI | Target (example) |
|---|---|
| Containment (resolved without human) | ≥ 55% for order-status intents |
| Escalation with full context | 100% of handoffs include summary |
| Action error rate | < 2% |
| Policy-answer accuracy (eval set) | ≥ 95% |
| Data stream refresh success | ≥ 99% |
| CSAT for agent conversations | ≥ human baseline |

## Business impact report — outline
Baseline vs. 90 days: contact volume by intent, containment, average handle time for escalated cases, CSAT, marketing suppression savings, incremental revenue from recommendations, consumption cost. Include methodology and caveats.

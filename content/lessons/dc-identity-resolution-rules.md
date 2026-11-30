---
slug: dc-identity-resolution-rules
title: "Identity resolution: match rules, reconciliation rules & unified profiles"
module: m05
level: intermediate
duration: 55
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
objectives:
  - Explain how an identity resolution ruleset produces Unified Individuals
  - Design match rules using exact, normalized and fuzzy criteria
  - Choose reconciliation rules (last updated, most frequent, source priority) per attribute
  - Validate results with consolidation rate and unified link objects
references:
  - { title: "Trailhead: Unlock Your Data with Data 360 (identity resolution section)", url: "https://trailhead.salesforce.com/content/learn/modules/unlock-your-data-with-data-cloud-trailmix", kind: trailhead }
  - { title: "Trailhead: Data 360 Consultant cert-prep", url: "https://trailhead.salesforce.com/content/learn/modules/cert-prep-data-cloud-consultant", kind: trailhead }
related: [identity-resolution, unified-individual, match-rule, reconciliation-rule]
checkpoints:
  - id: cp-match-rule
    after: technical
    question: "Design match rules for Northwind so Priya's web, OMS, CRM and marketing records unify — but two different people sharing a household phone number do NOT. Explain your rules and why."
    passScore: 70
    rubric:
      concepts:
        - { label: "Email (normalized/exact) as a strong standalone criterion", keywords: ["email"] }
        - { label: "Phone combined with name (not phone alone)", keywords: ["phone and name", "phone + name", "phone with name", "phone and first name", "name and phone", "phone plus name", "phone and last name", "and fuzzy first name", "combined with name", "with name", "name criteria", "plus name"] }
        - { label: "Rules are OR'ed; criteria within a rule are AND'ed", keywords: ["or'ed", "and'ed", "ored", "anded", "within a rule", "any rule", "any of the rules", "all criteria", "separate rules", "each rule"] }
        - { label: "Loyalty/party identifier as a deterministic match", keywords: ["loyalty", "party identification", "party identifier", "customer id"] }
        - { label: "Avoid over-merging households (shared contact points)", keywords: ["household", "over-merge", "over merge", "shared phone", "false positive", "overmerge"] }
      misconceptions:
        - { patterns: ["phone alone", "match on phone only", "only phone"], explanation: "Phone alone over-merges households and shared business lines — combine it with name.", critical: false }
        - { patterns: ["fuzzy email"], explanation: "Email matching is exact (after normalization), not fuzzy." }
    ideal: "Rule 1: Exact normalized email (lower-cased, trimmed) — a strong personal identifier, so it can stand alone. Rule 2: Exact normalized phone AND fuzzy first name AND exact last name — phone alone would merge household members sharing a landline, so it must be combined with name. Rule 3: Party identifier (loyalty number) exact — deterministic. Criteria inside a rule are AND'ed; separate rules are OR'ed, so a record matches if any rule matches. Validate with the consolidation rate and inspect unified link objects for a sample of households to confirm no over-merging."
  - id: cp-reconciliation
    after: implementation
    question: "Priya's email differs between the web store (updated last week) and CRM (updated 2 years ago). Her loyalty tier exists only in the loyalty system. Which reconciliation rules would you configure for email and for loyalty tier, and why?"
    passScore: 65
    rubric:
      concepts:
        - { label: "Last updated (most recent) for contact details like email", keywords: ["last updated", "most recent", "recency", "latest"] }
        - { label: "Source priority for authoritative attributes (e.g. loyalty system)", keywords: ["source priority", "source sequence", "priority", "authoritative", "system of record", "trusted source"] }
        - { label: "Reconciliation decides which value wins on the unified profile (doesn't change sources)", keywords: ["which value", "wins", "unified profile", "unified individual", "doesn't change", "does not change", "survivorship"] }
      misconceptions:
        - { patterns: ["reconciliation decides which records match", "reconciliation rules match"], explanation: "Matching is done by match rules. Reconciliation only chooses attribute values for the unified record.", critical: true }
    ideal: "Use Last Updated for email so the unified profile shows the address Priya changed most recently on the web store. Use Source Priority for loyalty tier, ranking the loyalty system first because it is the authoritative system of record for that attribute. Reconciliation rules only decide which value appears on the Unified Individual; they don't change the source records and they don't decide which records match — match rules do that."
quiz:
  - q: "Within one match rule, how are multiple criteria combined?"
    options: ["OR", "AND", "Weighted average", "Only the first is used"]
    answer: 1
    explanation: "All criteria in a rule must match (AND). Multiple rules are evaluated independently (OR)."
  - q: "Which statement about reconciliation rules is correct?"
    options: ["They decide which records are the same person", "They decide which attribute value wins on the unified record", "They delete duplicate source records", "They only apply to Engagement data"]
    answer: 1
    explanation: "Reconciliation = survivorship of attribute values on unified objects."
  - q: "Where do you look to see which source records were merged into a Unified Individual?"
    options: ["Unified link objects", "Calculated insights", "Activation history", "Data stream refresh history"]
    answer: 0
    explanation: "Unified link objects map each source record to its unified record."
  - q: "A consolidation rate of 2% for 1M records from four overlapping sources most likely indicates…"
    options: ["Excellent data quality", "Match rules too strict or identifiers not mapped to contact point DMOs", "Over-merging", "The ruleset is working as intended"]
    answer: 1
    explanation: "With overlapping sources you'd expect substantial consolidation. Very low rates usually mean identifiers aren't normalized/mapped or rules are too strict."
  - q: "Which match method is appropriate for first names like 'Priya' vs 'Pria'?"
    options: ["Exact", "Fuzzy", "Exact normalized", "Source priority"]
    answer: 1
    explanation: "Fuzzy matching handles minor spelling variations in names. Contact points (email/phone) use exact or exact-normalized matching."
interview:
  - level: intermediate
    q: "Explain match rules vs reconciliation rules with an example."
    a: "Match rules decide *whether* records belong to the same person — e.g. 'exact normalized email' OR 'normalized phone AND fuzzy first name AND exact last name'. Reconciliation rules decide *which attribute value* appears on the unified profile when sources disagree — e.g. email = Last Updated, loyalty tier = Source Priority with the loyalty system first. Neither modifies the source records."
  - level: advanced
    q: "Marketing complains that two spouses were merged into one profile. How do you investigate and fix it?"
    a: "Find the Unified Individual, inspect its unified link objects to see which source records merged and which rule matched them. Typically a shared contact point (household email/phone) matched alone. Tighten the rule (add name criteria), consider removing shared/role addresses from matching (e.g. info@ emails) via data prep, re-run the ruleset, and add a regression check: sample known households after each change. Communicate that consolidation rate may drop — that's expected."
  - level: architect
    q: "When would you run more than one identity resolution ruleset?"
    a: "When different use cases need different unification strictness — e.g. a strict ruleset for service and compliance (deterministic identifiers only) and a looser one for marketing reach. Rulesets live in a data space; use separate data spaces when brands/regions must be isolated. Consider credit consumption and downstream complexity before adding rulesets."
---

## Concept introduction

**Identity resolution** turns many source records for the same real person into one **Unified Individual**. It is configured as a **ruleset** made of:

- **Match rules** — *which records are the same person?*
- **Reconciliation rules** — *when the matched records disagree, which value goes on the unified profile?*

The output lives in **unified objects** (e.g. Unified Individual, Unified Contact Point Email) plus **unified link objects** that record which source records were linked. Your source DMOs are never modified.

## Business scenario

After Module 2, Northwind's `Individual` DMO contains **five** records for Priya:

| Source | First | Last | Email | Phone | Loyalty # |
|---|---|---|---|---|---|
| Web | Priya | Sharma | priya.sharma@example.com | — | — |
| OMS | Priya | Sharma | priya.sharma@example.com | +91 98450 12345 | — |
| CRM | Priya | Sharma | Priya.Sharma@Example.com | 098450 12345 | — |
| Marketing | Pria | Sharma | priya.sharma@example.com | — | — |
| Mobile app | Priya | S. | — | +919845012345 | NW-77810 |

The service agent must see **one** Priya. But Rahul and Anita Mehta, who share a home phone, must stay **two** people.

## Architecture

```mermaid
flowchart LR
  subgraph Sources[Source Individuals + contact points]
    W[Web] ; O[OMS] ; C[CRM] ; M[Marketing] ; A[App]
  end
  W & O & C & M & A --> MR{Match rules<br/>R1 email · R2 phone+name · R3 loyalty}
  MR --> UI[Unified Individual: Priya Sharma]
  RR[Reconciliation rules<br/>email: last updated · tier: source priority] --> UI
  UI --- ULO[(Unified link objects<br/>5 source records → 1 unified)]
```

## Technical explanation

### Match rules
- A ruleset contains one or more **match rules**. A record pair matches if **any** rule matches (OR).
- Each rule contains one or more **criteria** that must **all** match (AND).
- Criteria methods: **Exact**, **Exact normalized** (normalizes formatting — e.g. case, whitespace, phone formats) and **Fuzzy** (tolerates spelling variation, used for names).
- Criteria reference fields on Individual and on **contact point** DMOs (email, phone, address) and **party identification** (e.g. loyalty number). This is why mapping identifiers to standard contact point DMOs (Module 2) is critical.

### Reconciliation rules
Applied per unified attribute:

| Rule | Picks | Good for |
|---|---|---|
| **Last updated** | Most recently updated value | Email, phone, address |
| **Most frequent** | Value appearing most often | Noisy sources, names |
| **Source priority** | Value from the highest-ranked source | Attributes with a clear system of record |

### Measuring
- **Consolidation rate** = how much the source record count was reduced by unification. Very low → rules too strict or identifiers not mapped; very high → risk of over-merging.
- **Unified link objects** let you trace every unified record back to its sources.

### Runtime
Rulesets run on a schedule (and can be run on demand after changes). Unification consumes credits — avoid unnecessary re-runs.

## Step-by-step implementation

1. Data 360 app → **Identity Resolutions** → **New** → choose the data space and the primary object (**Individual**).
2. **Match rules** → add:
   - *R1 Email:* Contact Point Email · Email Address · **Exact normalized**.
   - *R2 Phone + name:* Contact Point Phone · Formatted E164 Phone Number · **Exact normalized** **AND** First Name · **Fuzzy** **AND** Last Name · **Exact**.
   - *R3 Loyalty:* Party Identification · Identification Number · **Exact** (with identification type = Loyalty).
3. **Reconciliation rules** → Email: **Last updated**; Phone: **Last updated**; First/Last Name: **Most frequent**; Loyalty tier: **Source priority** (Loyalty → CRM → Web).
4. **Save & run**. Wait for completion.
5. Validate: open the ruleset summary → note **consolidation rate**; open **Data Explorer** → *Unified Individual* → search `Sharma` → confirm one Priya with 5 linked sources; search `Mehta` → confirm two people.

## Admin approach

All steps above are declarative. Keep a **validation workbook**: 20 known customers (including tricky households and typos) with the expected unified outcome. Re-check them after every ruleset change.

## Developer approach

Developers verify unification with SQL against unified and link objects (names vary by org — confirm in Data Explorer):

```sql title="Which sources were merged into each unified profile? (illustrative)" label=illustrative
SELECT lnk.UnifiedRecordId__c          AS unified_id,
       COUNT(*)                        AS source_records,
       COUNT(DISTINCT lnk.DataSourceId__c) AS distinct_sources
FROM   UnifiedLinkssotIndividual__dlm lnk
GROUP  BY lnk.UnifiedRecordId__c
HAVING COUNT(*) > 8           -- suspiciously large clusters = possible over-merge
ORDER  BY source_records DESC
```

Try the runnable equivalent in the **Developer Playground → SQL Lab** (“Find suspicious clusters”).

## Real-world example

A telco used *phone-only* matching. Business accounts sharing a switchboard number collapsed into “super-profiles” with hundreds of links. Adding name criteria to the phone rule and excluding known switchboard numbers via a data-prep formula field fixed it; consolidation fell from 63% to 38% — and segment accuracy improved.

## Common mistakes

- **Phone-only or address-only rules** → household/business over-merging.
- **Identifiers on custom fields** instead of contact point DMOs → nothing matches.
- **No normalization** (`+91 98450 12345` vs `09845012345`).
- **Confusing match and reconciliation** rules.
- **Generic emails** (`info@`, `noreply@`) used for matching.

## Troubleshooting

| Symptom | Investigation | Fix |
|---|---|---|
| Priya appears twice | Check each record's contact points in Data Explorer | Normalize/mapping fix; add rule |
| Two people merged | Inspect unified link objects for that profile | Tighten rule with name criteria; exclude shared contact points |
| Unified email is outdated | Check reconciliation rule on email | Use Last updated (and confirm source last-modified dates are mapped) |
| Consolidation rate near 0% | Contact points not mapped / ruleset not run | Map to contact point DMOs; run ruleset |

## Best practices

- Start **strict**, measure, then loosen deliberately.
- Combine weak identifiers (phone, address) with **name**.
- Normalize at ingestion (formula fields) — don't rely only on normalized matching.
- Keep a **known-answer test set** and re-run it after changes.
- Document every rule with its business reason.

## Hands-on lab

**Lab 5.1 — Configure identity resolution (Admin Playground simulation)**

Open **Admin Playground → Identity resolution ruleset designer**. Build rules for the Northwind sample data. The simulator applies your rules to 15 sample source records (including Priya, the Mehta household and two different John Smiths) and shows the resulting unified profiles and consolidation rate.

**Expected result:** 1 unified Priya (5 sources), 2 separate Mehtas, 2 separate John Smiths — 15 source records → 7 profiles (consolidation ≈ 53%).

## Practical assessment

Complete the five-question assessment (70% to pass).

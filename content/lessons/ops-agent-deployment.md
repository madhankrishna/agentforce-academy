---
slug: ops-agent-deployment
title: "Deploying agents & Data 360 metadata (Agentforce DX, data kits)"
module: m24
level: expert
duration: 55
roles: [developer, architect, admin]
verifiedOn: "2026-11-20"
featureStatus: Mixed
statusNote: "Agentforce DX commands, agent metadata types and Data 360 packaging (data kits) evolve each release. Treat command names as illustrative and confirm with `sf agent --help` and current Salesforce docs."
objectives:
  - Map an agent's components to deployable metadata
  - Use Salesforce CLI / Agentforce DX to retrieve, deploy, test and preview agents
  - Package Data 360 configuration for movement between orgs
  - Build a CI/CD pipeline with quality gates
references:
  - { title: "Get Started with Agent Script (Agentforce DX authoring)", url: "https://developer.salesforce.com/docs/einstein/genai/guide/agent-script.html", kind: official }
  - { title: "Data 360 Integrations guide", url: "https://developer.salesforce.com/docs/data/data-cloud-int", kind: official }
related: [agent, agent-script, agent-action, data-360]
checkpoints:
  - id: cp-pipeline
    after: technical
    question: "Design Northwind's release pipeline for an agent change that also adds a new Apex action and a new Data 360 calculated insight. List the stages and quality gates in order."
    passScore: 70
    rubric:
      concepts:
        - { label: "Source control + pull request review", keywords: ["git", "pull request", "source control", "review"] }
        - { label: "Deploy Apex with tests to a test org/sandbox", keywords: ["apex test", "run tests", "sandbox", "scratch org", "deploy"] }
        - { label: "Data 360 metadata packaged/deployed first (data kit / dependencies order)", keywords: ["data kit", "data 360", "insight", "dependenc", "order"] }
        - { label: "Agent tests (Testing Center / sf agent test) as a gate", keywords: ["agent test", "testing center", "sf agent"] }
        - { label: "Production activation + rollback", keywords: ["activate", "rollback", "previous version", "production"] }
      misconceptions: []
    ideal: "1) Branch + pull request with peer review (agent script/metadata diffs, Apex). 2) CI: static checks, content checks. 3) Deploy to a test org in dependency order: Data 360 configuration (calculated insight via data kit/packaging), then Apex classes with tests (must pass), then agent metadata/Agent Script. 4) Run agent tests (Testing Center / sf agent test) against the suite — gate on pass threshold. 5) UAT sign-off. 6) Production deployment in the same order, activate the new agent version, monitor; rollback = reactivate previous version and revert the deployment."
quiz:
  - q: "Why deploy in dependency order?"
    options: ["Agent actions reference Apex/flows/prompts and data that must exist first", "Alphabetical requirement", "To save credits", "It doesn't matter"]
    answer: 0
    explanation: "Missing dependencies fail deployments or break actions."
  - q: "Which is a good automated quality gate for agents?"
    options: ["Agent test suite pass rate threshold", "Number of instructions", "Builder theme", "Agent name length"]
    answer: 0
    explanation: "Tests gate releases."
  - q: "How is Data 360 configuration typically moved between orgs?"
    options: ["Packaged (e.g. data kits) and deployed with dependencies", "Re-typed manually only", "Exported as PDF", "It can't be"]
    answer: 0
    explanation: "Packaging Data 360 metadata reduces manual rework — confirm what your edition supports."
interview:
  - level: architect
    q: "What makes agent CI/CD different from classic Salesforce CI/CD?"
    a: "Behavior isn't fully determined by code: instructions and descriptions change outcomes, so tests are behavioral (utterance → subagent/action/outcome) with pass thresholds rather than strict assertions; you version prompts and scripts; and Data 360 dependencies (insights, indexes, retrievers) must be in place and populated before tests are meaningful."
---

## Concept introduction

An agent is metadata: the agent/planner definition, subagents (historically *topics* — e.g. GenAiPlugin), actions (e.g. GenAiFunction), Agent Script authoring bundles, plus dependencies — Flows, Apex, prompt templates, permission sets, and Data 360 configuration. **Agentforce DX** (Salesforce CLI `sf agent …` commands and VS Code tooling) lets you retrieve, deploy, test and preview agents from source control. Data 360 configuration can be packaged (e.g. **data kits**) for movement between orgs.

## Business scenario

Northwind ships agent changes weekly. A manual change in production last month broke the Returns subagent and nobody knew what changed.

## Architecture

```mermaid
flowchart LR
  DEV[Developer / admin change] --> GIT[Git branch + PR]
  GIT --> CI[CI: lint · content checks · Apex tests]
  CI --> TEST[Test org: deploy Data 360 → Apex/Flow → agent]
  TEST --> AT[Agent test suite gate]
  AT --> UAT[UAT sign-off]
  UAT --> PROD[Production deploy + activate version]
  PROD --> MON[Monitor / rollback]
```

## Technical explanation

| Component | Deploy with |
|---|---|
| Apex, Flows, permission sets, prompt templates | Metadata API / `sf project deploy start` |
| Agent definitions & Agent Script | Agentforce DX (`sf agent …`, metadata) |
| Data 360 configuration | Packaging/data kits (check edition support), then activation/refresh in target |
| Credentials | Configure per environment (secrets never in source) |

Agent tests can be run from the CLI and wired into CI.

## Step-by-step implementation

1. Retrieve the current agent into a Salesforce DX project; commit as baseline.
2. Make changes in a sandbox/scratch org; retrieve; open a pull request.
3. CI: `npm run content:check`-style static checks, Apex tests, agent tests.
4. Deploy in order to a test org; run the agent test suite; review traces for failures.
5. UAT; then production deployment in the same order.
6. Activate the new version; keep the previous for rollback.

## Admin approach

Admins make changes in sandboxes (never directly in production), maintain Testing Center suites, and approve releases.

## Developer approach

```bash title="Pipeline sketch (illustrative — confirm commands with sf agent --help)" label=illustrative
sf project retrieve start --metadata "GenAiPlannerBundle:Northwind_Retail_Assistant" --target-org sandbox
sf project deploy start --source-dir force-app --test-level RunLocalTests --target-org ci
sf agent test run --api-name Northwind_Regression --target-org ci --wait 10 --result-format junit
sf agent preview --api-name Northwind_Retail_Assistant --target-org ci    # interactive smoke test
```

## Real-world example

After moving agent metadata into Git, Northwind's broken-Returns incident would have been a one-command revert with a clear diff showing the changed description.

## Common mistakes

- Editing agents directly in production.
- Deploying the agent before its actions/dependencies.
- Expecting Data 360 data to appear by deploying metadata (data must be ingested/refreshed).

## Troubleshooting

| Symptom | Fix |
|---|---|
| Deploy fails: missing reference | Deploy dependencies first |
| Agent tests fail only in CI org | Check data, permissions, credentials in that org |
| Insights empty in target | Run ingestion/identity/insight refresh |

## Best practices

- Everything in source control; sandboxes for change.
- Dependency-ordered, automated deployments.
- Behavioral test gates with thresholds.
- Versioned activation and rehearsed rollback.

## Hands-on lab

**Lab 24.2 (design).** Write Northwind's pipeline as a YAML outline (stages, commands, gates).

**Expected result:** stages in dependency order with Apex tests and agent tests as blocking gates and a rollback step.

## Practical assessment

Complete the assessment below (70% to pass).

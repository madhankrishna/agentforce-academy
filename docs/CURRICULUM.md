# Curriculum & topic hierarchy

Generated from `content/curriculum.yaml`. Terminology verified 2026-11-20. All 61 lessons are full interactive lessons (✅).

## Part A: Data 360 (formerly Data Cloud)

### Module 1: Data 360 Fundamentals _(beginner)_
What Data 360 is, why customer data fragments, how it differs from CRM, and how to get an org ready.

- ✅ **What is Data 360? Fragmentation, Customer 360 and the unified profile** (beginner) — `dc-intro-data-360`
- ✅ **Data 360 architecture & core terminology** (beginner) — `dc-architecture-terminology`
- ✅ **Data 360 vs. traditional CRM data** (beginner) — `dc-vs-crm`
- ✅ **Licensing, prerequisites, provisioning & first-time setup** (beginner) — `dc-licensing-setup`

### Module 2: Data Architecture Fundamentals _(beginner)_
Data streams, DLOs, DMOs, data spaces, keys and relationships — the building blocks of every Data 360 model.

- ✅ **Data Streams, DLOs, DMOs and mapping** (beginner) — `dc-streams-dlo-dmo-mapping`
- ✅ **Standard vs. custom data model (C360 data model)** (intermediate) — `dc-standard-custom-model`
- ✅ **Primary keys, foreign keys and relationships** (intermediate) — `dc-keys-relationships`
- ✅ **Data spaces: logical partitioning of data** (intermediate) — `dc-data-spaces`

### Module 3: Data Ingestion _(intermediate)_
Connectors, Ingestion API (streaming & bulk), cloud storage, web/mobile SDK, refresh schedules and monitoring.

- ✅ **Salesforce CRM connector & data bundles** (beginner) — `dc-crm-connector`
- ✅ **Ingestion API: streaming vs. bulk patterns** (intermediate) — `dc-ingestion-api`
- ✅ **Amazon S3, GCS, Azure and Zero Copy sources** (intermediate) — `dc-cloud-storage`
- ✅ **Web & mobile engagement data (SDKs)** (intermediate) — `dc-web-mobile`
- ✅ **Refresh, monitoring & ingestion troubleshooting** (intermediate) — `dc-ingestion-monitoring`

### Module 4: Data Transformation _(intermediate)_
Batch and streaming data transforms, formula fields, normalization, enrichment and data quality.

- ✅ **Batch & streaming data transforms** (intermediate) — `dc-data-transforms`
- ✅ **Formula fields at ingestion** (intermediate) — `dc-formula-fields`
- ✅ **Data quality, duplicates and incomplete records** (intermediate) — `dc-data-quality`

### Module 5: Identity Resolution _(intermediate)_
Match rules, reconciliation rules, unified individuals, unified link objects and troubleshooting.

- ✅ **Identity resolution: match rules, reconciliation rules & unified profiles** (intermediate) — `dc-identity-resolution-rules`
- ✅ **Exact, normalized and fuzzy matching strategies** (advanced) — `dc-ir-fuzzy`
- ✅ **Identity resolution troubleshooting & consolidation rate** (advanced) — `dc-ir-troubleshooting`

### Module 6: Unified Customer Profiles _(intermediate)_
Exploring unified profiles, related attributes, Profile Explorer and data access.

- ✅ **Exploring unified profiles & related attributes** (intermediate) — `dc-profile-explorer`
- ✅ **Profile data access & permissions** (intermediate) — `dc-profile-access`

### Module 7: Segmentation and Activation _(intermediate)_
Segments (attribute, engagement, nested), publishing, activation targets and troubleshooting.

- ✅ **Building segments: attributes, engagement and nested segments** (intermediate) — `dc-segments`
- ✅ **Activation targets: Marketing Cloud, advertising and CRM** (intermediate) — `dc-activation`
- ✅ **Troubleshooting activations** (advanced) — `dc-activation-troubleshooting`

### Module 8: Calculated Insights and Advanced Analytics _(intermediate)_
SQL-based calculated insights, measures and dimensions, CLV, frequency and engagement scores, streaming insights.

- ✅ **Calculated insights with SQL: LTV, frequency and engagement** (intermediate) — `dc-calculated-insights-sql`
- ✅ **Streaming insights & real-time use cases** (advanced) — `dc-streaming-insights`
- ✅ **Performance optimization for insights** (advanced) — `dc-ci-performance`

### Module 9: Data 360 APIs and Developer Concepts _(advanced)_
Query API, Ingestion API, Profile API, Connect API from Apex, auth with OAuth and Named Credentials, limits.

- ✅ **Querying Data 360 (Query API & Apex ConnectApi)** (advanced) — `dc-query-api`
- ✅ **Authentication: connected apps, OAuth and token exchange** (advanced) — `dc-api-auth`
- ✅ **API limits, errors and performance** (advanced) — `dc-api-limits`

### Module 10: Data 360 Security and Governance _(advanced)_
Data spaces, permission sets, consent, privacy, retention, masking and compliance.

- ✅ **Data 360 security model & permission sets** (advanced) — `dc-security-model`
- ✅ **Consent management, privacy and retention** (advanced) — `dc-consent-privacy`

### Module 11: Advanced Data 360 _(expert)_
Zero Copy federation, event-driven architecture, large-scale modeling and enterprise patterns.

- ✅ **Zero Copy & data federation (Snowflake, Databricks, BigQuery, Redshift)** (expert) — `dc-zero-copy`
- ✅ **Data 360 triggered flows & event-driven architecture** (expert) — `dc-event-driven`
- ✅ **Enterprise implementation patterns** (expert) — `dc-enterprise-patterns`

## Part B: Agentforce

### Module 12: Generative AI Fundamentals _(beginner)_
LLMs, tokens, context windows, hallucination, grounding, RAG, agents and responsible AI.

- ✅ **LLMs, hallucination, grounding and RAG — the fundamentals** (beginner) — `ai-llm-grounding-fundamentals`
- ✅ **What makes an AI agent? Reasoning, tools and memory** (beginner) — `ai-agents-concepts`
- ✅ **AI security & responsible AI** (beginner) — `ai-responsible`

### Module 13: Agentforce Fundamentals _(beginner)_
Agentforce architecture, Agentforce Builder, subagents (formerly topics), instructions, actions and the agent lifecycle.

- ✅ **Agentforce fundamentals: agents, subagents, instructions & actions** (beginner) — `af-agentforce-fundamentals`
- ✅ **Agentforce vs. Einstein Bots vs. Flow automation** (beginner) — `af-vs-bots`
- ✅ **Agent lifecycle: build, test, activate, deploy, monitor** (intermediate) — `af-lifecycle`

### Module 14: Subagents (formerly Topics) and Instructions _(intermediate)_
Scoping subagents, writing classification descriptions and instructions, Agent Router behavior, fallbacks and Agent Script.

- ✅ **Designing subagents: scope, classification and instructions** (intermediate) — `af-subagent-design`
- ✅ **Agent Script & hybrid reasoning (deterministic control)** (advanced) — `af-agent-script`

### Module 15: Agentforce Actions _(intermediate)_
Standard and custom actions — Flow, Apex, Prompt Template and API actions — inputs/outputs, testing and reuse.

- ✅ **Action types, inputs/outputs and when to use which** (intermediate) — `af-actions-overview`
- ✅ **Testing and reusing actions** (intermediate) — `af-actions-testing`

### Module 16: Prompt Engineering and Prompt Builder _(intermediate)_
Template types (Field Generation, Record Summary, Sales Email, Flex), grounding with merge fields/Flow/Apex/Data 360, testing and security.

- ✅ **Prompt Builder template types and grounding** (intermediate) — `af-prompt-builder`
- ✅ **Prompt testing, evaluation and token optimization** (advanced) — `af-prompt-evaluation`

### Module 17: Agentforce and Salesforce Flows _(intermediate)_
Autolaunched flows as agent actions, I/O variables, fault paths, subflows and debugging.

- ✅ **Building flow-based agent actions** (intermediate) — `af-flow-actions`

### Module 18: Agentforce and Apex Development _(advanced)_
Invocable Apex for agent actions — wrappers, SOQL, DML, callouts, bulkification, security and tests.

- ✅ **Building Apex agent actions with @InvocableMethod** (advanced) — `af-apex-invocable-actions`
- ✅ **Callouts from agent actions: Named Credentials, mocks and retries** (advanced) — `af-apex-callouts`

### Module 19: Agentforce and Data 360 Integration _(advanced)_
Grounding with unified profiles, Agentforce Data Library, search indexes, retrievers, vector & hybrid search.

- ✅ **Grounding agents with Data 360: RAG, search indexes & retrievers** (advanced) — `af-data360-rag-grounding`
- ✅ **Customer-context grounding with unified profiles** (advanced) — `af-profile-grounding`

### Module 20: Advanced Agentforce _(expert)_
Multi-agent orchestration, handoffs, human-in-the-loop, observability, evaluation and production governance.

- ✅ **Multi-agent orchestration & handoffs** (expert) — `af-multi-agent`
- ✅ **Agent observability, analytics and evaluation** (expert) — `af-observability`

### Module 21: Agentforce Security _(advanced)_
Execution context, sharing, FLS, Einstein Trust Layer, prompt injection, guardrails and auditability.

- ✅ **Agent user context, sharing and FLS** (advanced) — `af-security-context`
- ✅ **Einstein Trust Layer, prompt injection and guardrails** (advanced) — `af-trust-layer`

## Part C: Integration & Enterprise Architecture

### Module 22: Agentforce + Data 360 + CRM End-to-End _(advanced)_
The reference architecture used in the Retail Assistant project.

- ✅ **End-to-end reference architecture** (advanced) — `int-reference-architecture`

### Module 23: External Integrations _(advanced)_
REST/SOAP, Platform Events, CDC, Named & External Credentials, MuleSoft, retries and monitoring.

- ✅ **Platform Events & Change Data Capture** (advanced) — `int-events-cdc`
- ✅ **Named Credentials & External Credentials** (advanced) — `int-credentials`

### Module 24: DevOps and Deployment _(expert)_
Sandboxes, source control, Salesforce CLI, Agentforce DX, CI/CD and production readiness.

- ✅ **Deploying agents & Data 360 metadata (Agentforce DX, data kits)** (expert) — `ops-agent-deployment`
- ✅ **Production readiness checklist** (expert) — `ops-readiness`

## Learning paths

### Administrator Path
Configure Data 360 and Agentforce declaratively — no code required.

- **Stage 1 · Foundations:** dc-intro-data-360, dc-architecture-terminology, ai-llm-grounding-fundamentals
- **Stage 2 · Build the data foundation:** dc-streams-dlo-dmo-mapping, dc-crm-connector, dc-data-transforms, dc-identity-resolution-rules
- **Stage 3 · Insights, segments & activation:** dc-calculated-insights-sql, dc-segments, dc-activation
- **Stage 4 · Build agents declaratively:** af-agentforce-fundamentals, af-subagent-design, af-flow-actions, af-prompt-builder
- **Stage 5 · Ground, secure & operate:** af-data360-rag-grounding, af-security-context, af-lifecycle, ops-readiness

### Developer Path
Extend Data 360 and Agentforce with SQL, APIs, Apex and CI/CD.

- **Stage 1 · Foundations:** dc-intro-data-360, dc-architecture-terminology, ai-llm-grounding-fundamentals
- **Stage 2 · Data engineering:** dc-streams-dlo-dmo-mapping, dc-ingestion-api, dc-identity-resolution-rules, dc-calculated-insights-sql, dc-query-api
- **Stage 3 · Agent development:** af-agentforce-fundamentals, af-apex-invocable-actions, af-apex-callouts, af-agent-script
- **Stage 4 · Retrieval & integration:** af-data360-rag-grounding, int-events-cdc, int-credentials
- **Stage 5 · Ship it:** af-security-context, af-observability, ops-agent-deployment

### Consultant & Architect Path
Design, govern and justify enterprise Data 360 + Agentforce solutions.

- **Stage 1 · Business framing:** dc-intro-data-360, ai-llm-grounding-fundamentals, af-agentforce-fundamentals
- **Stage 2 · Data architecture:** dc-architecture-terminology, dc-streams-dlo-dmo-mapping, dc-identity-resolution-rules, dc-zero-copy
- **Stage 3 · Agent & AI architecture:** af-data360-rag-grounding, af-multi-agent, af-trust-layer
- **Stage 4 · Delivery & governance:** int-reference-architecture, dc-consent-privacy, ops-readiness

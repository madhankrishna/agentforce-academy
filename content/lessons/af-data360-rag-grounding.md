---
slug: af-data360-rag-grounding
title: "Grounding agents with Data 360: RAG, search indexes & retrievers"
module: m19
level: advanced
duration: 60
roles: [admin, developer, architect]
verifiedOn: "2026-11-20"
featureStatus: GA
statusNote: "Feature names in this area evolve quickly (e.g. Agentforce Data Library, Intelligent Context). Verify the exact setup screens against current Salesforce Help before a production build."
objectives:
  - Explain the Data 360 RAG pipeline — unstructured ingestion, chunking, vectorization, search index, retriever, prompt template, agent action
  - Choose between an Agentforce Data Library (quick start) and an advanced manual setup
  - Choose vector vs hybrid search and design retriever filters
  - Combine structured customer context (unified profile, insights) with unstructured knowledge
references:
  - { title: "Salesforce: Agentforce and RAG — best practices for better agents", url: "https://www.salesforce.com/agentforce/agentforce-and-rag/", kind: official }
  - { title: "Trailhead: Agentforce Data Library basics", url: "https://trailhead.salesforce.com/content/learn/modules/agentforce-data-library-basics/upgrade-ai-with-real-world-data", kind: trailhead }
  - { title: "Trailhead: Enable trusted agents with Data 360", url: "https://trailhead.salesforce.com/content/learn/modules/data-cloud-powered-agentforce/enable-trusted-agents-with-data-cloud", kind: trailhead }
  - { title: "Salesforce Developers: Create a search index and retriever (website grounding guide)", url: "https://developer.salesforce.com/docs/ai/ground-agentforce-on-website/guide/aes-create-search-index-and-retriever.html", kind: official }
related: [rag, search-index, retriever, vector-search, agentforce-data-library, grounding]
checkpoints:
  - id: cp-rag-pipeline
    after: architecture
    question: "Describe, in order, the components involved when Northwind's agent answers 'What's your return policy for sale items?' using RAG in Data 360 — from the policy PDF to the agent's reply."
    passScore: 70
    rubric:
      concepts:
        - { label: "Unstructured content ingested (data stream / UDLO→UDMO or data library)", keywords: ["ingest", "data library", "udmo", "udlo", "data stream", "upload"] }
        - { label: "Chunking and vectorization (embeddings)", keywords: ["chunk", "vector", "embedding"] }
        - { label: "Search index stores searchable chunks", keywords: ["search index", "index"] }
        - { label: "Retriever queries the index at runtime", keywords: ["retriever"] }
        - { label: "Prompt template receives the retrieved chunks", keywords: ["prompt template", "prompt"] }
        - { label: "Agent action invokes the prompt / answers", keywords: ["action", "agent"] }
      misconceptions:
        - { patterns: ["llm is trained on the pdf", "fine-tune on the pdf", "model learns the policy"], explanation: "RAG doesn't train the model — it retrieves relevant chunks at runtime and adds them to the prompt.", critical: true }
    ideal: "The policy PDF is uploaded (e.g. to an Agentforce Data Library or ingested via a data stream into an unstructured DLO/DMO). Data 360 parses and chunks the content and creates vector embeddings; chunks are stored in a search index (vector or hybrid). A retriever is the link between prompts and the index: at runtime it takes the user's question, searches the index (optionally filtered) and returns the top relevant chunks. A prompt template includes those chunks as grounding with instructions to answer only from them. An agent action invokes that prompt template, and the agent replies with a grounded answer. The model is not retrained."
  - id: cp-hybrid
    after: technical
    question: "Customers often ask using exact product codes like 'JK-TRL-01' or policy names like 'Price Match Promise'. Would you use vector or hybrid search for the product-care knowledge base, and why? Mention one retriever filter you'd add."
    passScore: 65
    rubric:
      concepts:
        - { label: "Hybrid search", keywords: ["hybrid"] }
        - { label: "Vector = semantic meaning; keyword = exact terms/codes", keywords: ["semantic", "meaning", "similar"] }
        - { label: "Keyword component helps exact codes/names", keywords: ["keyword", "exact", "lexical", "codes", "sku", "product code"] }
        - { label: "A concrete filter (e.g. language, locale, published, category, region)", keywords: ["filter"] }
      misconceptions: []
    ideal: "Hybrid search. Vector search captures meaning ('my jacket leaks' ≈ 'waterproofing care') but can miss exact tokens like SKUs or branded policy names; hybrid combines vector similarity with keyword matching so 'JK-TRL-01' and 'Price Match Promise' are found reliably. Add a retriever filter such as article language = customer's language, publish status = Online, or product category = the category being discussed, to keep results relevant and current."
quiz:
  - q: "What is a retriever in Data 360?"
    options: ["A connector to S3", "The link between a prompt and a search index that fetches relevant content at runtime", "A type of match rule", "An Apex interface"]
    answer: 1
    explanation: "Retrievers query search indexes and return relevant chunks into prompts; a default retriever is created for each index."
  - q: "What does creating an Agentforce Data Library (ADL) do?"
    options: ["Trains a custom LLM", "Automatically sets up the RAG components (ingestion, index, retriever and more) with default settings", "Creates Knowledge articles", "Builds identity resolution rules"]
    answer: 1
    explanation: "ADL is the quick-start path that provisions the RAG pipeline with defaults; you can customize components later."
  - q: "Which content type is ADL designed for?"
    options: ["Unstructured data such as knowledge articles, files and web content", "Structured order tables only", "Calculated insights", "Segments"]
    answer: 0
    explanation: "ADLs support unstructured sources. Use actions/insights/data graphs for structured customer data."
  - q: "Answers cite outdated, unpublished articles. Best fix?"
    options: ["Increase temperature", "Add retriever filters (e.g. publish status) and re-index current content", "Use a longer prompt", "Switch to Einstein Bots"]
    answer: 1
    explanation: "Filter at retrieval time and keep the index current."
  - q: "The agent should answer a return question using BOTH the policy and Priya's order. How?"
    options: ["RAG only", "Combine RAG for the policy with an action (or profile grounding) for her order data", "Put all orders into the knowledge base", "Hard-code the answer"]
    answer: 1
    explanation: "Unstructured knowledge via retrieval; customer-specific structured data via actions or profile grounding, under the user's permissions."
interview:
  - level: advanced
    q: "When would you choose the advanced (manual) RAG setup over an Agentforce Data Library?"
    a: "When defaults don't fit: custom chunking/parsing for complex documents (tables, visual content), hybrid search tuning, retriever filters and returned fields, multiple indexes per domain, sources ADL doesn't cover, or strict data-space separation. Start with ADL to prove value, then customize the components it created or build them explicitly."
  - level: advanced
    q: "How do you evaluate a RAG-grounded agent?"
    a: "Separate retrieval from generation. Retrieval: a labeled set of questions with the chunks that should be found — measure hit rate/precision at k. Generation: grade answers for faithfulness to retrieved content, completeness and correct refusal when nothing relevant is found. Automate in Testing Center plus a regression set; re-run after index or prompt changes."
  - level: architect
    q: "How do Data 360 RAG and unified profiles work together in one agent?"
    a: "Unified profiles and calculated insights provide who-the-customer-is context (tier, LTV, recent orders, open cases) through actions, data graphs or prompt grounding; RAG provides what-the-company-knows context (policies, product guides). The agent combines both: e.g. policy chunk + order status + loyalty tier → personalized, policy-compliant answer. Both paths must respect permissions and data spaces."
---

## Concept introduction

**Retrieval-Augmented Generation (RAG)** grounds an LLM with content *found at runtime*. In Salesforce, Data 360 provides the RAG infrastructure:

| Component | Role |
|---|---|
| **Unstructured data streams / objects** | Bring in files, knowledge articles, web pages (unstructured DLOs/DMOs) |
| **Parsing & chunking** (e.g. *Intelligent Context*) | Split documents into retrievable passages |
| **Vectorization** | Create embeddings representing meaning |
| **Search index** | Stores chunked, vectorized data for **vector** or **hybrid** (vector + keyword) search |
| **Retriever** | The link between a prompt and a search index — fetches relevant chunks at runtime (a default retriever is created per index) |
| **Prompt template** | Combines instructions + retrieved chunks + user question |
| **Agent action** | Lets the agent call that prompt template |

The quickest path is an **Agentforce Data Library (ADL)**: adding one (from Agentforce Builder or Setup) automatically sets up the pipeline with default settings. You can later customize each component, or build them manually for advanced needs.

## Business scenario

Northwind's returns subagent must answer policy questions (*“Can I return sale items?”*, *“How do I wash the Stormshell jacket?”*) from 120 policy and product-care documents, **and** personalize using Priya's order and tier. Today, answers are inconsistent because reps search a shared drive.

## Architecture

```mermaid
flowchart LR
  subgraph Prep[Offline preparation]
    F[Policy PDFs · Knowledge · Web pages] --> ING[Unstructured ingestion<br/>ADL or data stream]
    ING --> CH[Parse & chunk] --> EMB[Vectorize] --> IDX[(Search index<br/>vector / hybrid)]
  end
  subgraph Run[Runtime]
    Q[Customer question] --> AG[Agent · Returns subagent]
    AG --> ACT[Action: Answer with policy<br/>prompt template]
    ACT --> RET[Retriever] --> IDX
    RET --> ACT
    AG --> ORD[Action: Get Order Status]
    ORD --> CRM[(Orders / Unified profile)]
    ACT --> LLM[LLM via Trust Layer]
  end
```

## Technical explanation

**Vector vs hybrid search**
- **Vector** finds semantically similar passages (*“my jacket leaks”* ≈ *“waterproofing care”*).
- **Hybrid** combines vector similarity with keyword matching — better for exact tokens like SKUs (`JK-TRL-01`), error codes and branded policy names.

**Retriever design**
- **Filters** narrow scope (language, publish status, product category, region, data space).
- **Returned fields** — include the chunk text plus citation metadata (title, URL, last updated).
- **Number of results** — enough for coverage, few enough to stay within token budgets.

**Structured + unstructured**
RAG is for *knowledge*. Customer-specific facts (orders, tier, open cases) should come from **actions**, **calculated insights** or **profile grounding** — permission-checked and precise — not from a search index.

**Freshness**
Indexes update as source content changes according to the pipeline's refresh; retire outdated documents at the source and filter by status.

## Step-by-step implementation

**Path A — Quick start with an Agentforce Data Library**
1. Setup → **Agentforce Data Library** → **New Library** → name *Northwind Policies*.
2. Choose the source (e.g. upload files or use Knowledge) → add the policy PDFs.
3. Wait until the library is ready (it provisions ingestion, index and retriever).
4. In Agentforce Builder, on the **Returns** subagent, add the library / the generated answer action.
5. Test: *“Can I return a sale jacket after 40 days?”* → answer cites the 30-day rule.

**Path B — Advanced setup in Data 360**
1. Ingest documents via an unstructured data stream (or reuse the ADL-created objects).
2. Data 360 app → **Search Index** → **New** → *Advanced setup* → choose the unstructured DMO → **Search type: Hybrid** → configure parsing/chunking → publish.
3. Create an **individual retriever**: select the index, add filters (e.g. `Language = 'en_US'`), choose returned fields.
4. **Prompt Builder** → Flex template *Answer with Returns Policy* → insert the retriever as a resource, with inputs for the question.
5. Agentforce Builder → add a **Prompt Template action** for that template to the Returns subagent.
6. Test retrieval and answers separately (see *Developer approach*).

## Admin approach

Path A is fully declarative and the recommended starting point. Admins own source curation (what goes in, what gets retired), retriever filters, the prompt template's instructions, and test cases for typical and tricky questions.

## Developer approach

Developers tune Path B: chunking for complex documents, hybrid settings, multiple domain-specific indexes, and **evaluation**. Keep a retrieval test set:

```json title="rag_eval_set.json — retrieval + answer expectations" label=illustrative
[
  { "question": "Can I return a sale item after 40 days?",
    "mustRetrieve": ["Returns Policy v2026-09 §3 Sale items"],
    "answerMustContain": ["30 days"], "mustNotContain": ["60 days"] },
  { "question": "How do I wash the JK-TRL-01 jacket?",
    "mustRetrieve": ["Stormshell Care Guide"], "answerMustContain": ["30°C", "no fabric softener"] },
  { "question": "What's the CEO's salary?",
    "mustRetrieve": [], "expectRefusalOrEscalation": true }
]
```

Grounding prompt fragment (Flex template, illustrative):

```text title="Flex prompt: Answer with Returns Policy" label=illustrative
Answer the customer's question using ONLY the policy excerpts below.
Quote the policy name you used. If the excerpts don't answer the question,
say you'll connect them with a specialist. Never invent fees or time limits.

Policy excerpts:
{!$EinsteinSearch:Northwind_Policies_Retriever.results}   <!-- placeholder syntax; insert via the resource picker -->

Customer question: {!$Input:question}
```

> The merge syntax above is a placeholder — insert retrievers through Prompt Builder's resource picker, which generates the correct reference for your org.

## Real-world example

A retailer's first index used vector-only search; questions with SKUs returned care guides for the *wrong* jacket. Switching to hybrid search and adding a product-category filter fixed most misses; a nightly retrieval regression test catches regressions when new documents are added.

## Common mistakes

- Putting **customer records** into a search index instead of using actions/profile data.
- Skipping **retrieval testing** and only judging final answers.
- No **filters** → outdated or wrong-locale content retrieved.
- Instructions that don't say what to do when **nothing relevant** is found.
- Ignoring **data spaces/permissions** for sensitive documents.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Irrelevant chunks | Poor chunking; vector-only for code-heavy queries | Adjust chunking; use hybrid |
| Answer ignores retrieved policy | Prompt doesn't instruct to use excerpts / too many chunks | Tighten instructions; reduce result count |
| Old policy quoted | Retired docs still indexed | Filter by status; remove at source; refresh |
| No results | Library not ready / wrong data space | Check index status & retriever configuration |

## Best practices

- **Start with ADL**, measure, then customize.
- Prefer **hybrid** when users mention codes or names.
- **Filter** on status, language, category.
- Return **citations** and show them to users.
- Maintain a **retrieval eval set** and run it on every change.
- Combine RAG with **structured grounding** for personalization.

## Hands-on lab

**Lab 19.1 — Design Northwind's RAG (simulated)**

1. From the Phase 4 project materials, pick the five policy documents.
2. Decide: ADL or advanced setup? Vector or hybrid? Which filters?
3. Write three eval questions (one that should be refused).
4. Draft the Flex prompt instructions.

**Expected result:** ADL to start; hybrid search for the product-care index; filters on language and publish status; an explicit refusal/escalation rule; an eval set covering exact-code queries.

## Practical assessment

Complete the five-question assessment (70% to pass).

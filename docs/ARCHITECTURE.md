# Agentforce & Data Cloud Academy — Architecture

## 1. Goals
Learn → Practice → Build → Evaluate → Master → Showcase. An open, login-free learning platform: anyone can learn without an account, nothing about learners is stored on the server, and every exercise is clearly marked **simulated** or **in your org**.

## 2. Stack (and why)
| Layer | Choice | Rationale |
|---|---|---|
| Framework | Next.js 15 (App Router, RSC) + TypeScript | Server-rendered content (SEO), API routes, one deployable unit |
| Styling | Tailwind CSS v4, custom design tokens, dark/light via `next-themes` | Fast, consistent, accessible theming |
| Learner progress | Browser localStorage only (export/import/reset) | No accounts, no tracking, no database to host |
| Content | YAML + Markdown with frontmatter in `/content`, validated by Zod | Content separated from presentation; reviewable in Git |
| Search | MiniSearch index built server-side (lessons, outlines, glossary, interview, labs, certs) | No external service needed |
| Diagrams | Mermaid (client-rendered, strict security level) | Diagrams as text in lessons |
| Code editor | CodeMirror 6 (Apex via Java grammar, SQL, JSON) | Lightweight, accessible |
| SQL Lab | sql.js (SQLite WASM) in browser **and** on server for grading | Runnable practice with tamper-proof grading |

## 3. Information architecture
Home · Learning Paths (Admin / Developer / Architect) · Data Cloud (Part A, M1–11) · Agentforce (Part B, M12–21) · Integration (Part C, M22–24) · Real-World Project (5 phases) · Developer Playground · Admin Playground · Interview Prep · Certifications · Glossary · Resources · My Progress.

URL map: `/modules/[id]`, `/lessons/[slug]?path=admin|developer&resume=1`, `/paths/[id]`, `/project/[phase]`, `/certifications/[id]`, `/glossary#term`.

## 4. Content model
- `curriculum.yaml` — parts → modules → lesson refs + role paths.
- `lessons/<slug>.md` — frontmatter (objectives, level, roles, `verifiedOn`, `featureStatus` GA/Beta/Pilot/Deprecated, optional `outdatedNote`/`releaseTag`, references, checkpoints with rubrics, quiz, interview Qs, related glossary terms) + body headings mapped to the 16-part lesson structure.
- `glossary.yaml`, `interview.yaml`, `certifications.yaml`, `playground.yaml`, `resources.yaml`, `project/*`.
- Lessons are managed by editing these files and redeploying; `npm run content:check` validates them.

## 5. Learning engine
- **Checkpoints:** free-text or code. The server grades against a published rubric and returns correct / incorrect / missing / how-to-improve / ideal answer; code answers also run the Apex analyzer. Optional LLM grading when `ANTHROPIC_API_KEY` is set. Grading is stateless — nothing is stored.
- **Quizzes and labs** are graded server-side (answers aren't sent to the browser before submission), statelessly.
- **Gating:** a lesson can be marked complete only when all its checkpoints are passed and the assessment is ≥ 70%.
- **Progress (browser only):** `src/lib/local-progress.ts` keeps completion, last section (resume), passed checkpoints, best quiz scores, lab results, notes, bookmarks, project tasks, activity days (streaks) and achievements in localStorage. Learners can export, import and reset it.

## 6. Data storage
No database. Learning content ships as files; learner state stays in each learner's browser. The SQL Lab uses an in-memory SQLite database (sql.js) built from `content/project/dataset.sql`.

## 7. Security
No accounts or personal data on the server; Zod validation on every API; SQL Lab runs in throwaway in-memory DBs and only accepts SELECT/WITH; Mermaid `securityLevel: strict`; LLM grader treats learner text as data; security headers (nosniff, frame options, referrer policy).

## 8. Quality gates
`content:check` (schema, sections, links), `rubrics:check` (each checkpoint accepts its ideal answer and rejects a vague one), typecheck, lint, build.

## 9. Accessibility & performance
Skip link, semantic landmarks, ARIA tabs/radios/progressbars, keyboard search palette (⌘/Ctrl-K), focus rings, reduced bundle (heavy libs — Mermaid, CodeMirror, sql.js — lazy-loaded).
